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
			"INSERT INTO Medicamentos (nome, principioAtivo, tipo, modoDeConsumo, unidadeDeMedida) VALUES (?, ?, ?, ?, ?)";
		entidade.med_id = await this.#banco.ExecutaComandoLastInserted(sql, [
			entidade.med_nome,
			entidade.med_principioAtivo,
			entidade.med_tipo,
			entidade.med_modoDeConsumo,
			entidade.med_unidadeDeMedida,
		]);
		return true;
	}

	async atualizar(entidade) {
		let sql =
			"UPDATE Medicamentos SET nome = ?, principioAtivo = ?, tipo = ?, modoDeConsumo = ?, unidadeDeMedida = ? WHERE id = ?";
		return await this.#banco.ExecutaComandoNonQuery(sql, [
			entidade.med_nome,
			entidade.med_principioAtivo,
			entidade.med_tipo,
			entidade.med_modoDeConsumo,
			entidade.med_unidadeDeMedida,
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
