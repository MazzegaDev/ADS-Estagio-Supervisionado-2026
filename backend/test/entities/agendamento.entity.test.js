import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import AgendamentoEntity from "../../entities/agendamento.entity.js";

after(async () => {
    await Database.fecharPool();
});

test("AgendamentoEntity valida agendamento comum completo", () => {
    const agendamento = new AgendamentoEntity(
        1,
        "2026-11-05",
        "Agendado",
        "Retorno",
        2,
        5,
        "Execução de Serviço",
        [1, 2],
        3,
        "14:30"
    );

    assert.equal(agendamento.validar(), true);
    assert.equal(agendamento.age_id, 1);
    assert.equal(agendamento.age_data, "2026-11-05");
    assert.equal(agendamento.age_status, "Agendado");
    assert.equal(agendamento.age_observacao, "Retorno");
    assert.equal(agendamento.age_id_profissional, 2);
    assert.equal(agendamento.age_id_paciente, 5);
    assert.equal(agendamento.age_tipo_agendamento, "Execução de Serviço");
    assert.equal(agendamento.age_id_tratamento, 3);
    assert.equal(agendamento.age_hora, "14:30");
});

test("AgendamentoEntity valida Bloqueio Administrativo mesmo sem paciente", () => {
    const bloqueio = new AgendamentoEntity(
        0,
        "2026-11-10",
        "Agendado",
        "Congresso",
        2,
        null,
        "Bloqueio Administrativo",
        [],
        null,
        "08:00"
    );

    assert.equal(bloqueio.validar(), true);
});

test("AgendamentoEntity rejeita agendamento de serviço sem paciente", () => {
    const semPaciente = new AgendamentoEntity(
        0,
        "2026-11-10",
        "Agendado",
        "Sem paciente",
        2,
        null,
        "Execução de Serviço",
        [],
        null,
        "08:00"
    );

    assert.equal(semPaciente.validar(), false);
});

test("AgendamentoEntity valida formato da hora HH:MM e HH:MM:SS e rejeita formato inválido", () => {
    const horaValida = new AgendamentoEntity(0, "2026-11-10", "Agendado", "", 1, 1, "Execução de Serviço", [], null, "09:45");
    assert.equal(horaValida.validar(), true);

    const horaSegundos = new AgendamentoEntity(0, "2026-11-10", "Agendado", "", 1, 1, "Execução de Serviço", [], null, "09:45:00");
    assert.equal(horaSegundos.validar(), true);

    const horaInvalida = new AgendamentoEntity(0, "2026-11-10", "Agendado", "", 1, 1, "Execução de Serviço", [], null, "25:70");
    assert.equal(horaInvalida.validar(), false);

    const horaTexto = new AgendamentoEntity(0, "2026-11-10", "Agendado", "", 1, 1, "Execução de Serviço", [], null, "manha");
    assert.equal(horaTexto.validar(), false);
});

test("AgendamentoEntity.toMap converte linha do banco com campos de tratamento", () => {
    const row = {
        id: 7,
        data: "2026-11-12",
        status: "Agendado",
        observacao: "Primeira sessão",
        id_profissional: 3,
        id_paciente: 8,
        tipo_agendamento: "Execução de Serviço",
        id_tratamento: 4,
        age_hora: "10:00:00",
        tratamento_nome: "Revitalização",
        tratamento_valor_total: 500,
        tratamento_quantidade_sessoes: 5,
    };

    const entidade = AgendamentoEntity.toMap(row);
    assert.ok(entidade instanceof AgendamentoEntity);
    assert.equal(entidade.age_id, 7);
    assert.equal(entidade.tratamento_nome, "Revitalização");
    assert.equal(entidade.tratamento_valor_total, 500);
    assert.equal(entidade.tratamento_quantidade_sessoes, 5);
});

