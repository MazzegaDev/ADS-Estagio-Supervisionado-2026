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

test("filtros de forma, paciente, tratamento, serviço e atendimento são parametrizados sem duplicar receitas", async () => {
	let consultaExecutada;
	const banco = {
		async ExecutaComando(sql, valores) {
			consultaExecutada = { sql, valores };
			return [{ total: 1, totalReceitas: 100, totalAtendimentos: 1, totalPacientes: 1 }];
		},
	};
	const repository = new RelatorioFinanceiroRepository(banco);
	await repository.obterIndicadores({
		dataInicio: "2026-01-01",
		dataFim: "2026-01-31",
		idPaciente: "2",
		idTratamento: "3",
		idServico: "4",
		idAtendimento: "5",
		formaPagamento: "PIX",
	});

	assert.match(consultaExecutada.sql, /EXISTS\s*\(\s*SELECT 1\s+FROM agendamento_servico/);
	assert.doesNotMatch(consultaExecutada.sql, /JOIN agendamento_servico/);
	assert.match(consultaExecutada.sql, /rf\.pagamento = \?/);
	assert.deepEqual(consultaExecutada.valores, [
		"2026-01-01",
		"2026-01-31",
		"2",
		"3",
		"4",
		"5",
		"PIX",
	]);
});

test("indicadores não estimam despesas, quitação ou pendências ausentes do modelo", async () => {
	const repository = new RelatorioFinanceiroRepository({
		async ExecutaComando() {
			return [{ total: 2, totalReceitas: 300, totalAtendimentos: 1, totalPacientes: 1 }];
		},
	});
	const indicadores = await repository.obterIndicadores();

	assert.equal(indicadores.totalReceitas, 300);
	assert.equal(indicadores.ticketMedioAtendimento, 300);
	assert.equal(indicadores.totalDespesas, null);
	assert.equal(indicadores.saldoPeriodo, null);
	assert.equal(indicadores.pendentes, null);
});

test("opções do relatório incluem atendimentos identificados por data e paciente", async () => {
	const consultas = [];
	const repository = new RelatorioFinanceiroRepository({
		async ExecutaComando(sql) {
			consultas.push(sql);
			if (sql.includes("AS paciente")) {
				return [{ id: 8, data: "2026-11-10", paciente: "Ana" }];
			}
			return [];
		},
	});

	const opcoes = await repository.obterOpcoesFiltros();

	assert.ok(consultas.some((sql) => sql.includes("SELECT DISTINCT a.id, a.data, p.nome AS paciente")));
	assert.deepEqual(opcoes.atendimentos, [{ id: 8, data: "2026-11-10", paciente: "Ana" }]);
});

test("gráfico completa meses sem movimentações com zero", async () => {
	let consultaExecutada;
	const repository = new RelatorioFinanceiroRepository({
		async ExecutaComando(sql) {
			consultaExecutada = sql;
			return [
				{ periodo: "2026-01-01", receitas: 100 },
				{ periodo: "2026-03-01", receitas: 300 },
			];
		},
	});
	const grafico = await repository.obterGraficoFinanceiro({
		dataInicio: "2026-01-15",
		dataFim: "2026-03-20",
	});

	assert.match(consultaExecutada, /DATE_FORMAT\(rf\.data, '%Y-%m-01'\) AS periodo/);
	assert.match(consultaExecutada, /GROUP BY DATE_FORMAT\(rf\.data, '%Y-%m-01'\)/);
	assert.deepEqual(grafico.map((item) => item.receitas), [100, 0, 300]);
	assert.deepEqual(grafico.map((item) => item.periodo), ["2026-01-01", "2026-02-01", "2026-03-01"]);
});
