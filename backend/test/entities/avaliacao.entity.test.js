import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import AvaliacaoEntity from "../../entities/avaliacao.entity.js";

after(async () => {
    await Database.fecharPool();
});

test("AvaliacaoEntity valida dados completos e obrigatórios", () => {
    const avaliacao = new AvaliacaoEntity(1, "2026-10-25", "Manchas no rosto", "Melasma grau 2", 14);

    assert.equal(avaliacao.validar(), true);
    assert.equal(avaliacao.ava_id, 1);
    assert.equal(avaliacao.ava_dataAvaliacao, "2026-10-25");
    assert.equal(avaliacao.ava_queixa, "Manchas no rosto");
    assert.equal(avaliacao.ava_resultado, "Melasma grau 2");
    assert.equal(avaliacao.ava_id_agendamento, 14);
});

test("AvaliacaoEntity rejeita data vazia ou agendamento menor ou igual a zero", () => {
    const semData = new AvaliacaoEntity(0, "", "Queixa", "Resultado", 14);
    assert.equal(Boolean(semData.validar()), false);

    const semAgendamento = new AvaliacaoEntity(0, "2026-10-25", "Queixa", "Resultado", 0);
    assert.equal(Boolean(semAgendamento.validar()), false);
});

test("AvaliacaoEntity setters atualizam propriedades", () => {
    const avaliacao = new AvaliacaoEntity(0, "2026-10-01", "Antes", "Antes", 1);
    avaliacao.ava_id = 9;
    avaliacao.ava_dataAvaliacao = "2026-10-20";
    avaliacao.ava_queixa = "Depois";
    avaliacao.ava_resultado = "Depois";
    avaliacao.ava_id_agendamento = 10;

    assert.equal(avaliacao.ava_id, 9);
    assert.equal(avaliacao.ava_dataAvaliacao, "2026-10-20");
    assert.equal(avaliacao.ava_queixa, "Depois");
    assert.equal(avaliacao.ava_resultado, "Depois");
    assert.equal(avaliacao.ava_id_agendamento, 10);
});

test("AvaliacaoEntity.toMap converte linha do banco", () => {
    const row = {
        id: 3,
        dataAvaliacao: "2026-10-22",
        queixa: "Rugas na testa",
        resultado: "Indicação botox",
        id_agendamento: 18,
    };

    const entidade = AvaliacaoEntity.toMap(row);
    assert.ok(entidade instanceof AvaliacaoEntity);
    assert.equal(entidade.ava_id, 3);
    assert.equal(entidade.ava_dataAvaliacao, "2026-10-22");
    assert.equal(entidade.ava_queixa, "Rugas na testa");
    assert.equal(entidade.ava_resultado, "Indicação botox");
    assert.equal(entidade.ava_id_agendamento, 18);
});

