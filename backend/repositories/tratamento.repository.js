import TratamentoEntity from "../entities/tratamento.entity.js";
import ServicoEntity from "../entities/servico.entity.js";
import TratamentoServicoEntity from "../entities/tratamentoServico.entity.js";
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
    SELECT 
        Tratamento.id AS tra_id,
        Tratamento.nome AS tra_nome,
        Tratamento.quantidadeSessoes AS tra_quantidadeSessoes,
        Tratamento.valorTotal AS tra_valorTotal,

        paciente.id AS pac_id,
        paciente.nome AS pac_nome,
        paciente.cpf AS pac_cpf,

		  tratamento_servico.id AS traServ_id,
        tratamento_servico.id_servico AS traServ_serv_id,
        tratamento_servico.valorUnitario AS traServ_valorUnitario,

        servico.id AS serv_id,
        servico.nome AS serv_nome,
        servico.valor AS serv_valor

    FROM Tratamento

    INNER JOIN paciente 
        ON Tratamento.id_paciente = paciente.id

    INNER JOIN tratamento_servico 
        ON tratamento_servico.id_tratamento = Tratamento.id

    INNER JOIN servico 
        ON tratamento_servico.id_servico = servico.id
      `;
		let tratamentos = [];

		const rows = await this.#db.ExecutaComando(sql);
		console.log("ROWS:", rows);

		for (const row of rows) {
			tratamentos.push(this.toMap(row));
		}

		return tratamentos;
	}

	async consultarPorId(id) {
		const sql = `
    SELECT 
        Tratamento.id AS tra_id,
        Tratamento.nome AS tra_nome,
        Tratamento.quantidadeSessoes AS tra_quantidadeSessoes,
        Tratamento.valorTotal AS tra_valorTotal,

        paciente.id AS pac_id,
        paciente.nome AS pac_nome,
        paciente.cpf AS pac_cpf,

		  tratamento_servico.id AS traServ_id,
        tratamento_servico.id_servico AS traServ_serv_id,
        tratamento_servico.valorUnitario AS traServ_valorUnitario,

        servico.id AS serv_id,
        servico.nome AS serv_nome,
        servico.valor AS serv_valor

    FROM Tratamento

    INNER JOIN paciente 
        ON Tratamento.id_paciente = paciente.id

    INNER JOIN tratamento_servico 
        ON tratamento_servico.id_tratamento = Tratamento.id

    INNER JOIN servico 
        ON tratamento_servico.id_servico = servico.id
   WHERE Tratamento.id = ?
      `;

		const values = [id];
		let tratamentos = [];
		const rows = await this.#db.ExecutaComando(sql, values);
		console.log("ROWS:", rows);

		for (const row of rows) {
			tratamentos.push(this.toMap(row));
		}

		return tratamentos;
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

	async atualizarTratamento(tratamento) {
		const sql =
			"UPDATE Tratamento set nome = ?, quantidadeSessoes = ?, valorTotal = ?, id_paciente = ? WHERE id = ?";

		const values = [
			tratamento.tra_nome,
			tratamento.tra_quantidadeSessoes,
			tratamento.tra_valorTotal,
			tratamento.pac_id,
			tratamento.tra_id,
		];

		const result = await this.#db.ExecutaComando(sql, values);

		return result;
	}

	async atualizarTratamentoServico(tratamentoServico) {
		const sql =
			"UPDATE tratamento_servico set valorUnitario = ?, id_tratamento = ?, id_servico = ? WHERE id = ?";

		const values = [
			tratamentoServico.tra_valorUnitario,
			tratamentoServico.tra_id,
			tratamentoServico.serv_id,
			tratamentoServico.traServ_id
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
		let tratamento = new TratamentoServicoEntity();
		tratamento.traServ_id = row["traServ_id"];
		tratamento.traServ_valorUnitario = row["traServ_valorUnitario"];

		tratamento.serv_id = new ServicoEntity();
		tratamento.serv_id.serv_id = row["serv_id"];
		tratamento.serv_id.serv_nome = row["serv_nome"];
		tratamento.serv_id.serv_valor = row["serv_valor"];

		tratamento.tra_id = new TratamentoEntity();
		tratamento.tra_id.tra_id = row["tra_id"];
		tratamento.tra_id.tra_nome = row["tra_nome"];
		tratamento.tra_id.tra_quantidadeSessoes = row["tra_quantidadeSessoes"];
		tratamento.tra_id.tra_valorTotal = row["tra_valorTotal"];

		tratamento.tra_id.pac_id = new PacienteEntity();
		tratamento.tra_id.pac_id.pac_id = row["pac_id"];
		tratamento.tra_id.pac_id.pac_cpf = row["pac_cpf"];
		tratamento.tra_id.pac_id.pac_nome = row["pac_nome"];

		return tratamento;
	}
}
