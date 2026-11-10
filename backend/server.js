import app from "./app.js";
import Database from "./database/db.js";

const port = process.env.PORT || 5000;

const server = app.listen(port, () => {
	const ts = new Date().toLocaleString("pt-BR", { hour12: false });
	console.log(`=======================================================`);
	console.log(`[${ts}] [SERVIDOR INICIADO] API rodando em http://localhost:${port}`);
	console.log(`[${ts}] [CONFIG] Ambiente: ${process.env.NODE_ENV || "development"}`);
	console.log(`[${ts}] [CONFIG] Banco de Dados: ${process.env.DB_DATABASE || "estetica"} @ ${process.env.DB_HOST || "localhost"}`);
	console.log(`[${ts}] [CONFIG] Frontend Origem CORS: ${process.env.FRONTEND_URL || "http://localhost:3000"}`);
	console.log(`=======================================================`);
});

// Captura de rejeições de Promises e exceções não tratadas
process.on("unhandledRejection", (motivo, promessa) => {
	const ts = new Date().toLocaleString("pt-BR", { hour12: false });
	console.error(`[${ts}] [PROCESSO ERRO] Rejeição de Promise não tratada: ${motivo?.name || typeof motivo}`);
});

process.on("uncaughtException", (erro) => {
	const ts = new Date().toLocaleString("pt-BR", { hour12: false });
	console.error(`[${ts}] [PROCESSO CRÍTICO] Exceção não capturada: ${erro?.name || "Error"}`);
});

const finalizar = async (sinal) => {
	const ts = new Date().toLocaleString("pt-BR", { hour12: false });
	console.log(`\n[${ts}] [ENCERRAMENTO] Recebido sinal ${sinal}. Encerrando servidor e liberando conexões...`);
	server.close(async () => {
		try {
			await Database.fecharPool();
			console.log(`[${ts}] [ENCERRAMENTO] Pool de conexões finalizado com sucesso.`);
			process.exit(0);
		} catch (error) {
			console.error(`[${ts}] [ENCERRAMENTO ERRO] Erro ao fechar pool de conexões: ${error?.code || error?.name || "Error"}`);
			process.exit(1);
		}
	});

	// Força encerramento se conexões pendentes não finalizarem em até 10 segundos
	setTimeout(() => {
		console.error(`[${ts}] [ENCERRAMENTO ERRO] Encerramento forçado após timeout de 10s.`);
		process.exit(1);
	}, 10000).unref();
};

process.on("SIGTERM", () => finalizar("SIGTERM"));
process.on("SIGINT", () => finalizar("SIGINT"));
