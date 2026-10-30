import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import AvaliacaoRepository from "../../repositories/avaliacao.repository.js";

after(async () => {
	await Database.fecharPool();
});

test("consultarAtendimentosVinculados busca atendimentos ligados à avaliação", async () => {
	let sqlExecutado = "";
	let valoresExecutados = [];
	const rows = [{ ate_id: 12, paciente_nome: "Ana" }];
	const repository = new AvaliacaoRepository();
	repository.banco = {
		async ExecutaComando(sql, valores) {
			sqlExecutado = sql;
			valoresExecutados = valores;
			return rows;
		},
	};

	const resultado = await repository.consultarAtendimentosVinculados(5);

	assert.match(sqlExecutado, /FROM atendimento a/);
	assert.match(sqlExecutado, /ag\.age_hora AS age_hora/);
	assert.match(sqlExecutado, /WHERE a\.id_avaliacao = \?/);
	assert.match(sqlExecutado, /ORDER BY ag\.data DESC, ag\.age_hora DESC/);
	assert.deepEqual(valoresExecutados, [5]);
	assert.equal(resultado, rows);
});


test("AvaliacaoRepository.gravar insere avaliação e define ava_id", async () => {
	let sqlExecutado = "";
	let valoresExecutados = [];
	const repository = new AvaliacaoRepository();
	repository.banco = {
		async ExecutaComandoLastInserted(sql, valores) {
			sqlExecutado = sql;
			valoresExecutados = valores;
			return 33;
		},
	};

	const entidade = {
		ava_id: 0,
		ava_dataAvaliacao: "2026-10-30",
		ava_queixa: "Manchas",
		ava_resultado: "Tratamento despigmentante",
		ava_id_agendamento: 12,
	};

	const resultado = await repository.gravar(entidade);
	assert.equal(resultado, 33);
	assert.match(sqlExecutado, /INSERT INTO avaliacao/i);
	assert.deepEqual(valoresExecutados, ["2026-10-30", "Manchas", "Tratamento despigmentante", 12]);
});

test("AvaliacaoRepository.obterPorAgendamento busca pelo id_agendamento", async () => {
	let valoresExecutados = [];
	const repository = new AvaliacaoRepository();
	repository.banco = {
		async ExecutaComando(sql, valores) {
			valoresExecutados = valores;
			return [{ id: 10, dataAvaliacao: "2026-10-20", queixa: "Queixa", resultado: "Res", id_agendamento: 15 }];
		},
	};

	const item = await repository.obterPorAgendamento(15);
	assert.ok(item);
	assert.equal(item.ava_id, 10);
	assert.equal(item.ava_id_agendamento, 15);
	assert.deepEqual(valoresExecutados, [15]);
});

test("AvaliacaoRepository.atualizar executa UPDATE com valores corretos", async () => {
	let sqlExecutado = "";
	let valoresExecutados = [];
	const repository = new AvaliacaoRepository();
	repository.banco = {
		async ExecutaComandoNonQuery(sql, valores) {
			sqlExecutado = sql;
			valoresExecutados = valores;
			return true;
		},
	};

	const entidade = {
		ava_id: 10,
		ava_dataAvaliacao: "2026-10-25",
		ava_queixa: "Atualizada",
		ava_resultado: "Atualizado",
		ava_id_agendamento: 15,
	};

	const resultado = await repository.atualizar(entidade);
	assert.equal(resultado, true);
	assert.match(sqlExecutado, /UPDATE avaliacao SET/i);
	assert.deepEqual(valoresExecutados, ["2026-10-25", "Atualizada", "Atualizado", 15, 10]);
});

test("AvaliacaoRepository.excluir remove avaliação por id", async () => {
	let valoresExecutados = [];
	const repository = new AvaliacaoRepository();
	repository.banco = {
		async ExecutaComandoNonQuery(sql, valores) {
			valoresExecutados = valores;
			return true;
		},
	};

	const resultado = await repository.excluir(10);
	assert.equal(resultado, true);
	assert.deepEqual(valoresExecutados, [10]);
});
