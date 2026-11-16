import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import RelatorioServicoController from "../../controller/relatorioServico.controller.js";

after(async () => {
	await Database.fecharPool();
});

function criarContexto() {
	const chamadas = [];
	const repo = {
		async gerarEstatisticas(filtros) {
			chamadas.push(["estatisticas", filtros]);
			return {
				totalServicos: 1,
				valorMedio: 110,
				servicoMaisDemandado: { id: 2, nome: "Hidratação facial", totalAgendamentos: 3 },
			};
		},
		async gerarGraficos(filtros) {
			chamadas.push(["graficos", filtros]);
			return [{ id: 2, nome: "Hidratação facial", totalAgendamentos: 3 }];
		},
		async gerarListaDetalhada(filtros) {
			chamadas.push(["listaDetalhada", filtros]);
			return [{
				id: 2,
				nome: "Hidratação facial",
				duracao: "00:45",
				valor: 110,
				totalAgendamentos: 3,
			}];
		},
	};
	const res = {
		statusCode: null,
		body: null,
		headers: {},
		status(code) {
			this.statusCode = code;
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
	return { controller: new RelatorioServicoController(repo), res, chamadas };
}

test("retorna estatísticas, gráfico e lista do catálogo para filtros válidos", async () => {
	const { controller, res, chamadas } = criarContexto();
	await controller.obterRelatorioServicos({
		query: { dataInicio: "2026-11-01", dataFim: "2026-11-30", busca: "facial" },
	}, res);

	assert.equal(res.statusCode, 200);
	assert.deepEqual(Object.keys(res.body), ["estatisticas", "graficos", "listaDetalhada"]);
	assert.equal(res.body.listaDetalhada[0].nome, "Hidratação facial");
	assert.deepEqual(chamadas[0][1], {
		dataInicio: "2026-11-01",
		dataFim: "2026-11-30",
		busca: "facial",
	});
});

test("exporta PDF válido e responde 400 para filtros inválidos", async () => {
	const { controller, res, chamadas } = criarContexto();
	await controller.exportarPdf({
		query: { dataInicio: "2026-11-01", dataFim: "2026-11-30", busca: "facial" },
	}, res);

	assert.equal(res.statusCode, 200);
	assert.equal(res.headers["Content-Type"], "application/pdf");
	assert.match(res.headers["Content-Disposition"], /relatorio-servicos-\d{4}-\d{2}-\d{2}\.pdf/);
	assert.equal(res.body.toString("ascii", 0, 5), "%PDF-");

	const chamadasAntes = chamadas.length;
	await controller.exportarPdf({ query: { dataFim: "2026-02-30" } }, res);
	assert.equal(res.statusCode, 400);
	assert.equal(chamadas.length, chamadasAntes);
});
