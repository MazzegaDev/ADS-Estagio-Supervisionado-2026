import Database from "../database/db.js";

export default class RelatorioInsumoRepository {
	#banco;

	constructor(banco = new Database()) {
		this.#banco = banco;
	}

	#normalizarTexto(texto) {
		return String(texto || "")
			.trim()
			.normalize("NFD")
			.replace(/[\u0300-\u036f]/g, "")
			.toLowerCase();
	}

	#criarFiltros({
		dataInicio = "",
		dataFim = "",
		idInsumo = "",
		idPaciente = "",
		idTratamento = "",
		idAtendimento = "",
	} = {}) {
		const filtros = [];
		const valores = [];

		if (dataInicio) {
			filtros.push("a.data >= ?");
			valores.push(dataInicio);
		}

		if (dataFim) {
			filtros.push("a.data < DATE_ADD(?, INTERVAL 1 DAY)");
			valores.push(dataFim);
		}

		if (idInsumo) {
			filtros.push("i.id = ?");
			valores.push(idInsumo);
		}

		if (idPaciente) {
			filtros.push("p.id = ?");
			valores.push(idPaciente);
		}

		if (idTratamento) {
			filtros.push("t.id = ?");
			valores.push(idTratamento);
		}

		if (idAtendimento) {
			filtros.push("a.id = ?");
			valores.push(idAtendimento);
		}

		return {
			where: filtros.length ? `WHERE ${filtros.join(" AND ")}` : "",
			valores,
		};
	}

	async obterIndicadores(filtros = {}) {
		const consulta = this.#criarFiltros(filtros);
		const whereSubquery = consulta.where
			? consulta.where
					.replace(/a\.data/g, "a2.data")
					.replace(/p\.id/g, "p2.id")
					.replace(/t\.id/g, "t2.id")
					.replace(/i\.id/g, "i2.id")
			: "";

		const sql = `
			SELECT
				COUNT(DISTINCT i.id) AS totalInsumos,
				COALESCE(SUM(si.unidades), 0) AS totalUnidades,
				COUNT(DISTINCT a.id) AS atendimentosComInsumos,
				(
					SELECT i2.nome
					FROM Insumos i2
					LEFT JOIN ServicoInsumo si2 ON si2.id_insumo = i2.id
					LEFT JOIN servico s2 ON s2.id = si2.id_servico
					LEFT JOIN agendamento_servico ags2 ON ags2.id_servico = s2.id
					LEFT JOIN agendamento ag2 ON ag2.id = ags2.id_agendamento
					LEFT JOIN atendimento a2 ON a2.id_agendamento = ag2.id
					LEFT JOIN Tratamento t2 ON t2.id = a2.id_tratamento
					LEFT JOIN paciente p2 ON p2.id = t2.id_paciente
					${whereSubquery ? `WHERE ${whereSubquery.replace(/^WHERE /, "")}` : ""}
					GROUP BY i2.id
					ORDER BY SUM(COALESCE(si2.unidades, 0)) DESC, i2.nome ASC
					LIMIT 1
				) AS insumoMaisUtilizado
			FROM Insumos i
			LEFT JOIN ServicoInsumo si ON si.id_insumo = i.id
			LEFT JOIN servico s ON s.id = si.id_servico
			LEFT JOIN agendamento_servico ags ON ags.id_servico = s.id
			LEFT JOIN agendamento ag ON ag.id = ags.id_agendamento
			LEFT JOIN atendimento a ON a.id_agendamento = ag.id
			LEFT JOIN Tratamento t ON t.id = a.id_tratamento
			LEFT JOIN paciente p ON p.id = t.id_paciente
			${consulta.where}
		`;

		const valores = whereSubquery
			? [...consulta.valores, ...consulta.valores]
			: consulta.valores;
		const [resultado] = await this.#banco.ExecutaComando(sql, valores);
		return {
			totalInsumos: Number(resultado?.totalInsumos ?? 0),
			totalUnidadesUtilizadas: Number(resultado?.totalUnidades ?? 0),
			atendimentosComInsumos: Number(resultado?.atendimentosComInsumos ?? 0),
			insumoMaisUtilizado: resultado?.insumoMaisUtilizado || "Nenhum",
		};
	}

	async obterGraficoUtilizacao(filtros = {}) {
		const consulta = this.#criarFiltros(filtros);
		const sql = `
			SELECT
				DATE_FORMAT(a.data, '%Y-%m-%d') AS periodo,
				COALESCE(SUM(si.unidades), 0) AS total
			FROM Insumos i
			LEFT JOIN ServicoInsumo si ON si.id_insumo = i.id
			LEFT JOIN servico s ON s.id = si.id_servico
			LEFT JOIN agendamento_servico ags ON ags.id_servico = s.id
			LEFT JOIN agendamento ag ON ag.id = ags.id_agendamento
			LEFT JOIN atendimento a ON a.id_agendamento = ag.id
			LEFT JOIN Tratamento t ON t.id = a.id_tratamento
			LEFT JOIN paciente p ON p.id = t.id_paciente
			WHERE a.data IS NOT NULL
			${consulta.where ? `AND ${consulta.where.replace(/^WHERE /, "")}` : ""}
			GROUP BY DATE_FORMAT(a.data, '%Y-%m-%d')
			ORDER BY periodo ASC
		`;

		const linhas = await this.#banco.ExecutaComando(sql, consulta.valores);
		return linhas.map((linha) => ({
			periodo: linha.periodo,
			rotulo: linha.periodo.slice(8, 10) + "/" + linha.periodo.slice(5, 7),
			total: Number(linha.total ?? 0),
		}));
	}

	async obterInsumosPaginados(filtros = {}, { pagina = 1, limite = 10, ordenarPor = "data", ordem = "desc" } = {}) {
		const consulta = this.#criarFiltros(filtros);
		const paginaInt = Math.max(1, parseInt(pagina, 10) || 1);
		const limiteInt = Math.max(1, Math.min(100, parseInt(limite, 10) || 10));
		const offsetInt = (paginaInt - 1) * limiteInt;
		const direcao = String(ordem).toLowerCase() === "asc" ? "ASC" : "DESC";
		const camposPermitidos = {
			insumo: `i.nome ${direcao}, a.data ${direcao}`,
			quantidade: `si.unidades ${direcao}, i.nome ASC`,
			paciente: `p.nome ${direcao}, i.nome ASC`,
			atendimento: `a.id ${direcao}, i.nome ASC`,
			data: `a.data ${direcao}, i.nome ASC`,
		};
		const ordenacaoSql = camposPermitidos[ordenarPor] || `a.data ${direcao}, i.nome ASC`;

		const sql = `
			SELECT
				i.id AS ins_id,
				i.nome AS ins_nome,
				si.unidades AS ins_quantidade,
				p.id AS pac_id,
				p.nome AS pac_nome,
				t.id AS tra_id,
				t.nome AS tra_nome,
				a.id AS ate_id,
				a.data AS ate_data,
				ag.id AS age_id
			FROM Insumos i
			LEFT JOIN ServicoInsumo si ON si.id_insumo = i.id
			LEFT JOIN servico s ON s.id = si.id_servico
			LEFT JOIN agendamento_servico ags ON ags.id_servico = s.id
			LEFT JOIN agendamento ag ON ag.id = ags.id_agendamento
			LEFT JOIN atendimento a ON a.id_agendamento = ag.id
			LEFT JOIN Tratamento t ON t.id = a.id_tratamento
			LEFT JOIN paciente p ON p.id = t.id_paciente
			${consulta.where}
			ORDER BY ${ordenacaoSql}
			LIMIT ${limiteInt} OFFSET ${offsetInt}
		`;

		const linhas = await this.#banco.ExecutaComando(sql, consulta.valores);
		return linhas.map((linha) => ({
			insumo: { id: linha.ins_id, nome: linha.ins_nome },
			quantidadeUtilizada: Number(linha.ins_quantidade ?? 0),
			paciente: linha.pac_nome ? { id: linha.pac_id, nome: linha.pac_nome } : null,
			tratamento: linha.tra_nome ? { id: linha.tra_id, nome: linha.tra_nome } : null,
			atendimento: linha.ate_id ? { id: linha.ate_id } : null,
			dataUtilizacao: linha.ate_data,
		}));
	}

	async obterTodosInsumos(filtros = {}, { ordenarPor = "data", ordem = "desc" } = {}) {
		const consulta = this.#criarFiltros(filtros);
		const direcao = String(ordem).toLowerCase() === "asc" ? "ASC" : "DESC";
		const camposPermitidos = {
			insumo: `i.nome ${direcao}, a.data ${direcao}`,
			quantidade: `si.unidades ${direcao}, i.nome ASC`,
			paciente: `p.nome ${direcao}, i.nome ASC`,
			atendimento: `a.id ${direcao}, i.nome ASC`,
			data: `a.data ${direcao}, i.nome ASC`,
		};
		const ordenacaoSql = camposPermitidos[ordenarPor] || `a.data ${direcao}, i.nome ASC`;

		const sql = `
			SELECT
				i.id AS ins_id,
				i.nome AS ins_nome,
				si.unidades AS ins_quantidade,
				p.id AS pac_id,
				p.nome AS pac_nome,
				t.id AS tra_id,
				t.nome AS tra_nome,
				a.id AS ate_id,
				a.data AS ate_data,
				ag.id AS age_id
			FROM Insumos i
			LEFT JOIN ServicoInsumo si ON si.id_insumo = i.id
			LEFT JOIN servico s ON s.id = si.id_servico
			LEFT JOIN agendamento_servico ags ON ags.id_servico = s.id
			LEFT JOIN agendamento ag ON ag.id = ags.id_agendamento
			LEFT JOIN atendimento a ON a.id_agendamento = ag.id
			LEFT JOIN Tratamento t ON t.id = a.id_tratamento
			LEFT JOIN paciente p ON p.id = t.id_paciente
			${consulta.where}
			ORDER BY ${ordenacaoSql}
		`;

		const linhas = await this.#banco.ExecutaComando(sql, consulta.valores);
		return linhas.map((linha) => ({
			insumo: { id: linha.ins_id, nome: linha.ins_nome },
			quantidadeUtilizada: Number(linha.ins_quantidade ?? 0),
			paciente: linha.pac_nome ? { id: linha.pac_id, nome: linha.pac_nome } : null,
			tratamento: linha.tra_nome ? { id: linha.tra_id, nome: linha.tra_nome } : null,
			atendimento: linha.ate_id ? { id: linha.ate_id } : null,
			dataUtilizacao: linha.ate_data,
		}));
	}
}
