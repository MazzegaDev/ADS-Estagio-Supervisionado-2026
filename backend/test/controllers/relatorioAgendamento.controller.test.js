import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import RelatorioAgendamentoController from "../../controller/relatorioAgendamento.controller.js";

after(async () => {
    await Database.fecharPool();
});

function criarContexto({
    indicadores = { total: 5, agendados: 2, concluidos: 2, cancelados: 1, faltas: 0, pendentes: 0 },
    agendamentos = [{ age_id: 1, paciente_nome: "Maria", age_status: "Agendado" }],
    erroRepo = null,
} = {}) {
    const chamadas = { estatisticas: [], lista: [] };
    const repoMock = {
        async gerarEstatisticasAgendamentos(filtros) {
            chamadas.estatisticas.push(filtros);
            if (erroRepo) throw erroRepo;
            return indicadores;
        },
        async gerarListaAgendamentos(filtros) {
            chamadas.lista.push(filtros);
            if (erroRepo) throw erroRepo;
            return agendamentos;
        },
    };

    const controller = new RelatorioAgendamentoController(repoMock);
    const res = {
        statusCode: 200,
        corpo: null,
        headers: {},
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(data) {
            this.corpo = data;
            return this;
        },
        setHeader(chave, valor) {
            this.headers[chave] = valor;
        },
        send(data) {
            this.corpo = data;
            return this;
        },
    };

    return { controller, res, repoMock, chamadas };
}

test("obterRelatorioAgendamentos retorna 200 com indicadores e agendamentos para filtros válidos", async () => {
    const { controller, res, chamadas } = criarContexto();
    const req = {
        query: {
            dataInicio: "2026-10-01",
            dataFim: "2026-10-31",
            status: "concluido",
            idProfissional: "3",
        },
    };

    await controller.obterRelatorioAgendamentos(req, res);

    assert.equal(res.statusCode, 200);
    assert.ok(res.corpo.indicadores);
    assert.equal(res.corpo.indicadores.total, 5);
    assert.equal(res.corpo.agendamentos.length, 1);
    assert.deepEqual(chamadas.estatisticas, [
        { dataInicio: "2026-10-01", dataFim: "2026-10-31", status: "concluido", idProfissional: "3" },
    ]);
});

test("obterRelatorioAgendamentos rejeita data com formato inválido ou impossível com 400", async () => {
    const { controller, res } = criarContexto();

    // Data malformada
    await controller.obterRelatorioAgendamentos({ query: { dataInicio: "31-10-2026" } }, res);
    assert.equal(res.statusCode, 400);
    assert.match(res.corpo.msg, /formato válido/i);

    // Data inexistente no calendário (31 de fevereiro)
    await controller.obterRelatorioAgendamentos({ query: { dataInicio: "2026-02-31" } }, res);
    assert.equal(res.statusCode, 400);
    assert.match(res.corpo.msg, /formato válido/i);
});

test("obterRelatorioAgendamentos rejeita dataInicio posterior a dataFim com 400", async () => {
    const { controller, res } = criarContexto();

    await controller.obterRelatorioAgendamentos({
        query: { dataInicio: "2026-10-31", dataFim: "2026-10-01" },
    }, res);

    assert.equal(res.statusCode, 400);
    assert.match(res.corpo.msg, /não pode ser posterior/i);
});

test("obterRelatorioAgendamentos rejeita idProfissional não numérico com 400", async () => {
    const { controller, res } = criarContexto();

    await controller.obterRelatorioAgendamentos({ query: { idProfissional: "abc" } }, res);
    assert.equal(res.statusCode, 400);
    assert.match(res.corpo.msg, /profissional informado não é válido/i);

    await controller.obterRelatorioAgendamentos({ query: { idProfissional: "-5" } }, res);
    assert.equal(res.statusCode, 400);
});

test("obterRelatorioAgendamentos rejeita status não permitido com 400", async () => {
    const { controller, res } = criarContexto();

    await controller.obterRelatorioAgendamentos({ query: { status: "desconhecido" } }, res);
    assert.equal(res.statusCode, 400);
    assert.match(res.corpo.msg, /status informado não é válido/i);
});

test("obterRelatorioAgendamentos rejeita parâmetros duplicados em array com 400", async () => {
    const { controller, res } = criarContexto();

    await controller.obterRelatorioAgendamentos({ query: { status: ["agendado", "cancelado"] } }, res);
    assert.equal(res.statusCode, 400);
    assert.match(res.corpo.msg, /valores únicos/i);
});

test("obterRelatorioAgendamentos retorna 500 em caso de erro no repositório", async () => {
    const { controller, res } = criarContexto({ erroRepo: new Error("Falha de conexão") });

    await controller.obterRelatorioAgendamentos({ query: {} }, res);

    assert.equal(res.statusCode, 500);
    assert.match(res.corpo.msg, /erro interno/i);
});

test("exporta PDF válido e rejeita filtros inválidos", async () => {
    const { controller, res } = criarContexto();
    await controller.exportarPdf({
        query: { dataInicio: "2026-10-01", dataFim: "2026-10-31", idProfissional: "3" },
    }, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.headers["Content-Type"], "application/pdf");
    assert.match(res.headers["Content-Disposition"], /relatorio-agendamentos-\d{4}-\d{2}-\d{2}\.pdf/);
    assert.equal(res.corpo.toString("ascii", 0, 5), "%PDF-");

    await controller.exportarPdf({ query: { idProfissional: "abc" } }, res);
    assert.equal(res.statusCode, 400);
    assert.match(res.corpo.msg, /profissional informado não é válido/i);
});

