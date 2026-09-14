import Database from "../database/db.js";
import MedicamentoEntity from "../entities/medicamento.entity.js";

export default class MedicamentoRepository {
	#banco;

	set banco(db) {
		this.#banco = db;
	}

	constructor() {
		this.#banco = new Database();
	}

	async listar() {
		let rows = await this.#banco.ExecutaComando(
			"SELECT * FROM Medicamentos",
		);
		return rows.map((row) => MedicamentoEntity.toMap(row));
	}

	async gravar(entidade) {
		let sql =
			"INSERT INTO Medicamentos (nome, principioAtivo, modoDeUso, tipo) VALUES (?, ?, ?,?)";
		entidade.med_id = await this.#banco.ExecutaComandoLastInserted(sql, [
			entidade.med_nome,
			entidade.med_principioAtivo,
			entidade.med_modoDeUso,
			entidade.med_tipo,
		]);
		return true;
	}

	async atualizar(entidade) {
		let sql =
			"UPDATE Medicamentos SET nome = ?, principioAtivo = ?, modoDeUso = ?, tipo = ? WHERE id = ?";
		return await this.#banco.ExecutaComandoNonQuery(sql, [
			entidade.med_nome,
			entidade.med_principioAtivo,
			entidade.med_modoDeUso,
			entidade.med_tipo,
			entidade.med_id,
		]);
	}

	async obter(id) {
		let rows = await this.#banco.ExecutaComando(
			"SELECT * FROM Medicamentos WHERE id = ?",
			[id],
		);
		return rows.length > 0 ? MedicamentoEntity.toMap(rows[0]) : null;
	}

	async excluir(id) {
		return await this.#banco.ExecutaComandoNonQuery("DELETE FROM Medicamentos WHERE id = ?", [
			id,
		]);
	}
}
