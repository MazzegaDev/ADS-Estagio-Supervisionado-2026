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
