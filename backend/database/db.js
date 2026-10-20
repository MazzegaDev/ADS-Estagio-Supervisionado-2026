import { AsyncLocalStorage } from "node:async_hooks";
import mysql from "mysql2";

const conexao = mysql.createPool({
	host: process.env.DB_HOST,
	database: process.env.DB_DATABASE,
	user: process.env.DB_USER,
	password: process.env.DB_PASSWORD,
	port: Number(process.env.DB_PORT) || 3306,

	// Limita o número de conexões mantidas pelo pool.
	connectionLimit: 10,

	// Enfileira requisições com limite para evitar retenção indefinida de conexões
	waitForConnections: true,
	queueLimit: 100,

	// Mantém a conexão TCP ativa e evita que o firewall da Oracle Cloud (OCI) a derrube silenciosamente
	enableKeepAlive: true,
	keepAliveInitialDelay: 10000,

	// Fecha conexões ociosas no pool após 60 segundos
	idleTimeout: 60000,
	maxIdle: 5,

	// Timeout de tentativa de conexão para não travar o processo
	connectTimeout: 10000,
});

const transacaoAtual = new AsyncLocalStorage();

export default class Database {
	get conexao() {
		return conexao;
	}

	set conexao(novaConexao) {
		// Mantém compatibilidade com o setter existente.
		// O pool compartilhado não deve ser substituído.
		throw new Error("Não é permitido substituir o pool compartilhado.");
	}

	static fecharPool() {
		return new Promise((resolve, reject) => {
			conexao.end((error) => {
				if (error) reject(error);
				else resolve();
			});
		});
	}

	constructor() {
		// Todas as instâncias reutilizam o mesmo pool.
	}

	async ExecutaTransacao(operacao) {
		if (typeof operacao !== "function") {
			throw new TypeError("A operação da transação deve ser uma função.");
		}

		const conexaoTransacao = await new Promise((resolve, reject) => {
			conexao.getConnection((error, connection) => {
				if (error) reject(error);
				else resolve(connection);
			});
		});

		try {
			await this.#executarAcaoTransacao(conexaoTransacao, "beginTransaction");

			return await transacaoAtual.run(conexaoTransacao, async () => {
				try {
					const resultado = await operacao();
					await this.#executarAcaoTransacao(conexaoTransacao, "commit");
					return resultado;
				} catch (error) {
					try {
						await this.#executarAcaoTransacao(conexaoTransacao, "rollback");
					} catch (erroRollback) {
						throw new AggregateError(
							[error, erroRollback],
							"A operação falhou e não foi possível reverter a transação.",
						);
					}
					throw error;
				}
			});
		} finally {
			conexaoTransacao.release();
		}
	}

	#executar(sql, valores = []) {
		const conexaoAtual = transacaoAtual.getStore() ?? conexao;
		return new Promise((resolve, reject) => {
			conexaoAtual.query(sql, valores, (error, results) => {
				if (error) reject(error);
				else resolve(results);
			});
		});
	}

	#executarAcaoTransacao(conexaoTransacao, acao) {
		return new Promise((resolve, reject) => {
			conexaoTransacao[acao]((error) => {
				if (error) reject(error);
				else resolve();
			});
		});
	}

	ExecutaComando(sql, valores = []) {
		return this.#executar(sql, valores);
	}

	async ExecutaComandoNonQuery(sql, valores = []) {
		const results = await this.#executar(sql, valores);
		return results.affectedRows > 0;
	}

	async ExecutaComandoLastInserted(sql, valores = []) {
		const results = await this.#executar(sql, valores);
		return results.insertId;
	}
}
