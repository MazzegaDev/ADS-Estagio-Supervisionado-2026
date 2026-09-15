import Database from "../database/db.js";
import MedicamentoEntity from "../entities/medicamento.entity.js";

export default class MedicamentoRepository {
	constructor() {
		this.banco = new Database();
	}

	async listar() {
		const rows = await this.banco.ExecutaComando("SELECT id, nome, principioAtivo FROM Medicamentos");
		return rows.map((row) => MedicamentoEntity.toMap(row));
	}

	async gravar(entidade) {
		const sql = "INSERT INTO Medicamentos (nome, principioAtivo) VALUES (?, ?)";
		entidade.med_id = await this.banco.ExecutaComandoLastInserted(sql, [entidade.med_nome, entidade.med_principioAtivo]);
		return true;
	}

	async atualizar(entidade) {
		const sql = "UPDATE Medicamentos SET nome = ?, principioAtivo = ? WHERE id = ?";
		return await this.banco.ExecutaComandoNonQuery(sql, [entidade.med_nome, entidade.med_principioAtivo, entidade.med_id]);
	}

	async obter(id) {
		const rows = await this.banco.ExecutaComando("SELECT id, nome, principioAtivo FROM Medicamentos WHERE id = ?", [id]);
		return rows.length > 0 ? MedicamentoEntity.toMap(rows[0]) : null;
	}

	async excluir(id) {
		return await this.banco.ExecutaComandoNonQuery("DELETE FROM Medicamentos WHERE id = ?", [id]);
	}
}
