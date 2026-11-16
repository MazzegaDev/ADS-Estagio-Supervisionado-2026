import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import RelatorioPacienteController from "../../controller/relatorioPaciente.controller.js";

after(async () => {
	await Database.fecharPool();
});

function criarContexto({ erroRepo = null } = {}) {
	const chamadas = { estatisticas: [], grafico: [], lista: [] };
	const repo = {
		async gerarEstatisticas(filtros) {
			chamadas.estatisticas.push(filtros);
			if (erroRepo) throw erroRepo;
			return { totalPacientes: 2, novosPacientes: 1, ativos: 1, inativos: 1 };
		},
		async gerarDadosGrafico(filtros) {
			chamadas.grafico.push(filtros);
			if (erroRepo) throw erroRepo;
			return [{ periodo: "10/2026", quantidade: 1 }];
		},
		async gerarListaDetalhada(filtros) {
			chamadas.lista.push(filtros);
			if (erroRepo) throw erroRepo;
			return [{ paciente_id: 1, nome: "Ana", status: "Ativo" }];
		},
	};
	const controller = new RelatorioPacienteController(repo);
	const res = {
		statusCode: null,
		corpo: null,
		headers: {},
		status(code) {
			this.statusCode = code;
			return this;
		},
		json(data) {
			this.corpo = data;
			return this;
		},
		setHeader(chave, valor) {
			this.headers[chave] = valor;
		},
		send(data) {
			this.corpo = data;
			return this;
		},
	};

	return { controller, res, chamadas };
}

test("retorna estatísticas, gráfico e lista detalhada para filtros válidos", async () => {
	const { controller, res, chamadas } = criarContexto();

	await controller.obterRelatorioPacientes({
		query: {
			dataCadastroInicio: "2026-01-01",
			dataCadastroFim: "2026-12-31",
			status: "ativo",
			buscaTextual: "Ana",
		},
	}, res);

	assert.equal(res.statusCode, 200);
	assert.deepEqual(res.corpo.estatisticas, {
		totalPacientes: 2,
		novosPacientes: 1,
		ativos: 1,
		inativos: 1,
	});
	assert.deepEqual(res.corpo.grafico, [{ periodo: "10/2026", quantidade: 1 }]);
	assert.equal(res.corpo.listaDetalhada[0].nome, "Ana");
	assert.deepEqual(chamadas.estatisticas, [{
		dataCadastroInicio: "2026-01-01",
		dataCadastroFim: "2026-12-31",
		status: "Ativo",
		buscaTextual: "Ana",
	}]);
	assert.deepEqual(chamadas.grafico, chamadas.estatisticas);
	assert.deepEqual(chamadas.lista, chamadas.estatisticas);
});

test("rejeita datas inválidas e intervalos invertidos com 400", async () => {
	const { controller, res } = criarContexto();

	await controller.obterRelatorioPacientes({
		query: { dataCadastroInicio: "2026-02-30" },
	}, res);
	assert.equal(res.statusCode, 400);
	assert.match(res.corpo.msg, /formato válido AAAA-MM-DD/);

	await controller.obterRelatorioPacientes({
		query: { dataCadastroInicio: "2026-12-01", dataCadastroFim: "2026-01-01" },
	}, res);
	assert.equal(res.statusCode, 400);
	assert.match(res.corpo.msg, /data inicial não pode ser posterior/i);
});

test("rejeita status inválido e parâmetros repetidos com 400", async () => {
	const { controller, res } = criarContexto();

	await controller.obterRelatorioPacientes({ query: { status: "Suspenso" } }, res);
	assert.equal(res.statusCode, 400);
	assert.match(res.corpo.msg, /status informado não é válido/i);

	await controller.obterRelatorioPacientes({
		query: { status: ["Ativo", "Inativo"] },
	}, res);
	assert.equal(res.statusCode, 400);
	assert.match(res.corpo.msg, /valores únicos/i);
});

test("rejeita busca textual longa e parâmetros repetidos com 400", async () => {
	const { controller, res } = criarContexto();

	await controller.obterRelatorioPacientes({
		query: { buscaTextual: "a".repeat(101) },
	}, res);
	assert.equal(res.statusCode, 400);
	assert.match(res.corpo.msg, /no máximo 100 caracteres/i);

	await controller.obterRelatorioPacientes({
		query: { buscaTextual: ["Ana", "Maria"] },
	}, res);
	assert.equal(res.statusCode, 400);
	assert.match(res.corpo.msg, /valores únicos/i);
});

test("retorna 500 quando a consulta falha", async () => {
	const { controller, res } = criarContexto({ erroRepo: new Error("Falha no banco") });

	await controller.obterRelatorioPacientes({ query: {} }, res);

	assert.equal(res.statusCode, 500);
	assert.match(res.corpo.msg, /Erro interno/);
});

test("exporta PDF válido e rejeita filtros inválidos", async () => {
	const { controller, res, chamadas } = criarContexto();
	await controller.exportarPdf({
		query: { dataCadastroInicio: "2026-01-01", dataCadastroFim: "2026-12-31" },
	}, res);

	assert.equal(res.statusCode, 200);
	assert.equal(res.headers["Content-Type"], "application/pdf");
	assert.match(res.headers["Content-Disposition"], /relatorio-pacientes-\d{4}-\d{2}-\d{2}\.pdf/);
	assert.equal(res.corpo.toString("ascii", 0, 5), "%PDF-");
	assert.equal(chamadas.estatisticas.length, 1);
	assert.equal(chamadas.lista.length, 1);

	const contextoInvalido = criarContexto();
	await contextoInvalido.controller.exportarPdf({
		query: { dataCadastroInicio: "2026-02-30" },
	}, contextoInvalido.res);
	assert.equal(contextoInvalido.res.statusCode, 400);
	assert.equal(contextoInvalido.chamadas.estatisticas.length, 0);
});
