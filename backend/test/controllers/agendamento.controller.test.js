import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import AgendamentoController from "../../controller/agendamento.controller.js";

after(async () => {
    await Database.fecharPool();
});

const corpoValido = {
    age_data: "2026-10-30",
    age_hora: "14:30",
    age_id_profissional: 3,
    age_id_paciente: 8,
    age_tipo_agendamento: "Execução de Serviço",
};

function criarContexto({ disponivel = false } = {}) {
    const chamadas = { verificarDisponibilidade: [], gravar: [], atualizar: [] };
    const repository = {
        async verificarDisponibilidade(...args) {
            chamadas.verificarDisponibilidade.push(args);
            return disponivel;
        },
        async gravar(entidade) {
            chamadas.gravar.push(entidade);
        },
        async obter() {
            return { age_id: 15 };
        },
        async atualizar(entidade) {
            chamadas.atualizar.push(entidade);
        },
    };
    const tratamentoRepository = {
        async consultarTratamentoPorId() {
            return null;
        },
    };
    const controller = new AgendamentoController(repository, tratamentoRepository);
    const res = {
        statusCode: 200,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        },
    };

    return { controller, res, chamadas };
}

test("cadastrar returns 409 and does not persist an occupied slot", async () => {
    const { controller, res, chamadas } = criarContexto();

    await controller.cadastrar({ body: corpoValido }, res);

    assert.equal(res.statusCode, 409);
    assert.equal(
        res.body.msg,
        "O profissional ou paciente já possui um agendamento ativo para este horário."
    );
    assert.deepEqual(chamadas.verificarDisponibilidade, [[3, "2026-10-30", "14:30", 8]]);
    assert.equal(chamadas.gravar.length, 0);
});

test("atualizar excludes its own appointment when checking availability", async () => {
    const { controller, res, chamadas } = criarContexto();

    await controller.atualizar(
        { body: { ...corpoValido, age_id: 15, age_status: "Agendado" } },
        res
    );

    assert.equal(res.statusCode, 409);
    assert.deepEqual(chamadas.verificarDisponibilidade, [[3, "2026-10-30", "14:30", 8, 15]]);
    assert.equal(chamadas.atualizar.length, 0);
});

test("cadastrar rejects a missing appointment time", async () => {
    const { controller, res, chamadas } = criarContexto({ disponivel: true });

    await controller.cadastrar({ body: { ...corpoValido, age_hora: "" } }, res);

    assert.equal(res.statusCode, 400);
    assert.equal(chamadas.verificarDisponibilidade.length, 0);
    assert.equal(chamadas.gravar.length, 0);
});

test("cadastrar permits cancelled appointments without reserving the time", async () => {
    const { controller, res, chamadas } = criarContexto();

    await controller.cadastrar(
        { body: { ...corpoValido, age_status: "Cancelado" } },
        res
    );

    assert.equal(res.statusCode, 201);
    assert.equal(chamadas.verificarDisponibilidade.length, 0);
    assert.equal(chamadas.gravar.length, 1);
});

test("cadastrar allows the same patient to book another time on the same day", async () => {
    const { controller, res, chamadas } = criarContexto({ disponivel: true });

    await controller.cadastrar({ body: corpoValido }, res);

    assert.equal(res.statusCode, 201);
    assert.deepEqual(chamadas.verificarDisponibilidade, [[3, "2026-10-30", "14:30", 8]]);
    assert.equal(chamadas.gravar.length, 1);
});
