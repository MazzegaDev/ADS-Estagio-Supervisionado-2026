import AgendamentoEntity from "../entities/agendamento.entity.js";
import TratamentoEntity from "../entities/tratamento.entity.js";
import AtendimentoEntity from "../entities/atendimento.entity.js";
import DataBase from "../database/db.js";
import PacienteEntity from "../entities/paciente.entity.js";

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
               INSERT INTO atendimento (horarioInicio, observacoes, tipo, id_agendamento, id_tratamento) values (?, ?, ?, ?, ?)
      `;
		const values = [
			dados.ate_horarioInicio,
			dados.ate_observacoes,
			dados.ate_tipo,
			dados.age_id,
			dados.tra_id,
		];

		const result = await this.#db.ExecutaComandoNonQuery(sql, values);

		return result;
	}

	async consultar() {
		const sql = `SELECT
               a.id AS ate_id,
               a.horarioInicio AS ate_horarioInicio,
               a.horarioFim AS ate_horarioFim,
               a.tipo AS ate_tipo,

               ag.id AS age_id,
               ag.data AS age_data,
               ag.status AS age_status,
               ag.observacao AS age_observacao,

               t.id AS tra_id,
               t.nome AS tra_nome,
               t.quantidadeSessoes AS tra_quantidadeSessoes,
               t.valorTotal AS tra_valorTotal,

               p.id AS pac_id,
               p.nome AS pac_nome
            FROM atendimento a

            INNER JOIN agendamento ag
               ON a.id_agendamento = ag.id

            INNER JOIN Tratamento t
               ON a.id_tratamento = t.id

            INNER JOIN paciente p
               ON t.id_paciente = p.id`;
		let atendimento = [];

		const rows = await this.#db.ExecutaComando(sql);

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

               ag.id AS age_id,
               ag.data AS age_data,
               ag.status AS age_status,
               ag.observacao AS age_observacao,

               t.id AS tra_id,
               t.nome AS tra_nome,
               t.quantidadeSessoes AS tra_quantidadeSessoes,
               t.valorTotal AS tra_valorTotal,

               p.id AS pac_id,
               p.nome AS pac_nome
            FROM atendimento a

            INNER JOIN agendamento ag
               ON a.id_agendamento = ag.id

            INNER JOIN Tratamento t
               ON a.id_tratamento = t.id

            INNER JOIN paciente p
               ON t.id_paciente = p.id
            WHERE a.id = ?`;
		const values = [id];

		const rows = await this.#db.ExecutaComando(sql, values);

		if (rows.lenght > 0) {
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

                  INNER JOIN tratamento t
                     ON a.id_tratamento = t.id

                  INNER JOIN tratamento_servico ts
                     ON t.id = ts.id_tratamento

                  INNER JOIN servico s
                     ON ts.id_servico = s.id

                  WHERE a.id = ?;`;
		const values = [id];

		const rows = await this.#db.ExecutaComando(sql, values);

		const tratamento = this.toMapTratamentoServicos(rows[0]);

		for (let i = 1; i < rows.length; i++) {
			tratamento.servicos.push({
				ser_id: rows[i]["ser_id"],
				ser_nome: rows[i]["ser_nome"],
				ser_duracao: rows[i]["ser_duracao"],
				ser_valorUnitario: rows[i]["ser_valorUnitario"],
			});
		}

		return tratamento;
	}

	async atualizar(dados) {
		const sql = `
               update atendimento set horarioInicio = ?, observacoes = ?, tipo = ?, id_agendamento = ?, id_tratamento = ? where id = ? values (?, ?, ?, ?, ?, ?)
      `;
		const values = [
			dados.ate_horarioInicio,
			dados.ate_observacoes,
			dados.ate_tipo,
			dados.age_id,
			dados.tra_id,
         dados.ate_id
		];

      const result = await this.#db.ExecutaComandoNonQuery(sql, values);

      return result;
	}

   async deletar(id){
      const sql = `delete from atendimento where id = ?`;

      const values = [id];

      const result = await this.#db.ExecutaComandoNonQuery(sql, values);

      return result;
      
   }

	toMapAtendimentoAgendamentoTratamento(row) {
		let atendimento = new AtendimentoEntity();
		atendimento.ate_id = row["ate_id"];
		atendimento.ate_horarioInicio = row["ate_horarioInicio"];
		atendimento.ate_horarioFim = row["ate_horarioFim"];
		atendimento.ate_tipo = row["ate_tipo"];

		atendimento.age_id = new AgendamentoEntity();
		atendimento.age_id.age_id = row["age_id"];
		atendimento.age_id.age_data = row["age_data"];
		atendimento.age_id.age_status = row["age_status"];
		atendimento.age_id.age_observacao = row["age_observacao"];

		atendimento.tra_id = new TratamentoEntity();
		atendimento.tra_id.tra_id = row["tra_id"];
		atendimento.tra_id.tra_nome = row["tra_nome"];
		atendimento.tra_id.tra_quantidadeSessoes = row["tra_quantidadeSessoes"];
		atendimento.tra_id.tra_valorTotal = row["tra_valorTotal"];

		atendimento.tra_id.pac_id = new PacienteEntity();
		atendimento.tra_id.pac_id.pac_id = row["pac_id"];
		atendimento.tra_id.pac_id.pac_nome = row["pac_nome"];

		return atendimento;
	}

	toMapTratamentoServicos(row) {
		let tratamento = new TratamentoEntity();

		tratamento.tra_id = row["tra_id"];
		tratamento.tra_nome = row["tra_nome"];
		tratamento.tra_quantidadeSessoes = row["tra_quantidadeSessoes"];
		tratamento.tra_valorTotal = row["tra_valorTotal"];

		tratamento.servicos = [];

		tratamento.servicos.push({
			ser_id: row["ser_id"],
			ser_nome: row["ser_nome"],
			ser_duracao: row["ser_duracao"],
			ser_valorUnitario: row["ser_valorUnitario"],
		});

		return tratamento;
	}
}
