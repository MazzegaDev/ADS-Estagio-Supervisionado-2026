import app from "./app.js";
import Database from "./database/db.js";

const port = process.env.PORT || 5000;

const server = app.listen(port, () => {
	console.log(`Servidor rodando em http://localhost:${port}`);
});

const finalizar = async (sinal) => {
	console.log(`Recebido ${sinal}. Encerrando servidor e liberando conexões com o banco...`);
	server.close(async () => {
		try {
			await Database.fecharPool();
			console.log("Pool de conexões com o banco finalizado com sucesso.");
			process.exit(0);
		} catch (error) {
			console.error("Erro ao fechar o pool de conexões:", error);
			process.exit(1);
		}
	});

	// Força encerramento se conexões pendentes não finalizarem em até 10 segundos
	setTimeout(() => {
		console.error("Encerramento forçado após timeout.");
		process.exit(1);
	}, 10000).unref();
};

process.on("SIGTERM", () => finalizar("SIGTERM"));
process.on("SIGINT", () => finalizar("SIGINT"));
