import RelatorioServicoRepository from "../repositories/relatorioServico.repository.js";
import { gerarRelatorioServicosPDF } from "../utils/gerarRelatorioServicosPDF.js";

export default class RelatorioServicoController {
	#repo;

	constructor(repo = new RelatorioServicoRepository()) {
		this.#repo = repo;
	}

	#validarData(data) {
		if (!data) return true;
		if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
		const convertida = new Date(`${data}T00:00:00.000Z`);
		return !Number.isNaN(convertida.getTime())
			&& convertida.toISOString().slice(0, 10) === data;
	}

	#extrairEValidarFiltros(query = {}) {
		const { dataInicio, dataFim, busca, status } = query;
		const parametros = { dataInicio, dataFim, busca, status };
		if (Object.values(parametros).some(
			(valor) => valor !== undefined && typeof valor !== "string",
		)) {
			return { erro: "Os filtros devem ser informados como valores únicos." };
		}

		if (status?.trim()) {
			return { erro: "O catálogo de serviços não possui filtro de status." };
		}

		const filtros = {
			dataInicio: (dataInicio || "").trim(),
			dataFim: (dataFim || "").trim(),
			busca: (busca || "").trim(),
		};
		if (!this.#validarData(filtros.dataInicio) || !this.#validarData(filtros.dataFim)) {
			return { erro: "As datas devem estar no formato válido AAAA-MM-DD." };
		}
		if (filtros.dataInicio && filtros.dataFim && filtros.dataInicio > filtros.dataFim) {
			return { erro: "A data inicial não pode ser posterior à data final." };
		}
		if (filtros.busca.length > 100) {
			return { erro: "A busca por serviço deve ter até 100 caracteres." };
		}

		return { filtros };
	}

	async obterRelatorioServicos(req, res) {
		try {
			const validacao = this.#extrairEValidarFiltros(req.query || {});
			if (validacao.erro) return res.status(400).json({ msg: validacao.erro });

			const { filtros } = validacao;
			const [estatisticas, graficos, listaDetalhada] = await Promise.all([
				this.#repo.gerarEstatisticas(filtros),
				this.#repo.gerarGraficos(filtros),
				this.#repo.gerarListaDetalhada(filtros),
			]);
			return res.status(200).json({ estatisticas, graficos, listaDetalhada });
		} catch (error) {
			console.error("Erro ao gerar relatório de serviços", error);
			return res.status(500).json({ msg: "Erro interno ao gerar relatório de serviços." });
		}
	}

	async exportarPdf(req, res) {
		try {
			const validacao = this.#extrairEValidarFiltros(req.query || {});
			if (validacao.erro) return res.status(400).json({ msg: validacao.erro });

			const { filtros } = validacao;
			const [estatisticas, graficos, listaDetalhada] = await Promise.all([
				this.#repo.gerarEstatisticas(filtros),
				this.#repo.gerarGraficos(filtros),
				this.#repo.gerarListaDetalhada(filtros),
			]);
			const pdf = await gerarRelatorioServicosPDF({ filtros, estatisticas, graficos, listaDetalhada });
			const dataEmissao = new Date().toISOString().slice(0, 10);
			res.setHeader("Content-Type", "application/pdf");
			res.setHeader(
				"Content-Disposition",
				`attachment; filename="relatorio-servicos-${dataEmissao}.pdf"`,
			);
			return res.status(200).send(Buffer.from(pdf));
		} catch (error) {
			console.error("Erro ao exportar PDF do relatório de serviços", error);
			return res.status(500).json({ msg: "Erro interno ao gerar o PDF do relatório de serviços." });
		}
	}
}
