import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import RelatorioAgendamentoRepository from "../../repositories/relatorioAgendamento.repository.js";

after(async () => {
    await Database.fecharPool();
});

test("RelatorioAgendamentoRepository.gerarEstatisticasAgendamentos executa query de contagem e normaliza números", async () => {
    let sqlExecutado = "";
    let paramsExecutados = [];
    const mockDb = {
        async ExecutaComando(sql, params) {
            sqlExecutado = sql;
            paramsExecutados = params;
            return [{
                total: "10",
                agendados: "4",
                concluidos: "3",
                cancelados: "1",
                faltas: "1",
                pendentes: "1",
            }];
        },
    };

    const repo = new RelatorioAgendamentoRepository(mockDb);
    const stats = await repo.gerarEstatisticasAgendamentos({
        dataInicio: "2026-10-01",
        dataFim: "2026-10-31",
        idProfissional: "2",
        status: "concluido",
    });

    assert.equal(stats.total, 10);
    assert.equal(stats.agendados, 4);
    assert.equal(stats.concluidos, 3);
    assert.equal(stats.cancelados, 1);
    assert.equal(stats.faltas, 1);
    assert.equal(stats.pendentes, 1);

    assert.match(sqlExecutado, /FROM agendamento a/i);
    assert.match(sqlExecutado, /a\.data >= \?/i);
    assert.match(sqlExecutado, /a\.data <= \?/i);
    assert.match(sqlExecutado, /a\.id_profissional = \?/i);
    assert.match(sqlExecutado, /a\.status IN \(\?, \?, \?\)/i);
    assert.deepEqual(paramsExecutados, ["2026-10-01", "2026-10-31", "2", "Concluído", "Concluido", "Finalizado"]);
});

test("RelatorioAgendamentoRepository.gerarEstatisticasAgendamentos lida com status pendente", async () => {
    let sqlExecutado = "";
    let paramsExecutados = [];
    const mockDb = {
        async ExecutaComando(sql, params) {
            sqlExecutado = sql;
            paramsExecutados = params;
            return [{}];
        },
    };

    const repo = new RelatorioAgendamentoRepository(mockDb);
    await repo.gerarEstatisticasAgendamentos({ status: "pendente" });

    assert.match(sqlExecutado, /\(a\.status = \? AND a\.data < CURDATE\(\)\) OR a\.status = \?/i);
    assert.deepEqual(paramsExecutados, ["Agendado", "Pendente"]);
});

test("RelatorioAgendamentoRepository.gerarListaAgendamentos retorna lista agrupada com joins", async () => {
    let sqlExecutado = "";
    const mockDb = {
        async ExecutaComando(sql) {
            sqlExecutado = sql;
            return [
                {
                    age_id: 1,
                    age_data: "2026-10-30",
                    age_hora: "09:00:00",
                    age_status: "Agendado",
                    paciente_nome: "Maria",
                    profissional_nome: "Mariana",
                    servicos_nomes: "Limpeza de Pele, Hidratação",
                },
            ];
        },
    };

    const repo = new RelatorioAgendamentoRepository(mockDb);
    const lista = await repo.gerarListaAgendamentos();

    assert.equal(lista.length, 1);
    assert.equal(lista[0].paciente_nome, "Maria");
    assert.match(sqlExecutado, /LEFT JOIN paciente p ON a\.id_paciente = p\.id/i);
    assert.match(sqlExecutado, /LEFT JOIN profissional prof ON a\.id_profissional = prof\.id/i);
    assert.match(sqlExecutado, /GROUP BY/i);
});

