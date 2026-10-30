import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import ProfissionalRepository from "../../repositories/profissional.repository.js";
import ProfissionalEntity from "../../entities/profissional.entity.js";

after(async () => {
    await Database.fecharPool();
});

test("ProfissionalRepository.listar retorna lista mapeada de profissionais", async () => {
    let sqlExecutado = "";
    const mockDb = {
        async ExecutaComando(sql) {
            sqlExecutado = sql;
            return [
                { id: 1, nome: "Profissional 1", cpf: "111", telefone: "111", especialidade: "Esp 1", id_usuario: 2 },
            ];
        },
    };

    const repo = new ProfissionalRepository(mockDb);
    const lista = await repo.listar();

    assert.equal(lista.length, 1);
    assert.equal(lista[0].pro_nome, "Profissional 1");
    assert.match(sqlExecutado, /SELECT id, nome, cpf/i);
});

test("ProfissionalRepository.gravar insere profissional e define pro_id", async () => {
    let sqlExecutado = "";
    let paramsExecutados = [];
    const mockDb = {
        async ExecutaComandoLastInserted(sql, params) {
            sqlExecutado = sql;
            paramsExecutados = params;
            return 88;
        },
    };

    const repo = new ProfissionalRepository(mockDb);
    const entidade = new ProfissionalEntity(0, "Dr. Roberto", "55566677788", "18991113333", "Harmonização", 5);
    const resultado = await repo.gravar(entidade);

    assert.equal(resultado, true);
    assert.equal(entidade.pro_id, 88);
    assert.match(sqlExecutado, /INSERT INTO profissional/i);
    assert.deepEqual(paramsExecutados, ["Dr. Roberto", "55566677788", "18991113333", "Harmonização", 5]);
});

test("ProfissionalRepository.atualizar executa comando UPDATE", async () => {
    let sqlExecutado = "";
    let paramsExecutados = [];
    const mockDb = {
        async ExecutaComandoNonQuery(sql, params) {
            sqlExecutado = sql;
            paramsExecutados = params;
            return true;
        },
    };

    const repo = new ProfissionalRepository(mockDb);
    const entidade = new ProfissionalEntity(88, "Dr. Roberto Atualizado", "55566677788", "18991113333", "Harmonização", 5);
    const resultado = await repo.atualizar(entidade);

    assert.equal(resultado, true);
    assert.match(sqlExecutado, /UPDATE profissional SET/i);
    assert.deepEqual(paramsExecutados, ["Dr. Roberto Atualizado", "55566677788", "18991113333", "Harmonização", 5, 88]);
});

test("ProfissionalRepository.obter retorna entidade quando encontra e null quando não", async () => {
    const mockDb = {
        async ExecutaComando(sql, params) {
            if (params[0] === 1) {
                return [{ id: 1, nome: "Encontrado", cpf: "111", telefone: "111", especialidade: "Esp", id_usuario: 2 }];
            }
            return [];
        },
    };

    const repo = new ProfissionalRepository(mockDb);
    const item = await repo.obter(1);
    assert.ok(item);
    assert.equal(item.pro_id, 1);

    const naoEncontrado = await repo.obter(999);
    assert.equal(naoEncontrado, null);
});

test("ProfissionalRepository.obterPorCpf limpa formatação do CPF e retorna resultado", async () => {
    let paramsExecutados = [];
    const mockDb = {
        async ExecutaComando(sql, params) {
            paramsExecutados = params;
            if (params[0] === "11122233344") {
                return [{ id: 1, nome: "Mariana", cpf: "111.222.333-44", telefone: "111", especialidade: "Esp", id_usuario: 2 }];
            }
            return [];
        },
    };

    const repo = new ProfissionalRepository(mockDb);
    const item = await repo.obterPorCpf("111.222.333-44");
    assert.ok(item);
    assert.equal(item.pro_id, 1);
    assert.deepEqual(paramsExecutados, ["11122233344"]);

    const nulo = await repo.obterPorCpf(null);
    assert.equal(nulo, null);
});

test("ProfissionalRepository.obterPorUsuarioId retorna profissional vinculado ao usuario", async () => {
    const mockDb = {
        async ExecutaComando(sql, params) {
            if (params[0] === 7) {
                return [{ id: 3, nome: "Vinculado", cpf: "222", telefone: "222", especialidade: "Esp", id_usuario: 7 }];
            }
            return [];
        },
    };

    const repo = new ProfissionalRepository(mockDb);
    const item = await repo.obterPorUsuarioId(7);
    assert.ok(item);
    assert.equal(item.pro_id, 3);
    assert.equal(item.usu_id, 7);
});

test("ProfissionalRepository.excluir executa DELETE", async () => {
    let paramsExecutados = [];
    const mockDb = {
        async ExecutaComandoNonQuery(sql, params) {
            paramsExecutados = params;
            return true;
        },
    };

    const repo = new ProfissionalRepository(mockDb);
    const resultado = await repo.excluir(5);
    assert.equal(resultado, true);
    assert.deepEqual(paramsExecutados, [5]);
});

