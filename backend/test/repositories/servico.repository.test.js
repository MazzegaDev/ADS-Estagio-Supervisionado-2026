import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import ServicoRepository from "../../repositories/servico.repository.js";

after(async () => {
	await Database.fecharPool();
});

test("toMap formats duracao from HH:MM:SS to HH:MM", () => {
	const repository = new ServicoRepository();
	const entity = repository.toMap({
		id: 1,
		nome: "Limpeza de pele profunda",
		duracao: "01:00:00",
		valor: 150.0,
	});

	assert.equal(entity.serv_id, 1);
	assert.equal(entity.serv_nome, "Limpeza de pele profunda");
	assert.equal(entity.serv_duracao, "01:00");
	assert.equal(entity.serv_valor, 150.0);
});

test("toMap preserves already formatted HH:MM", () => {
	const repository = new ServicoRepository();
	const entity = repository.toMap({
		id: 2,
		nome: "Hidratação facial",
		duracao: "00:45",
		valor: 110.0,
	});

	assert.equal(entity.serv_duracao, "00:45");
});
