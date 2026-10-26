import DataBase from "../database/db.js";

/**
 * Utilitário para limitar o tempo de execução de operações no banco
 * evitando travamento de conexões ou requisições suspensas.
 */
function comTimeout(promessa, ms = 5000, mensagemErro = "Tempo limite excedido na consulta ao banco de dados.") {
	let timer;
	const timeoutPromise = new Promise((_, reject) => {
		timer = setTimeout(() => {
			const err = new Error(mensagemErro);
			err.code = "ETIMEDOUT";
			reject(err);
		}, ms);
	});

	return Promise.race([promessa, timeoutPromise]).finally(() => {
		clearTimeout(timer);
	});
}

export default class DiagnosticoRepository {
	#db;

	constructor() {
		this.#db = new DataBase();
	}

	/**
	 * Verifica se o pool de conexões consegue ceder uma conexão saudável.
	 */
	async testarPoolConexao() {
		const inicio = Date.now();
		const pool = this.#db.conexao;

		return comTimeout(
			new Promise((resolve, reject) => {
				pool.getConnection((err, conexao) => {
					if (err) {
						reject(err);
					} else {
						conexao.release();
						const latenciaMs = Date.now() - inicio;
						resolve({ disponivel: true, latenciaMs });
					}
				});
			}),
			4000,
			"Tempo limite ao obter conexão do pool MySQL.",
		);
	}

	/**
	 * Executa uma consulta básica de ping no MySQL (SELECT 1).
	 */
	async testarPingBanco() {
		const inicio = Date.now();
		const resultado = await comTimeout(
			this.#db.ExecutaComando("SELECT 1 AS ping"),
			4000,
			"Tempo limite na verificação básica do banco de dados.",
		);
		const latenciaMs = Date.now() - inicio;
		const sucesso = Array.isArray(resultado) && resultado.length > 0 && Number(resultado[0].ping) === 1;
		return { sucesso, latenciaMs };
	}

	/**
	 * Consulta somente leitura para o módulo de Usuários.
	 */
	async testarLeituraUsuarios() {
		const inicio = Date.now();
		const resultado = await comTimeout(
			this.#db.ExecutaComando("SELECT COUNT(*) AS total FROM usuario"),
			4000,
			"Tempo limite na leitura da tabela de usuários.",
		);
		const latenciaMs = Date.now() - inicio;
		const total = Array.isArray(resultado) && resultado.length > 0 ? Number(resultado[0].total) : 0;
		return { sucesso: true, latenciaMs, totalRegistros: total };
	}

	/**
	 * Consulta somente leitura para o módulo de Profissionais.
	 */
	async testarLeituraProfissionais() {
		const inicio = Date.now();
		const resultado = await comTimeout(
			this.#db.ExecutaComando("SELECT COUNT(*) AS total FROM profissional"),
			4000,
			"Tempo limite na leitura da tabela de profissionais.",
		);
		const latenciaMs = Date.now() - inicio;
		const total = Array.isArray(resultado) && resultado.length > 0 ? Number(resultado[0].total) : 0;
		return { sucesso: true, latenciaMs, totalRegistros: total };
	}

	/**
	 * Consulta somente leitura para o módulo de Pacientes.
	 */
	async testarLeituraPacientes() {
		const inicio = Date.now();
		const resultado = await comTimeout(
			this.#db.ExecutaComando("SELECT COUNT(*) AS total FROM paciente"),
			4000,
			"Tempo limite na leitura da tabela de pacientes.",
		);
		const latenciaMs = Date.now() - inicio;
		const total = Array.isArray(resultado) && resultado.length > 0 ? Number(resultado[0].total) : 0;
		return { sucesso: true, latenciaMs, totalRegistros: total };
	}

	/**
	 * Consulta somente leitura para o módulo de Serviços.
	 */
	async testarLeituraServicos() {
		const inicio = Date.now();
		const resultado = await comTimeout(
			this.#db.ExecutaComando("SELECT COUNT(*) AS total FROM servico"),
			4000,
			"Tempo limite na leitura da tabela de serviços.",
		);
		const latenciaMs = Date.now() - inicio;
		const total = Array.isArray(resultado) && resultado.length > 0 ? Number(resultado[0].total) : 0;
		return { sucesso: true, latenciaMs, totalRegistros: total };
	}

	/**
	 * Consulta somente leitura para o módulo de Agendamentos.
	 */
	async testarLeituraAgendamentos() {
		const inicio = Date.now();
		const resultado = await comTimeout(
			this.#db.ExecutaComando("SELECT COUNT(*) AS total FROM agendamento"),
			4000,
			"Tempo limite na leitura da tabela de agendamentos.",
		);
		const latenciaMs = Date.now() - inicio;
		const total = Array.isArray(resultado) && resultado.length > 0 ? Number(resultado[0].total) : 0;
		return { sucesso: true, latenciaMs, totalRegistros: total };
	}

	/**
	 * Consulta somente leitura para o módulo de Atendimentos.
	 */
	async testarLeituraAtendimentos() {
		const inicio = Date.now();
		const resultado = await comTimeout(
			this.#db.ExecutaComando("SELECT COUNT(*) AS total FROM atendimento"),
			4000,
			"Tempo limite na leitura da tabela de atendimentos.",
		);
		const latenciaMs = Date.now() - inicio;
		const total = Array.isArray(resultado) && resultado.length > 0 ? Number(resultado[0].total) : 0;
		return { sucesso: true, latenciaMs, totalRegistros: total };
	}

	/**
	 * Consulta somente leitura para o módulo de Avaliações.
	 */
	async testarLeituraAvaliacoes() {
		const inicio = Date.now();
		const resultado = await comTimeout(
			this.#db.ExecutaComando("SELECT COUNT(*) AS total FROM avaliacao"),
			4000,
			"Tempo limite na leitura da tabela de avaliações.",
		);
		const latenciaMs = Date.now() - inicio;
		const total = Array.isArray(resultado) && resultado.length > 0 ? Number(resultado[0].total) : 0;
		return { sucesso: true, latenciaMs, totalRegistros: total };
	}

	/**
	 * Consulta somente leitura para o módulo de Tratamentos.
	 */
	async testarLeituraTratamentos() {
		const inicio = Date.now();
		const resultado = await comTimeout(
			this.#db.ExecutaComando("SELECT COUNT(*) AS total FROM Tratamento"),
			4000,
			"Tempo limite na leitura da tabela de tratamentos.",
		);
		const latenciaMs = Date.now() - inicio;
		const total = Array.isArray(resultado) && resultado.length > 0 ? Number(resultado[0].total) : 0;
		return { sucesso: true, latenciaMs, totalRegistros: total };
	}

	/**
	 * Consulta somente leitura para o módulo de Insumos.
	 */
	async testarLeituraInsumos() {
		const inicio = Date.now();
		const resultado = await comTimeout(
			this.#db.ExecutaComando("SELECT COUNT(*) AS total FROM Insumos"),
			4000,
			"Tempo limite na leitura da tabela de insumos.",
		);
		const latenciaMs = Date.now() - inicio;
		const total = Array.isArray(resultado) && resultado.length > 0 ? Number(resultado[0].total) : 0;
		return { sucesso: true, latenciaMs, totalRegistros: total };
	}

	/**
	 * Consulta somente leitura para o módulo de Medicamentos.
	 */
	async testarLeituraMedicamentos() {
		const inicio = Date.now();
		const resultado = await comTimeout(
			this.#db.ExecutaComando("SELECT COUNT(*) AS total FROM Medicamentos"),
			4000,
			"Tempo limite na leitura da tabela de medicamentos.",
		);
		const latenciaMs = Date.now() - inicio;
		const total = Array.isArray(resultado) && resultado.length > 0 ? Number(resultado[0].total) : 0;
		return { sucesso: true, latenciaMs, totalRegistros: total };
	}

	/**
	 * Consulta somente leitura para o módulo Financeiro.
	 */
	async testarLeituraFinanceiro() {
		const inicio = Date.now();
		const resultado = await comTimeout(
			this.#db.ExecutaComando("SELECT COUNT(*) AS total FROM Receita_financeira"),
			4000,
			"Tempo limite na leitura da tabela financeira.",
		);
		const latenciaMs = Date.now() - inicio;
		const total = Array.isArray(resultado) && resultado.length > 0 ? Number(resultado[0].total) : 0;
		return { sucesso: true, latenciaMs, totalRegistros: total };
	}
}
