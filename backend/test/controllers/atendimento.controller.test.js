import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import AtendimentoController from "../../controller/atendimento.controller.js";

after(async () => {
	await Database.fecharPool();
});

function criarContexto({
	tratamentoAgendamento = 4,
	tratamentoSelecionado = 5,
	pacienteTratamento = 8,
	atendimentosExistentes = [],
	erroDuplicidadeNoCadastro = null,
} = {}) {
	const chamadas = { cadastrar: [] };
	const agendamentoRepository = {
		async obter(id) {
			return {
				age_id_paciente: 8,
				age_id_tratamento: id === 12 ? tratamentoAgendamento : null,
			};
		},
	};
	const tratamentoRepository = {
		async consultarTratamentoPorId(id) {
			return { tra_id: id, id_paciente: pacienteTratamento };
		},
	};
	const atendimentoRepository = {
		async consultarPorAgendamento() {
			return atendimentosExistentes;
		},
		async cadastrar(atendimento) {
			if (erroDuplicidadeNoCadastro) throw erroDuplicidadeNoCadastro;
			chamadas.cadastrar.push(atendimento);
			return true;
		},
	};
	const avaliacaoRepository = {
		async obter() {
			return { ava_id_agendamento: 21 };
		},
	};
	const controller = new AtendimentoController(
		agendamentoRepository,
		tratamentoRepository,
		atendimentoRepository,
		avaliacaoRepository,
	);
	const res = {
		statusCode: 200,
		body: null,
		status(code) {
			this.statusCode = code;
			return this;
		},
		json(body) {
			this.body = body;
			return this;
		},
	};
	const req = {
		body: {
			age_id: 12,
			tra_id: tratamentoSelecionado,
			ava_id: 9,
			ate_data: "2026-11-04",
			ate_tipo: "Consulta",
		},
	};

	return { controller, req, res, chamadas };
}

test("cadastrar aceita outro tratamento do mesmo paciente", async () => {
	const { controller, req, res, chamadas } = criarContexto();

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 201);
	assert.equal(chamadas.cadastrar.length, 1);
	assert.equal(chamadas.cadastrar[0].tra_id, 5);
});

test("cadastrar usa o tratamento do agendamento quando nenhum foi selecionado", async () => {
	const { controller, req, res, chamadas } = criarContexto({ tratamentoSelecionado: null });
	delete req.body.tra_id;

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 201);
	assert.equal(chamadas.cadastrar.length, 1);
	assert.equal(chamadas.cadastrar[0].tra_id, 4);
});

test("cadastrar rejeita tratamento pertencente a outro paciente", async () => {
	const { controller, req, res, chamadas } = criarContexto({ pacienteTratamento: 19 });

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 400);
	assert.equal(res.body.msg, "O paciente do agendamento deve ser o mesmo do tratamento.");
	assert.equal(chamadas.cadastrar.length, 0);
});

test("cadastrar rejeita uma segunda consulta para o mesmo agendamento", async () => {
	const { controller, req, res, chamadas } = criarContexto({
		atendimentosExistentes: [{ ate_tipo: "Consulta", ate_status: "Concluido" }],
	});

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 409);
	assert.equal(res.body.msg, "Este agendamento já possui um atendimento cadastrado.");
	assert.equal(chamadas.cadastrar.length, 0);
});

test("cadastrar permite retorno após consulta concluída", async () => {
	const { controller, req, res, chamadas } = criarContexto({
		atendimentosExistentes: [{ ate_tipo: "Consulta", ate_status: "Concluido" }],
	});
	req.body.ate_tipo = "Retorno";

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 201);
	assert.equal(chamadas.cadastrar.length, 1);
	assert.equal(chamadas.cadastrar[0].ate_tipo, "Retorno");
});

test("cadastrar rejeita retorno quando a consulta ainda não foi concluída", async () => {
	const { controller, req, res, chamadas } = criarContexto({
		atendimentosExistentes: [{ ate_tipo: "Consulta", ate_status: "Iniciado" }],
	});
	req.body.ate_tipo = "Retorno";

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 400);
	assert.match(res.body.msg, /conclusão de uma consulta/i);
	assert.equal(chamadas.cadastrar.length, 0);
});

test("cadastrar rejeita novo retorno quando já existe um retorno não cancelado", async () => {
	const { controller, req, res, chamadas } = criarContexto({
		atendimentosExistentes: [
			{ ate_tipo: "Consulta", ate_status: "Concluido" },
			{ ate_tipo: "Retorno", ate_status: "Não iniciado" },
		],
	});
	req.body.ate_tipo = "Retorno";

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 409);
	assert.match(res.body.msg, /retorno cadastrado/i);
	assert.equal(chamadas.cadastrar.length, 0);
});

test("cadastrar rejects another return even when the previous return was cancelled", async () => {
	const { controller, req, res, chamadas } = criarContexto({
		atendimentosExistentes: [
			{ ate_tipo: "Consulta", ate_status: "Concluido" },
			{ ate_tipo: "Retorno", ate_status: "Cancelado" },
		],
	});
	req.body.ate_tipo = "Retorno";

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 409);
	assert.match(res.body.msg, /retorno cadastrado/i);
	assert.equal(chamadas.cadastrar.length, 0);
});

test("cadastrar retorna conflito se outro request inserir o atendimento primeiro", async () => {
	const erroDuplicidade = new Error("Duplicate entry '12' for key 'atendimento.id_agendamento'");
	erroDuplicidade.code = "ER_DUP_ENTRY";
	const { controller, req, res } = criarContexto({ erroDuplicidadeNoCadastro: erroDuplicidade });

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 409);
	assert.equal(res.body.msg, "Este agendamento já possui um atendimento cadastrado.");
});
