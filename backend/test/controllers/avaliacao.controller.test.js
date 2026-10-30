import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import AvaliacaoController from "../../controller/avaliacao.controller.js";

after(async () => {
	await Database.fecharPool();
});

function criarResposta() {
	return {
		statusCode: null,
		corpo: null,
		status(code) {
			this.statusCode = code;
			return this;
		},
		json(data) {
			this.corpo = data;
			return this;
		},
	};
}

test("deletar avaliação bloqueia exclusão quando existem atendimentos vinculados", async () => {
	let exclusaoExecutada = false;
	const atendimento = { ate_id: 14, paciente_nome: "Ana" };
	const controller = new AvaliacaoController({
		async consultarAtendimentosVinculados(id) {
			assert.equal(id, "3");
			return [atendimento];
		},
		async excluir() {
			exclusaoExecutada = true;
			return true;
		},
	});
	const res = criarResposta();

	await controller.deletar({ params: { id: "3" } }, res);

	assert.equal(res.statusCode, 409);
	assert.equal(res.corpo.atendimentos[0], atendimento);
	assert.match(res.corpo.msg, /1 atendimento\(s\) vinculado\(s\)/);
	assert.equal(exclusaoExecutada, false);
});

test("deletar avaliação remove registros sem atendimentos vinculados", async () => {
	let idExcluido = null;
	const controller = new AvaliacaoController({
		async consultarAtendimentosVinculados() {
			return [];
		},
		async excluir(id) {
			idExcluido = id;
			return true;
		},
	});
	const res = criarResposta();

	await controller.deletar({ params: { id: "8" } }, res);

	assert.equal(res.statusCode, 200);
	assert.equal(idExcluido, "8");
	assert.match(res.corpo.msg, /deletada com sucesso/i);
});

test("consultarAtendimentosVinculados retorna 404 para avaliação inexistente", async () => {
	const controller = new AvaliacaoController({
		async obter() {
			return null;
		},
		async consultarAtendimentosVinculados() {
			assert.fail("Não deve consultar vínculos de avaliação inexistente");
		},
	});
	const res = criarResposta();

	await controller.consultarAtendimentosVinculados({ params: { id: "99" } }, res);

	assert.equal(res.statusCode, 404);
	assert.match(res.corpo.msg, /não encontrado/i);
});

test("deletar avaliação responde 409 se o banco detectar vínculo criado durante a exclusão", async () => {
	const controller = new AvaliacaoController({
		async consultarAtendimentosVinculados() {
			return [];
		},
		async excluir() {
			const error = new Error("Row is referenced");
			error.code = "ER_ROW_IS_REFERENCED_2";
			throw error;
		},
	});
	const res = criarResposta();

	await controller.deletar({ params: { id: "8" } }, res);

	assert.equal(res.statusCode, 409);
	assert.match(res.corpo.msg, /vinculada a um atendimento/i);
});


test("cadastrar avaliação válida retorna 201", async () => {
	let gravada = null;
	const controller = new AvaliacaoController({
		async obterPorAgendamento() {
			return null;
		},
		async gravar(entidade) {
			gravada = entidade;
			return true;
		},
	});
	const res = criarResposta();
	const req = {
		body: {
			ava_dataAvaliacao: "2026-10-30",
			ava_queixa: "Acne",
			ava_resultado: "Grau 2",
			ava_id_agendamento: 15,
		},
	};

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 201);
	assert.match(res.corpo.msg, /cadastrada com sucesso/i);
	assert.ok(gravada);
	assert.equal(gravada.ava_id_agendamento, 15);
});

test("cadastrar avaliação rejeita dados obrigatórios ausentes com 400", async () => {
	const controller = new AvaliacaoController();
	const res = criarResposta();
	const req = {
		body: {
			ava_dataAvaliacao: "",
			ava_id_agendamento: 0,
		},
	};

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 400);
	assert.match(res.corpo.msg, /parâmetros obrigatórios/i);
});

test("cadastrar avaliação retorna 409 quando agendamento já possui avaliação", async () => {
	const controller = new AvaliacaoController({
		async obterPorAgendamento(id) {
			return { ava_id: 1, ava_id_agendamento: id };
		},
	});
	const res = criarResposta();
	const req = {
		body: {
			ava_dataAvaliacao: "2026-10-30",
			ava_queixa: "Acne",
			ava_resultado: "Grau 2",
			ava_id_agendamento: 15,
		},
	};

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 409);
	assert.match(res.corpo.msg, /já existe uma avaliação/i);
});

test("consultarPorId retorna 200 com dados da avaliação e 404 quando não encontrada", async () => {
	const avaliacao = {
		ava_id: 5,
		ava_dataAvaliacao: "2026-10-20",
		ava_queixa: "Manchas",
		ava_resultado: "Melasma",
		ava_id_agendamento: 12,
	};
	const controller = new AvaliacaoController({
		async obter(id) {
			return id === "5" ? avaliacao : null;
		},
	});

	const resOk = criarResposta();
	await controller.consultarPorId({ params: { id: "5" } }, resOk);
	assert.equal(resOk.statusCode, 200);
	assert.equal(resOk.corpo.ava_id, 5);

	const resFail = criarResposta();
	await controller.consultarPorId({ params: { id: "99" } }, resFail);
	assert.equal(resFail.statusCode, 404);
});

test("consultarPorAgendamentoId retorna 200 quando encontra e 404 quando não", async () => {
	const avaliacao = {
		ava_id: 8,
		ava_dataAvaliacao: "2026-10-21",
		ava_queixa: "Queda de cabelo",
		ava_resultado: "Alopecia",
		ava_id_agendamento: 20,
	};
	const controller = new AvaliacaoController({
		async obterPorAgendamento(id) {
			return id === "20" ? avaliacao : null;
		},
	});

	const resOk = criarResposta();
	await controller.consultarPorAgendamentoId({ params: { id_agendamento: "20" } }, resOk);
	assert.equal(resOk.statusCode, 200);
	assert.equal(resOk.corpo.ava_id, 8);

	const resFail = criarResposta();
	await controller.consultarPorAgendamentoId({ params: { id_agendamento: "99" } }, resFail);
	assert.equal(resFail.statusCode, 404);
});

test("atualizar avaliação válida retorna 200", async () => {
	let atualizado = null;
	const controller = new AvaliacaoController({
		async obter(id) {
			return { ava_id: 5, ava_id_agendamento: 12 };
		},
		async atualizar(entidade) {
			atualizado = entidade;
			return true;
		},
	});
	const res = criarResposta();
	const req = {
		body: {
			ava_id: 5,
			ava_dataAvaliacao: "2026-10-25",
			ava_queixa: "Queixa atualizada",
			ava_resultado: "Resultado atualizado",
			ava_id_agendamento: 12,
		},
	};

	await controller.atualizar(req, res);

	assert.equal(res.statusCode, 200);
	assert.match(res.corpo.msg, /atualizada com sucesso/i);
	assert.equal(atualizado.ava_id, 5);
});

test("atualizar avaliação retorna 409 se trocar para agendamento que já possui avaliação", async () => {
	const controller = new AvaliacaoController({
		async obter(id) {
			return { ava_id: 5, ava_id_agendamento: 12 };
		},
		async obterPorAgendamento(novoAgendamentoId) {
			return { ava_id: 9, ava_id_agendamento: novoAgendamentoId };
		},
	});
	const res = criarResposta();
	const req = {
		body: {
			ava_id: 5,
			ava_dataAvaliacao: "2026-10-25",
			ava_queixa: "Queixa",
			ava_resultado: "Resultado",
			ava_id_agendamento: 30, // agendamento diferente que já tem avaliação
		},
	};

	await controller.atualizar(req, res);

	assert.equal(res.statusCode, 409);
	assert.match(res.corpo.msg, /já possui uma avaliação/i);
});
