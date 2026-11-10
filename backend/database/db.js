import "dotenv/config";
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

conexao.on("error", (error) => {
	console.error(`[DB POOL ERRO] Erro inesperado no pool de conexões MySQL: ${error?.code || error?.name || "Error"}`);
});

const transacaoAtual = new AsyncLocalStorage();

export default class Database {
	get conexao() {
		return conexao;
	}

	set conexao(novaConexao) {
		// Mantém compatibilidade com o setter existente
		// O pool compartilhado não deve ser substituído
		throw new Error("Não é permitido substituir o pool compartilhado.");
	}

	static fecharPool() {
		return new Promise((resolve, reject) => {
			conexao.end((error) => {
				if (error) {
					console.error(`[DB POOL] Erro ao fechar o pool de conexões: ${error?.code || error?.name || "Error"}`);
					reject(error);
				} else {
					console.log("[DB POOL] Conexões do pool encerradas.");
					resolve();
				}
			});
		});
	}

	constructor() {
		// Todas as instâncias reutilizam o mesmo pool
	}

	async ExecutaTransacao(operacao) {
		if (typeof operacao !== "function") {
			throw new TypeError("A operação da transação deve ser uma função.");
		}

		const inicioTransacao = Date.now();
		const conexaoTransacao = await new Promise((resolve, reject) => {
			conexao.getConnection((error, connection) => {
				if (error) {
					console.error(`[DB TRANSACTION ERRO] Falha ao obter conexão para transação: ${error?.code || error?.name || "Error"}`);
					reject(error);
				} else {
					resolve(connection);
				}
			});
		});

		try {
			console.log("[DB TRANSACTION] Iniciando transação (BEGIN)...");
			await this.#executarAcaoTransacao(conexaoTransacao, "beginTransaction");

			return await transacaoAtual.run(conexaoTransacao, async () => {
				try {
					const resultado = await operacao();
					await this.#executarAcaoTransacao(conexaoTransacao, "commit");
					const duracao = Date.now() - inicioTransacao;
					console.log(`[DB TRANSACTION] Commit realizado com sucesso (${duracao}ms).`);
					return resultado;
				} catch (error) {
					console.error(`[DB TRANSACTION] Erro na transação (${error?.code || error?.name || "Error"}). Realizando rollback...`);
					try {
						await this.#executarAcaoTransacao(conexaoTransacao, "rollback");
						console.log("[DB TRANSACTION] Rollback concluído com sucesso.");
					} catch (erroRollback) {
						console.error(`[DB TRANSACTION ERRO] Falha crítica durante o rollback: ${erroRollback?.code || erroRollback?.name || "Error"}`);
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
		const inicio = Date.now();

		return new Promise((resolve, reject) => {
			conexaoAtual.query(sql, valores, (error, results) => {
				const duracao = Date.now() - inicio;

				if (error) {
					console.error(`[DB SQL ERRO] (${duracao}ms) Código: ${error?.code || error?.name || "Error"}`);
					const erroSeguro = new Error("Falha ao executar operação no banco de dados.");
					erroSeguro.name = error?.name || "DatabaseError";
					if (error?.code) erroSeguro.code = error.code;
					if (error?.status) erroSeguro.status = error.status;
					if (error?.statusCode) erroSeguro.statusCode = error.statusCode;
					reject(erroSeguro);
				} else {
					const sqlLimpo = sql.trim().replace(/\s+/g, " ");
					const resumoSql = sqlLimpo.length > 120 ? `${sqlLimpo.slice(0, 120)}...` : sqlLimpo;
					const tagLenta = duracao > 100 ? " [SLOW QUERY]" : "";
					console.log(`[DB SQL] (${duracao}ms)${tagLenta} ${resumoSql}`);
					resolve(results);
				}
			});
		});
	}

	#executarAcaoTransacao(conexaoTransacao, acao) {
		return new Promise((resolve, reject) => {
			conexaoTransacao[acao]((error) => {
				if (error) {
					console.error(`[DB TRANSACTION ERRO] Falha na ação '${acao}': ${error?.code || error?.name || "Error"}`);
					reject(error);
				} else {
					resolve();
				}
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
