import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import RelatorioFinanceiroRepository from "../../repositories/relatorioFinanceiro.repository.js";

after(async () => {
	await Database.fecharPool();
});

test("relatório financeiro aplica intervalo inclusivo em indicadores, gráfico e movimentações", async () => {
	const consultas = [];
	const banco = {
		async ExecutaComando(sql, valores) {
			consultas.push({ sql, valores });
			if (sql.includes("AS periodo")) {
				return [{ periodo: "2026-11-04", receitas: 50, despesas: 0 }];
			}
			if (sql.includes("AS totalReceitas")) {
				return [{ total: 1, totalReceitas: 50, totalDespesas: 0, saldoPeriodo: 50, pendentes: 0 }];
			}
			return [];
		},
	};
	const repository = new RelatorioFinanceiroRepository(banco);
	const filtros = { dataInicio: "2026-11-01", dataFim: "2026-11-04" };

	await repository.obterIndicadores(filtros);
	await repository.obterGraficoFinanceiro(filtros);
	await repository.obterMovimentacoesPaginadas(filtros);
	await repository.obterTodasMovimentacoes(filtros);

	assert.equal(consultas.length, 4);
	for (const consulta of consultas) {
		assert.match(consulta.sql, /rf\.data >= \?/);
		assert.match(consulta.sql, /rf\.data < DATE_ADD\(\?, INTERVAL 1 DAY\)/);
		assert.deepEqual(consulta.valores, ["2026-11-01", "2026-11-04"]);
	}
});
