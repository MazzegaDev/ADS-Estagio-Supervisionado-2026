import LogEntity from "../entities/log.entity.js";
import UsuarioEntity from "../entities/usuario.entity.js";
import DataBase from "../database/db.js";

export default class LogRepository {
	#banco;
	constructor(banco = new DataBase()) {
		this.#banco = banco;
	}

	#criarFiltros({ dataInicio = "", dataFim = "", idUsuario = "", acao = "", modulo = "", busca = "" } = {}) {
		const filtros = [];
		const valores = [];

		if (dataInicio) {
			filtros.push("l.data >= ?");
			valores.push(dataInicio);
		}
		if (dataFim) {
			filtros.push("l.data < DATE_ADD(?, INTERVAL 1 DAY)");
			valores.push(dataFim);
		}
		if (idUsuario) {
			filtros.push("l.id_usuario = ?");
			valores.push(idUsuario);
		}
		if (acao) {
			filtros.push("l.acao = ?");
			valores.push(acao);
		}
		if (modulo) {
			filtros.push("l.modulo = ?");
			valores.push(modulo);
		}
		if (busca) {
			filtros.push(`(
				l.acao LIKE ?
				OR l.modulo LIKE ?
				OR l.descricao LIKE ?
				OR u.email LIKE ?
				OR CAST(l.registro_id AS CHAR) LIKE ?
			)`);
			const termo = `%${busca}%`;
			valores.push(termo, termo, termo, termo, termo);
		}

		return {
			where: filtros.length ? `WHERE ${filtros.join(" AND ")}` : "",
			valores,
		};
	}

	#selectLogs = `
		SELECT
			l.id AS id,
			l.id_usuario AS usuarioId,
			u.email AS usuarioEmail,
			u.perfil AS usuarioPerfil,
			l.acao AS acao,
			l.modulo AS modulo,
			l.registro_id AS registroId,
			l.descricao AS descricao,
			DATE_FORMAT(l.data, '%Y-%m-%d %H:%i:%s') AS data
		FROM log l
		LEFT JOIN usuario u ON u.id = l.id_usuario
	`;

	async obterIndicadores(filtros = {}) {
		const consulta = this.#criarFiltros(filtros);
		const [resultado] = await this.#banco.ExecutaComando(`
			SELECT
				COUNT(*) AS total,
				COUNT(DISTINCT l.acao) AS totalAcoes,
				COUNT(DISTINCT l.modulo) AS totalModulos,
				COUNT(DISTINCT l.id_usuario) AS totalUsuarios
			FROM log l
			LEFT JOIN usuario u ON u.id = l.id_usuario
			${consulta.where}
		`, consulta.valores);

		return {
			total: Number(resultado?.total ?? 0),
			totalAcoes: Number(resultado?.totalAcoes ?? 0),
			totalModulos: Number(resultado?.totalModulos ?? 0),
			totalUsuarios: Number(resultado?.totalUsuarios ?? 0),
		};
	}

	async obterOpcoesFiltros() {
		const [usuarios, acoes, modulos] = await Promise.all([
			this.#banco.ExecutaComando(`
				SELECT DISTINCT u.id, u.email
				FROM log l
				INNER JOIN usuario u ON u.id = l.id_usuario
				ORDER BY u.email
			`),
			this.#banco.ExecutaComando("SELECT DISTINCT acao FROM log ORDER BY acao"),
			this.#banco.ExecutaComando("SELECT DISTINCT modulo FROM log ORDER BY modulo"),
		]);

		return {
			usuarios: usuarios.map((linha) => ({ id: linha.id, email: linha.email })),
			acoes: acoes.map((linha) => linha.acao),
			modulos: modulos.map((linha) => linha.modulo),
		};
	}

	async consultarPaginado(filtros = {}, { pagina = 1, limite = 25, ordem = "desc" } = {}) {
		const consulta = this.#criarFiltros(filtros);
		const limiteInt = Math.max(1, Math.min(100, Number(limite) || 25));
		const paginaInt = Math.max(1, Number(pagina) || 1);
		const offset = (paginaInt - 1) * limiteInt;
		const direcao = String(ordem).toLowerCase() === "asc" ? "ASC" : "DESC";

		return this.#banco.ExecutaComando(
			`${this.#selectLogs}
			${consulta.where}
			ORDER BY l.data ${direcao}, l.id ${direcao}
			LIMIT ? OFFSET ?`,
			[...consulta.valores, limiteInt, offset],
		);
	}

	async consultarParaExportacao(filtros = {}, offset = 0, limite = 500) {
		const consulta = this.#criarFiltros(filtros);
		const offsetInt = Math.max(0, Number(offset) || 0);
		const limiteInt = Math.max(1, Math.min(500, Number(limite) || 500));

		return this.#banco.ExecutaComando(
			`${this.#selectLogs}
			${consulta.where}
			ORDER BY l.data DESC, l.id DESC
			LIMIT ? OFFSET ?`,
			[...consulta.valores, limiteInt, offsetInt],
		);
	}

	async obterPorId(id) {
		const [registro] = await this.#banco.ExecutaComando(
			`${this.#selectLogs}
			WHERE l.id = ?
			LIMIT 1`,
			[id],
		);

		return registro ?? null;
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
