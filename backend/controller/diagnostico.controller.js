import DiagnosticoRepository from "../repositories/diagnostico.repository.js";

export default class DiagnosticoController {
	#diagnosticoRepo;
	#ultimoDiagnosticoTimestamp;
	#ultimoResultadoCache;

	constructor() {
		this.#diagnosticoRepo = new DiagnosticoRepository();
		this.#ultimoDiagnosticoTimestamp = 0;
		this.#ultimoResultadoCache = null;
	}

	/**
	 * Identifica se a aplicação está operando em nuvem/produção ou em ambiente local
	 * utilizando a configuração real do ambiente (variáveis de ambiente do servidor).
	 * Não expõe strings de conexão, IPs privados ou credenciais.
	 */
	identificarAmbiente() {
		const nodeEnv = (process.env.NODE_ENV || "").toLowerCase().trim();
		const appEnv = (process.env.APP_ENV || "").toLowerCase().trim();
		const ambienteEnv = (process.env.AMBIENTE || "").toLowerCase().trim();
		const dbHost = (process.env.DB_HOST || "").toLowerCase().trim();

		const flagProducao =
			nodeEnv === "production" ||
			appEnv === "production" ||
			ambienteEnv === "producao" ||
			ambienteEnv === "nuvem";

		const isHostLocal = !dbHost || dbHost === "localhost" || dbHost === "127.0.0.1" || dbHost === "::1";
		const isHostNuvem = !isHostLocal;

		const emNuvem = flagProducao || isHostNuvem;

		return {
			ambiente: emNuvem ? "producao" : "local",
			emNuvem,
			rotulo: emNuvem ? "Produção (Nuvem)" : "Desenvolvimento Local",
		};
	}

	/**
	 * Endpoint público GET /diagnostico/health (e GET /health)
	 * Health Check rápido para monitoramento externo e balanceadores sem expor credenciais.
	 */
	async obterHealthCheck(req, res) {
		const inicio = Date.now();
		const infoAmbiente = this.identificarAmbiente();
		const agora = new Date().toISOString();
		const uptimeSegundos = Math.round(process.uptime());

		try {
			const ping = await this.#diagnosticoRepo.testarPingBanco();
			const latenciaMs = Date.now() - inicio;

			if (ping.sucesso) {
				return res.status(200).json({
					status: "UP",
					ambiente: infoAmbiente.ambiente,
					emNuvem: infoAmbiente.emNuvem,
					rotuloAmbiente: infoAmbiente.rotulo,
					database: "CONNECTED",
					latenciaBancoMs: ping.latenciaMs,
					latenciaTotalMs: latenciaMs,
					uptimeSegundos,
					timestamp: agora,
				});
			} else {
				return res.status(503).json({
					status: "DEGRADED",
					ambiente: infoAmbiente.ambiente,
					emNuvem: infoAmbiente.emNuvem,
					rotuloAmbiente: infoAmbiente.rotulo,
					database: "UNRESPONSIVE",
					latenciaTotalMs: latenciaMs,
					uptimeSegundos,
					timestamp: agora,
					mensagem: "O banco de dados não respondeu com o resultado esperado.",
				});
			}
		} catch (error) {
			const latenciaMs = Date.now() - inicio;
			console.error("[HEALTH CHECK ERRO] Banco de dados inacessível:", error.message);
			return res.status(503).json({
				status: "DOWN",
				ambiente: infoAmbiente.ambiente,
				emNuvem: infoAmbiente.emNuvem,
				rotuloAmbiente: infoAmbiente.rotulo,
				database: "DISCONNECTED",
				latenciaTotalMs: latenciaMs,
				uptimeSegundos,
				timestamp: agora,
				mensagem: "Falha de conectividade com o banco de dados.",
			});
		}
	}

	/**
	 * Endpoint GET /diagnostico/ambiente
	 * Retorna a identificação do ambiente sem expor dados sensíveis.
	 */
	async obterAmbiente(req, res) {
		try {
			const info = this.identificarAmbiente();
			return res.status(200).json({
				sucesso: true,
				ambiente: info.ambiente,
				emNuvem: info.emNuvem,
				rotulo: info.rotulo,
				mensagem: info.emNuvem
					? "Ambiente de produção em nuvem identificado."
					: "Ambiente local/desenvolvimento identificado.",
			});
		} catch (error) {
			console.error("[DIAGNÓSTICO ERRO] Falha ao identificar ambiente:", error);
			return res.status(500).json({
				sucesso: false,
				msg: "Não foi possível verificar a configuração de ambiente.",
			});
		}
	}

	/**
	 * Endpoint GET /diagnostico/executar
	 * Realiza verificação real e segura de conectividade da API, pool MySQL e consultas de leitura.
	 */
	async executarDiagnostico(req, res) {
		const inicioApi = Date.now();
		const agora = Date.now();

		// Proteção contra requisições repetidas em rajada (cooldown de 1.5s)
		if (this.#ultimoResultadoCache && agora - this.#ultimoDiagnosticoTimestamp < 1500) {
			return res.status(200).json(this.#ultimoResultadoCache);
		}

		const infoAmbiente = this.identificarAmbiente();
		const timestampAtual = new Date();
		const dataHoraFormatada = timestampAtual.toLocaleString("pt-BR", {
			dateStyle: "short",
			timeStyle: "medium",
		});

		const memoriaRssMb = Math.round(process.memoryUsage().rss / (1024 * 1024));
		const memoriaHeapMb = Math.round(process.memoryUsage().heapUsed / (1024 * 1024));
		const uptimeSegundos = Math.round(process.uptime());

		const resultadoDiagnostico = {
			sucesso: true,
			ambiente: infoAmbiente.ambiente,
			emNuvem: infoAmbiente.emNuvem,
			rotuloAmbiente: infoAmbiente.rotulo,
			dataHora: timestampAtual.toISOString(),
			dataHoraFormatada,
			statusGeral: "conectado",
			mensagem: "O banco de dados e todos os módulos responderam perfeitamente.",
			api: {
				status: "conectado",
				descricao: "A API está acessível e respondendo com alta disponibilidade.",
				latenciaMs: 0,
				uptimeSegundos,
				nodeVersao: process.version,
				memoriaRssMb,
				memoriaHeapMb,
			},
			banco: {
				status: "verificando",
				descricao: "Verificando conexão com o banco de dados...",
				latenciaMs: 0,
				poolAtivo: false,
				poolLimite: 10,
				keepAlive: true,
			},
			consultas: [],
			escopo:
				"Diagnóstico completo de conectividade e leitura em todos os módulos essenciais. Operações de escrita não foram executadas para assegurar a integridade dos dados.",
		};

		try {
			// 1. Verificação do Pool de Conexões
			try {
				const statusPool = await this.#diagnosticoRepo.testarPoolConexao();
				resultadoDiagnostico.banco.poolAtivo = statusPool.disponivel;
			} catch (erroPool) {
				console.error("[DIAGNÓSTICO ERRO] Falha ao obter conexão do pool:", erroPool.message);
				resultadoDiagnostico.banco.poolAtivo = false;
				resultadoDiagnostico.banco.status = "indisponivel";
				resultadoDiagnostico.banco.descricao =
					"Falha na comunicação com o pool de conexões do banco de dados.";
				resultadoDiagnostico.statusGeral = "indisponivel";
				resultadoDiagnostico.mensagem =
					"A API está funcionando, mas não foi possível conectar ao pool do banco de dados.";
				resultadoDiagnostico.api.latenciaMs = Date.now() - inicioApi;

				this.#ultimoDiagnosticoTimestamp = Date.now();
				this.#ultimoResultadoCache = resultadoDiagnostico;
				return res.status(200).json(resultadoDiagnostico);
			}

			// 2. Verificação básica de ping (SELECT 1)
			try {
				const ping = await this.#diagnosticoRepo.testarPingBanco();
				resultadoDiagnostico.banco.latenciaMs = ping.latenciaMs;
				resultadoDiagnostico.banco.status = ping.sucesso ? "conectado" : "atencao";
				resultadoDiagnostico.banco.descricao = ping.sucesso
					? "Conexão com o banco de dados estabelecida com sucesso."
					: "A resposta do teste básico de conectividade foi inconclusiva.";
			} catch (erroPing) {
				console.error("[DIAGNÓSTICO ERRO] Falha no ping do banco:", erroPing.message);
				resultadoDiagnostico.banco.status = "indisponivel";
				resultadoDiagnostico.banco.descricao =
					"Não foi possível executar consulta simples no banco de dados.";
				resultadoDiagnostico.statusGeral = "indisponivel";
				resultadoDiagnostico.mensagem =
					"A API está funcionando, mas não foi possível consultar o banco de dados.";
				resultadoDiagnostico.api.latenciaMs = Date.now() - inicioApi;

				this.#ultimoDiagnosticoTimestamp = Date.now();
				this.#ultimoResultadoCache = resultadoDiagnostico;
				return res.status(200).json(resultadoDiagnostico);
			}

			// 3. Verificação funcional de operações de leitura em todos os módulos clínicos
			const modulosParaVerificar = [
				{
					chave: "usuarios",
					nome: "Autenticação e Usuários",
					funcao: () => this.#diagnosticoRepo.testarLeituraUsuarios(),
				},
				{
					chave: "profissionais",
					nome: "Profissionais de Saúde",
					funcao: () => this.#diagnosticoRepo.testarLeituraProfissionais(),
				},
				{
					chave: "pacientes",
					nome: "Cadastro de Pacientes",
					funcao: () => this.#diagnosticoRepo.testarLeituraPacientes(),
				},
				{
					chave: "servicos",
					nome: "Catálogo de Serviços",
					funcao: () => this.#diagnosticoRepo.testarLeituraServicos(),
				},
				{
					chave: "agendamentos",
					nome: "Módulo de Agendamentos",
					funcao: () => this.#diagnosticoRepo.testarLeituraAgendamentos(),
				},
				{
					chave: "atendimentos",
					nome: "Atendimentos Clínicos",
					funcao: () => this.#diagnosticoRepo.testarLeituraAtendimentos(),
				},
				{
					chave: "avaliacoes",
					nome: "Avaliações e Anamnese",
					funcao: () => this.#diagnosticoRepo.testarLeituraAvaliacoes(),
				},
				{
					chave: "tratamentos",
					nome: "Plano de Tratamentos",
					funcao: () => this.#diagnosticoRepo.testarLeituraTratamentos(),
				},
				{
					chave: "medicamentos",
					nome: "Cadastro de Medicamentos",
					funcao: () => this.#diagnosticoRepo.testarLeituraMedicamentos(),
				},
				{
					chave: "insumos",
					nome: "Controle de Insumos",
					funcao: () => this.#diagnosticoRepo.testarLeituraInsumos(),
				},
				{
					chave: "financeiro",
					nome: "Gestão Financeira",
					funcao: () => this.#diagnosticoRepo.testarLeituraFinanceiro(),
				},
			];

			let totalFalhasLeitura = 0;

			for (const item of modulosParaVerificar) {
				try {
					const resLeitura = await item.funcao();
					resultadoDiagnostico.consultas.push({
						chave: item.chave,
						modulo: item.nome,
						operacao: "Consulta básica de leitura",
						status: "conectado",
						descricao: "Operação de leitura executada com sucesso.",
						latenciaMs: resLeitura.latenciaMs,
						totalRegistros: resLeitura.totalRegistros ?? 0,
					});
				} catch (erroModulo) {
					console.error(
						`[DIAGNÓSTICO ERRO] Falha na leitura do módulo ${item.nome}:`,
						erroModulo.message,
					);
					totalFalhasLeitura++;
					resultadoDiagnostico.consultas.push({
						chave: item.chave,
						modulo: item.nome,
						operacao: "Consulta básica de leitura",
						status: "indisponivel",
						descricao: "Tempo limite ou erro ao consultar dados deste módulo.",
						latenciaMs: 0,
						totalRegistros: 0,
					});
				}
			}

			// Define o status geral consolidado
			if (totalFalhasLeitura > 0 && totalFalhasLeitura < modulosParaVerificar.length) {
				resultadoDiagnostico.statusGeral = "atencao";
				resultadoDiagnostico.mensagem =
					"O banco respondeu, porém uma ou mais consultas de leitura apresentaram inconsistências.";
			} else if (totalFalhasLeitura === modulosParaVerificar.length) {
				resultadoDiagnostico.statusGeral = "indisponivel";
				resultadoDiagnostico.mensagem =
					"O banco de dados respondeu ao ping inicial, mas nenhuma consulta aos módulos pôde ser concluída.";
			} else {
				resultadoDiagnostico.statusGeral = "conectado";
				resultadoDiagnostico.mensagem = "O banco de dados e todos os módulos responderam perfeitamente.";
			}

			resultadoDiagnostico.api.latenciaMs = Date.now() - inicioApi;

			this.#ultimoDiagnosticoTimestamp = Date.now();
			this.#ultimoResultadoCache = resultadoDiagnostico;

			return res.status(200).json(resultadoDiagnostico);
		} catch (erroGeral) {
			console.error("[DIAGNÓSTICO ERRO CRÍTICO] Falha inesperada durante diagnóstico:", erroGeral);
			return res.status(500).json({
				sucesso: false,
				statusGeral: "indisponivel",
				mensagem: "Não foi possível concluir o diagnóstico. Tente novamente em instantes.",
			});
		}
	}
}
