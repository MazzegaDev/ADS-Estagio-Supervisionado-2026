import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import RelatorioEvolucaoController from "../../controller/relatorioEvolucao.controller.js";

after(async () => {
	await Database.fecharPool();
});

function criarContexto() {
	const chamadas = [];
	const repo = {
		async gerarEstatisticas(filtros) {
			chamadas.push(["estatisticas", filtros]);
			return { totalEvolucoes: 0 };
		},
		async gerarGraficos(filtros) {
			chamadas.push(["graficos", filtros]);
			return { agrupamento: "diario", volumePorPeriodo: [], porProfissional: [] };
		},
		async gerarListaDetalhada(filtros) {
			chamadas.push(["listaDetalhada", filtros]);
			return [];
		},
	};
	const controller = new RelatorioEvolucaoController(repo);
	const res = {
		statusCode: 200,
		body: null,
		headers: {},
		status(statusCode) {
			this.statusCode = statusCode;
			return this;
		},
		json(body) {
			this.body = body;
			return this;
		},
		setHeader(chave, valor) {
			this.headers[chave] = valor;
		},
		send(body) {
			this.body = body;
			return this;
		},
	};
	return { controller, res, chamadas };
}

test("obterRelatorioEvolucao rejeita datas, IDs, arrays e filtros fotográficos inválidos", async (t) => {
	for (const query of [
		{ dataInicio: "16/11/2026" },
		{ dataFim: "2026-02-30" },
		{ dataInicio: "2026-11-10", dataFim: "2026-11-09" },
		{ id_profissional: "1 OR 1=1" },
		{ paciente: ["Ana"] },
		{ paciente: "x".repeat(101) },
		{ comFotos: "sim" },
		{ comFotos: ["com_fotos"] },
	]) {
		await t.test(JSON.stringify(query), async () => {
			const { controller, res, chamadas } = criarContexto();
			await controller.obterRelatorioEvolucao({ query }, res);
			assert.equal(res.statusCode, 400);
			assert.equal(chamadas.length, 0);
		});
	}
});

test("obterRelatorioEvolucao retorna o relatório com filtros validados", async () => {
	const { controller, res, chamadas } = criarContexto();

	await controller.obterRelatorioEvolucao({
		query: {
			dataInicio: "2026-11-01",
			dataFim: "2026-11-16",
			id_profissional: "4",
			paciente: "Ana",
			comFotos: "sem_fotos",
		},
	}, res);

	assert.equal(res.statusCode, 200);
	assert.deepEqual(Object.keys(res.body), ["estatisticas", "graficos", "listaDetalhada"]);
	assert.equal(chamadas.length, 3);
	assert.deepEqual(chamadas[0][1], {
		dataInicio: "2026-11-01",
		dataFim: "2026-11-16",
		id_profissional: "4",
		paciente: "Ana",
		comFotos: "sem_fotos",
	});
});

test("obterRelatorioEvolucao retorna 500 para falhas internas", async () => {
	const { controller, res } = criarContexto();
	const repoComFalha = {
		async gerarEstatisticas() {
			throw new Error("falha no banco");
		},
		async gerarGraficos() {
			return { agrupamento: "diario", volumePorPeriodo: [], porProfissional: [] };
		},
		async gerarListaDetalhada() {
			return [];
		},
	};
	const controllerComFalha = new RelatorioEvolucaoController(repoComFalha);
	const erroOriginal = console.error;
	console.error = () => {};
	try {
		await controllerComFalha.obterRelatorioEvolucao({ query: {} }, res);
	} finally {
		console.error = erroOriginal;
	}

	assert.equal(res.statusCode, 500);
	assert.equal(res.body.msg, "Erro interno ao gerar relatório de evoluções.");
});

test("exporta PDF válido e retorna 400 para filtro fotográfico inválido", async () => {
	const { controller, res } = criarContexto();
	await controller.exportarPdf({
		query: { dataInicio: "2026-11-01", dataFim: "2026-11-16", comFotos: "sem_fotos" },
	}, res);

	assert.equal(res.statusCode, 200);
	assert.equal(res.headers["Content-Type"], "application/pdf");
	assert.match(res.headers["Content-Disposition"], /relatorio-evolucoes-\d{4}-\d{2}-\d{2}\.pdf/);
	assert.equal(res.body.toString("ascii", 0, 5), "%PDF-");

	await controller.exportarPdf({ query: { comFotos: "sim" } }, res);
	assert.equal(res.statusCode, 400);
	assert.match(res.body.msg, /documentação fotográfica/i);
});
