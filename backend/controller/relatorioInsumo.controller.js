import RelatorioInsumoRepository from "../repositories/relatorioInsumo.repository.js";
import { gerarRelatorioInsumosPDF } from "../utils/gerarRelatorioInsumosPDF.js";

export default class RelatorioInsumoController {
	#repo;

	constructor(repo = new RelatorioInsumoRepository()) {
		this.#repo = repo;
	}

	#validarData(data) {
		if (!data) return true;
		if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
		const dataConvertida = new Date(`${data}T00:00:00.000Z`);
		return !Number.isNaN(dataConvertida.getTime()) && dataConvertida.toISOString().slice(0, 10) === data;
	}

	#extrairEValidarFiltros(query = {}) {
		const {
			dataInicio,
			dataFim,
			idInsumo,
			idPaciente,
			idTratamento,
			idAtendimento,
			pagina = "1",
			limite = "10",
			ordenarPor = "data",
			ordem = "desc",
		} = query;

		const parametros = {
			dataInicio,
			dataFim,
			idInsumo,
			idPaciente,
			idTratamento,
			idAtendimento,
			pagina,
			limite,
			ordenarPor,
			ordem,
		};
		if (Object.values(parametros).some(
			(valor) => valor !== undefined && typeof valor !== "string",
		)) {
			return { erro: "Os filtros devem ser informados como valores únicos." };
		}

		const filtros = {
			dataInicio: (dataInicio || "").trim(),
			dataFim: (dataFim || "").trim(),
			idInsumo: (idInsumo || "").trim(),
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

		for (const campo of ["idInsumo", "idPaciente", "idTratamento", "idAtendimento"]) {
			if (filtros[campo] && !/^[1-9]\d*$/.test(filtros[campo])) {
				const rotulos = {
					idInsumo: "insumo",
					idPaciente: "paciente",
					idTratamento: "tratamento",
					idAtendimento: "atendimento",
				};
				return { erro: `O ${rotulos[campo]} informado não é válido.` };
			}
		}

		const paginacao = {
			pagina: Math.max(1, parseInt(pagina, 10) || 1),
			limite: Math.max(1, Math.min(100, parseInt(limite, 10) || 10)),
		};

		const ordenacao = {
			ordenarPor: ["data", "insumo", "quantidade", "paciente", "atendimento"].includes(ordenarPor)
				? ordenarPor
				: "data",
			ordem: String(ordem).toLowerCase() === "asc" ? "asc" : "desc",
		};

		return { filtros, paginacao, ordenacao };
	}

	async obterRelatorioInsumos(req, res) {
		try {
			const validacao = this.#extrairEValidarFiltros(req.query);
			if (validacao.erro) {
				return res.status(400).json({ msg: validacao.erro });
			}

			const { filtros, paginacao, ordenacao } = validacao;
			const [indicadores, grafico, insumos] = await Promise.all([
				this.#repo.obterIndicadores(filtros),
				this.#repo.obterGraficoUtilizacao(filtros),
				this.#repo.obterInsumosPaginados(filtros, {
					...paginacao,
					...ordenacao,
				}),
			]);

			const totalRegistros = Number(indicadores?.totalInsumos ?? insumos.length ?? 0);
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
				insumos,
			});
		} catch (error) {
			console.error("Erro ao gerar relatório de insumos", error);
			return res.status(500).json({ msg: "Erro interno ao gerar relatório de insumos." });
		}
	}

	async exportarPdf(req, res) {
		try {
			const validacao = this.#extrairEValidarFiltros(req.query);
			if (validacao.erro) {
				return res.status(400).json({ msg: validacao.erro });
			}

			const { filtros, ordenacao } = validacao;
			const [indicadores, grafico, insumos] = await Promise.all([
				this.#repo.obterIndicadores(filtros),
				this.#repo.obterGraficoUtilizacao(filtros),
				this.#repo.obterTodosInsumos(filtros, ordenacao),
			]);

			const pdfBuffer = await gerarRelatorioInsumosPDF({
				filtros,
				indicadores,
				grafico,
				insumos,
			});

			const hojeStr = new Date().toISOString().slice(0, 10);
			const nomeArquivo = `relatorio-insumos-${hojeStr}.pdf`;
			res.setHeader("Content-Type", "application/pdf");
			res.setHeader("Content-Disposition", `attachment; filename="${nomeArquivo}"`);
			return res.send(Buffer.from(pdfBuffer));
		} catch (error) {
			console.error("Erro ao exportar PDF do relatório de insumos", error);
			return res.status(500).json({ msg: "Erro interno ao gerar o PDF do relatório de insumos." });
		}
	}
}
