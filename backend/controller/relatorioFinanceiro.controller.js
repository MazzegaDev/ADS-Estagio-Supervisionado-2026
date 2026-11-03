import RelatorioFinanceiroRepository from "../repositories/relatorioFinanceiro.repository.js";
import { gerarRelatorioFinanceiroPDF } from "../utils/gerarRelatorioFinanceiroPDF.js";

export default class RelatorioFinanceiroController {
	#repo;

	constructor(repo = new RelatorioFinanceiroRepository()) {
		this.#repo = repo;
	}

	#normalizarTexto(texto) {
		return String(texto || "")
			.trim()
			.normalize("NFD")
			.replace(/[\u0300-\u036f]/g, "")
			.toLowerCase();
	}

	#validarData(data) {
		if (!data) return true;
		if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
		const dataConvertida = new Date(`${data}T00:00:00.000Z`);
		return !Number.isNaN(dataConvertida.getTime()) && dataConvertida.toISOString().slice(0, 10) === data;
	}

	#extrairEValidarFiltros(query) {
		const {
			dataInicio,
			dataFim,
			tipoMovimentacao,
			statusFinanceiro,
			idPaciente,
			idTratamento,
			idAtendimento,
			pagina = "1",
			limite = "10",
			ordenarPor = "data",
			ordem = "desc",
		} = query;

		const filtros = {
			dataInicio: (dataInicio || "").trim(),
			dataFim: (dataFim || "").trim(),
			tipoMovimentacao: (tipoMovimentacao || "").trim(),
			statusFinanceiro: (statusFinanceiro || "").trim(),
			idPaciente: (idPaciente || "").trim(),
			idTratamento: (idTratamento || "").trim(),
			idAtendimento: (idAtendimento || "").trim(),
		};

		if (!this.#validarData(filtros.dataInicio) || !this.#validarData(filtros.dataFim)) {
			return { erro: "As datas devem estar no formato válido AAAA-MM-DD." };
		}

		if (filtros.dataInicio && filtros.dataFim && filtros.dataInicio > filtros.dataFim) {
			return { erro: "A data inicial não pode ser posterior à data final." };
		}

		for (const campo of ["idPaciente", "idTratamento", "idAtendimento"]) {
			if (filtros[campo] && !/^[1-9]\d*$/.test(filtros[campo])) {
				const rotulos = {
					idPaciente: "paciente",
					idTratamento: "tratamento",
					idAtendimento: "atendimento",
				};
				return { erro: `O ${rotulos[campo]} informado não é válido.` };
			}
		}

		const tiposPermitidos = new Set(["", "todos", "receita", "despesa"]);
		if (filtros.tipoMovimentacao && !tiposPermitidos.has(this.#normalizarTexto(filtros.tipoMovimentacao))) {
			return { erro: "O tipo de movimentação informado não é válido." };
		}

		const statusPermitidos = new Set(["", "todos", "pendente", "recebido"]);
		if (filtros.statusFinanceiro && !statusPermitidos.has(this.#normalizarTexto(filtros.statusFinanceiro))) {
			return { erro: "O status financeiro informado não é válido." };
		}

		const paginacao = {
			pagina: Math.max(1, parseInt(pagina, 10) || 1),
			limite: Math.max(1, Math.min(100, parseInt(limite, 10) || 10)),
		};

		const ordenacao = {
			ordenarPor: ["data", "valor", "tipo", "status", "paciente", "id"].includes(ordenarPor)
				? ordenarPor
				: "data",
			ordem: String(ordem).toLowerCase() === "asc" ? "asc" : "desc",
		};

		return { filtros, paginacao, ordenacao };
	}

	async obterRelatorioFinanceiro(req, res) {
		try {
			const validacao = this.#extrairEValidarFiltros(req.query);
			if (validacao.erro) {
				return res.status(400).json({ msg: validacao.erro });
			}

			const { filtros, paginacao, ordenacao } = validacao;
			const [indicadores, grafico, movimentacoes] = await Promise.all([
				this.#repo.obterIndicadores(filtros),
				this.#repo.obterGraficoFinanceiro(filtros),
				this.#repo.obterMovimentacoesPaginadas(filtros, {
					...paginacao,
					...ordenacao,
				}),
			]);

			const totalRegistros = Number(indicadores?.total ?? movimentacoes.length ?? 0);
			const totalPaginas = Math.ceil(totalRegistros / paginacao.limite) || 1;

			return res.status(200).json({
				indicadores,
				grafico,
				paginacao: {
					paginaAtual: paginacao.pagina,
					itensPorPagina: paginacao.limite,
					totalRegistros,
					totalPaginas,
				},
				ordenacao,
				movimentacoes,
			});
		} catch (error) {
			console.error("Erro ao gerar relatório financeiro", error);
			return res.status(500).json({ msg: "Erro interno ao gerar relatório financeiro." });
		}
	}

	async exportarPdf(req, res) {
		try {
			const validacao = this.#extrairEValidarFiltros(req.query);
			if (validacao.erro) {
				return res.status(400).json({ msg: validacao.erro });
			}

			const { filtros, ordenacao } = validacao;
			const [indicadores, grafico, movimentacoes] = await Promise.all([
				this.#repo.obterIndicadores(filtros),
				this.#repo.obterGraficoFinanceiro(filtros),
				this.#repo.obterTodasMovimentacoes(filtros, ordenacao),
			]);

			const pdfBuffer = await gerarRelatorioFinanceiroPDF({
				filtros,
				indicadores,
				grafico,
				movimentacoes,
			});

			const hojeStr = new Date().toISOString().slice(0, 10);
			const nomeArquivo = `relatorio-financeiro-${hojeStr}.pdf`;
			res.setHeader("Content-Type", "application/pdf");
			res.setHeader("Content-Disposition", `attachment; filename="${nomeArquivo}"`);
			return res.send(Buffer.from(pdfBuffer));
		} catch (error) {
			console.error("Erro ao exportar PDF do relatório financeiro", error);
			return res.status(500).json({ msg: "Erro interno ao gerar o PDF do relatório financeiro." });
		}
	}
}
