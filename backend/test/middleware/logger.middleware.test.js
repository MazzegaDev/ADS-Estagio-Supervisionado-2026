import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import test from "node:test";
import { requestLogger } from "../../middleware/logger.middleware.js";

test("requestLogger registra somente metadados, sem URL ou dados do paciente", () => {
	const req = {
		method: "POST",
		originalUrl: "/paciente?cpf=12345678900",
		body: { cpf: "12345678900", observacao: "informação clínica" },
	};
	const res = new EventEmitter();
	res.statusCode = 201;
	let chamadaNext = false;
	let mensagem = "";
	const consoleOriginal = console.log;

	console.log = (conteudo) => {
		mensagem = conteudo;
	};
	try {
		requestLogger(req, res, () => {
			chamadaNext = true;
		});
		res.emit("finish");
	} finally {
		console.log = consoleOriginal;
	}

	assert.equal(chamadaNext, true);
	assert.match(mensagem, /POST -> Status 201/);
	assert.doesNotMatch(mensagem, /12345678900|informação clínica|paciente/);
});
