import DataBase from "../database/db.js";

export default class AtendimentoRepository {
	#db;

	set db(db) {
		this.#db = db;
	}

	constructor() {
		this.#db = new DataBase();
	}

	async cadastrar(dados) {
		const sql = `
               INSERT INTO atendimento (horarioInicio, data, observacoes, tipo, id_agendamento, status ,id_tratamento, id_avaliacao) values (?, ?, ?, ?, ?, ?, ?, ?)
      `;
		const values = [
			dados.ate_horarioInicio,
			dados.ate_data,
			dados.ate_observacoes,
			dados.ate_tipo,
			dados.age_id,
			dados.ate_status,
			dados.tra_id,
			dados.ava_id || null,
		];

		const result = await this.#db.ExecutaComandoNonQuery(sql, values);

		return result;
	}

	async consultarPorAgendamento(idAgendamento) {
		return await this.#db.ExecutaComando(
			"SELECT id AS ate_id, tipo AS ate_tipo, status AS ate_status FROM atendimento WHERE id_agendamento = ? ORDER BY id ASC",
			[idAgendamento],
		);
	}

	async iniciarAtendimento(dados) {
		let sql = `UPDATE atendimento SET status = ? WHERE id = ?`;
		let values = [dados.ate_status, dados.ate_id];

		if (dados.ate_status === "Iniciado" && dados.ate_horarioInicio) {
			sql = `UPDATE atendimento SET status = ?, horarioInicio = ? WHERE id = ?`;
			values = [dados.ate_status, dados.ate_horarioInicio, dados.ate_id];
		} else if (dados.ate_status === "Concluido" && dados.ate_horarioFim) {
			sql = `UPDATE atendimento SET status = ?, horarioFim = ? WHERE id = ?`;
			values = [dados.ate_status, dados.ate_horarioFim, dados.ate_id];
		}

		const result = await this.#db.ExecutaComandoNonQuery(sql, values);

		return result;
	}

	async consultar(filtros = {}) {
		let sql = `SELECT
               a.id AS ate_id,
               a.horarioInicio AS ate_horarioInicio,
               a.horarioFim AS ate_horarioFim,
               a.tipo AS ate_tipo,
               a.status AS ate_status,
               a.data AS ate_data,
               a.observacoes AS ate_observacoes,

               ag.id AS age_id,
               ag.data AS age_data,
               ag.age_hora AS age_hora,
               ag.status AS age_status,
               ag.observacao AS age_observacao,

               t.id AS tra_id,
               t.nome AS tra_nome,
               t.quantidadeSessoes AS tra_quantidadeSessoes,
               t.valorTotal AS tra_valorTotal,

               p.id AS pac_id,
               p.nome AS pac_nome,

					pro.nome AS profissional_nome,
					a.id_avaliacao AS ava_id,
					av.dataAvaliacao AS ava_dataAvaliacao,
					av.queixa AS ava_queixa,
					av.resultado AS ava_resultado,
					rm.id AS reme_id
            FROM atendimento a

            INNER JOIN agendamento ag
               ON a.id_agendamento = ag.id

            INNER JOIN Tratamento t
               ON a.id_tratamento = t.id

            INNER JOIN paciente p
               ON t.id_paciente = p.id
				INNER JOIN profissional pro
					ON ag.id_profissional = pro.id
				LEFT JOIN avaliacao av
					ON a.id_avaliacao = av.id
				LEFT JOIN Receita_Medica rm
					ON a.id = rm.id_atendimento`;
		const where = [];
		const values = [];

		if (filtros.pacienteId) {
			where.push("(p.id = ? OR t.id_paciente = ? OR ag.id_paciente = ?)");
			values.push(filtros.pacienteId, filtros.pacienteId, filtros.pacienteId);
		}

		if (filtros.status) {
			const statusLimpo = String(filtros.status).trim();
			if (/^conclui?do$/i.test(statusLimpo)) {
				where.push("(a.status = 'Concluido' AND (ag.status IS NULL OR ag.status != 'Cancelado'))");
			} else {
				where.push("a.status = ?");
				values.push(statusLimpo);
			}
		}

		if (where.length > 0) {
			sql += ` WHERE ${where.join(" AND ")}`;
		}

		sql += " ORDER BY ag.data ASC, ag.age_hora ASC, a.id ASC";
		let atendimento = [];

		const rows = await this.#db.ExecutaComando(sql, values);

		for (const row of rows) {
			atendimento.push(this.toMapAtendimentoAgendamentoTratamento(row));
		}

		return atendimento;
	}

	async consultarPorId(id) {
		const sql = `SELECT
               a.id AS ate_id,
               a.horarioInicio AS ate_horarioInicio,
               a.horarioFim AS ate_horarioFim,
               a.tipo AS ate_tipo,
               a.status AS ate_status,
               a.data AS ate_data,
               a.observacoes AS ate_observacoes,

               ag.id AS age_id,
               ag.data AS age_data,
               ag.age_hora AS age_hora,
               ag.status AS age_status,
               ag.observacao AS age_observacao,

               t.id AS tra_id,
               t.nome AS tra_nome,
               t.quantidadeSessoes AS tra_quantidadeSessoes,
               t.valorTotal AS tra_valorTotal,

               p.id AS pac_id,
               p.nome AS pac_nome,

					pro.nome AS profissional_nome,
					a.id_avaliacao AS ava_id,
					av.dataAvaliacao AS ava_dataAvaliacao,
					av.queixa AS ava_queixa,
					av.resultado AS ava_resultado,
					rm.id AS reme_id
            FROM atendimento a

            INNER JOIN agendamento ag
               ON a.id_agendamento = ag.id

            INNER JOIN Tratamento t
               ON a.id_tratamento = t.id

            INNER JOIN paciente p
               ON t.id_paciente = p.id
				INNER JOIN profissional pro
					ON ag.id_profissional = pro.id
				LEFT JOIN avaliacao av
					ON a.id_avaliacao = av.id
				LEFT JOIN Receita_Medica rm
					ON a.id = rm.id_atendimento
            WHERE a.id = ?`;
		const values = [id];

		const rows = await this.#db.ExecutaComando(sql, values);

		if (rows.length > 0) {
			const row = rows[0];

			let atendimento = this.toMapAtendimentoAgendamentoTratamento(row);

			return atendimento;
		}

		return null;
	}

	async consultarTratamentoSerivosPorIdAtendimento(id) {
		const sql = `SELECT
                     t.id AS tra_id,
                     t.nome AS tra_nome,
                     t.quantidadeSessoes AS tra_quantidadeSessoes,
                     t.valorTotal AS tra_valorTotal,

                     s.id AS ser_id,
                     s.nome AS ser_nome,
                     s.duracao AS ser_duracao,
                     ts.valorUnitario AS ser_valorUnitario
                  FROM atendimento a

                  INNER JOIN Tratamento t
                     ON a.id_tratamento = t.id

                  LEFT JOIN tratamento_servico ts
                     ON t.id = ts.id_tratamento

                  LEFT JOIN servico s
                     ON ts.id_servico = s.id

                  WHERE a.id = ?;`;
		const values = [id];

		const rows = await this.#db.ExecutaComando(sql, values);

		if (rows.length === 0) return null;

		const tratamento = {
			tra_id: rows[0]["tra_id"],
			tra_nome: rows[0]["tra_nome"],
			tra_quantidadeSessoes: rows[0]["tra_quantidadeSessoes"],
			tra_valorTotal: rows[0]["tra_valorTotal"],
			servicos: [],
		};

		for (const row of rows) {
			if (row["ser_id"] === null) continue;

			tratamento.servicos.push({
				ser_id: row["ser_id"],
				ser_nome: row["ser_nome"],
				ser_duracao: row["ser_duracao"],
				ser_valorUnitario: row["ser_valorUnitario"],
			});
		}

		return tratamento;
	}

	async atualizar(dados) {
		const sql = `
               UPDATE atendimento
               SET data = ?, observacoes = ?, tipo = ?, id_agendamento = ?, id_tratamento = ?, id_avaliacao = ?
               WHERE id = ?
      `;
		const values = [
			dados.ate_data,
			dados.ate_observacoes,
			dados.ate_tipo,
			dados.age_id,
			dados.tra_id,
			dados.ava_id || null,
			dados.ate_id,
		];

		await this.#db.ExecutaComandoNonQuery(sql, values);

		return true;
	}

	async deletar(id) {
		const sql = `delete from atendimento where id = ?`;

		const values = [id];

		const result = await this.#db.ExecutaComandoNonQuery(sql, values);

		return result;
	}

	toMapAtendimentoAgendamentoTratamento(row) {
		return {
			ate_id: row["ate_id"],
			ate_horarioInicio: row["ate_horarioInicio"],
			ate_horarioFim: row["ate_horarioFim"],
			ate_data: row["ate_data"],
			ate_observacoes: row["ate_observacoes"],
			ate_tipo: row["ate_tipo"],
			ate_status: row["ate_status"],
			reme_id: row["reme_id"] || null,
			possui_receita: Boolean(row["reme_id"]),
			ava_id: row["ava_id"]
				? {
						ava_id: row["ava_id"],
						ava_dataAvaliacao: row["ava_dataAvaliacao"],
						ava_queixa: row["ava_queixa"],
						ava_resultado: row["ava_resultado"],
				  }
				: null,
			age_id: {
				age_id: row["age_id"],
				age_data: row["age_data"],
				age_hora: row["age_hora"],
				age_status: row["age_status"],
				age_observacao: row["age_observacao"],
				profissional_nome: row["profissional_nome"],
			},
			tra_id: {
				tra_id: row["tra_id"],
				tra_nome: row["tra_nome"],
				tra_quantidadeSessoes: row["tra_quantidadeSessoes"],
				tra_valorTotal: row["tra_valorTotal"],
				pac_id: {
					pac_id: row["pac_id"],
					pac_nome: row["pac_nome"],
				},
			},
		};
	}
}
