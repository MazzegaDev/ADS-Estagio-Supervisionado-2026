import ReceitaMedicaEntity from "../entities/receitaMedica.entity.js";
import ItensReceitaMedicaEntity from "../entities/itensReceitaMedica.entity.js";
import MedicamentoEntity from "../entities/medicamento.entity.js";
import DataBase from "../database/db.js";

export default class ReceitaMedicaRepository {
	#db;

	constructor() {
		this.#db = new DataBase();
	}

	async consultar() {
		const sql = `SELECT
			rm.id AS reme_id, rm.data AS reme_data, rm.id_atendimento AS ate_id,
			ir.id AS itreme_id, ir.dosagem, m.id AS med_id, m.nome, m.principioAtivo
			FROM Receita_Medica rm
			INNER JOIN ItensReceita ir ON rm.id = ir.id_receita_medica
			INNER JOIN Medicamentos m ON ir.id_medicamento = m.id`;
		const rows = await this.#db.ExecutaComando(sql);
		return rows.map((row) => this.toMap(row));
	}

	async listarReceitaPorId(id) {
		const sql = `SELECT
			rm.id AS reme_id, rm.data AS reme_data, rm.id_atendimento AS ate_id,
			ir.id AS itreme_id, ir.dosagem, m.id AS med_id, m.nome, m.principioAtivo
			FROM Receita_Medica rm
			INNER JOIN ItensReceita ir ON rm.id = ir.id_receita_medica
			INNER JOIN Medicamentos m ON ir.id_medicamento = m.id
			WHERE rm.id = ?`;
		const rows = await this.#db.ExecutaComando(sql, [id]);
		return rows.map((row) => this.toMap(row));
	}

	async criarReceitaMedica(data) {
		const sql = "INSERT INTO Receita_Medica (data, observacoes, id_atendimento) VALUES (?, ?, ?)";
		return await this.#db.ExecutaComandoLastInserted(sql, [data.reme_data, null, data.ate_id]);
	}

	async criarItensDaReceita(data) {
		const sql = "INSERT INTO ItensReceita (quantidade, dosagem, id_receita_medica, id_medicamento) VALUES (?, ?, ?, ?)";
		return await this.#db.ExecutaComandoLastInserted(sql, [data.itreme_quantidade, data.itreme_dosagem, data.reme_id, data.med_id]);
	}

	toMap(row) {
		const itensReceita = new ItensReceitaMedicaEntity();
		itensReceita.itreme_id = row["itreme_id"];
		itensReceita.reme_id = new ReceitaMedicaEntity();
		itensReceita.reme_id.reme_id = row["reme_id"];
		itensReceita.reme_id.reme_data = row["reme_data"];
		itensReceita.reme_id.ate_id = row["ate_id"];
		itensReceita.med_id = new MedicamentoEntity();
		itensReceita.med_id.med_id = row["med_id"];
		itensReceita.med_id.med_nome = row["nome"];
		itensReceita.med_id.med_principioAtivo = row["principioAtivo"];
		return itensReceita;
	}
}
