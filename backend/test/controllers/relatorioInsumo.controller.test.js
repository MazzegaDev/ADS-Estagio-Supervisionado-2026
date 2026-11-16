import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import RelatorioInsumoController from "../../controller/relatorioInsumo.controller.js";

after(async () => {
	await Database.fecharPool();
});

function criarContextoMock({
	indicadores = { totalInsumos: 2, totalUnidadesUtilizadas: 15, atendimentosComInsumos: 3, insumoMaisUtilizado: "Hidrante" },
	grafico = [{ periodo: "2026-10-01", rotulo: "01/10", total: 5 }],
	insumos = [{ insumo: { id: 1, nome: "Hidrante" }, quantidadeUtilizada: 5, paciente: { nome: "Ana" }, dataUtilizacao: "2026-10-01" }],
	repoErro = null,
} = {}) {
	const repoMock = {
		async obterIndicadores(filtros) {
			if (repoErro) throw repoErro;
			return indicadores;
		},
		async obterGraficoUtilizacao(filtros) {
			if (repoErro) throw repoErro;
			return grafico;
		},
		async obterInsumosPaginados(filtros, opcoes) {
			if (repoErro) throw repoErro;
			return insumos;
		},
		async obterTodosInsumos(filtros, ordenacao) {
			if (repoErro) throw repoErro;
			return insumos;
		},
	};

	const controller = new RelatorioInsumoController(repoMock);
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

test("obterRelatorioInsumos valida datas inválidas e retorna 400", async () => {
	const { controller } = criarContextoMock();
	const res = criarMockResposta();
	await controller.obterRelatorioInsumos({ query: { dataInicio: "data-invalida" } }, res);
	assert.equal(res.statusCode, 400);
	assert.match(res.corpo.msg, /formato válido AAAA-MM-DD/);
});

test("obterRelatorioInsumos retorna indicadores, gráfico e paginação com status 200", async () => {
	const { controller } = criarContextoMock();
	const res = criarMockResposta();
	await controller.obterRelatorioInsumos({ query: { dataInicio: "2026-10-01", dataFim: "2026-10-31", pagina: "1", limite: "10" } }, res);
	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo.indicadores.totalInsumos, 2);
	assert.equal(res.corpo.paginacao.paginaAtual, 1);
	assert.equal(res.corpo.insumos.length, 1);
});

test("exportarPdf gera PDF em buffer válido", async () => {
	const { controller } = criarContextoMock();
	const res = criarMockResposta();
	await controller.exportarPdf({ query: { dataInicio: "2026-10-01", dataFim: "2026-10-31" } }, res);
	assert.equal(res.headers["Content-Type"], "application/pdf");
	assert.match(res.headers["Content-Disposition"], /attachment; filename="relatorio-insumos-/);
	assert.ok(Buffer.isBuffer(res.corpo));
	assert.equal(res.corpo.toString("ascii", 0, 5), "%PDF-");
	assert.ok(res.corpo.length > 500);

	await controller.exportarPdf({ query: { dataInicio: "2026-02-30" } }, res);
	assert.equal(res.statusCode, 400);
	assert.match(res.corpo.msg, /formato válido AAAA-MM-DD/);
});
