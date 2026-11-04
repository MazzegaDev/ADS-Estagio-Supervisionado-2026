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

function criarContexto({ ocupado = true } = {}) {
    const chamadas = {
        verificarDisponibilidade: [],
        buscarAgendamentosAtivosPorDia: [],
        gravar: [],
        atualizar: [],
        atualizarStatus: [],
    };
    const repository = {
        async verificarDisponibilidade(...args) {
            chamadas.verificarDisponibilidade.push(args);
            return ocupado;
        },
        async buscarAgendamentosAtivosPorDia(...args) {
            chamadas.buscarAgendamentosAtivosPorDia.push(args);
            return [{ age_id: 21, paciente_nome: "Ana" }];
        },
        async gravar(entidade) {
            chamadas.gravar.push(entidade);
        },
        async obter() {
            return {
                age_id: 15,
                age_data: "2026-10-30",
                age_hora: "14:30",
                age_id_profissional: 3,
                age_id_paciente: 8,
                age_tipo_agendamento: "Execução de Serviço",
            };
        },
        async atualizar(entidade) {
            chamadas.atualizar.push(entidade);
        },
        async atualizarStatus(...args) {
            chamadas.atualizarStatus.push(args);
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
        "Este profissional já possui um agendamento ou bloqueio ativo para este horário."
    );
    assert.deepEqual(chamadas.verificarDisponibilidade, [[3, "2026-10-30", "14:30", null, "Execução de Serviço"]]);
    assert.equal(chamadas.gravar.length, 0);
});

test("atualizar excludes its own appointment when checking availability", async () => {
    const { controller, res, chamadas } = criarContexto();

    await controller.atualizar(
        { body: { ...corpoValido, age_id: 15, age_status: "Agendado" } },
        res
    );

    assert.equal(res.statusCode, 409);
    assert.deepEqual(chamadas.verificarDisponibilidade, [[3, "2026-10-30", "14:30", 15, "Execução de Serviço"]]);
    assert.equal(chamadas.atualizar.length, 0);
});

test("cadastrar rejects a missing appointment time", async () => {
    const { controller, res, chamadas } = criarContexto({ ocupado: false });

    await controller.cadastrar({ body: { ...corpoValido, age_hora: "" } }, res);

    assert.equal(res.statusCode, 400);
    assert.equal(chamadas.verificarDisponibilidade.length, 0);
    assert.equal(chamadas.gravar.length, 0);
});

test("cadastrar permits cancelled appointments when the repository excludes inactive statuses", async () => {
    const { controller, res, chamadas } = criarContexto({ ocupado: false });

    await controller.cadastrar(
        { body: { ...corpoValido, age_status: "Cancelado" } },
        res
    );

    assert.equal(res.statusCode, 201);
    assert.deepEqual(chamadas.verificarDisponibilidade, [[3, "2026-10-30", "14:30", null, "Execução de Serviço"]]);
    assert.equal(chamadas.gravar.length, 1);
});

test("cadastrar proceeds when the professional is available at the requested time", async () => {
    const { controller, res, chamadas } = criarContexto({ ocupado: false });

    await controller.cadastrar({ body: corpoValido }, res);

    assert.equal(res.statusCode, 201);
    assert.deepEqual(chamadas.verificarDisponibilidade, [[3, "2026-10-30", "14:30", null, "Execução de Serviço"]]);
    assert.equal(chamadas.gravar.length, 1);
});

test("cadastrar allows an administrative whole-day block without a patient", async () => {
    const { controller, res, chamadas } = criarContexto({ ocupado: false });

    await controller.cadastrar(
        {
            body: {
                ...corpoValido,
                age_hora: "00:00",
                age_id_paciente: null,
                age_tipo_agendamento: "Bloqueio Administrativo",
            },
        },
        res
    );

    assert.equal(res.statusCode, 201);
    assert.deepEqual(chamadas.verificarDisponibilidade, [[
        3,
        "2026-10-30",
        "00:00",
        null,
        "Bloqueio Administrativo",
    ]]);
    assert.equal(chamadas.gravar[0].age_id_paciente, null);
});

test("atualizar permits cancelling an appointment even when its slot is occupied", async () => {
    const { controller, res, chamadas } = criarContexto();

    await controller.atualizar(
        { body: { ...corpoValido, age_id: 15, age_status: "Cancelado" } },
        res
    );

    assert.equal(res.statusCode, 200);
    assert.equal(chamadas.verificarDisponibilidade.length, 0);
    assert.equal(chamadas.atualizar.length, 1);
});

test("atualizarStatus persists a valid status after checking availability", async () => {
    const { controller, res, chamadas } = criarContexto({ ocupado: false });

    await controller.atualizarStatus(
        { params: { id: "15" }, body: { age_status: "Finalizado" } },
        res
    );

    assert.equal(res.statusCode, 200);
    assert.deepEqual(chamadas.verificarDisponibilidade, [[3, "2026-10-30", "14:30", 15, "Execução de Serviço"]]);
    assert.deepEqual(chamadas.atualizarStatus, [[15, "Finalizado"]]);
});

test("atualizarStatus rejects invalid statuses without persisting", async () => {
    const { controller, res, chamadas } = criarContexto({ ocupado: false });

    await controller.atualizarStatus(
        { params: { id: "15" }, body: { age_status: "Inválido" } },
        res
    );

    assert.equal(res.statusCode, 400);
    assert.equal(chamadas.verificarDisponibilidade.length, 0);
    assert.equal(chamadas.atualizarStatus.length, 0);
});

test("atualizarStatus returns a conflict when an active status occupies the time", async () => {
    const { controller, res, chamadas } = criarContexto({ ocupado: true });

    await controller.atualizarStatus(
        { params: { id: "15" }, body: { age_status: "Agendado" } },
        res
    );

    assert.equal(res.statusCode, 409);
    assert.equal(chamadas.atualizarStatus.length, 0);
});

test("atualizarStatus allows cancelling an appointment even when its slot is occupied", async () => {
    const { controller, res, chamadas } = criarContexto({ ocupado: true });

    await controller.atualizarStatus(
        { params: { id: "15" }, body: { age_status: "Cancelado" } },
        res
    );

    assert.equal(res.statusCode, 200);
    assert.equal(chamadas.verificarDisponibilidade.length, 0);
    assert.deepEqual(chamadas.atualizarStatus, [[15, "Cancelado"]]);
});

test("consultarConflitosDoDia returns active appointments for valid professional and date", async () => {
    const { controller, res, chamadas } = criarContexto();

    await controller.consultarConflitosDoDia(
        { query: { id_profissional: "3", data: "2026-11-10" } },
        res
    );

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, [{ age_id: 21, paciente_nome: "Ana" }]);
    assert.deepEqual(chamadas.buscarAgendamentosAtivosPorDia, [[3, "2026-11-10"]]);
});

test("consultarConflitosDoDia rejects invalid dates", async () => {
    const { controller, res, chamadas } = criarContexto();

    await controller.consultarConflitosDoDia(
        { query: { id_profissional: "3", data: "2026-02-31" } },
        res
    );

    assert.equal(res.statusCode, 400);
    assert.equal(chamadas.buscarAgendamentosAtivosPorDia.length, 0);
});


test("consultarPorId returns 200 with details and 404 when not found", async () => {
    const agendamentoItem = {
        age_id: 15,
        age_data: "2026-10-30",
        age_hora: "14:30",
        age_status: "Agendado",
        age_tipo_agendamento: "Execução de Serviço",
        age_observacao: "Observação",
        age_id_profissional: 3,
        age_id_paciente: 8,
        age_id_tratamento: 2,
        tratamento_nome: "Revitalização",
        tratamento_valor_total: 400,
        tratamento_quantidade_sessoes: 4,
        age_servicos: [1],
    };

    const repo = {
        async obter(id) {
            return id === "15" ? agendamentoItem : null;
        },
    };
    const controller = new AgendamentoController(repo);
    const res = {
        statusCode: 200,
        body: null,
        status(code) { this.statusCode = code; return this; },
        json(body) { this.body = body; return this; },
    };

    await controller.consultarPorId({ params: { id: "15" } }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.age_id, 15);
    assert.equal(res.body.tratamento_nome, "Revitalização");

    await controller.consultarPorId({ params: { id: "999" } }, res);
    assert.equal(res.statusCode, 404);
    assert.match(res.body.msg, /não encontrado/i);
});

test("consultar returns 200 and passes status filter to repository", async () => {
    let statusRecebido = null;
    const repo = {
        async listar(status) {
            statusRecebido = status;
            return [{ age_id: 1 }];
        },
    };
    const controller = new AgendamentoController(repo);
    const res = {
        statusCode: 200,
        body: null,
        status(code) { this.statusCode = code; return this; },
        json(body) { this.body = body; return this; },
    };

    await controller.consultar({ query: { status: "Agendado" } }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(statusRecebido, "Agendado");
});

test("deletar returns 403 blocking physical deletion", async () => {
    const controller = new AgendamentoController();
    const res = {
        statusCode: 200,
        body: null,
        status(code) { this.statusCode = code; return this; },
        json(body) { this.body = body; return this; },
    };

    await controller.deletar({ params: { id: "10" } }, res);
    assert.equal(res.statusCode, 403);
    assert.match(res.body.msg, /não é permitido apagar/i);
});

test("cadastrar returns 404 when treatment does not exist", async () => {
    const repo = {
        async verificarDisponibilidade() { return false; },
    };
    const tratamentoRepo = {
        async consultarTratamentoPorId() { return null; },
    };
    const controller = new AgendamentoController(repo, tratamentoRepo);
    const res = {
        statusCode: 200,
        body: null,
        status(code) { this.statusCode = code; return this; },
        json(body) { this.body = body; return this; },
    };

    await controller.cadastrar(
        { body: { ...corpoValido, age_id_tratamento: 99 } },
        res
    );

    assert.equal(res.statusCode, 404);
    assert.match(res.body.msg, /tratamento vinculado não encontrado/i);
});

test("cadastrar returns 400 when treatment belongs to another patient", async () => {
    const repo = {
        async verificarDisponibilidade() { return false; },
    };
    const tratamentoRepo = {
        async consultarTratamentoPorId() {
            return { pac_id: 999 };
        },
    };
    const controller = new AgendamentoController(repo, tratamentoRepo);
    const res = {
        statusCode: 200,
        body: null,
        status(code) { this.statusCode = code; return this; },
        json(body) { this.body = body; return this; },
    };

    await controller.cadastrar(
        { body: { ...corpoValido, age_id_tratamento: 5 } },
        res
    );

    assert.equal(res.statusCode, 400);
    assert.match(res.body.msg, /não pertence ao paciente/i);
});
