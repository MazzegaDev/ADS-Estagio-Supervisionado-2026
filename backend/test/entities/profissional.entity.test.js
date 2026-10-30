import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import ProfissionalEntity from "../../entities/profissional.entity.js";

after(async () => {
    await Database.fecharPool();
});

test("ProfissionalEntity valida corretamente dados completos", () => {
    const profissional = new ProfissionalEntity(
        1,
        "Dra. Camila",
        "222.333.444-55",
        "18992223344",
        "Estética corporal",
        3
    );

    assert.equal(profissional.validar(), true);
    assert.equal(profissional.pro_id, 1);
    assert.equal(profissional.pro_nome, "Dra. Camila");
    assert.equal(profissional.pro_cpf, "222.333.444-55");
    assert.equal(profissional.pro_telefone, "18992223344");
    assert.equal(profissional.pro_especialidade, "Estética corporal");
    assert.equal(profissional.usu_id, 3);
});

test("ProfissionalEntity rejeita nome ausente ou vazio", () => {
    const semNome = new ProfissionalEntity(0, "", "22233344455", "18992223344", "Geral");
    assert.equal(semNome.validar(), false);

    const nomeNulo = new ProfissionalEntity(0, null, "22233344455", "18992223344", "Geral");
    assert.equal(nomeNulo.validar(), false);
});

test("ProfissionalEntity rejeita CPF ausente ou vazio", () => {
    const semCpf = new ProfissionalEntity(0, "Dra. Camila", "", "18992223344", "Geral");
    assert.equal(semCpf.validar(), false);

    const cpfNulo = new ProfissionalEntity(0, "Dra. Camila", null, "18992223344", "Geral");
    assert.equal(cpfNulo.validar(), false);
});

test("ProfissionalEntity setters atualizam propriedades corretamente", () => {
    const profissional = new ProfissionalEntity(0, "Antigo", "111");
    profissional.pro_id = 9;
    profissional.pro_nome = "Novo Nome";
    profissional.pro_cpf = "999";
    profissional.pro_telefone = "18991110000";
    profissional.pro_especialidade = "Laser";
    profissional.usu_id = 4;

    assert.equal(profissional.pro_id, 9);
    assert.equal(profissional.pro_nome, "Novo Nome");
    assert.equal(profissional.pro_cpf, "999");
    assert.equal(profissional.pro_telefone, "18991110000");
    assert.equal(profissional.pro_especialidade, "Laser");
    assert.equal(profissional.usu_id, 4);
});

test("ProfissionalEntity.toMap converte linha do banco em entidade", () => {
    const row = {
        id: 2,
        nome: "Mariana Costa",
        cpf: "111.222.333-44",
        telefone: "18991112233",
        especialidade: "Facial",
        id_usuario: 2,
    };

    const entidade = ProfissionalEntity.toMap(row);
    assert.ok(entidade instanceof ProfissionalEntity);
    assert.equal(entidade.pro_id, 2);
    assert.equal(entidade.pro_nome, "Mariana Costa");
    assert.equal(entidade.pro_cpf, "111.222.333-44");
    assert.equal(entidade.pro_telefone, "18991112233");
    assert.equal(entidade.pro_especialidade, "Facial");
    assert.equal(entidade.usu_id, 2);
});

