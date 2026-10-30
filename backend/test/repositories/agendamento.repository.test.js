import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import AgendamentoRepository from "../../repositories/agendamento.repository.js";

after(async () => {
    await Database.fecharPool();
});

test("verificarDisponibilidade ignores cancelled and missed appointments", async () => {
    const repository = new AgendamentoRepository();
    let query;
    let valores;
    repository.banco = {
        async ExecutaComando(sql, params) {
            query = sql;
            valores = params;
            return [{ total: "0" }];
        },
    };

    const disponivel = await repository.verificarDisponibilidade(3, "2026-10-30", "14:30", 8);

    assert.equal(disponivel, true);
    assert.match(query, /data = \?/);
    assert.match(query, /age_hora = \?/);
    assert.match(query, /\(id_profissional = \? OR id_paciente = \?\)/);
    assert.match(query, /status NOT IN \('Cancelado', 'Faltou'\)/);
    assert.deepEqual(valores, ["2026-10-30", "14:30", 3, 8]);
});

test("verificarDisponibilidade excludes the appointment being edited", async () => {
    const repository = new AgendamentoRepository();
    let query;
    let valores;
    repository.banco = {
        async ExecutaComando(sql, params) {
            query = sql;
            valores = params;
            return [{ total: 1 }];
        },
    };

    const disponivel = await repository.verificarDisponibilidade(3, "2026-10-30", "14:30", 8, 15);

    assert.equal(disponivel, false);
    assert.match(query, /id <> \?/);
    assert.deepEqual(valores, ["2026-10-30", "14:30", 3, 8, 15]);
});
