import DataBase from "../database/db.js";
import ProfissionalEntity from "../entities/profissional.entity.js";

export default class ProfissionalRepository {
	#db;

	set db(db) {
		this.#db = db;
	}

	constructor(db = new DataBase()) {
		this.#db = db;
	}

	async listar() {
		let rows = await this.#db.ExecutaComando(
			"SELECT id, nome, cpf, telefone, especialidade, id_usuario FROM profissional",
		);
		return rows.map((row) => ProfissionalEntity.toMap(row));
	}

	async gravar(entidade) {
		let sql =
			"INSERT INTO profissional (nome, cpf, telefone, especialidade, id_usuario) VALUES (?, ?, ?, ?, ?)";
		entidade.pro_id = await this.#db.ExecutaComandoLastInserted(sql, [
			entidade.pro_nome,
			entidade.pro_cpf,
			entidade.pro_telefone,
			entidade.pro_especialidade,
			entidade.usu_id || null,
		]);
		return true;
	}

	async atualizar(entidade) {
		let sql =
			"UPDATE profissional SET nome = ?, cpf = ?, telefone = ?, especialidade = ?, id_usuario = ? WHERE id = ?";
		return await this.#db.ExecutaComandoNonQuery(sql, [
			entidade.pro_nome,
			entidade.pro_cpf,
			entidade.pro_telefone,
			entidade.pro_especialidade,
			entidade.usu_id || null,
			entidade.pro_id,
		]);
	}

	async obter(id) {
		let rows = await this.#db.ExecutaComando(
			"SELECT id, nome, cpf, telefone, especialidade, id_usuario FROM profissional WHERE id = ?",
			[id],
		);
		return rows.length > 0 ? ProfissionalEntity.toMap(rows[0]) : null;
	}

	async obterPorCpf(cpf) {
		if (!cpf) return null;
		const cpfLimpo = String(cpf).replace(/\D/g, "");
		let rows = await this.#db.ExecutaComando(
			"SELECT id, nome, cpf, telefone, especialidade, id_usuario FROM profissional WHERE REPLACE(REPLACE(REPLACE(cpf, '.', ''), '-', ''), ' ', '') = ?",
			[cpfLimpo],
		);
		return rows.length > 0 ? ProfissionalEntity.toMap(rows[0]) : null;
	}

	async obterPorUsuarioId(id) {
		let rows = await this.#db.ExecutaComando(
			"SELECT id, nome, cpf, telefone, especialidade, id_usuario FROM profissional WHERE id_usuario = ?",
			[id],
		);
		return rows.length > 0 ? ProfissionalEntity.toMap(rows[0]) : null;
	}

	async excluir(id) {
		return await this.#db.ExecutaComandoNonQuery("DELETE FROM profissional WHERE id = ?", [id]);
	}
}
