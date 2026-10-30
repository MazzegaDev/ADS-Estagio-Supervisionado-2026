import DataBase from "../database/db.js";
import UsuarioEntity from "../entities/usuario.entity.js";
import ProfissionalEntity from "../entities/profissional.entity.js";

export default class UsuarioRepository {
	#db;

	set db(db) {
		this.#db = db;
	}

	constructor(db = new DataBase()) {
		this.#db = db;
	}
	async listar() {
		let rows = await this.#db.ExecutaComando("SELECT id, email, senha, perfil FROM usuario");
		return rows.map((row) => UsuarioEntity.toMap(row));
	}

	async gravar(entidade) {
		let sql = "INSERT INTO usuario (email, senha, perfil) VALUES (?, ?, ?)";
		const values = [entidade.usu_email, entidade.usu_senha, entidade.usu_perfil];

		const result = await this.#db.ExecutaComandoLastInserted(sql, values);

		return result;
	}

	async atualizar(entidade) {
		let sql = "UPDATE usuario SET email = ?, senha = ?, perfil = ? WHERE id = ?";

		const values = [entidade.usu_email, entidade.usu_senha, entidade.usu_perfil, entidade.usu_id];

		const result = await this.#db.ExecutaComandoNonQuery(sql, values);

		return result;
	}

	async obter(id) {
		let rows = await this.#db.ExecutaComando(
			"SELECT id, email, senha, perfil FROM usuario WHERE id = ?",
			[id],
		);
		return rows.length > 0 ? UsuarioEntity.toMap(rows[0]) : null;
	}

	async obterComRelacionamento(id) {
		const sql = `
        SELECT
            usuario.id AS usuario_id,
            usuario.email,
            usuario.senha,
            usuario.perfil,
            profissional.id AS profissional_id,
            profissional.nome,
            profissional.cpf,
            profissional.telefone
        FROM usuario
        INNER JOIN profissional
            ON usuario.id = profissional.id_usuario
        WHERE usuario.id = ?
    `;
		const value = [id];

		const rows = await this.#db.ExecutaComando(sql, value);

		if (rows.length > 0) {
			const row = rows[0];

			const usuarioProfissional = this.toInnerJoin(row);

			return usuarioProfissional;
		}

		return null;
	}

	async validarAcesso(email, senha) {
		let rows = await this.#db.ExecutaComando(
			"select * from usuario where email = ? and senha = ?",
			[email, senha],
		);
		return rows.length > 0 ? UsuarioEntity.toMap(rows[0]) : null;
	}

	async obterPorEmail(email) {
		const rows = await this.#db.ExecutaComando(
			"SELECT id, email, senha, perfil FROM usuario WHERE email = ?",
			[email],
		);
		return rows.length > 0 ? UsuarioEntity.toMap(rows[0]) : null;
	}

	async excluir(id) {
		let sql = "DELETE FROM usuario WHERE id = ?";
		let result = await this.#db.ExecutaComandoNonQuery(sql, [id]);
		return result;
	}

	toInnerJoin(row) {
		let profissional = new ProfissionalEntity();

		profissional.pro_id = row["profissional_id"];
		profissional.pro_nome = row["nome"];
		profissional.pro_cpf = row["cpf"];
		profissional.pro_telefone = row["telefone"];

		profissional.usu_id = new UsuarioEntity();

		profissional.usu_id.usu_id = row["usuario_id"];
		profissional.usu_id.usu_email = row["email"];
		profissional.usu_id.usu_senha = row["senha"];
		profissional.usu_id.usu_perfil = row["perfil"];

		return profissional;
	}
}
