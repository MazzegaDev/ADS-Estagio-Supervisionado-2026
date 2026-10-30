import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import PacienteController from "../../controller/paciente.controller.js";
import PacienteEntity from "../../entities/paciente.entity.js";

after(async () => {
    await Database.fecharPool();
});

function criarContexto({ pacienteRetorno = null, listaRetorno = [], erroGravar = null, erroExcluir = null } = {}) {
    const chamadas = { gravar: [], atualizar: [], excluir: [] };
    const repoMock = {
        async listar() {
            return listaRetorno;
        },
        async obter(id) {
            if (pacienteRetorno && Number(pacienteRetorno.pac_id) === Number(id)) {
                return pacienteRetorno;
            }
            return null;
        },
        async gravar(entidade) {
            chamadas.gravar.push(entidade);
            if (erroGravar) throw erroGravar;
            entidade.pac_id = 1;
            return true;
        },
        async atualizar(entidade) {
            chamadas.atualizar.push(entidade);
            return true;
        },
        async excluir(id) {
            chamadas.excluir.push(id);
            if (erroExcluir) throw erroExcluir;
            return pacienteRetorno && Number(pacienteRetorno.pac_id) === Number(id);
        },
    };

    const controller = new PacienteController(repoMock);
    const res = {
        statusCode: 200,
        corpo: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(data) {
            this.corpo = data;
            return this;
        },
    };

    return { controller, res, chamadas, repoMock };
}

test("cadastrar paciente com dados válidos retorna 201", async () => {
    const { controller, res, chamadas } = criarContexto();
    const req = {
        body: {
            pac_nome: "Maria Oliveira",
            pac_cpf: "123.456.789-10",
            pac_dataNascimento: "1994-03-20",
            pac_telefone: "18991234567",
            pac_observacoes: "Primeira consulta",
        },
    };

    await controller.cadastrar(req, res);

    assert.equal(res.statusCode, 201);
    assert.equal(res.corpo?.msg, "Paciente cadastrado com sucesso");
    assert.equal(chamadas.gravar.length, 1);
    assert.equal(chamadas.gravar[0].pac_nome, "Maria Oliveira");
});

test("cadastrar paciente rejeita campos obrigatórios ausentes com 400", async () => {
    const { controller, res, chamadas } = criarContexto();
    const req = {
        body: {
            pac_nome: "",
            pac_cpf: "",
        },
    };

    await controller.cadastrar(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(res.corpo?.msg, "Parâmetros incorretos ou faltando.");
    assert.equal(chamadas.gravar.length, 0);
});

test("cadastrar paciente retorna 409 quando CPF já existe", async () => {
    const erroDup = new Error("Duplicate entry");
    erroDup.code = "ER_DUP_ENTRY";
    const { controller, res } = criarContexto({ erroGravar: erroDup });

    const req = {
        body: {
            pac_nome: "Maria Duplicada",
            pac_cpf: "123.456.789-10",
        },
    };

    await controller.cadastrar(req, res);

    assert.equal(res.statusCode, 409);
    assert.match(res.corpo?.msg, /já existe um paciente cadastrado com este cpf/i);
});

test("consultar pacientes retorna 200 e lista", async () => {
    const lista = [new PacienteEntity(1, "Paciente A", "111"), new PacienteEntity(2, "Paciente B", "222")];
    const { controller, res } = criarContexto({ listaRetorno: lista });

    await controller.consultar({}, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.corpo.length, 2);
});

test("consultarPorId retorna 200 quando paciente existe e 404 quando não existe", async () => {
    const paciente = new PacienteEntity(10, "Existente", "333");
    const { controller, res } = criarContexto({ pacienteRetorno: paciente });

    await controller.consultarPorId({ params: { id: "10" } }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.corpo.pac_id, 10);

    await controller.consultarPorId({ params: { id: "999" } }, res);
    assert.equal(res.statusCode, 404);
    assert.match(res.corpo?.msg, /registro não encontrado/i);
});

test("atualizar paciente retorna 200 com dados válidos", async () => {
    const paciente = new PacienteEntity(5, "Antes", "555");
    const { controller, res, chamadas } = criarContexto({ pacienteRetorno: paciente });

    const req = {
        body: {
            pac_id: 5,
            pac_nome: "Depois",
            pac_cpf: "555",
            pac_dataNascimento: "1990-01-01",
            pac_telefone: "18999998888",
            pac_observacoes: "",
        },
    };

    await controller.atualizar(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.corpo?.msg, "Dados atualizados com sucesso");
    assert.equal(chamadas.atualizar.length, 1);
});

test("atualizar paciente retorna 400 se id ou dados forem inválidos", async () => {
    const { controller, res } = criarContexto();
    const reqSemId = {
        body: {
            pac_nome: "Sem ID",
            pac_cpf: "123",
        },
    };

    await controller.atualizar(reqSemId, res);
    assert.equal(res.statusCode, 400);

    const reqSemNome = {
        body: {
            pac_id: 5,
            pac_nome: "",
            pac_cpf: "123",
        },
    };

    await controller.atualizar(reqSemNome, res);
    assert.equal(res.statusCode, 400);
});

test("atualizar paciente retorna 404 para paciente inexistente", async () => {
    const { controller, res } = criarContexto({ pacienteRetorno: null });
    const req = {
        body: {
            pac_id: 999,
            pac_nome: "Inexistente",
            pac_cpf: "123",
        },
    };

    await controller.atualizar(req, res);
    assert.equal(res.statusCode, 404);
    assert.match(res.corpo?.msg, /registro não encontrado/i);
});

test("deletar paciente retorna 200 quando excluído com sucesso", async () => {
    const paciente = new PacienteEntity(3, "Para Deletar", "333");
    const { controller, res, chamadas } = criarContexto({ pacienteRetorno: paciente });

    await controller.deletar({ params: { id: "3" } }, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.corpo?.msg, "Registro deletado");
    assert.deepEqual(chamadas.excluir, ["3"]);
});

test("deletar paciente retorna 404 para paciente inexistente", async () => {
    const { controller, res } = criarContexto({ pacienteRetorno: null });

    await controller.deletar({ params: { id: "999" } }, res);

    assert.equal(res.statusCode, 404);
    assert.match(res.corpo?.msg, /registro não encontrado/i);
});

test("deletar paciente retorna 409 quando possui vínculos com outras tabelas", async () => {
    const erroFk = new Error("Row is referenced");
    erroFk.code = "ER_ROW_IS_REFERENCED_2";
    const { controller, res } = criarContexto({ erroExcluir: erroFk });

    await controller.deletar({ params: { id: "1" } }, res);

    assert.equal(res.statusCode, 409);
    assert.match(res.corpo?.msg, /registros vinculados/i);
});

