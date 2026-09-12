import Database from "../database/db.js";
import UsuarioEntity from "../entities/usuario.entity.js";

export default class UsuarioRepository {
	constructor() {
		this.banco = new Database();
	}

	async listar() {
		let rows = await this.banco.ExecutaComando("SELECT id, email, senha, perfil FROM usuario");
		return rows.map((row) => UsuarioEntity.toMap(row));
	}

	async gravar(entidade) {
		let sql = "INSERT INTO usuario (email, senha, perfil) VALUES (?, ?, ?)";
		entidade.usu_id = await this.banco.ExecutaComandoLastInserted(sql, [
			entidade.usu_email,
			entidade.usu_senha,
			entidade.usu_perfil,
		]);
		return true;
	}

	async atualizar(entidade) {
		let sql = "UPDATE usuario SET email = ?, senha = ?, perfil = ? WHERE id = ?";
		return await this.banco.ExecutaComandoNonQuery(sql, [
			entidade.usu_email,
			entidade.usu_senha,
			entidade.usu_perfil,
			entidade.usu_id,
		]);
	}

	async obter(id) {
		let rows = await this.banco.ExecutaComando(
			"SELECT id, email, senha, perfil FROM usuario WHERE id = ?",
			[id],
		);
		return rows.length > 0 ? UsuarioEntity.toMap(rows[0]) : null;
	}

	async validarAcesso(email, senha) {
		let rows = await this.banco.ExecutaComando(
			"select * from usuario where email = ? and senha = ?",
			[email, senha],
		);
		return rows.length > 0 ? UsuarioEntity.toMap(rows[0]) : null;
	}

	async obterPorEmail(email) {
		const rows = await this.banco.ExecutaComando(
			"SELECT id, email, senha, perfil FROM usuario WHERE email = ?",
			[email],
		);
		return rows.length > 0 ? UsuarioEntity.toMap(rows[0]) : null;
	}

	async excluir(id) {
		let sql = "DELETE FROM usuario WHERE id = ?";
		let result = await this.banco.ExecutaComandoNonQuery(sql, [id]);
		return result;
	}
}
