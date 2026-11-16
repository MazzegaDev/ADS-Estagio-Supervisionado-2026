import RelatorioAvaliacaoRepository from "../repositories/relatorioAvaliacao.repository.js";

export default class RelatorioAvaliacaoController {
	#repo;

	constructor(repo = new RelatorioAvaliacaoRepository()) {
		this.#repo = repo;
	}

	async obterRelatorioAvaliacao(req, res) {
		try {
			const query = req.query ?? {};
			const { dataInicio, dataFim, id_profissional, idProfissional, paciente } = query;
			const parametros = { dataInicio, dataFim, id_profissional, idProfissional, paciente };
			if (Object.values(parametros).some(
				(valor) => valor !== undefined && typeof valor !== "string",
			)) {
				return res.status(400).json({ msg: "Os filtros devem ser informados como valores únicos." });
			}

			if (
				id_profissional !== undefined
				&& idProfissional !== undefined
				&& id_profissional !== idProfissional
			) {
				return res.status(400).json({ msg: "Informe apenas um filtro de profissional." });
			}

			const filtros = {
				dataInicio: (dataInicio || "").trim(),
				dataFim: (dataFim || "").trim(),
				id_profissional: (id_profissional || idProfissional || "").trim(),
				paciente: (paciente || "").trim(),
			};

			if (!this.#validarData(filtros.dataInicio) || !this.#validarData(filtros.dataFim)) {
				return res.status(400).json({ msg: "As datas devem estar no formato válido AAAA-MM-DD." });
			}

			if (filtros.dataInicio && filtros.dataFim && filtros.dataInicio > filtros.dataFim) {
				return res.status(400).json({ msg: "A data inicial não pode ser posterior à data final." });
			}

			if (
				filtros.id_profissional
				&& (!/^[1-9]\d*$/.test(filtros.id_profissional)
					|| !Number.isSafeInteger(Number(filtros.id_profissional)))
			) {
				return res.status(400).json({ msg: "O profissional informado não é válido." });
			}

			if (filtros.paciente.length > 100) {
				return res.status(400).json({ msg: "A busca por paciente deve ter até 100 caracteres." });
			}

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

	#validarData(data) {
		if (!data) return true;
		if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
		const convertida = new Date(`${data}T00:00:00.000Z`);
		return !Number.isNaN(convertida.getTime())
			&& convertida.toISOString().slice(0, 10) === data;
	}
}
