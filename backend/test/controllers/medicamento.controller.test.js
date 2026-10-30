import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import MedicamentoController from "../../controller/medicamento.controller.js";
import MedicamentoEntity from "../../entities/medicamento.entity.js";

after(async () => {
	await Database.fecharPool();
});

function criarContexto({
	medicamentoExistente = new MedicamentoEntity(1, "Ácido Hialurônico", "Externo", "Dermatológica", "ml"),
	erroGravar = null,
	erroExcluir = null,
} = {}) {
	const chamadas = { gravar: [], atualizar: [], excluir: [] };

	const repoMock = {
		async listar() {
			return medicamentoExistente ? [medicamentoExistente] : [];
		},
		async obter(id) {
			if (medicamentoExistente && Number(medicamentoExistente.med_id) === Number(id)) {
				return medicamentoExistente;
			}
			return null;
		},
		async gravar(entidade) {
			chamadas.gravar.push(entidade);
			if (erroGravar) throw erroGravar;
			entidade.med_id = 10;
			return true;
		},
		async atualizar(entidade) {
			chamadas.atualizar.push(entidade);
			return true;
		},
		async excluir(id) {
			chamadas.excluir.push(id);
			if (erroExcluir) throw erroExcluir;
			return medicamentoExistente && Number(medicamentoExistente.med_id) === Number(id);
		},
	};

	const controller = new MedicamentoController(repoMock);

	const res = {
		statusCode: 200,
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

	return { controller, res, repoMock, chamadas };
}

test("cadastrar medicamento com dados válidos retorna 201", async () => {
	const { controller, res, chamadas } = criarContexto();
	const req = {
		body: {
			med_principioAtivo: "Bioestimulador de Colágeno",
			med_tipo: "Externo",
			med_modoDeConsumo: "Subcutanea",
			med_unidadeDeMedida: "ampola",
		},
	};

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 201);
	assert.equal(res.corpo?.msg, "Medicamento cadastrado com sucesso");
	assert.equal(chamadas.gravar.length, 1);
});

test("cadastrar medicamento rejeita parâmetros incompletos com 400", async () => {
	const { controller, res, chamadas } = criarContexto();
	const req = {
		body: {
			med_principioAtivo: "",
			med_tipo: "Externo",
		},
	};

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 400);
	assert.match(res.corpo?.msg, /parâmetros incorretos/i);
	assert.equal(chamadas.gravar.length, 0);
});

test("consultar medicamentos retorna 200 e lista", async () => {
	const { controller, res } = criarContexto();
	await controller.consultar({}, res);

	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo.length, 1);
});

test("consultarPorId retorna 200 para existente e 404 para inexistente", async () => {
	const { controller, res } = criarContexto();

	await controller.consultarPorId({ params: { id: "1" } }, res);
	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo.med_id, 1);

	await controller.consultarPorId({ params: { id: "999" } }, res);
	assert.equal(res.statusCode, 404);
	assert.match(res.corpo?.msg, /registro não encontrado/i);
});

test("atualizar medicamento com dados válidos retorna 200", async () => {
	const { controller, res, chamadas } = criarContexto();
	const req = {
		body: {
			med_id: 1,
			med_principioAtivo: "Ácido Hialurônico 2%",
			med_tipo: "Externo",
			med_modoDeConsumo: "Dermatológica",
			med_unidadeDeMedida: "seringa",
		},
	};

	await controller.atualizar(req, res);

	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo?.msg, "Dados atualizados com sucesso");
	assert.equal(chamadas.atualizar.length, 1);
});

test("atualizar medicamento retorna 400 com id ausente ou dados inválidos", async () => {
	const { controller, res } = criarContexto();

	await controller.atualizar({ body: { med_id: null } }, res);
	assert.equal(res.statusCode, 400);

	await controller.atualizar({ body: { med_id: 1, med_principioAtivo: "" } }, res);
	assert.equal(res.statusCode, 400);
});

test("atualizar medicamento inexistente retorna 404", async () => {
	const { controller, res } = criarContexto({ medicamentoExistente: null });
	const req = {
		body: {
			med_id: 999,
			med_principioAtivo: "Inexistente",
			med_tipo: "Externo",
			med_modoDeConsumo: "Oral",
			med_unidadeDeMedida: "mg",
		},
	};

	await controller.atualizar(req, res);

	assert.equal(res.statusCode, 404);
	assert.match(res.corpo?.msg, /registro não encontrado/i);
});

test("deletar medicamento existente retorna 200", async () => {
	const { controller, res, chamadas } = criarContexto();

	await controller.deletar({ params: { id: "1" } }, res);

	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo?.msg, "Registro deletado");
	assert.deepEqual(chamadas.excluir, ["1"]);
});

test("deletar medicamento inexistente retorna 404", async () => {
	const { controller, res } = criarContexto({ medicamentoExistente: null });

	await controller.deletar({ params: { id: "999" } }, res);

	assert.equal(res.statusCode, 404);
	assert.match(res.corpo?.msg, /registro não encontrado/i);
});

test("deletar medicamento vinculado a receitas retorna 409", async () => {
	const erroFk = new Error("Row referenced");
	erroFk.code = "ER_ROW_IS_REFERENCED_2";
	const { controller, res } = criarContexto({ erroExcluir: erroFk });

	await controller.deletar({ params: { id: "1" } }, res);

	assert.equal(res.statusCode, 409);
	assert.match(res.corpo?.msg, /vinculad/i);
});
