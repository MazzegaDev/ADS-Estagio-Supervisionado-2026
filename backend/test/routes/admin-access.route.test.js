import assert from "node:assert/strict";
import cookieParser from "cookie-parser";
import express from "express";
import test, { after, before } from "node:test";
import { createServer } from "node:http";
import Database from "../../database/db.js";
import logRouter from "../../routes/log.route.js";
import diagnosticoRouter from "../../routes/diagnostico.route.js";

const app = express();
app.use(cookieParser());
app.use("/logs", logRouter);
app.use("/diagnostico", diagnosticoRouter);
app.get("/health", (req, res, next) => {
	req.url = "/health";
	diagnosticoRouter(req, res, next);
});

const servidor = createServer(app);
let baseUrl;

before(async () => {
	await new Promise((resolve) => servidor.listen(0, "127.0.0.1", resolve));
	baseUrl = `http://127.0.0.1:${servidor.address().port}`;
});

after(async () => {
	await new Promise((resolve, reject) => {
		servidor.close((error) => error ? reject(error) : resolve());
	});
	await Database.fecharPool();
});

test("endpoints de logs e diagnóstico retornam 401 sem autenticação", async () => {
	const rotasProtegidas = [
		"/logs",
		"/logs/opcoes",
		"/logs/exportar",
		"/logs/123",
		"/diagnostico/health",
		"/diagnostico/ambiente",
		"/diagnostico/executar",
		"/health",
	];

	for (const rota of rotasProtegidas) {
		const resposta = await fetch(`${baseUrl}${rota}`);
		assert.equal(resposta.status, 401, `${rota} deve exigir autenticação`);
	}
});
