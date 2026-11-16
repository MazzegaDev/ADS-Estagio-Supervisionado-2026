import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import RelatorioAvaliacaoRepository from "../../repositories/relatorioAvaliacao.repository.js";

after(async () => {
	await Database.fecharPool();
});

function bancoFalso(respostas) {
	const chamadas = [];
	return {
		chamadas,
		async ExecutaComando(sql, valores = []) {
			chamadas.push({ sql, valores });
			return respostas.shift() ?? [];
		},
	};
}

test("gerarEstatisticas retorna total e média diária no intervalo inclusivo", async () => {
	const banco = bancoFalso([
		[{
			totalAvaliacoes: "8",
			pacientesUnicos: "6",
			primeiraData: "2026-03-01",
			ultimaData: "2026-03-31",
		}],
		[{ profissional: "Ana", quantidade: "3" }],
	]);
	const repo = new RelatorioAvaliacaoRepository(banco);

	assert.deepEqual(await repo.gerarEstatisticas({
		dataInicio: "2026-03-01",
		dataFim: "2026-03-10",
		id_profissional: "4",
	}), {
		totalAvaliacoes: 8,
		pacientesUnicos: 6,
		mediaDiaria: 0.8,
		profissionalDestaque: { nome: "Ana", quantidade: 3 },
	});
	assert.match(banco.chamadas[0].sql, /FROM avaliacao av/i);
	assert.match(banco.chamadas[0].sql, /JOIN agendamento ag/i);
	assert.match(banco.chamadas[0].sql, /LEFT JOIN paciente pac/i);
	assert.match(banco.chamadas[0].sql, /LEFT JOIN profissional prof/i);
	assert.match(banco.chamadas[0].sql, /av\.dataAvaliacao >= \?/i);
	assert.match(banco.chamadas[0].sql, /av\.dataAvaliacao <= \?/i);
	assert.match(banco.chamadas[0].sql, /ag\.id_profissional = \?/i);
	assert.match(banco.chamadas[0].sql, /COUNT\(DISTINCT pac\.id\) AS pacientesUnicos/i);
	assert.match(banco.chamadas[1].sql, /GROUP BY prof\.id, prof\.nome/i);
	assert.deepEqual(banco.chamadas[0].valores, ["2026-03-01", "2026-03-10", "4"]);
});

test("gerarEstatisticas usa os dias com registros quando o intervalo não foi informado", async () => {
	const repo = new RelatorioAvaliacaoRepository(bancoFalso([
		[{
			totalAvaliacoes: "3",
			pacientesUnicos: "2",
			primeiraData: "2026-03-01",
			ultimaData: "2026-03-03",
		}],
		[{ profissional: "Ana", quantidade: "3" }],
	]));

	assert.deepEqual(await repo.gerarEstatisticas(), {
		totalAvaliacoes: 3,
		pacientesUnicos: 2,
		mediaDiaria: 1,
		profissionalDestaque: { nome: "Ana", quantidade: 3 },
	});
});

test("gerarGraficos retorna séries temporais e distribuição por profissional", async () => {
	const banco = bancoFalso([
		[{ dataRef: "2026-03-01", periodo: "01/03", quantidade: "2" }],
		[{ profissional: "Ana", quantidade: "2" }],
	]);
	const repo = new RelatorioAvaliacaoRepository(banco);

	assert.deepEqual(await repo.gerarGraficos({
		dataInicio: "2026-03-01",
		dataFim: "2026-03-31",
	}), {
		agrupamento: "diario",
		volumePorPeriodo: [{ dataRef: "2026-03-01", periodo: "01/03", quantidade: 2 }],
		porProfissional: [{ profissional: "Ana", quantidade: 2 }],
	});
	assert.match(banco.chamadas[0].sql, /GROUP BY av\.dataAvaliacao/i);
	assert.match(banco.chamadas[1].sql, /GROUP BY prof\.id, prof\.nome/i);
	assert.deepEqual(banco.chamadas[0].valores, ["2026-03-01", "2026-03-31"]);
	assert.deepEqual(banco.chamadas[1].valores, ["2026-03-01", "2026-03-31"]);
});

test("gerarGraficos agrupa intervalos longos por semana em SQL compatível com ONLY_FULL_GROUP_BY", async () => {
	const banco = bancoFalso([
		[{ dataRef: "2026-01-05", periodo: "05/01", quantidade: "4" }],
		[],
	]);
	const repo = new RelatorioAvaliacaoRepository(banco);

	const graficos = await repo.gerarGraficos({
		dataInicio: "2026-01-01",
		dataFim: "2026-12-31",
	});

	assert.equal(graficos.agrupamento, "semanal");
	assert.match(banco.chamadas[0].sql, /GROUP BY DATE_FORMAT\(\s*DATE_SUB\(av\.dataAvaliacao/i);
});

test("os filtros textuais por paciente usam nome ou CPF normalizado em parâmetros", async () => {
	const banco = bancoFalso([
		[{ dataRef: "2026-03-01", periodo: "01/03", quantidade: "1" }],
		[],
		[{ dataRef: "2026-03-01", periodo: "01/03", quantidade: "1" }],
		[],
	]);
	const repo = new RelatorioAvaliacaoRepository(banco);

	await repo.gerarGraficos({
		dataInicio: "2026-03-01",
		dataFim: "2026-03-31",
		paciente: "Maria",
	});

	assert.match(banco.chamadas[0].sql, /pac\.nome LIKE \?/i);
	assert.deepEqual(banco.chamadas[0].valores, [
		"2026-03-01",
		"2026-03-31",
		"%Maria%",
	]);

	await repo.gerarGraficos({
		dataInicio: "2026-03-01",
		dataFim: "2026-03-31",
		paciente: "123.456.789-00",
	});

	assert.match(banco.chamadas[2].sql, /REPLACE\(REPLACE\(REPLACE\(pac\.cpf/i);
	assert.deepEqual(banco.chamadas[2].valores, [
		"2026-03-01",
		"2026-03-31",
		"%123.456.789-00%",
		"%12345678900%",
	]);
});

test("gerarListaDetalhada inclui resumo e status e ordena pela avaliação mais recente", async () => {
	const banco = bancoFalso([[
		{
			avaliacao_id: 15,
			dataAvaliacao: "2026-03-30",
			paciente_nome: "Maria",
			profissional_nome: "Ana",
			queixa: "Sensibilidade",
			resultado: "Pele sensível",
			status: "Concluído",
			observacao: "Retornar em 30 dias",
			paciente_cpf: "123.456.789-00",
		},
	]]);
	const repo = new RelatorioAvaliacaoRepository(banco);

	const lista = await repo.gerarListaDetalhada({ id_profissional: "4" });

	assert.equal(lista[0].avaliacao_id, 15);
	assert.equal(lista[0].resultado, "Pele sensível");
	assert.match(banco.chamadas[0].sql, /ORDER BY av\.dataAvaliacao DESC, av\.id DESC/i);
	assert.deepEqual(banco.chamadas[0].valores, ["4"]);
});
