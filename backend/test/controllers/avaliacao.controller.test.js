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
