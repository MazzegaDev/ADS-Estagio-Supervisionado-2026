import mysql from "mysql2";

export default class Database {
	#conexao;

	get conexao() {
		return this.#conexao;
	}
	set conexao(conexao) {
		this.#conexao = conexao;
	}

	constructor() {
		this.#conexao = mysql.createPool({
			host: process.env.DB_HOST,
			database: process.env.DB_DATABASE,
			user: process.env.DB_USER,
			password: process.env.DB_PASSWORD,
			port: process.env.DB_PORT || 3306
		});
		console.log("Conexão efetuada");
	}

	AbreTransacao() {
		var cnn = this.#conexao;
		return new Promise(function (res, rej) {
			cnn.query("START TRANSACTION", function (error, results, fields) {
				if (error) rej(error);
				else res(results);
			});
		});
	}

	Rollback() {
		var cnn = this.#conexao;
		return new Promise(function (res, rej) {
			cnn.query("ROLLBACK", function (error, results, fields) {
				if (error) rej(error);
				else res(results);
			});
		});
	}

	Commit() {
		var cnn = this.#conexao;
		return new Promise(function (res, rej) {
			cnn.query("COMMIT", function (error, results, fields) {
				if (error) rej(error);
				else res(results);
			});
		});
	}

	ExecutaComando(sql, valores) {
		var cnn = this.#conexao;
		return new Promise(function (res, rej) {
			cnn.query(sql, valores, function (error, results, fields) {
				if (error) rej(error);
				else res(results);
			});
		});
	}

	ExecutaComandoNonQuery(sql, valores) {
		var cnn = this.#conexao;
		return new Promise(function (res, rej) {
			cnn.query(sql, valores, function (error, results, fields) {
				if (error) rej(error);
				else res(results.affectedRows > 0);
			});
		});
	}

	ExecutaComandoLastInserted(sql, valores) {
		var cnn = this.#conexao;
		return new Promise(function (res, rej) {
			cnn.query(sql, valores, function (error, results, fields) {
				if (error) rej(error);
				else res(results.insertId);
			});
		});
	}
}
