import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import AgendamentoRepository from "../../repositories/agendamento.repository.js";

after(async () => {
    await Database.fecharPool();
});

test("verificarDisponibilidade returns false when no active appointment occupies the slot", async () => {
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

    const ocupado = await repository.verificarDisponibilidade(3, "2026-10-30", "14:30");

    assert.equal(ocupado, false);
    assert.match(query, /id_profissional = \?/);
    assert.match(query, /data = \?/);
    assert.match(query, /age_hora = \?/);
    assert.match(query, /status NOT IN \('Cancelado', 'Faltou'\)/);
    assert.deepEqual(valores, [3, "2026-10-30", "14:30"]);
});

test("verificarDisponibilidade returns true for a conflict and excludes the appointment being edited", async () => {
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

    const ocupado = await repository.verificarDisponibilidade(3, "2026-10-30", "14:30", 15);

    assert.equal(ocupado, true);
    assert.match(query, /id <> \?/);
    assert.deepEqual(valores, [3, "2026-10-30", "14:30", 15]);
});

test("verificarDisponibilidade checks the whole day for administrative blocks", async () => {
    const repository = new AgendamentoRepository();
    let query;
    let valores;
    repository.banco = {
        async ExecutaComando(sql, params) {
            query = sql;
            valores = params;
            return [{ total: "1" }];
        },
    };

    const ocupado = await repository.verificarDisponibilidade(
        3,
        "2026-10-30",
        "00:00",
        null,
        "Bloqueio Administrativo"
    );

    assert.equal(ocupado, true);
    assert.match(query, /status IN \('Agendado', 'Pendente'\)/);
    assert.doesNotMatch(query, /age_hora = \?/);
    assert.deepEqual(valores, [3, "2026-10-30"]);
});

test("buscarAgendamentosAtivosPorDia returns patient details and excludes inactive and administrative records", async () => {
    const repository = new AgendamentoRepository();
    let query;
    let valores;
    repository.banco = {
        async ExecutaComando(sql, params) {
            query = sql;
            valores = params;
            return [{ age_id: 7, paciente_nome: "Ana", age_hora: "09:00:00" }];
        },
    };

    const resultado = await repository.buscarAgendamentosAtivosPorDia(3, "2026-11-10");

    assert.equal(resultado[0].paciente_nome, "Ana");
    assert.match(query, /LEFT JOIN paciente p ON p\.id = a\.id_paciente/);
    assert.match(query, /a\.status IN \('Agendado', 'Pendente'\)/);
    assert.match(query, /a\.tipo_agendamento <> 'Bloqueio Administrativo'/);
    assert.match(query, /ORDER BY a\.age_hora ASC/);
    assert.deepEqual(valores, [3, "2026-11-10"]);
});

test("atualizarStatus changes only the appointment status", async () => {
    const repository = new AgendamentoRepository();
    let query;
    let valores;
    repository.banco = {
        async ExecutaComandoNonQuery(sql, params) {
            query = sql;
            valores = params;
        },
    };

    await repository.atualizarStatus(15, "Cancelado");

    assert.equal(query, "UPDATE agendamento SET status = ? WHERE id = ?");
    assert.deepEqual(valores, ["Cancelado", 15]);
});
