import RelatorioEvolucaoRepository from "../repositories/relatorioEvolucao.repository.js";
import { gerarRelatorioEvolucoesPDF } from "../utils/gerarRelatorioEvolucoesPDF.js";

export default class RelatorioEvolucaoController {
	#repo;

	constructor(repo = new RelatorioEvolucaoRepository()) {
		this.#repo = repo;
	}

	#extrairEValidarFiltros(query = {}) {
		const { dataInicio, dataFim, id_profissional, paciente, comFotos } = query;
		const parametros = { dataInicio, dataFim, id_profissional, paciente, comFotos };
		if (Object.values(parametros).some(
			(valor) => valor !== undefined && typeof valor !== "string",
		)) {
			return { erro: "Os filtros devem ser informados como valores únicos." };
		}

		const filtros = {
			dataInicio: (dataInicio || "").trim(),
			dataFim: (dataFim || "").trim(),
			id_profissional: (id_profissional || "").trim(),
			paciente: (paciente || "").trim(),
			comFotos: comFotos === undefined ? "todos" : comFotos.trim(),
		};

		if (!this.#validarData(filtros.dataInicio) || !this.#validarData(filtros.dataFim)) {
			return { erro: "As datas devem estar no formato válido AAAA-MM-DD." };
		}

		if (filtros.dataInicio && filtros.dataFim && filtros.dataInicio > filtros.dataFim) {
			return { erro: "A data inicial não pode ser posterior à data final." };
		}

		if (
			filtros.id_profissional
			&& (!/^[1-9]\d*$/.test(filtros.id_profissional)
				|| !Number.isSafeInteger(Number(filtros.id_profissional)))
		) {
			return { erro: "O profissional informado não é válido." };
		}

		if (filtros.paciente.length > 100) {
			return { erro: "A busca por paciente deve ter até 100 caracteres." };
		}

		if (!["todos", "com_fotos", "sem_fotos"].includes(filtros.comFotos)) {
			return { erro: "O filtro de documentação fotográfica não é válido." };
		}

		return { filtros };
	}

	async obterRelatorioEvolucao(req, res) {
		try {
			const validacao = this.#extrairEValidarFiltros(req.query ?? {});
			if (validacao.erro) {
				return res.status(400).json({ msg: validacao.erro });
			}
			const { filtros } = validacao;
			const [estatisticas, graficos, listaDetalhada] = await Promise.all([
				this.#repo.gerarEstatisticas(filtros),
				this.#repo.gerarGraficos(filtros),
				this.#repo.gerarListaDetalhada(filtros),
			]);

			return res.status(200).json({ estatisticas, graficos, listaDetalhada });
		} catch (error) {
			console.error("Erro ao gerar relatório de evoluções", error);
			return res.status(500).json({ msg: "Erro interno ao gerar relatório de evoluções." });
		}
	}

	async exportarPdf(req, res) {
		try {
			const validacao = this.#extrairEValidarFiltros(req.query ?? {});
			if (validacao.erro) {
				return res.status(400).json({ msg: validacao.erro });
			}
			const { filtros } = validacao;
			const [estatisticas, listaDetalhada] = await Promise.all([
				this.#repo.gerarEstatisticas(filtros),
				this.#repo.gerarListaDetalhada(filtros),
			]);
			const pdf = await gerarRelatorioEvolucoesPDF({ filtros, estatisticas, listaDetalhada });
			const dataEmissao = new Date().toISOString().slice(0, 10);

			res.setHeader("Content-Type", "application/pdf");
			res.setHeader(
				"Content-Disposition",
				`attachment; filename="relatorio-evolucoes-${dataEmissao}.pdf"`,
			);
			return res.status(200).send(Buffer.from(pdf));
		} catch (error) {
			console.error("Erro ao exportar PDF do relatório de evoluções", error);
			return res.status(500).json({ msg: "Erro interno ao gerar o PDF do relatório de evoluções." });
		}
	}

	#validarData(data) {
		if (!data) return true;
		if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
		const convertida = new Date(`${data}T00:00:00.000Z`);
		return !Number.isNaN(convertida.getTime())
			&& convertida.toISOString().slice(0, 10) === data;
	}
}
