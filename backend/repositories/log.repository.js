import LogEntity from "../entities/log.entity.js";
import UsuarioEntity from "../entities/usuario.entity.js";
import DataBase from "../database/db.js";

export default class LogRepository {
	#banco;
	constructor() {
		this.#banco = new DataBase();
	}

	async gerarLog(usuario, log_acao, log_modulo, log_registro, log_descricao) {
		const sql =
			"insert into log (id_usuario, acao, modulo, registro_id, descricao) values (?, ?, ?, ?, ?)";

		const idUsuario =
			typeof usuario === "object" && usuario !== null
				? (usuario.usu_id?.usu_id ?? usuario.usu_id ?? usuario.id ?? null)
				: (usuario ?? null);

		const values = [idUsuario, log_acao, log_modulo, log_registro, log_descricao];

		const result = await this.#banco.ExecutaComandoNonQuery(sql, values);

		return result;
	}

	async consultar() {
		const sql = "select * from log inner join usuario on log.id_usuario = usuario.id";

		let logs = [];

		const rows = await this.#banco.ExecutaComando(sql);

		for (const row of rows) {
			logs.push(this.toMap(row));
		}

		return logs;
	}

	toMap(row) {
		let logEntity = new LogEntity();
		logEntity.log_acao = row["acao"];
		logEntity.log_modulo = row["modulo"];
		logEntity.log_registro = row["registro_id"];
		logEntity.log_descricao = row["descricao"];

		logEntity.usu_id = new UsuarioEntity();
		logEntity.usu_id.usu_id = row["id_usuario"];

		return logEntity;
	}
}
