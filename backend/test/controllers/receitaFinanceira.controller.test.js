import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import ReceitaFinanceiraController from "../../controller/receitaFinanceira.controller.js";
import ReceitaFinanceiraEntity from "../../entities/receitaFinanceira.entity.js";

after(async () => {
	await Database.fecharPool();
});

function criarContexto({
	receitaExistente = new ReceitaFinanceiraEntity(1, "2026-10-30", 250, "PIX", 10),
	atendimentoExistente = {
		ate_id: 10,
		ate_status: "Concluido",
		age_status: "Agendado",
	},
	listaReceitas = [],
	atendimentosRealizados = [],
	erroGravar = null,
} = {}) {
	const chamadas = { gravar: [], atualizar: [], excluir: [], atendimentosRealizadosFiltros: [] };

	const repoMock = {
		async listar() {
			return listaReceitas.length ? listaReceitas : (receitaExistente ? [receitaExistente] : []);
		},
		async obter(id) {
			if (receitaExistente && Number(receitaExistente.rece_id) === Number(id)) {
				return receitaExistente;
			}
			return null;
		},
		async listarPorAtendimento(idAtendimento) {
			if (receitaExistente && Number(receitaExistente.ate_id) === Number(idAtendimento)) {
				return [receitaExistente];
			}
			return [];
		},
		async consultarAtendimentosRealizados(filtros) {
			chamadas.atendimentosRealizadosFiltros.push(filtros);
			return atendimentosRealizados;
		},
		async gravar(entidade) {
			chamadas.gravar.push(entidade);
			if (erroGravar) throw erroGravar;
			entidade.rece_id = 15;
			return true;
		},
		async atualizar(entidade) {
			chamadas.atualizar.push(entidade);
			return true;
		},
		async excluir(id) {
			chamadas.excluir.push(id);
			return receitaExistente && Number(receitaExistente.rece_id) === Number(id);
		},
	};

	const atendimentoRepoMock = {
		async consultarPorId(id) {
			if (atendimentoExistente && Number(atendimentoExistente.ate_id) === Number(id)) {
				return atendimentoExistente;
			}
			return null;
		},
	};

	const controller = new ReceitaFinanceiraController(repoMock, atendimentoRepoMock);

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

	return { controller, res, repoMock, atendimentoRepoMock, chamadas };
}

test("cadastrar receita financeira vinculada a atendimento concluído retorna 201", async () => {
	const { controller, res, chamadas } = criarContexto();
	const req = {
		body: {
			rece_data: "2026-10-30",
			rece_valor: 180.0,
			rece_pagamento: "PIX",
			ate_id: 10,
		},
	};

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 201);
	assert.equal(res.corpo?.msg, "Receita financeira cadastrada com sucesso");
	assert.equal(chamadas.gravar.length, 1);
	assert.equal(chamadas.gravar[0].rece_valor, 180.0);
});

test("cadastrar receita financeira rejeita parâmetros inválidos com 400", async () => {
	const { controller, res, chamadas } = criarContexto();
	const req = {
		body: {
			rece_data: "",
			rece_valor: -10,
			rece_pagamento: "",
			ate_id: 0,
		},
	};

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 400);
	assert.match(res.corpo?.msg, /parâmetros incorretos/i);
	assert.equal(chamadas.gravar.length, 0);
});

test("cadastrar receita financeira retorna 404 para atendimento inexistente", async () => {
	const { controller, res, chamadas } = criarContexto({ atendimentoExistente: null });
	const req = {
		body: {
			rece_data: "2026-10-30",
			rece_valor: 150,
			rece_pagamento: "Dinheiro",
			ate_id: 999,
		},
	};

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 404);
	assert.match(res.corpo?.msg, /atendimento não encontrado/i);
	assert.equal(chamadas.gravar.length, 0);
});

test("cadastrar receita financeira impede vincular a atendimento não concluído com 400", async () => {
	const atendimentoPendente = { ate_id: 10, ate_status: "Iniciado", age_status: "Agendado" };
	const { controller, res, chamadas } = criarContexto({ atendimentoExistente: atendimentoPendente });

	const req = {
		body: {
			rece_data: "2026-10-30",
			rece_valor: 200,
			rece_pagamento: "PIX",
			ate_id: 10,
		},
	};

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 400);
	assert.match(res.corpo?.msg, /apenas atendimentos realizados/i);
	assert.equal(chamadas.gravar.length, 0);
});

test("cadastrar receita financeira impede vincular a atendimento com agendamento cancelado com 400", async () => {
	const atendimentoCancelado = { ate_id: 10, ate_status: "Concluido", age_status: "Cancelado" };
	const { controller, res, chamadas } = criarContexto({ atendimentoExistente: atendimentoCancelado });

	const req = {
		body: {
			rece_data: "2026-10-30",
			rece_valor: 200,
			rece_pagamento: "PIX",
			ate_id: 10,
		},
	};

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 400);
	assert.match(res.corpo?.msg, /apenas atendimentos realizados/i);
	assert.equal(chamadas.gravar.length, 0);
});

test("consultar receitas retorna 200 e lista", async () => {
	const { controller, res } = criarContexto();
	await controller.consultar({}, res);

	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo.length, 1);
});

test("consultarAtendimentosRealizados repassa filtros e retorna 200", async () => {
	const atendimentos = [{ ate_id: 10, pac_nome: "Patrícia", ate_status: "Concluido" }];
	const { controller, res, chamadas } = criarContexto({ atendimentosRealizados: atendimentos });

	const req = {
		query: {
			pacienteId: "2",
			dataInicio: "2026-10-01",
			dataFim: "2026-10-30",
		},
	};

	await controller.consultarAtendimentosRealizados(req, res);

	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo.length, 1);
	assert.equal(res.corpo[0].ate_id, 10);
	assert.deepEqual(chamadas.atendimentosRealizadosFiltros, [
		{ pacienteId: "2", dataInicio: "2026-10-01", dataFim: "2026-10-30" },
	]);
});

test("consultarPorAtendimento retorna receitas daquele atendimento", async () => {
	const { controller, res } = criarContexto();

	await controller.consultarPorAtendimento({ params: { idAtendimento: "10" } }, res);
	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo.length, 1);
	assert.equal(res.corpo[0].ate_id, 10);

	await controller.consultarPorAtendimento({ params: { idAtendimento: "999" } }, res);
	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo.length, 0);
});

test("consultarPorId retorna 200 para receita existente e 404 para inexistente", async () => {
	const { controller, res } = criarContexto();

	await controller.consultarPorId({ params: { id: "1" } }, res);
	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo.rece_id, 1);

	await controller.consultarPorId({ params: { id: "999" } }, res);
	assert.equal(res.statusCode, 404);
	assert.match(res.corpo?.msg, /registro não encontrado/i);
});

test("atualizar receita financeira com dados válidos retorna 200", async () => {
	const { controller, res, chamadas } = criarContexto();
	const req = {
		body: {
			rece_id: 1,
			rece_data: "2026-10-31",
			rece_valor: 350.0,
			rece_pagamento: "Cartão de Crédito",
			ate_id: 10,
		},
	};

	await controller.atualizar(req, res);

	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo?.msg, "Dados atualizados com sucesso");
	assert.equal(chamadas.atualizar.length, 1);
});

test("atualizar receita financeira retorna 400 para id ausente ou dados inválidos", async () => {
	const { controller, res } = criarContexto();

	await controller.atualizar({ body: { rece_id: null, rece_valor: 100 } }, res);
	assert.equal(res.statusCode, 400);

	await controller.atualizar({ body: { rece_id: 1, rece_valor: -50 } }, res);
	assert.equal(res.statusCode, 400);
});

test("atualizar receita financeira retorna 404 quando receita não existe", async () => {
	const { controller, res } = criarContexto({ receitaExistente: null });
	const req = {
		body: {
			rece_id: 999,
			rece_data: "2026-10-30",
			rece_valor: 100,
			rece_pagamento: "PIX",
			ate_id: 10,
		},
	};

	await controller.atualizar(req, res);
	assert.equal(res.statusCode, 404);
	assert.match(res.corpo?.msg, /registro não encontrado/i);
});

test("deletar receita financeira com sucesso retorna 200", async () => {
	const { controller, res, chamadas } = criarContexto();

	await controller.deletar({ params: { id: "1" } }, res);

	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo?.msg, "Registro deletado");
	assert.deepEqual(chamadas.excluir, ["1"]);
});

test("deletar receita financeira retorna 404 quando não encontrada", async () => {
	const { controller, res } = criarContexto({ receitaExistente: null });

	await controller.deletar({ params: { id: "999" } }, res);

	assert.equal(res.statusCode, 404);
	assert.match(res.corpo?.msg, /registro não encontrado/i);
});

