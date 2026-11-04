import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import RelatorioInsumoRepository from "../../repositories/relatorioInsumo.repository.js";

after(async () => {
	await Database.fecharPool();
});

test("obterGraficoUtilizacao exclui linhas sem data de atendimento", async () => {
	let sqlExecutado = "";
	const banco = {
		async ExecutaComando(sql) {
			sqlExecutado = sql;
			return [
				{ periodo: "2026-11-04", total: 3 },
			];
		},
	};
	const repository = new RelatorioInsumoRepository(banco);

	const grafico = await repository.obterGraficoUtilizacao();

	assert.match(sqlExecutado, /WHERE a\.data IS NOT NULL/);
	assert.equal(grafico.length, 1);
	assert.deepEqual(grafico[0], {
		periodo: "2026-11-04",
		rotulo: "04/11",
		total: 3,
	});
});

test("obterGraficoUtilizacao preserva os filtros junto à exclusão de datas nulas", async () => {
	let sqlExecutado = "";
	let valoresExecutados = [];
	const banco = {
		async ExecutaComando(sql, valores) {
			sqlExecutado = sql;
			valoresExecutados = valores;
			return [];
		},
	};
	const repository = new RelatorioInsumoRepository(banco);

	await repository.obterGraficoUtilizacao({
		dataInicio: "2026-11-01",
		idInsumo: "7",
	});

	assert.match(sqlExecutado, /WHERE a\.data IS NOT NULL\s+AND a\.data >= \?\s+AND i\.id = \?/);
	assert.deepEqual(valoresExecutados, ["2026-11-01", "7"]);
});

test("obterIndicadores duplica os valores dos filtros para a consulta principal e a subconsulta", async () => {
	let sqlExecutado = "";
	let valoresExecutados = [];
	const banco = {
		async ExecutaComando(sql, valores) {
			sqlExecutado = sql;
			valoresExecutados = valores;
			return [{ totalInsumos: 1, totalUnidades: 2, atendimentosComInsumos: 1 }];
		},
	};
	const repository = new RelatorioInsumoRepository(banco);

	await repository.obterIndicadores({
		dataInicio: "2026-11-01",
		dataFim: "2026-11-04",
	});

	assert.match(sqlExecutado, /a2\.data >= \?/);
	assert.match(sqlExecutado, /a2\.data < DATE_ADD\(\?, INTERVAL 1 DAY\)/);
	assert.match(sqlExecutado, /a\.data >= \?/);
	assert.match(sqlExecutado, /a\.data < DATE_ADD\(\?, INTERVAL 1 DAY\)/);
	assert.deepEqual(valoresExecutados, [
		"2026-11-01",
		"2026-11-04",
		"2026-11-01",
		"2026-11-04",
	]);
});
