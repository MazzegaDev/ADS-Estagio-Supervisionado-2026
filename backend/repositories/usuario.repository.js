import DataBase from "../database/db.js";
import UsuarioEntity from "../entities/usuario.entity.js";
import ProfissionalEntity from "../entities/profissional.entity.js";
import {
	hashPassword,
	hashPasswordBcrypt,
	isPasswordHashed,
	verifyPassword,
} from "../utils/password.js";

export default class UsuarioRepository {
	#db;

	set db(db) {
		this.#db = db;
	}

	constructor(db = new DataBase()) {
		this.#db = db;
	}
	async listar() {
		let rows = await this.#db.ExecutaComando("SELECT id, email, perfil FROM usuario");
		return rows.map((row) => UsuarioEntity.toMap(row));
	}

	async gravar(entidade) {
		let sql = "INSERT INTO usuario (email, senha, perfil) VALUES (?, ?, ?)";
		const senhaHash = await hashPassword(entidade.usu_senha);
		const values = [entidade.usu_email, senhaHash, entidade.usu_perfil];

		const result = await this.#db.ExecutaComandoLastInserted(sql, values);

		return result;
	}

	async gravarCadastroPublico(email, senha) {
		const sql = "INSERT INTO usuario (email, senha, perfil) VALUES (?, ?, ?)";
		const senhaHash = await hashPasswordBcrypt(senha);
		return this.#db.ExecutaComandoLastInserted(sql, [email, senhaHash, "PACIENTE"]);
	}

	async atualizar(entidade) {
		const atualizaSenha = Boolean(entidade.usu_senha);
		const sql = atualizaSenha
			? "UPDATE usuario SET email = ?, senha = ?, perfil = ? WHERE id = ?"
			: "UPDATE usuario SET email = ?, perfil = ? WHERE id = ?";
		const values = atualizaSenha
			? [entidade.usu_email, await hashPassword(entidade.usu_senha), entidade.usu_perfil, entidade.usu_id]
			: [entidade.usu_email, entidade.usu_perfil, entidade.usu_id];

		const result = await this.#db.ExecutaComandoNonQuery(sql, values);

		return result;
	}

	async obter(id) {
		let rows = await this.#db.ExecutaComando(
			"SELECT id, email, perfil FROM usuario WHERE id = ?",
			[id],
		);
		return rows.length > 0 ? UsuarioEntity.toMap(rows[0]) : null;
	}

	async obterComRelacionamento(id) {
		const sql = `
        SELECT
            usuario.id AS usuario_id,
            usuario.email,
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
		const [row] = await this.#db.ExecutaComando(
			"SELECT id, email, senha, perfil FROM usuario WHERE email = ? LIMIT 1",
			[email],
		);
		if (!row || !(await verifyPassword(senha, row.senha))) return null;

		if (!isPasswordHashed(row.senha)) {
			const senhaHash = await hashPassword(senha);
			await this.#db.ExecutaComandoNonQuery(
				"UPDATE usuario SET senha = ? WHERE id = ? AND senha = ?",
				[senhaHash, row.id, row.senha],
			);
			row.senha = senhaHash;
		}

		return UsuarioEntity.toMap(row);
	}

	async migrarSenhasLegadas() {
		const rows = await this.#db.ExecutaComando("SELECT id, senha FROM usuario");
		let totalMigrado = 0;

		for (const row of rows) {
			if (isPasswordHashed(row.senha)) continue;
			if (typeof row.senha !== "string") {
				throw new TypeError(`Senha inválida para migração do usuário ${row.id}.`);
			}

			const senhaHash = await hashPassword(row.senha);
			const atualizado = await this.#db.ExecutaComandoNonQuery(
				"UPDATE usuario SET senha = ? WHERE id = ? AND senha = ?",
				[senhaHash, row.id, row.senha],
			);
			if (atualizado) totalMigrado++;
		}

		return totalMigrado;
	}

	async obterPorEmail(email) {
		const rows = await this.#db.ExecutaComando(
			"SELECT id, email, perfil FROM usuario WHERE email = ?",
			[email],
		);
		return rows.length > 0 ? UsuarioEntity.toMap(rows[0]) : null;
	}

	async excluir(id) {
		let sql = "DELETE FROM usuario WHERE id = ?";
		let result = await this.#db.ExecutaComandoNonQuery(sql, [id]);
		return result;
	}

	async gravarTokenReset(idUsuario, token, expiracao) {
		const sql = `
			INSERT INTO reset_senha (id_usuario, token, expiracao, usado)
			VALUES (?, ?, ?, 0)
			ON DUPLICATE KEY UPDATE token = VALUES(token), expiracao = VALUES(expiracao), usado = 0
		`;
		await this.#db.ExecutaComandoNonQuery(sql, [idUsuario, token, expiracao]);
	}

	async consumirTokenReset(token) {
		const [row] = await this.#db.ExecutaComando(
			`SELECT id, id_usuario, expiracao, usado FROM reset_senha
			 WHERE token = ? LIMIT 1`,
			[token],
		);
		if (!row || row.usado || new Date(row.expiracao) < new Date()) return null;
		await this.#db.ExecutaComandoNonQuery(
			"UPDATE reset_senha SET usado = 1 WHERE id = ?",
			[row.id],
		);
		return row.id_usuario;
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
		profissional.usu_id.usu_perfil = row["perfil"];

		return profissional;
	}
}
