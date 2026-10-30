import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import PacienteRepository from "../../repositories/paciente.repository.js";
import PacienteEntity from "../../entities/paciente.entity.js";

after(async () => {
    await Database.fecharPool();
});

test("PacienteRepository.listar retorna lista mapeada de pacientes", async () => {
    let sqlExecutado = "";
    const mockDb = {
        async ExecutaComando(sql) {
            sqlExecutado = sql;
            return [
                { id: 1, nome: "Paciente 1", cpf: "111", dataNascimento: "1990-01-01", telefone: "111", observacoes: "" },
                { id: 2, nome: "Paciente 2", cpf: "222", dataNascimento: "1992-02-02", telefone: "222", observacoes: "" },
            ];
        },
    };

    const repo = new PacienteRepository(mockDb);
    const lista = await repo.listar();

    assert.equal(lista.length, 2);
    assert.equal(lista[0].pac_nome, "Paciente 1");
    assert.equal(lista[1].pac_nome, "Paciente 2");
    assert.match(sqlExecutado, /SELECT id, nome, cpf/i);
});

test("PacienteRepository.gravar insere novo paciente e define pac_id", async () => {
    let sqlExecutado = "";
    let paramsExecutados = [];
    const mockDb = {
        async ExecutaComandoLastInserted(sql, params) {
            sqlExecutado = sql;
            paramsExecutados = params;
            return 42;
        },
    };

    const repo = new PacienteRepository(mockDb);
    const entidade = new PacienteEntity(0, "Carlos Silva", "12345678901", "1985-06-10", "18991112222", "Novo");
    const resultado = await repo.gravar(entidade);

    assert.equal(resultado, true);
    assert.equal(entidade.pac_id, 42);
    assert.match(sqlExecutado, /INSERT INTO paciente/i);
    assert.deepEqual(paramsExecutados, ["Carlos Silva", "12345678901", "1985-06-10", "18991112222", "Novo"]);
});

test("PacienteRepository.atualizar executa UPDATE com os campos corretos", async () => {
    let sqlExecutado = "";
    let paramsExecutados = [];
    const mockDb = {
        async ExecutaComandoNonQuery(sql, params) {
            sqlExecutado = sql;
            paramsExecutados = params;
            return true;
        },
    };

    const repo = new PacienteRepository(mockDb);
    const entidade = new PacienteEntity(15, "Carlos Atualizado", "12345678901", "1985-06-10", "18991119999", "Alterado");
    const resultado = await repo.atualizar(entidade);

    assert.equal(resultado, true);
    assert.match(sqlExecutado, /UPDATE paciente SET/i);
    assert.deepEqual(paramsExecutados, ["Carlos Atualizado", "12345678901", "1985-06-10", "18991119999", "Alterado", 15]);
});

test("PacienteRepository.obter retorna entidade quando encontra e null quando não encontra", async () => {
    const mockDb = {
        async ExecutaComando(sql, params) {
            if (params[0] === 10) {
                return [{ id: 10, nome: "Encontrado", cpf: "123", dataNascimento: null, telefone: null, observacoes: null }];
            }
            return [];
        },
    };

    const repo = new PacienteRepository(mockDb);
    const encontrado = await repo.obter(10);
    assert.ok(encontrado);
    assert.equal(encontrado.pac_id, 10);
    assert.equal(encontrado.pac_nome, "Encontrado");

    const inexistente = await repo.obter(999);
    assert.equal(inexistente, null);
});

test("PacienteRepository.excluir executa comando de exclusão", async () => {
    let sqlExecutado = "";
    let paramsExecutados = [];
    const mockDb = {
        async ExecutaComandoNonQuery(sql, params) {
            sqlExecutado = sql;
            paramsExecutados = params;
            return true;
        },
    };

    const repo = new PacienteRepository(mockDb);
    const resultado = await repo.excluir(7);

    assert.equal(resultado, true);
    assert.match(sqlExecutado, /DELETE FROM paciente WHERE id = \?/i);
    assert.deepEqual(paramsExecutados, [7]);
});

