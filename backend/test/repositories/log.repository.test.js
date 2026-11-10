import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import LogRepository from "../../repositories/log.repository.js";

after(async () => {
	await Database.fecharPool();
});

test("consulta paginada aplica filtros combinados e limites com parâmetros", async () => {
	let consultaExecutada;
	const repository = new LogRepository({
		async ExecutaComando(sql, valores) {
			consultaExecutada = { sql, valores };
			return [];
		},
	});

	await repository.consultarPaginado({
		dataInicio: "2026-11-01",
		dataFim: "2026-11-10",
		idUsuario: "3",
		acao: "CRIAR",
		modulo: "USUARIO",
		busca: "teste",
	}, { pagina: 2, limite: 25, ordem: "asc" });

	assert.match(consultaExecutada.sql, /l\.data >= \?/);
	assert.match(consultaExecutada.sql, /l\.data < DATE_ADD\(\?, INTERVAL 1 DAY\)/);
	assert.match(consultaExecutada.sql, /l\.id_usuario = \?/);
	assert.match(consultaExecutada.sql, /l\.acao = \?/);
	assert.match(consultaExecutada.sql, /l\.modulo = \?/);
	assert.match(consultaExecutada.sql, /ORDER BY l\.data ASC, l\.id ASC/);
	assert.match(consultaExecutada.sql, /DATE_FORMAT\(l\.data, '%Y-%m-%d %H:%i:%s'\) AS data/);
	assert.match(consultaExecutada.sql, /LIMIT \? OFFSET \?/);
	assert.deepEqual(consultaExecutada.valores, [
		"2026-11-01",
		"2026-11-10",
		"3",
		"CRIAR",
		"USUARIO",
		"%teste%",
		"%teste%",
		"%teste%",
		"%teste%",
		"%teste%",
		25,
		25,
	]);
	assert.doesNotMatch(consultaExecutada.sql, /senha|password|token/i);
});

test("indicadores reutilizam os filtros e não inferem nível ou sucesso", async () => {
	let consultaExecutada;
	const repository = new LogRepository({
		async ExecutaComando(sql, valores) {
			consultaExecutada = { sql, valores };
			return [{ total: 4, totalAcoes: 2, totalModulos: 1, totalUsuarios: 3 }];
		},
	});

	const indicadores = await repository.obterIndicadores({ modulo: "USUARIO" });

	assert.match(consultaExecutada.sql, /COUNT\(DISTINCT l\.acao\) AS totalAcoes/);
	assert.match(consultaExecutada.sql, /COUNT\(DISTINCT l\.modulo\) AS totalModulos/);
	assert.match(consultaExecutada.sql, /COUNT\(DISTINCT l\.id_usuario\) AS totalUsuarios/);
	assert.match(consultaExecutada.sql, /l\.modulo = \?/);
	assert.deepEqual(consultaExecutada.valores, ["USUARIO"]);
	assert.deepEqual(indicadores, { total: 4, totalAcoes: 2, totalModulos: 1, totalUsuarios: 3 });
});

test("detalhe seleciona somente campos de log e dados não sensíveis do usuário", async () => {
	let consultaExecutada;
	const repository = new LogRepository({
		async ExecutaComando(sql, valores) {
			consultaExecutada = { sql, valores };
			return [{ id: 7, acao: "CRIAR" }];
		},
	});

	const registro = await repository.obterPorId(7);

	assert.equal(registro.id, 7);
	assert.deepEqual(consultaExecutada.valores, [7]);
	assert.match(consultaExecutada.sql, /u\.email AS usuarioEmail/);
	assert.doesNotMatch(consultaExecutada.sql, /SELECT \*|u\.senha|password|token/i);
});
