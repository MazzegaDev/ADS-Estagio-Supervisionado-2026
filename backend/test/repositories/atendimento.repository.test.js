import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import AtendimentoRepository from "../../repositories/atendimento.repository.js";

after(async () => {
	await Database.fecharPool();
});

test("consultarPorAgendamento returns appointment attendance types and statuses", async () => {
	let sqlExecutado = "";
	let valoresExecutados = [];
	const repository = new AtendimentoRepository();
	repository.db = {
		async ExecutaComando(sql, valores) {
			sqlExecutado = sql;
			valoresExecutados = valores;
			return [
				{ ate_id: 1, ate_tipo: "Consulta", ate_status: "Concluido" },
				{ ate_id: 2, ate_tipo: "Retorno", ate_status: "Não iniciado" },
			];
		},
	};

	const atendimentos = await repository.consultarPorAgendamento(12);

	assert.match(sqlExecutado, /tipo AS ate_tipo, status AS ate_status/);
	assert.match(sqlExecutado, /WHERE id_agendamento = \?/);
	assert.deepEqual(valoresExecutados, [12]);
	assert.equal(atendimentos.length, 2);
	assert.equal(atendimentos[0].ate_tipo, "Consulta");
	assert.equal(atendimentos[1].ate_status, "Não iniciado");
});

test("consultarTratamentoSerivosPorIdAtendimento usa o nome case-sensitive da tabela", async () => {
	let sqlExecutado = "";
	let valoresExecutados = [];
	const repository = new AtendimentoRepository();
	repository.db = {
		async ExecutaComando(sql, valores) {
			sqlExecutado = sql;
			valoresExecutados = valores;
			return [
				{
					tra_id: 17,
					tra_nome: "Tratamento facial",
					tra_quantidadeSessoes: 5,
					tra_valorTotal: 250,
					ser_id: null,
				},
			];
		},
	};

	const tratamento =
		await repository.consultarTratamentoSerivosPorIdAtendimento(42);

	assert.match(sqlExecutado, /INNER JOIN Tratamento t/);
	assert.doesNotMatch(sqlExecutado, /INNER JOIN tratamento t/);
	assert.deepEqual(valoresExecutados, [42]);
	assert.deepEqual(tratamento, {
		tra_id: 17,
		tra_nome: "Tratamento facial",
		tra_quantidadeSessoes: 5,
		tra_valorTotal: 250,
		servicos: [],
	});
});
