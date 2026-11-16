import Database from "../database/db.js";

export default class RelatorioFinanceiroRepository {
	#banco;

	constructor(banco = new Database()) {
		this.#banco = banco;
	}

	#criarFiltros({
		dataInicio = "",
		dataFim = "",
		tipoMovimentacao = "",
		formaPagamento = "",
		idPaciente = "",
		idTratamento = "",
		idServico = "",
		idAtendimento = "",
	} = {}) {
		const filtros = [];
		const valores = [];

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

		if (idServico) {
			filtros.push(`EXISTS (
				SELECT 1
				FROM agendamento_servico ags
				WHERE ags.id_agendamento = ag.id AND ags.id_servico = ?
			)`);
			valores.push(idServico);
		}

		if (idAtendimento) {
			filtros.push("a.id = ?");
			valores.push(idAtendimento);
		}

		if (formaPagamento) {
			filtros.push("rf.pagamento = ?");
			valores.push(formaPagamento);
		}

		if (String(tipoMovimentacao).toLowerCase() === "despesa") {
			filtros.push("1 = 0");
		}

		return {
			where: filtros.length ? `WHERE ${filtros.join(" AND ")}` : "",
			valores,
		};
	}

	#joins = `
		FROM Receita_financeira rf
		LEFT JOIN atendimento a ON a.id = rf.id_atendimento
		LEFT JOIN agendamento ag ON ag.id = a.id_agendamento
		LEFT JOIN Tratamento t ON t.id = a.id_tratamento
		LEFT JOIN paciente p ON p.id = COALESCE(t.id_paciente, ag.id_paciente)
	`;

	#montarMovimentacao(linha) {
		return {
			mov_id: linha.mov_id,
			data: linha.mov_data,
			valor: Number(linha.mov_valor ?? 0),
			tipo: "Receita",
			formaPagamento: linha.mov_pagamento,
			status: "Registrada",
			paciente: linha.pac_nome ? { id: linha.pac_id, nome: linha.pac_nome } : null,
			tratamento: linha.tra_nome ? { id: linha.tra_id, nome: linha.tra_nome } : null,
			atendimento: linha.ate_id ? { id: linha.ate_id } : null,
		};
	}

	#preencherMeses(linhas, filtros) {
		if (!linhas.length) return [];

		const valoresPorMes = new Map(linhas.map((linha) => [
			String(linha.periodo).slice(0, 7),
			Number(linha.receitas ?? 0),
		]));
		const mesInicial = filtros.dataInicio
			? filtros.dataInicio.slice(0, 7)
			: String(linhas[0].periodo).slice(0, 7);
		const mesFinal = filtros.dataFim
			? filtros.dataFim.slice(0, 7)
			: String(linhas[linhas.length - 1].periodo).slice(0, 7);
		const [anoInicio, numeroMesInicio] = mesInicial.split("-").map(Number);
		const [anoFim, numeroMesFim] = mesFinal.split("-").map(Number);
		const meses = [];

		for (let cursor = new Date(Date.UTC(anoInicio, numeroMesInicio - 1, 1));
			cursor <= new Date(Date.UTC(anoFim, numeroMesFim - 1, 1));
			cursor.setUTCMonth(cursor.getUTCMonth() + 1)) {
			const ano = cursor.getUTCFullYear();
			const mes = String(cursor.getUTCMonth() + 1).padStart(2, "0");
			const chave = `${ano}-${mes}`;
			meses.push({
				periodo: `${chave}-01`,
				rotulo: `${mes}/${ano}`,
				receitas: valoresPorMes.get(chave) ?? 0,
				despesas: null,
			});
		}

		return meses;
	}

	async obterIndicadores(filtros = {}) {
		const consulta = this.#criarFiltros(filtros);
		const sql = `
			SELECT
				COUNT(*) AS total,
				ROUND(COALESCE(SUM(rf.valor), 0), 2) AS totalReceitas,
				COUNT(DISTINCT a.id) AS totalAtendimentos,
				COUNT(DISTINCT p.id) AS totalPacientes
			${this.#joins}
			${consulta.where}
		`;

		const [resultado] = await this.#banco.ExecutaComando(sql, consulta.valores);
		const totalReceitas = Number(resultado?.totalReceitas ?? 0);
		const totalAtendimentos = Number(resultado?.totalAtendimentos ?? 0);
		const totalPacientes = Number(resultado?.totalPacientes ?? 0);

		return {
			total: Number(resultado?.total ?? 0),
			totalReceitas,
			totalDespesas: null,
			saldoPeriodo: null,
			pendentes: null,
			totalAtendimentos,
			totalPacientes,
			ticketMedioAtendimento: totalAtendimentos ? Number((totalReceitas / totalAtendimentos).toFixed(2)) : null,
			ticketMedioPaciente: totalPacientes ? Number((totalReceitas / totalPacientes).toFixed(2)) : null,
		};
	}

	async obterGraficoFinanceiro(filtros = {}) {
		const consulta = this.#criarFiltros(filtros);
		const sql = `
			SELECT
				DATE_FORMAT(rf.data, '%Y-%m-01') AS periodo,
				ROUND(COALESCE(SUM(rf.valor), 0), 2) AS receitas
			${this.#joins}
			${consulta.where}
			GROUP BY DATE_FORMAT(rf.data, '%Y-%m-01')
			ORDER BY periodo ASC
		`;

		const linhas = await this.#banco.ExecutaComando(sql, consulta.valores);
		return this.#preencherMeses(linhas, filtros);
	}

	async obterReceitasPorTratamento(filtros = {}) {
		const consulta = this.#criarFiltros(filtros);
		const sql = `
			SELECT
				t.id AS tra_id,
				t.nome AS tra_nome,
				ROUND(COALESCE(SUM(rf.valor), 0), 2) AS totalReceitas,
				COUNT(DISTINCT a.id) AS totalAtendimentos,
				COUNT(DISTINCT p.id) AS totalPacientes
			${this.#joins}
			${consulta.where}
			GROUP BY t.id, t.nome
			ORDER BY totalReceitas DESC, t.nome ASC
		`;

		const linhas = await this.#banco.ExecutaComando(sql, consulta.valores);
		return linhas.map((linha) => {
			const totalReceitas = Number(linha.totalReceitas ?? 0);
			const totalAtendimentos = Number(linha.totalAtendimentos ?? 0);
			return {
				id: linha.tra_id,
				nome: linha.tra_nome,
				totalReceitas,
				totalAtendimentos,
				totalPacientes: Number(linha.totalPacientes ?? 0),
				ticketMedioAtendimento: totalAtendimentos ? Number((totalReceitas / totalAtendimentos).toFixed(2)) : null,
			};
		});
	}

	async obterReceitasPorPaciente(filtros = {}) {
		const consulta = this.#criarFiltros(filtros);
		const sql = `
			SELECT
				p.id AS pac_id,
				p.nome AS pac_nome,
				ROUND(COALESCE(SUM(rf.valor), 0), 2) AS totalReceitas,
				COUNT(DISTINCT a.id) AS totalAtendimentos,
				COUNT(*) AS totalMovimentacoes
			${this.#joins}
			${consulta.where}
			GROUP BY p.id, p.nome
			ORDER BY totalReceitas DESC, p.nome ASC
		`;

		const linhas = await this.#banco.ExecutaComando(sql, consulta.valores);
		return linhas.map((linha) => {
			const totalReceitas = Number(linha.totalReceitas ?? 0);
			const totalAtendimentos = Number(linha.totalAtendimentos ?? 0);
			return {
				id: linha.pac_id,
				nome: linha.pac_nome,
				totalReceitas,
				totalAtendimentos,
				totalMovimentacoes: Number(linha.totalMovimentacoes ?? 0),
				ticketMedioAtendimento: totalAtendimentos ? Number((totalReceitas / totalAtendimentos).toFixed(2)) : null,
			};
		});
	}

	async obterReceitasPorFormaPagamento(filtros = {}) {
		const consulta = this.#criarFiltros(filtros);
		const sql = `
			SELECT
				rf.pagamento AS formaPagamento,
				ROUND(COALESCE(SUM(rf.valor), 0), 2) AS totalReceitas,
				COUNT(*) AS totalMovimentacoes
			${this.#joins}
			${consulta.where}
			GROUP BY rf.pagamento
			ORDER BY totalReceitas DESC, rf.pagamento ASC
		`;

		const linhas = await this.#banco.ExecutaComando(sql, consulta.valores);
		const total = linhas.reduce((soma, linha) => soma + Number(linha.totalReceitas ?? 0), 0);
		return linhas.map((linha) => {
			const totalReceitas = Number(linha.totalReceitas ?? 0);
			return {
				formaPagamento: linha.formaPagamento,
				totalReceitas,
				totalMovimentacoes: Number(linha.totalMovimentacoes ?? 0),
				participacao: total ? Number(((totalReceitas / total) * 100).toFixed(2)) : 0,
			};
		});
	}

	async obterOpcoesFiltros() {
		const [formasPagamento, pacientes, tratamentos, servicos, atendimentos] = await Promise.all([
			this.#banco.ExecutaComando(`
				SELECT DISTINCT pagamento AS valor
				FROM Receita_financeira
				WHERE TRIM(pagamento) <> ''
				ORDER BY pagamento
			`),
			this.#banco.ExecutaComando(`
				SELECT DISTINCT p.id, p.nome
				${this.#joins}
				WHERE p.id IS NOT NULL
				ORDER BY p.nome
			`),
			this.#banco.ExecutaComando(`
				SELECT DISTINCT t.id, t.nome
				${this.#joins}
				WHERE t.id IS NOT NULL
				ORDER BY t.nome
			`),
			this.#banco.ExecutaComando(`
				SELECT DISTINCT s.id, s.nome
				FROM Receita_financeira rf
				INNER JOIN atendimento a ON a.id = rf.id_atendimento
				INNER JOIN agendamento ag ON ag.id = a.id_agendamento
				INNER JOIN agendamento_servico ags ON ags.id_agendamento = ag.id
				INNER JOIN servico s ON s.id = ags.id_servico
				ORDER BY s.nome
			`),
			this.#banco.ExecutaComando(`
				SELECT DISTINCT a.id, a.data, p.nome AS paciente
				${this.#joins}
				WHERE a.id IS NOT NULL
				ORDER BY a.data DESC, a.id DESC
			`),
		]);

		return {
			formasPagamento: formasPagamento.map((linha) => linha.valor),
			pacientes: pacientes.map((linha) => ({ id: linha.id, nome: linha.nome })),
			tratamentos: tratamentos.map((linha) => ({ id: linha.id, nome: linha.nome })),
			servicos: servicos.map((linha) => ({ id: linha.id, nome: linha.nome })),
			atendimentos: atendimentos.map((linha) => ({
				id: linha.id,
				data: linha.data,
				paciente: linha.paciente,
			})),
		};
	}

	async obterMovimentacoesPaginadas(
		filtros = {},
		{ pagina = 1, limite = 10, ordenarPor = "data", ordem = "desc" } = {},
	) {
		const consulta = this.#criarFiltros(filtros);
		const paginaInt = Math.max(1, parseInt(pagina, 10) || 1);
		const limiteInt = Math.max(1, Math.min(100, parseInt(limite, 10) || 10));
		const offsetInt = (paginaInt - 1) * limiteInt;
		const direcao = String(ordem).toLowerCase() === "asc" ? "ASC" : "DESC";
		const camposPermitidos = {
			id: `rf.id ${direcao}`,
			data: `rf.data ${direcao}, rf.id ${direcao}`,
			valor: `rf.valor ${direcao}, rf.id ${direcao}`,
			formaPagamento: `rf.pagamento ${direcao}, rf.id ${direcao}`,
			paciente: `p.nome ${direcao}, rf.id ${direcao}`,
			tratamento: `t.nome ${direcao}, rf.id ${direcao}`,
		};
		const ordenacaoSql = camposPermitidos[ordenarPor] || `rf.data ${direcao}, rf.id ${direcao}`;
		const sql = `
			SELECT
				rf.id AS mov_id,
				rf.data AS mov_data,
				rf.valor AS mov_valor,
				rf.pagamento AS mov_pagamento,
				a.id AS ate_id,
				p.id AS pac_id,
				p.nome AS pac_nome,
				t.id AS tra_id,
				t.nome AS tra_nome
			${this.#joins}
			${consulta.where}
			ORDER BY ${ordenacaoSql}
			LIMIT ${limiteInt} OFFSET ${offsetInt}
		`;

		const linhas = await this.#banco.ExecutaComando(sql, consulta.valores);
		return linhas.map((linha) => this.#montarMovimentacao(linha));
	}

	async obterTodasMovimentacoes(filtros = {}, { ordenarPor = "data", ordem = "desc" } = {}) {
		const consulta = this.#criarFiltros(filtros);
		const direcao = String(ordem).toLowerCase() === "asc" ? "ASC" : "DESC";
		const camposPermitidos = {
			id: `rf.id ${direcao}`,
			data: `rf.data ${direcao}, rf.id ${direcao}`,
			valor: `rf.valor ${direcao}, rf.id ${direcao}`,
			formaPagamento: `rf.pagamento ${direcao}, rf.id ${direcao}`,
			paciente: `p.nome ${direcao}, rf.id ${direcao}`,
			tratamento: `t.nome ${direcao}, rf.id ${direcao}`,
		};
		const ordenacaoSql = camposPermitidos[ordenarPor] || `rf.data ${direcao}, rf.id ${direcao}`;
		const sql = `
			SELECT
				rf.id AS mov_id,
				rf.data AS mov_data,
				rf.valor AS mov_valor,
				rf.pagamento AS mov_pagamento,
				a.id AS ate_id,
				p.id AS pac_id,
				p.nome AS pac_nome,
				t.id AS tra_id,
				t.nome AS tra_nome
			${this.#joins}
			${consulta.where}
			ORDER BY ${ordenacaoSql}
		`;

		const linhas = await this.#banco.ExecutaComando(sql, consulta.valores);
		return linhas.map((linha) => this.#montarMovimentacao(linha));
	}
}
