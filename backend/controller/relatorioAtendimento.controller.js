import RelatorioAtendimentoRepository from "../repositories/relatorioAtendimento.repository.js";
import PacienteRepository from "../repositories/paciente.repository.js";
import TratamentoRepository from "../repositories/tratamento.repository.js";
import { gerarRelatorioAtendimentosPDF } from "../utils/gerarRelatorioAtendimentosPDF.js";

export default class RelatorioAtendimentoController {
	#repo;
	#pacienteRepo;
	#tratamentoRepo;

	constructor(
		repo = new RelatorioAtendimentoRepository(),
		pacienteRepo = new PacienteRepository(),
		tratamentoRepo = new TratamentoRepository()
	) {
		this.#repo = repo;
		this.#pacienteRepo = pacienteRepo;
		this.#tratamentoRepo = tratamentoRepo;
	}

	#normalizarStatus(status) {
		return String(status || "")
			.trim()
			.normalize("NFD")
			.replace(/[\u0300-\u036f]/g, "")
			.toLowerCase();
	}

	#validarData(data) {
		if (!data) return true;
		if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;

		const dataConvertida = new Date(`${data}T00:00:00.000Z`);
		return (
			!Number.isNaN(dataConvertida.getTime()) &&
			dataConvertida.toISOString().slice(0, 10) === data
		);
	}

	#extrairEValidarFiltros(query) {
		const {
			dataInicio,
			dataFim,
			idPaciente,
			idTratamento,
			status,
			pagina = "1",
			limite = "10",
			ordenarPor = "data",
			ordem = "desc",
		} = query;

		const filtros = {
			dataInicio: (dataInicio || "").trim(),
			dataFim: (dataFim || "").trim(),
			idPaciente: (idPaciente || "").trim(),
			idTratamento: (idTratamento || "").trim(),
			status: (status || "").trim(),
		};

		if (!this.#validarData(filtros.dataInicio) || !this.#validarData(filtros.dataFim)) {
			return { erro: "As datas devem estar no formato válido AAAA-MM-DD." };
		}

		if (filtros.dataInicio && filtros.dataFim && filtros.dataInicio > filtros.dataFim) {
			return { erro: "A data inicial não pode ser posterior à data final." };
		}

		if (filtros.idPaciente && !/^[1-9]\d*$/.test(filtros.idPaciente)) {
			return { erro: "O paciente informado não é válido." };
		}

		if (filtros.idTratamento && !/^[1-9]\d*$/.test(filtros.idTratamento)) {
			return { erro: "O tratamento informado não é válido." };
		}

		const statusPermitidos = new Set([
			"",
			"concluido",
			"iniciado",
			"em andamento",
			"nao iniciado",
			"cancelado",
		]);

		const statusNorm = this.#normalizarStatus(filtros.status);
		if (filtros.status && !statusPermitidos.has(statusNorm)) {
			return { erro: "O status informado não é válido." };
		}

		const paginacao = {
			pagina: Math.max(1, parseInt(pagina, 10) || 1),
			limite: Math.max(1, Math.min(100, parseInt(limite, 10) || 10)),
		};

		const ordenacao = {
			ordenarPor: ["data", "paciente", "tratamento", "status", "id"].includes(ordenarPor)
				? ordenarPor
				: "data",
			ordem: String(ordem).toLowerCase() === "asc" ? "asc" : "desc",
		};

		return { filtros, paginacao, ordenacao };
	}

	async obterRelatorioAtendimentos(req, res) {
		try {
			const validacao = this.#extrairEValidarFiltros(req.query);
			if (validacao.erro) {
				return res.status(400).json({ msg: validacao.erro });
			}

			const { filtros, paginacao, ordenacao } = validacao;

			const [indicadores, grafico, atendimentos] = await Promise.all([
				this.#repo.obterIndicadores(filtros),
				this.#repo.obterGraficoConcluidos(filtros),
				this.#repo.obterAtendimentosPaginados(filtros, {
					...paginacao,
					...ordenacao,
				}),
			]);

			const totalRegistros = indicadores.total;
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
				atendimentos,
			});
		} catch (error) {
			console.error("Erro ao gerar relatório de atendimentos", error);
			return res.status(500).json({ msg: "Erro interno ao gerar relatório de atendimentos." });
		}
	}

	async exportarPdf(req, res) {
		try {
			const validacao = this.#extrairEValidarFiltros(req.query);
			if (validacao.erro) {
				return res.status(400).json({ msg: validacao.erro });
			}

			const { filtros, ordenacao } = validacao;

			const [indicadores, grafico, atendimentos] = await Promise.all([
				this.#repo.obterIndicadores(filtros),
				this.#repo.obterGraficoConcluidos(filtros),
				this.#repo.obterTodosAtendimentos(filtros, ordenacao),
			]);

			// Resolução de nomes amigáveis para os filtros no PDF
			const nomesFiltros = {
				paciente: (req.query.nomePaciente || "").trim(),
				tratamento: (req.query.nomeTratamento || "").trim(),
				status: (req.query.nomeStatus || "").trim(),
			};

			if (!nomesFiltros.paciente && filtros.idPaciente) {
				try {
					const p = await this.#pacienteRepo.obter(filtros.idPaciente);
					if (p) nomesFiltros.paciente = p.pac_nome || p.nome;
				} catch (e) {
					console.warn("Não foi possível carregar o nome do paciente para o PDF", e);
				}
			}

			if (!nomesFiltros.tratamento && filtros.idTratamento) {
				try {
					const t = await this.#tratamentoRepo.consultarTratamentoPorId(filtros.idTratamento);
					if (t) nomesFiltros.tratamento = t.tra_nome || t.nome;
				} catch (e) {
					console.warn("Não foi possível carregar o nome do tratamento para o PDF", e);
				}
			}

			if (!nomesFiltros.status && filtros.status) {
				const mapaStatus = {
					concluido: "Concluído",
					iniciado: "Em andamento",
					"em andamento": "Em andamento",
					"nao iniciado": "Não iniciado",
					cancelado: "Cancelado",
				};
				nomesFiltros.status = mapaStatus[this.#normalizarStatus(filtros.status)] || filtros.status;
			}

			const pdfBuffer = await gerarRelatorioAtendimentosPDF({
				filtros,
				indicadores,
				grafico,
				atendimentos,
				nomesFiltros,
			});

			const hojeStr = new Date().toISOString().slice(0, 10);
			const nomeArquivo = `relatorio-atendimentos-${hojeStr}.pdf`;

			res.setHeader("Content-Type", "application/pdf");
			res.setHeader("Content-Disposition", `attachment; filename="${nomeArquivo}"`);
			return res.send(Buffer.from(pdfBuffer));
		} catch (error) {
			console.error("Erro ao exportar PDF do relatório de atendimentos", error);
			return res.status(500).json({ msg: "Erro interno ao gerar o PDF do relatório." });
		}
	}
}
