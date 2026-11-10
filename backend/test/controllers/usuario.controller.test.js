import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import UsuarioController from "../../controller/usuario.controller.js";
import UsuarioEntity from "../../entities/usuario.entity.js";

after(async () => {
	await Database.fecharPool();
});

function criarContexto({
	usuarioExistente = new UsuarioEntity(1, "admin@sage.com", "senha123", "ADM"),
	erroGravar = null,
	erroExcluir = null,
} = {}) {
	const chamadas = { gravarUsuario: [], gravarProfissional: [], atualizar: [], excluir: [], logs: [] };

	const repoMock = {
		async listar() {
			return usuarioExistente ? [usuarioExistente] : [];
		},
		async obter(id) {
			if (usuarioExistente && Number(usuarioExistente.usu_id) === Number(id)) {
				return usuarioExistente;
			}
			return null;
		},
		async gravar(entidade) {
			chamadas.gravarUsuario.push(entidade);
			if (erroGravar) throw erroGravar;
			entidade.usu_id = 10;
			return 10;
		},
		async atualizar(entidade) {
			chamadas.atualizar.push(entidade);
			return true;
		},
		async excluir(id) {
			chamadas.excluir.push(id);
			if (erroExcluir) throw erroExcluir;
			return usuarioExistente && Number(usuarioExistente.usu_id) === Number(id);
		},
		async validarAcesso(email, senha) {
			if (usuarioExistente && usuarioExistente.usu_email === email && usuarioExistente.usu_senha === senha) {
				return usuarioExistente;
			}
			return null;
		},
	};

	const proRepoMock = {
		async gravar(entidade) {
			chamadas.gravarProfissional.push(entidade);
			return 20;
		},
	};

	const logMock = {
		async gerarLog(...args) {
			chamadas.logs.push(args);
			return true;
		},
	};

	const bancoMock = {
		async ExecutaTransacao(fn) {
			return await fn();
		},
	};

	const controller = new UsuarioController(repoMock, logMock, proRepoMock, bancoMock);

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

	return { controller, res, chamadas, repoMock, proRepoMock, logMock };
}

test("cadastrar usuário com dados válidos retorna 201 e gera log", async () => {
	const { controller, res, chamadas } = criarContexto();
	const req = {
		body: {
			usu_email: "novo@clinicasage.com.br",
			usu_senha: "senhaSegura123",
			usu_perfil: "ADM",
		},
		usuarioLogado: { usu_id: 1 },
	};

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 201);
	assert.equal(res.corpo?.msg, "Usuário cadastrado com sucesso");
	assert.equal(chamadas.gravarUsuario.length, 1);
	assert.equal(chamadas.logs.length, 1);
});

test("cadastrar usuário rejeita entrada inválida com 400", async () => {
	const { controller, res } = criarContexto();
	const req = {
		body: {
			usu_email: "invalido",
			usu_senha: "",
			usu_perfil: "",
		},
		usuarioLogado: { usu_id: 1 },
	};

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 400);
	assert.match(res.corpo?.msg, /parâmetros incorretos/i);
});

test("cadastrar usuário retorna 409 quando email já existe", async () => {
	const erroDup = new Error("Duplicate");
	erroDup.code = "ER_DUP_ENTRY";
	const { controller, res } = criarContexto({ erroGravar: erroDup });

	const req = {
		body: {
			usu_email: "admin@sage.com",
			usu_senha: "123",
			usu_perfil: "ADM",
		},
		usuarioLogado: { usu_id: 1 },
	};

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 409);
	assert.match(res.corpo?.msg, /já existe um usuário cadastrado com este e-mail/i);
});

test("cadastrarEVincular cria usuário e profissional em transação e retorna 201", async () => {
	const { controller, res, chamadas } = criarContexto();
	const req = {
		body: {
			usu_email: "pro@sage.com",
			usu_senha: "senha123Pro",
			usu_perfil: "PROFISSIONAL",
			pro_nome: "Dra. Ana",
			pro_cpf: "111.222.333-44",
			pro_telefone: "18991112233",
			pro_especialidade: "Corporal",
		},
		usuarioLogado: { usu_id: 1 },
	};

	await controller.cadastrarEVincular(req, res);

	assert.equal(res.statusCode, 201);
	assert.match(res.corpo?.msg, /cadastrado com sucesso/i);
	assert.equal(chamadas.gravarUsuario.length, 1);
	assert.equal(chamadas.gravarProfissional.length, 1);
});

test("cadastrarEVincular rejeita usuário inválido com 400", async () => {
	const { controller, res } = criarContexto();
	const req = {
		body: {
			usu_email: "invalido",
			usu_senha: "",
			usu_perfil: "",
			pro_nome: "Dra. Ana",
			pro_cpf: "111.222.333-44",
		},
		usuarioLogado: { usu_id: 1 },
	};

	await controller.cadastrarEVincular(req, res);

	assert.equal(res.statusCode, 400);
	assert.match(res.corpo?.msg, /dados validos ao usuario/i);
});

test("consultar usuários retorna 200 e lista", async () => {
	const { controller, res } = criarContexto();
	await controller.consultar({}, res);

	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo.length, 1);
});

test("consultarPorId retorna 200 se existe e 404 se não existe", async () => {
	const { controller, res } = criarContexto();

	await controller.consultarPorId({ params: { id: "1" } }, res);
	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo.usu_id, 1);

	await controller.consultarPorId({ params: { id: "999" } }, res);
	assert.equal(res.statusCode, 404);
	assert.match(res.corpo?.msg, /não encontrado/i);
});

test("validar login retorna 200 para credenciais corretas e 404 para incorretas", async () => {
	const { controller, res } = criarContexto();

	await controller.validar({ body: { email: "admin@sage.com", senha: "senha123" } }, res);
	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo.usu_id, 1);

	await controller.validar({ body: { email: "admin@sage.com", senha: "senhaErrada" } }, res);
	assert.equal(res.statusCode, 404);
	assert.match(res.corpo?.msg, /não encontrado/i);
});

test("atualizar usuário com dados válidos retorna 200", async () => {
	const { controller, res, chamadas } = criarContexto();
	const req = {
		body: {
			usu_id: 1,
			usu_email: "admin_novo@sage.com",
			usu_senha: "novaSenha123",
			usu_perfil: "ADM",
		},
		usuarioLogado: { usu_id: 1 },
	};

	await controller.atualizar(req, res);

	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo?.msg, "Usuário atualizado com sucesso");
	assert.equal(chamadas.atualizar.length, 1);
});

test("atualizar usuário sem senha mantém a senha atual", async () => {
	const { controller, res, chamadas } = criarContexto();
	const req = {
		body: {
			usu_id: 1,
			usu_email: "admin@sage.com",
			usu_perfil: "ADM",
		},
		usuarioLogado: { usu_id: 1 },
	};

	await controller.atualizar(req, res);

	assert.equal(res.statusCode, 200);
	assert.equal(chamadas.atualizar[0].usu_senha, "");
});

test("atualizar usuário com id ausente ou dados inválidos retorna 400", async () => {
	const { controller, res } = criarContexto();
	const req = {
		body: {
			usu_id: null,
			usu_email: "sem_id@sage.com",
			usu_senha: "123",
			usu_perfil: "ADM",
		},
		usuarioLogado: { usu_id: 1 },
	};

	await controller.atualizar(req, res);
	assert.equal(res.statusCode, 400);
});

test("atualizar usuário inexistente retorna 404", async () => {
	const { controller, res } = criarContexto();
	const req = {
		body: {
			usu_id: 999,
			usu_email: "inexistente@sage.com",
			usu_senha: "123",
			usu_perfil: "ADM",
		},
		usuarioLogado: { usu_id: 1 },
	};

	await controller.atualizar(req, res);
	assert.equal(res.statusCode, 404);
	assert.match(res.corpo?.msg, /usuario não encontrado/i);
});

test("deletar usuário com sucesso retorna 200", async () => {
	const usuarioParaDeletar = new UsuarioEntity(3, "outro@sage.com", "123", "PROFISSIONAL");
	const { controller, res, chamadas } = criarContexto({ usuarioExistente: usuarioParaDeletar });

	await controller.deletar({ params: { id: "3" }, usuarioLogado: { usu_id: 1 } }, res);

	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo?.msg, "Registro deletado");
	assert.deepEqual(chamadas.excluir, ["3"]);
});

test("deletar usuário impede auto-exclusão com 400", async () => {
	const { controller, res, chamadas } = criarContexto();

	await controller.deletar({ params: { id: "1" }, usuarioLogado: { usu_id: 1 } }, res);

	assert.equal(res.statusCode, 400);
	assert.match(res.corpo?.msg, /não pode se auto-excluir/i);
	assert.equal(chamadas.excluir.length, 0);
});

test("deletar usuário inexistente retorna 404", async () => {
	const { controller, res } = criarContexto({ usuarioExistente: null });

	await controller.deletar({ params: { id: "999" }, usuarioLogado: { usu_id: 1 } }, res);

	assert.equal(res.statusCode, 404);
	assert.match(res.corpo?.msg, /registro não encontrado/i);
});

test("deletar usuário retorna 409 quando vinculado a profissional", async () => {
	const erroFk = new Error("Row referenced");
	erroFk.code = "ER_ROW_IS_REFERENCED_2";
	const { controller, res } = criarContexto({ erroExcluir: erroFk });

	await controller.deletar({ params: { id: "1" }, usuarioLogado: { usu_id: 99 } }, res);

	assert.equal(res.statusCode, 409);
	assert.match(res.corpo?.msg, /vinculado a um profissional/i);
});
