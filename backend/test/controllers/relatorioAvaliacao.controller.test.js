import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import RelatorioAvaliacaoController from "../../controller/relatorioAvaliacao.controller.js";

after(async () => {
	await Database.fecharPool();
});

function criarContexto() {
	const chamadas = [];
	const repo = {
		async gerarEstatisticas(filtros) {
			chamadas.push(["estatisticas", filtros]);
			return {
				totalAvaliacoes: 2,
				pacientesUnicos: 2,
				mediaDiaria: 1,
				profissionalDestaque: null,
			};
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
	const controller = new RelatorioAvaliacaoController(repo);
	const res = {
		statusCode: 200,
		body: null,
		status(statusCode) {
			this.statusCode = statusCode;
			return this;
		},
		json(body) {
			this.body = body;
			return this;
		},
	};
	return { controller, res, chamadas };
}

test("obterRelatorioAvaliacao valida datas e profissional antes de consultar", async (t) => {
	for (const query of [
		{ dataInicio: "09/11/2026" },
		{ dataFim: "2026-02-30" },
		{ dataInicio: "2026-11-10", dataFim: "2026-11-09" },
		{ id_profissional: "1 OR 1=1" },
		{ dataInicio: ["2026-11-01"] },
		{ paciente: ["Maria"] },
		{ paciente: "x".repeat(101) },
	]) {
		await t.test(JSON.stringify(query), async () => {
			const { controller, res, chamadas } = criarContexto();
			await controller.obterRelatorioAvaliacao({ query }, res);
			assert.equal(res.statusCode, 400);
			assert.equal(chamadas.length, 0);
		});
	}
});

test("obterRelatorioAvaliacao returns the complete report with validated filters", async () => {
	const { controller, res, chamadas } = criarContexto();

	await controller.obterRelatorioAvaliacao({
		query: {
			dataInicio: "2026-11-01",
			dataFim: "2026-11-09",
			id_profissional: "4",
			paciente: "Maria",
		},
	}, res);

	assert.equal(res.statusCode, 200);
	assert.deepEqual(Object.keys(res.body), ["estatisticas", "graficos", "listaDetalhada"]);
	assert.equal(chamadas.length, 3);
	assert.deepEqual(chamadas[0][1], {
		dataInicio: "2026-11-01",
		dataFim: "2026-11-09",
		id_profissional: "4",
		paciente: "Maria",
	});
});
