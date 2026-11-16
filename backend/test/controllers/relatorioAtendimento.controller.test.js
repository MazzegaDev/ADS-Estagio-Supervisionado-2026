import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import RelatorioAtendimentoController from "../../controller/relatorioAtendimento.controller.js";

after(async () => {
	await Database.fecharPool();
});

function criarContextoMock({
	indicadores = { total: 4, concluidos: 2, emAndamento: 1, naoIniciados: 1, cancelados: 0 },
	grafico = [{ periodo: "2026-10-24", rotulo: "24/10", total: 2 }],
	atendimentos = [
		{
			ate_id: 1,
			ate_data: "2026-10-24",
			ate_horarioInicio: "10:00",
			ate_horarioFim: "11:00",
			ate_tipo: "Consulta",
			ate_status: "Concluido",
			status_apresentado: "Concluído",
			paciente: { id: 1, nome: "Patrícia" },
			tratamento: { id: 1, nome: "Hidratação" },
			profissional: { id: 1, nome: "Mariana" },
		},
	],
	repoErro = null,
} = {}) {
	const chamadas = { indicadores: [], grafico: [], paginados: [], todos: [] };

	const repoMock = {
		async obterIndicadores(filtros) {
			chamadas.indicadores.push(filtros);
			if (repoErro) throw repoErro;
			return indicadores;
		},
		async obterGraficoConcluidos(filtros) {
			chamadas.grafico.push(filtros);
			if (repoErro) throw repoErro;
			return grafico;
		},
		async obterAtendimentosPaginados(filtros, opcoes) {
			chamadas.paginados.push({ filtros, opcoes });
			if (repoErro) throw repoErro;
			return atendimentos;
		},
		async obterTodosAtendimentos(filtros, ordenacao) {
			chamadas.todos.push({ filtros, ordenacao });
			if (repoErro) throw repoErro;
			return atendimentos;
		},
	};

	const pacienteRepoMock = {
		async obter(id) {
			return { pac_id: id, pac_nome: "Patrícia Santos" };
		},
	};

	const tratamentoRepoMock = {
		async consultarTratamentoPorId(id) {
			return { tra_id: id, tra_nome: "Hidratação Facial" };
		},
	};

	const controller = new RelatorioAtendimentoController(
		repoMock,
		pacienteRepoMock,
		tratamentoRepoMock
	);

	return { controller, chamadas };
}

function criarMockResposta() {
	return {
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
			return this;
		},
		send(dados) {
			this.corpo = dados;
			return this;
		},
	};
}

test("obterRelatorioAtendimentos valida formato de datas inválidas e retorna 400", async () => {
	const { controller } = criarContextoMock();
	const res = criarMockResposta();
	const req = { query: { dataInicio: "data-invalida", dataFim: "2026-10-25" } };

	await controller.obterRelatorioAtendimentos(req, res);

	assert.equal(res.statusCode, 400);
	assert.match(res.corpo.msg, /formato válido AAAA-MM-DD/);
});

test("obterRelatorioAtendimentos valida se data inicial é posterior à final e retorna 400", async () => {
	const { controller } = criarContextoMock();
	const res = criarMockResposta();
	const req = { query: { dataInicio: "2026-10-30", dataFim: "2026-10-10" } };

	await controller.obterRelatorioAtendimentos(req, res);

	assert.equal(res.statusCode, 400);
	assert.match(res.corpo.msg, /data inicial não pode ser posterior à data final/);
});

test("obterRelatorioAtendimentos valida identificadores de paciente e tratamento inválidos", async () => {
	const { controller } = criarContextoMock();

	const resPac = criarMockResposta();
	await controller.obterRelatorioAtendimentos({ query: { idPaciente: "abc" } }, resPac);
	assert.equal(resPac.statusCode, 400);
	assert.match(resPac.corpo.msg, /paciente informado não é válido/);

	const resTrat = criarMockResposta();
	await controller.obterRelatorioAtendimentos({ query: { idTratamento: "-5" } }, resTrat);
	assert.equal(resTrat.statusCode, 400);
	assert.match(resTrat.corpo.msg, /tratamento informado não é válido/);
});

test("obterRelatorioAtendimentos valida status inexistente e retorna 400", async () => {
	const { controller } = criarContextoMock();
	const res = criarMockResposta();
	const req = { query: { status: "StatusInvalido" } };

	await controller.obterRelatorioAtendimentos(req, res);

	assert.equal(res.statusCode, 400);
	assert.match(res.corpo.msg, /status informado não é válido/);
});

test("obterRelatorioAtendimentos retorna indicadores, gráfico e paginação corretos com status 200", async () => {
	const { controller, chamadas } = criarContextoMock();
	const res = criarMockResposta();
	const req = {
		query: {
			dataInicio: "2026-10-01",
			dataFim: "2026-10-31",
			pagina: "1",
			limite: "10",
			ordenarPor: "paciente",
			ordem: "asc",
		},
	};

	await controller.obterRelatorioAtendimentos(req, res);

	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo.indicadores.total, 4);
	assert.equal(res.corpo.indicadores.concluidos, 2);
	assert.equal(res.corpo.paginacao.paginaAtual, 1);
	assert.equal(res.corpo.paginacao.totalRegistros, 4);
	assert.equal(res.corpo.atendimentos.length, 1);
	assert.equal(chamadas.indicadores.length, 1);
	assert.equal(chamadas.paginados[0].opcoes.ordenarPor, "paciente");
	assert.equal(chamadas.paginados[0].opcoes.ordem, "asc");
});

test("obterRelatorioAtendimentos trata erros internos com status 500", async () => {
	const { controller } = criarContextoMock({ repoErro: new Error("Falha de conexão com o banco") });
	const res = criarMockResposta();
	const req = { query: {} };

	await controller.obterRelatorioAtendimentos(req, res);

	assert.equal(res.statusCode, 500);
	assert.match(res.corpo.msg, /Erro interno/);
});

test("exportarPdf gera documento com headers corretos e anexo PDF", async () => {
	const { controller } = criarContextoMock();
	const res = criarMockResposta();
	const req = {
		query: {
			dataInicio: "2026-10-01",
			dataFim: "2026-10-31",
			idPaciente: "1",
		},
	};

	await controller.exportarPdf(req, res);

	assert.equal(res.headers["Content-Type"], "application/pdf");
	assert.match(res.headers["Content-Disposition"], /attachment; filename="relatorio-atendimentos/);
	assert.ok(res.corpo instanceof Buffer);
	assert.equal(res.corpo.toString("ascii", 0, 5), "%PDF-");
	assert.ok(res.corpo.length > 500);

	await controller.exportarPdf({ query: { dataFim: "2026-02-30" } }, res);
	assert.equal(res.statusCode, 400);
	assert.match(res.corpo.msg, /formato válido AAAA-MM-DD/);
});
