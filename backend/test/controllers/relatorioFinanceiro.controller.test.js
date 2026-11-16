import assert from "node:assert/strict";
import test, { after } from "node:test";
import { PDFDocument } from "pdf-lib";
import Database from "../../database/db.js";
import RelatorioFinanceiroController from "../../controller/relatorioFinanceiro.controller.js";

after(async () => {
	await Database.fecharPool();
});

function criarContextoMock({
	indicadores = { total: 3, totalReceitas: 1500, totalDespesas: null, saldoPeriodo: null, pendentes: null },
	grafico = [{ periodo: "2026-10-01", rotulo: "01/10", receitas: 500, despesas: 0 }],
	movimentacoes = [{ mov_id: 1, data: "2026-10-01", valor: 500, status: "Recebido", paciente: { nome: "Ana" } }],
	repoErro = null,
} = {}) {
	const repoMock = {
		async obterIndicadores(filtros) {
			if (repoErro) throw repoErro;
			return indicadores;
		},
		async obterGraficoFinanceiro(filtros) {
			if (repoErro) throw repoErro;
			return grafico;
		},
		async obterReceitasPorTratamento(filtros) {
			if (repoErro) throw repoErro;
			return [];
		},
		async obterReceitasPorPaciente(filtros) {
			if (repoErro) throw repoErro;
			return [];
		},
		async obterReceitasPorFormaPagamento(filtros) {
			if (repoErro) throw repoErro;
			return [];
		},
		async obterMovimentacoesPaginadas(filtros, opcoes) {
			if (repoErro) throw repoErro;
			return movimentacoes;
		},
		async obterTodasMovimentacoes(filtros, ordenacao) {
			if (repoErro) throw repoErro;
			return movimentacoes;
		},
	};

	const controller = new RelatorioFinanceiroController(repoMock);
	return { controller };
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

test("obterRelatorioFinanceiro rejeita datas inválidas e retorna 400", async () => {
	const { controller } = criarContextoMock();
	const res = criarMockResposta();
	await controller.obterRelatorioFinanceiro({ query: { dataInicio: "31-10-2026" } }, res);
	assert.equal(res.statusCode, 400);
	assert.match(res.corpo.msg, /formato válido AAAA-MM-DD/);
});

test("obterRelatorioFinanceiro retorna indicadores, gráfico e paginação com status 200", async () => {
	const { controller } = criarContextoMock();
	const res = criarMockResposta();
	await controller.obterRelatorioFinanceiro({ query: { dataInicio: "2026-10-01", dataFim: "2026-10-31", pagina: "1", limite: "10" } }, res);
	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo.indicadores.total, 3);
	assert.equal(res.corpo.paginacao.paginaAtual, 1);
	assert.equal(res.corpo.movimentacoes.length, 1);
	assert.equal(res.corpo.indicadores.totalDespesas, null);
	assert.equal(res.corpo.comparacao.receitas.valorAnterior, 1500);
});

test("comparação por período usa intervalo anterior de mesma duração", async () => {
	const { controller } = criarContextoMock();
	const res = criarMockResposta();
	await controller.obterRelatorioFinanceiro({
		query: { dataInicio: "2026-10-01", dataFim: "2026-10-31", compararCom: "periodo-anterior" },
	}, res);
	assert.equal(res.statusCode, 200);
	assert.deepEqual(res.corpo.comparacao.periodo, { dataInicio: "2026-08-31", dataFim: "2026-09-30" });
});

test("obterRelatorioFinanceiro informa que status de quitação não existe", async () => {
	const { controller } = criarContextoMock();
	const res = criarMockResposta();
	await controller.obterRelatorioFinanceiro({ query: { statusFinanceiro: "pendente" } }, res);
	assert.equal(res.statusCode, 400);
	assert.match(res.corpo.msg, /não armazena situação de quitação/);
});

test("exportarPdf gera PDF com headers corretos", async () => {
	const { controller } = criarContextoMock();
	const res = criarMockResposta();
	await controller.exportarPdf({ query: { dataInicio: "2026-10-01", dataFim: "2026-10-31" } }, res);
	assert.equal(res.headers["Content-Type"], "application/pdf");
	assert.match(res.headers["Content-Disposition"], /attachment; filename="relatorio-financeiro-/);
	assert.ok(Buffer.isBuffer(res.corpo));
	assert.equal(res.corpo.toString("ascii", 0, 5), "%PDF-");
	assert.ok(res.corpo.length > 500);

	await controller.exportarPdf({ query: { dataFim: "2026-02-30" } }, res);
	assert.equal(res.statusCode, 400);
	assert.match(res.corpo.msg, /formato válido AAAA-MM-DD/);
});

test("exportarPdf pagina todas as movimentações além da primeira página", async () => {
	const movimentacoes = Array.from({ length: 40 }, (_, indice) => ({
		mov_id: indice + 1,
		data: "2026-10-01",
		valor: 50,
		formaPagamento: "PIX",
		status: "Registrada",
		paciente: { nome: `Paciente ${indice + 1}` },
		tratamento: { nome: "Tratamento" },
	}));
	const { controller } = criarContextoMock({ movimentacoes });
	const res = criarMockResposta();
	await controller.exportarPdf({ query: {} }, res);

	const documento = await PDFDocument.load(res.corpo);
	assert.ok(documento.getPageCount() > 1);
});
