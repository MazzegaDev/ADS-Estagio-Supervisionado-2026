import TratamentoEntity from "../entities/tratamento.entity.js";
import ServicoEntity from "../entities/servico.entity.js";
import PacienteEntity from "../entities/paciente.entity.js";
import DataBase from "../database/db.js";

export default class TratamentoRepository {
	#db;

	set db(db) {
		this.#db = db;
	}
	constructor() {
		this.#db = new DataBase();
	}

	async consultar() {
		const sql = `
         SELECT Tratamento.id as tra_id,
                Tratamento.nome as tra_nome,
                Tratamento.resultado as tra_resultado,
                Tratamento.quantidadeSessoes as tra_quantidadeSessoes,
                Tratamento.valorTotal as tra_valorTotal,

                paciente.id as pac_id,
                paciente.nome as pac_nome,
                paciente.cpf as pac_cpf,

                servico.id as serv_id,
                servico.nome as serv_nome,
                servico.valor as serv_valor
         FROM Tratamento
         
         INNER JOIN paciente ON Tratamento.pac_id = paciente.id
         INNER JOIN servico ON Tratamento.serv_id = servico.id
      `;
		let tratamentos = [];

		const rows = await this.#db.ExecutaComando(sql);

		for (const row of rows) {
			tratamentos.push(this.toMap(row));
		}

		return tratamentos;
	}

	async consultarPorId(id) {
		const sql = `
         SELECT Tratamento.id as tra_id,
                Tratamento.nome as tra_nome,
                Tratamento.resultado as tra_resultado,
                Tratamento.quantidadeSessoes as tra_quantidadeSessoes,
                Tratamento.valorTotal as tra_valorTotal,

                paciente.id as pac_id,
                paciente.nome as pac_nome,
                paciente.cpf as pac_cpf,

                servico.id as serv_id,
                servico.nome as serv_nome,
                servico.valor as serv_valor
         FROM Tratamento
         
         INNER JOIN paciente ON Tratamento.pac_id = paciente.id
         INNER JOIN servico ON Tratamento.serv_id = servico.id

         WHERE Tratamento.id = ?
      `;

		const values = [id];

		const rows = await this.#db.ExecutaComando(sql, values);

		if (rows.length > 0) {
			let row = rows[0];

			const tratamento = this.toMap(row);

			return tratamento;
		}

		return null;
	}

	async cadastrarTratamento(tratamento) {
		const sql =
			"INSERT INTO Tratamento (nome, quantidadeSessoes, valorTotal, id_paciente) values (?, ?, ?, ?)";

		const values = [
			tratamento.tra_nome,
			tratamento.tra_quantidadeSessoes,
			tratamento.tra_valorTotal,
			tratamento.pac_id,
		];

		const result = await this.#db.ExecutaComandoLastInserted(sql, values);

		return result;
	}

	async cadastrarTratamentoServico(tratamentoServico) {
		const sql =
			"INSERT INTO tratamento_servico (id_tratamento, id_servico, valorUnitario) values (?, ?, ?)";
		const values = [
			tratamentoServico.tra_id,
			tratamentoServico.serv_id,
			tratamentoServico.traServ_valorUnitario,
		];

		const result = await this.#db.ExecutaComandoNonQuery(sql, values);

		return result;
	}

	async atualizar(tratamento) {
		const sql =
			"UPDATE Tratamento set nome = ?, quantidadeSessoes = ?, valorTotal = ?, id_paciente = ?, id_servico = ? WHERE id = ?";

		const values = [
			tratamento.tra_nome,
			tratamento.tra_quantidadeSessoes,
			tratamento.tra_valorTotal,
			tratamento.pac_id,
			tratamento.serv_id,
			tratamento.tra_id,
		];

		const result = await this.#db.ExecutaComando(sql, values);

		return result;
	}

	async deletar(id) {
		const sql = "DELETE FROM Tratamento WHERE id = ?";

		const values = [id];

		const result = await this.#db.ExecutaComando(sql, values);

		return result;
	}

	toMap(row) {
		let tratamento = new TratamentoEntity();
		tratamento.tra_id = row["tra_id"];
		tratamento.tra_nome = row["tra_nome"];
		tratamento.tra_resultado = row["tra_resultado"];
		tratamento.tra_quantidadeSessoes = row["tra_quantidadeSessoes"];
		tratamento.tra_valorTotal = row["tra_valorTotal"];

		tratamento.pac_id = new PacienteEntity();
		tratamento.pac_id.pac_id = row["pac_id"];
		tratamento.pac_id.pac_nome = row["pac_nome"];
		tratamento.pac_id.pac_cpf = row["pac_cpf"];

		tratamento.serv_id = new ServicoEntity();
		tratamento.serv_id.serv_id = row["serv_id"];
		tratamento.serv_id.serv_nome = row["serv_nome"];
		tratamento.serv_id.serv_valor = row["serv_valor"];

		return tratamento;
	}
}
