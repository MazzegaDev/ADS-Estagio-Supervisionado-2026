import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import RelatorioEvolucaoRepository from "../../repositories/relatorioEvolucao.repository.js";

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

test("gerarEstatisticas calcula evoluções, pacientes, média e documentação fotográfica", async () => {
	const banco = bancoFalso([[
		{
			totalEvolucoes: "5",
			pacientesUnicos: "2",
			evolucoesComFotos: "3",
			totalFotos: "8",
			totalFotosAntes: "4",
			totalFotosDepois: "3",
		},
	]]);
	const repo = new RelatorioEvolucaoRepository(banco);

	assert.deepEqual(await repo.gerarEstatisticas({
		dataInicio: "2026-03-01",
		dataFim: "2026-03-31",
		id_profissional: "4",
		comFotos: "todos",
	}), {
		totalEvolucoes: 5,
		pacientesUnicos: 2,
		mediaPorPaciente: 2.5,
		taxaDocumentacaoFotografica: 60,
		totalFotos: 8,
		totalFotosAntes: 4,
		totalFotosDepois: 3,
	});

	assert.match(banco.chamadas[0].sql, /FROM progressao pg/i);
	assert.match(banco.chamadas[0].sql, /FROM foto\s+GROUP BY id_progressao/i);
	assert.match(banco.chamadas[0].sql, /COUNT\(DISTINCT pg\.id_paciente\)/i);
	assert.match(banco.chamadas[0].sql, /SUM\(CASE WHEN UPPER\(tipo\) = 'ANTES'/i);
	assert.deepEqual(banco.chamadas[0].valores, ["2026-03-01", "2026-03-31", "4"]);
});

test("gerarGraficos agrupa por dia em intervalos curtos e agrega por profissional", async () => {
	const banco = bancoFalso([
		[
			{ dataRef: "2026-03-01", quantidade: "2" },
			{ dataRef: "2026-03-03", quantidade: "1" },
		],
		[
			{ profissional: "Ana", total: "2", comFotos: "1", semFotos: "1" },
			{ profissional: "Não informado", total: "1", comFotos: "0", semFotos: "1" },
		],
	]);
	const repo = new RelatorioEvolucaoRepository(banco);

	assert.deepEqual(await repo.gerarGraficos({
		dataInicio: "2026-03-01",
		dataFim: "2026-03-10",
	}), {
		agrupamento: "diario",
		volumePorPeriodo: [
			{ dataRef: "2026-03-01", periodo: "01/03", quantidade: 2 },
			{ dataRef: "2026-03-03", periodo: "03/03", quantidade: 1 },
		],
		porProfissional: [
			{ profissional: "Ana", total: 2, comFotos: 1, semFotos: 1 },
			{ profissional: "Não informado", total: 1, comFotos: 0, semFotos: 1 },
		],
	});

	assert.match(banco.chamadas[0].sql, /GROUP BY pg\.data/i);
	assert.match(banco.chamadas[1].sql, /GROUP BY prof\.id, prof\.nome/i);
	assert.deepEqual(banco.chamadas[0].valores, ["2026-03-01", "2026-03-10"]);
});

test("gerarGraficos agrega dias em semanas para intervalos longos", async () => {
	const banco = bancoFalso([
		[
			{ dataRef: "2026-01-05", quantidade: "2" },
			{ dataRef: "2026-01-06", quantidade: "1" },
			{ dataRef: "2026-01-12", quantidade: "3" },
		],
		[],
	]);
	const repo = new RelatorioEvolucaoRepository(banco);

	const graficos = await repo.gerarGraficos({
		dataInicio: "2026-01-01",
		dataFim: "2026-06-30",
	});

	assert.equal(graficos.agrupamento, "semanal");
	assert.deepEqual(graficos.volumePorPeriodo, [
		{ dataRef: "2026-01-05", periodo: "05/01", quantidade: 3 },
		{ dataRef: "2026-01-12", periodo: "12/01", quantidade: 3 },
	]);
});

test("filtro comFotos escolhe evoluções com ou sem fotos sem multiplicar registros", async () => {
	const banco = bancoFalso([[]]);
	const repo = new RelatorioEvolucaoRepository(banco);

	await repo.gerarListaDetalhada({ comFotos: "com_fotos" });
	assert.match(banco.chamadas[0].sql, /COALESCE\(fotos\.total_fotos, 0\) > 0/i);

	await repo.gerarListaDetalhada({ comFotos: "sem_fotos" });
	assert.match(banco.chamadas[1].sql, /COALESCE\(fotos\.total_fotos, 0\) = 0/i);
	assert.match(banco.chamadas[1].sql, /LEFT JOIN\s*\(\s*SELECT\s+id_progressao/i);
	assert.match(banco.chamadas[1].sql, /ORDER BY pg\.data DESC, pg\.id DESC/i);
});

test("filtro textual procura por nome ou CPF normalizado com parâmetros", async () => {
	const banco = bancoFalso([[]]);
	const repo = new RelatorioEvolucaoRepository(banco);

	await repo.gerarListaDetalhada({
		paciente: "123.456.789-00",
	});

	assert.match(banco.chamadas[0].sql, /pac\.nome LIKE \?/i);
	assert.match(banco.chamadas[0].sql, /REPLACE\(REPLACE\(REPLACE\(pac\.cpf/i);
	assert.deepEqual(banco.chamadas[0].valores, [
		"%123.456.789-00%",
		"%12345678900%",
	]);
});
