import RelatorioAvaliacaoRepository from "../repositories/relatorioAvaliacao.repository.js";
import { gerarRelatorioAvaliacoesPDF } from "../utils/gerarRelatorioAvaliacoesPDF.js";

export default class RelatorioAvaliacaoController {
	#repo;

	constructor(repo = new RelatorioAvaliacaoRepository()) {
		this.#repo = repo;
	}

	#extrairEValidarFiltros(query = {}) {
		const { dataInicio, dataFim, id_profissional, idProfissional, paciente } = query;
		const parametros = { dataInicio, dataFim, id_profissional, idProfissional, paciente };
		if (Object.values(parametros).some(
			(valor) => valor !== undefined && typeof valor !== "string",
		)) {
			return { erro: "Os filtros devem ser informados como valores únicos." };
		}

		if (
			id_profissional !== undefined
			&& idProfissional !== undefined
			&& id_profissional !== idProfissional
		) {
			return { erro: "Informe apenas um filtro de profissional." };
		}

		const filtros = {
			dataInicio: (dataInicio || "").trim(),
			dataFim: (dataFim || "").trim(),
			id_profissional: (id_profissional || idProfissional || "").trim(),
			paciente: (paciente || "").trim(),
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

		return { filtros };
	}

	async obterRelatorioAvaliacao(req, res) {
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
			console.error("Erro ao gerar relatório de avaliações", error);
			return res.status(500).json({ msg: "Erro interno ao gerar relatório de avaliações." });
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
			const pdf = await gerarRelatorioAvaliacoesPDF({ filtros, estatisticas, listaDetalhada });
			const dataEmissao = new Date().toISOString().slice(0, 10);

			res.setHeader("Content-Type", "application/pdf");
			res.setHeader(
				"Content-Disposition",
				`attachment; filename="relatorio-avaliacoes-${dataEmissao}.pdf"`,
			);
			return res.status(200).send(Buffer.from(pdf));
		} catch (error) {
			console.error("Erro ao exportar PDF do relatório de avaliações", error);
			return res.status(500).json({ msg: "Erro interno ao gerar o PDF do relatório de avaliações." });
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
