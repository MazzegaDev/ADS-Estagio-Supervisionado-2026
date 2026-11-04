import Database from "../database/db.js";

export default class RelatorioFinanceiroRepository {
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
		tipoMovimentacao = "",
		statusFinanceiro = "",
		idPaciente = "",
		idTratamento = "",
		idAtendimento = "",
	} = {}) {
		const filtros = [];
		const valores = [];
		const tipoNormalizado = this.#normalizarTexto(tipoMovimentacao);
		const statusNormalizado = this.#normalizarTexto(statusFinanceiro);

		if (dataInicio) {
			filtros.push("rf.data >= ?");
			valores.push(dataInicio);
		}

		if (dataFim) {
			filtros.push("rf.data < DATE_ADD(?, INTERVAL 1 DAY)");
			valores.push(dataFim);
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

		if (tipoNormalizado === "despesa") {
			filtros.push("1 = 0");
		}

		if (statusNormalizado === "pendente") {
			filtros.push("(rf.pagamento IS NULL OR TRIM(rf.pagamento) = '')");
		} else if (statusNormalizado === "recebido") {
			filtros.push("TRIM(rf.pagamento) <> ''");
		}

		return {
			where: filtros.length ? `WHERE ${filtros.join(" AND ")}` : "",
			valores,
		};
	}

	async obterIndicadores(filtros = {}) {
		const consulta = this.#criarFiltros(filtros);
		const sql = `
			SELECT
				COUNT(*) AS total,
				COALESCE(SUM(rf.valor), 0) AS totalReceitas,
				0 AS totalDespesas,
				COALESCE(SUM(rf.valor), 0) AS saldoPeriodo,
				SUM(CASE WHEN (rf.pagamento IS NULL OR TRIM(rf.pagamento) = '') THEN 1 ELSE 0 END) AS pendentes
			FROM Receita_financeira rf
			LEFT JOIN atendimento a ON a.id = rf.id_atendimento
			LEFT JOIN agendamento ag ON ag.id = a.id_agendamento
			LEFT JOIN Tratamento t ON t.id = a.id_tratamento
			LEFT JOIN paciente p ON p.id = t.id_paciente
			${consulta.where}
		`;

		const [resultado] = await this.#banco.ExecutaComando(sql, consulta.valores);
		return {
			total: Number(resultado?.total ?? 0),
			totalReceitas: Number(resultado?.totalReceitas ?? 0),
			totalDespesas: Number(resultado?.totalDespesas ?? 0),
			saldoPeriodo: Number(resultado?.saldoPeriodo ?? 0),
			pendentes: Number(resultado?.pendentes ?? 0),
		};
	}

	async obterGraficoFinanceiro(filtros = {}) {
		const consulta = this.#criarFiltros(filtros);
		const sql = `
			SELECT
				DATE_FORMAT(rf.data, '%Y-%m-%d') AS periodo,
				COALESCE(SUM(rf.valor), 0) AS receitas,
				0 AS despesas
			FROM Receita_financeira rf
			LEFT JOIN atendimento a ON a.id = rf.id_atendimento
			LEFT JOIN agendamento ag ON ag.id = a.id_agendamento
			LEFT JOIN Tratamento t ON t.id = a.id_tratamento
			LEFT JOIN paciente p ON p.id = t.id_paciente
			${consulta.where}
			GROUP BY DATE_FORMAT(rf.data, '%Y-%m-%d')
			ORDER BY periodo ASC
		`;

		const linhas = await this.#banco.ExecutaComando(sql, consulta.valores);
		return linhas.map((linha) => ({
			periodo: linha.periodo,
			rotulo: linha.periodo.slice(8, 10) + "/" + linha.periodo.slice(5, 7),
			receitas: Number(linha.receitas ?? 0),
			despesas: Number(linha.despesas ?? 0),
		}));
	}

	async obterMovimentacoesPaginadas(filtros = {}, { pagina = 1, limite = 10, ordenarPor = "data", ordem = "desc" } = {}) {
		const consulta = this.#criarFiltros(filtros);
		const paginaInt = Math.max(1, parseInt(pagina, 10) || 1);
		const limiteInt = Math.max(1, Math.min(100, parseInt(limite, 10) || 10));
		const offsetInt = (paginaInt - 1) * limiteInt;
		const direcao = String(ordem).toLowerCase() === "asc" ? "ASC" : "DESC";
		const camposPermitidos = {
			id: `rf.id ${direcao}`,
			data: `rf.data ${direcao}, rf.id ${direcao}`,
			valor: `rf.valor ${direcao}, rf.id ${direcao}`,
			tipo: `rf.pagamento ${direcao}, rf.id ${direcao}`,
			status: `CASE WHEN (rf.pagamento IS NULL OR TRIM(rf.pagamento) = '') THEN 'Pendente' ELSE 'Recebido' END ${direcao}, rf.id ${direcao}`,
			paciente: `p.nome ${direcao}, rf.id ${direcao}`,
		};
		const ordenacaoSql = camposPermitidos[ordenarPor] || `rf.data ${direcao}, rf.id ${direcao}`;

		const sql = `
			SELECT
				rf.id AS mov_id,
				rf.data AS mov_data,
				rf.valor AS mov_valor,
				rf.pagamento AS mov_pagamento,
				CASE
					WHEN (rf.pagamento IS NULL OR TRIM(rf.pagamento) = '') THEN 'Pendente'
					ELSE 'Recebido'
				END AS mov_status,
				a.id AS ate_id,
				p.id AS pac_id,
				p.nome AS pac_nome,
				t.id AS tra_id,
				t.nome AS tra_nome,
				ag.id AS age_id
			FROM Receita_financeira rf
			LEFT JOIN atendimento a ON a.id = rf.id_atendimento
			LEFT JOIN agendamento ag ON ag.id = a.id_agendamento
			LEFT JOIN Tratamento t ON t.id = a.id_tratamento
			LEFT JOIN paciente p ON p.id = t.id_paciente
			${consulta.where}
			ORDER BY ${ordenacaoSql}
			LIMIT ${limiteInt} OFFSET ${offsetInt}
		`;

		const linhas = await this.#banco.ExecutaComando(sql, consulta.valores);
		return linhas.map((linha) => ({
			mov_id: linha.mov_id,
			data: linha.mov_data,
			valor: Number(linha.mov_valor ?? 0),
			tipo: linha.mov_pagamento || "Receita",
			status: linha.mov_status,
			paciente: linha.pac_nome ? { id: linha.pac_id, nome: linha.pac_nome } : null,
			tratamento: linha.tra_nome ? { id: linha.tra_id, nome: linha.tra_nome } : null,
			atendimento: linha.ate_id ? { id: linha.ate_id } : null,
		}));
	}

	async obterTodasMovimentacoes(filtros = {}, { ordenarPor = "data", ordem = "desc" } = {}) {
		const consulta = this.#criarFiltros(filtros);
		const direcao = String(ordem).toLowerCase() === "asc" ? "ASC" : "DESC";
		const camposPermitidos = {
			id: `rf.id ${direcao}`,
			data: `rf.data ${direcao}, rf.id ${direcao}`,
			valor: `rf.valor ${direcao}, rf.id ${direcao}`,
			tipo: `rf.pagamento ${direcao}, rf.id ${direcao}`,
			status: `CASE WHEN (rf.pagamento IS NULL OR TRIM(rf.pagamento) = '') THEN 'Pendente' ELSE 'Recebido' END ${direcao}, rf.id ${direcao}`,
			paciente: `p.nome ${direcao}, rf.id ${direcao}`,
		};
		const ordenacaoSql = camposPermitidos[ordenarPor] || `rf.data ${direcao}, rf.id ${direcao}`;

		const sql = `
			SELECT
				rf.id AS mov_id,
				rf.data AS mov_data,
				rf.valor AS mov_valor,
				rf.pagamento AS mov_pagamento,
				CASE
					WHEN (rf.pagamento IS NULL OR TRIM(rf.pagamento) = '') THEN 'Pendente'
					ELSE 'Recebido'
				END AS mov_status,
				a.id AS ate_id,
				p.id AS pac_id,
				p.nome AS pac_nome,
				t.id AS tra_id,
				t.nome AS tra_nome
			FROM Receita_financeira rf
			LEFT JOIN atendimento a ON a.id = rf.id_atendimento
			LEFT JOIN agendamento ag ON ag.id = a.id_agendamento
			LEFT JOIN Tratamento t ON t.id = a.id_tratamento
			LEFT JOIN paciente p ON p.id = t.id_paciente
			${consulta.where}
			ORDER BY ${ordenacaoSql}
		`;

		const linhas = await this.#banco.ExecutaComando(sql, consulta.valores);
		return linhas.map((linha) => ({
			mov_id: linha.mov_id,
			data: linha.mov_data,
			valor: Number(linha.mov_valor ?? 0),
			tipo: linha.mov_pagamento || "Receita",
			status: linha.mov_status,
			paciente: linha.pac_nome ? { id: linha.pac_id, nome: linha.pac_nome } : null,
			tratamento: linha.tra_nome ? { id: linha.tra_id, nome: linha.tra_nome } : null,
			atendimento: linha.ate_id ? { id: linha.ate_id } : null,
		}));
	}
}
