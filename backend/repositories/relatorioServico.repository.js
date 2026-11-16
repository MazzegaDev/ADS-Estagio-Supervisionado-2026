import Database from "../database/db.js";

export default class RelatorioServicoRepository {
	#banco;

	constructor(banco = new Database()) {
		this.#banco = banco;
	}

	#criarFiltroServico({ busca = "" } = {}) {
		if (!busca) return { where: "", valores: [] };
		return {
			where: "WHERE s.nome LIKE ?",
			valores: [`%${busca}%`],
		};
	}

	#criarFiltroData(alias, { dataInicio = "", dataFim = "" } = {}) {
		const filtros = [];
		const valores = [];
		if (dataInicio) {
			filtros.push(`${alias}.data >= ?`);
			valores.push(dataInicio);
		}
		if (dataFim) {
			filtros.push(`${alias}.data <= ?`);
			valores.push(dataFim);
		}
		return {
			clausula: filtros.length ? ` AND ${filtros.join(" AND ")}` : "",
			valores,
		};
	}

	#criarConsultaDemanda(filtros) {
		const datasAgendamento = this.#criarFiltroData("ag", filtros);
		return {
			sql: `(
				SELECT vinculos.id_servico, COUNT(*) AS total_agendamentos
				FROM (
					SELECT ags.id_servico, ag.id AS id_agendamento
					FROM agendamento_servico ags
					JOIN agendamento ag ON ag.id = ags.id_agendamento
					WHERE ag.status <> 'Cancelado'${datasAgendamento.clausula}
					UNION
					SELECT ts.id_servico, ag.id AS id_agendamento
					FROM tratamento_servico ts
					JOIN agendamento ag ON ag.id_tratamento = ts.id_tratamento
					WHERE ag.status <> 'Cancelado'${datasAgendamento.clausula}
				) vinculos
				GROUP BY vinculos.id_servico
			)`,
			valores: [...datasAgendamento.valores, ...datasAgendamento.valores],
		};
	}

	async gerarEstatisticas(filtros = {}) {
		const filtroServico = this.#criarFiltroServico(filtros);
		const demanda = this.#criarConsultaDemanda(filtros);
		const [totais] = await this.#banco.ExecutaComando(
			`
				SELECT COUNT(*) AS totalServicos, COALESCE(AVG(s.valor), 0) AS valorMedio
				FROM servico s
				${filtroServico.where}
			`,
			filtroServico.valores,
		);
		const [maisDemandado] = await this.#banco.ExecutaComando(
			`
				SELECT s.id AS servicoId, s.nome AS nome, COALESCE(d.total_agendamentos, 0) AS totalAgendamentos
				FROM servico s
				LEFT JOIN ${demanda.sql} d ON d.id_servico = s.id
				${filtroServico.where}
				ORDER BY totalAgendamentos DESC, s.nome ASC
				LIMIT 1
			`,
			[...demanda.valores, ...filtroServico.valores],
		);

		return {
			totalServicos: Number(totais?.totalServicos ?? 0),
			valorMedio: Number(totais?.valorMedio ?? 0),
			servicoMaisDemandado: maisDemandado && Number(maisDemandado.totalAgendamentos) > 0
				? {
					id: maisDemandado.servicoId,
					nome: maisDemandado.nome,
					totalAgendamentos: Number(maisDemandado.totalAgendamentos ?? 0),
				}
				: null,
		};
	}

	async gerarGraficos(filtros = {}) {
		const filtroServico = this.#criarFiltroServico(filtros);
		const demanda = this.#criarConsultaDemanda(filtros);
		const linhas = await this.#banco.ExecutaComando(
			`
				SELECT s.id AS servicoId, s.nome AS nome, COALESCE(d.total_agendamentos, 0) AS totalAgendamentos
				FROM servico s
				LEFT JOIN ${demanda.sql} d ON d.id_servico = s.id
				${filtroServico.where}
				ORDER BY totalAgendamentos DESC, s.nome ASC
			`,
			[...demanda.valores, ...filtroServico.valores],
		);
		return linhas.map((linha) => ({
			id: linha.servicoId,
			nome: linha.nome,
			totalAgendamentos: Number(linha.totalAgendamentos ?? 0),
		}));
	}

	async gerarListaDetalhada(filtros = {}) {
		const filtroServico = this.#criarFiltroServico(filtros);
		const demanda = this.#criarConsultaDemanda(filtros);
		const linhas = await this.#banco.ExecutaComando(
			`
				SELECT
					s.id AS servicoId,
					s.nome AS nome,
					s.duracao AS duracao,
					s.valor AS valor,
					COALESCE(d.total_agendamentos, 0) AS totalAgendamentos
				FROM servico s
				LEFT JOIN ${demanda.sql} d ON d.id_servico = s.id
				${filtroServico.where}
				ORDER BY totalAgendamentos DESC, s.nome ASC
			`,
			[...demanda.valores, ...filtroServico.valores],
		);
		return linhas.map((linha) => ({
			id: linha.servicoId,
			nome: linha.nome,
			duracao: String(linha.duracao || "").slice(0, 5),
			valor: Number(linha.valor ?? 0),
			totalAgendamentos: Number(linha.totalAgendamentos ?? 0),
		}));
	}
}
