import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import PacienteEntity from "../../entities/paciente.entity.js";

after(async () => {
    await Database.fecharPool();
});

test("PacienteEntity valida corretamente dados completos", () => {
    const paciente = new PacienteEntity(
        1,
        "Maria Santos",
        "123.456.789-00",
        "1990-05-15",
        "18999998888",
        "Sem restrições"
    );

    assert.equal(paciente.validar(), true);
    assert.equal(paciente.pac_id, 1);
    assert.equal(paciente.pac_nome, "Maria Santos");
    assert.equal(paciente.pac_cpf, "123.456.789-00");
    assert.equal(paciente.pac_dataNascimento, "1990-05-15");
    assert.equal(paciente.pac_telefone, "18999998888");
    assert.equal(paciente.pac_observacoes, "Sem restrições");
});

test("PacienteEntity rejeita nome ausente ou vazio", () => {
    const semNome = new PacienteEntity(0, "", "12345678900", "1990-01-01", "18999998888", "");
    assert.equal(semNome.validar(), false);

    const nomeNulo = new PacienteEntity(0, null, "12345678900", "1990-01-01", "18999998888", "");
    assert.equal(nomeNulo.validar(), false);
});

test("PacienteEntity rejeita CPF ausente ou vazio", () => {
    const semCpf = new PacienteEntity(0, "João Silva", "", "1990-01-01", "18999998888", "");
    assert.equal(semCpf.validar(), false);

    const cpfNulo = new PacienteEntity(0, "João Silva", null, "1990-01-01", "18999998888", "");
    assert.equal(cpfNulo.validar(), false);
});

test("PacienteEntity setters atualizam propriedades corretamente", () => {
    const paciente = new PacienteEntity(0, "Nome Antigo", "11111111111");
    paciente.pac_id = 10;
    paciente.pac_nome = "Nome Novo";
    paciente.pac_cpf = "22222222222";
    paciente.pac_dataNascimento = "1995-12-25";
    paciente.pac_telefone = "18988887777";
    paciente.pac_observacoes = "Observação atualizada";

    assert.equal(paciente.pac_id, 10);
    assert.equal(paciente.pac_nome, "Nome Novo");
    assert.equal(paciente.pac_cpf, "22222222222");
    assert.equal(paciente.pac_dataNascimento, "1995-12-25");
    assert.equal(paciente.pac_telefone, "18988887777");
    assert.equal(paciente.pac_observacoes, "Observação atualizada");
});

test("PacienteEntity.toMap converte linha do banco em entidade", () => {
    const row = {
        id: 5,
        nome: "Ana Paula",
        cpf: "333.444.555-66",
        dataNascimento: "1988-08-20",
        telefone: "18991234567",
        observacoes: "Alérgica a dipirona",
    };

    const entidade = PacienteEntity.toMap(row);
    assert.ok(entidade instanceof PacienteEntity);
    assert.equal(entidade.pac_id, 5);
    assert.equal(entidade.pac_nome, "Ana Paula");
    assert.equal(entidade.pac_cpf, "333.444.555-66");
    assert.equal(entidade.pac_dataNascimento, "1988-08-20");
    assert.equal(entidade.pac_telefone, "18991234567");
    assert.equal(entidade.pac_observacoes, "Alérgica a dipirona");
});

