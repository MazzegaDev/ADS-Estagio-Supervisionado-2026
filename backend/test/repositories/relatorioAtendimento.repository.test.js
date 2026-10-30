import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import RelatorioAtendimentoRepository from "../../repositories/relatorioAtendimento.repository.js";

after(async () => {
	await Database.fecharPool();
});

test("attendance report sorts by appointment date and time and maps appointment hour", async () => {
	let sqlExecutado = "";
	const repository = new RelatorioAtendimentoRepository({
		async ExecutaComando(sql) {
			sqlExecutado = sql;
			return [{
				ate_id: 12,
				age_id: 8,
				age_data: "2026-10-30",
				age_hora: "14:30:00",
			}];
		},
	});

	const [resultado] = await repository.obterTodosAtendimentos();

	assert.match(sqlExecutado, /ag\.age_hora AS age_hora/);
	assert.match(sqlExecutado, /ORDER BY ag\.data DESC, ag\.age_hora DESC, a\.id DESC/);
	assert.equal(resultado.agendamento.data, "2026-10-30");
	assert.equal(resultado.agendamento.hora, "14:30:00");
});
