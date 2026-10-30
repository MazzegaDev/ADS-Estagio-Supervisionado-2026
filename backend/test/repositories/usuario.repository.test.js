import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import UsuarioRepository from "../../repositories/usuario.repository.js";
import UsuarioEntity from "../../entities/usuario.entity.js";

after(async () => {
	await Database.fecharPool();
});

test("UsuarioRepository.listar retorna lista mapeada de usuários", async () => {
	let sqlExecutado = "";
	const mockDb = {
		async ExecutaComando(sql) {
			sqlExecutado = sql;
			return [{ id: 1, email: "admin@sage.com", senha: "123", perfil: "ADM" }];
		},
	};

	const repo = new UsuarioRepository(mockDb);
	const lista = await repo.listar();

	assert.equal(lista.length, 1);
	assert.equal(lista[0].usu_email, "admin@sage.com");
	assert.match(sqlExecutado, /SELECT id, email, senha, perfil FROM usuario/i);
});

test("UsuarioRepository.gravar insere usuário e retorna id inserido", async () => {
	let sqlExecutado = "";
	let paramsExecutados = [];
	const mockDb = {
		async ExecutaComandoLastInserted(sql, params) {
			sqlExecutado = sql;
			paramsExecutados = params;
			return 12;
		},
	};

	const repo = new UsuarioRepository(mockDb);
	const entidade = new UsuarioEntity(0, "novo@sage.com", "hash123", "PROFISSIONAL");
	const id = await repo.gravar(entidade);

	assert.equal(id, 12);
	assert.match(sqlExecutado, /INSERT INTO usuario/i);
	assert.deepEqual(paramsExecutados, ["novo@sage.com", "hash123", "PROFISSIONAL"]);
});

test("UsuarioRepository.atualizar executa UPDATE com valores corretos", async () => {
	let sqlExecutado = "";
	let paramsExecutados = [];
	const mockDb = {
		async ExecutaComandoNonQuery(sql, params) {
			sqlExecutado = sql;
			paramsExecutados = params;
			return true;
		},
	};

	const repo = new UsuarioRepository(mockDb);
	const entidade = new UsuarioEntity(12, "atualizado@sage.com", "hashNovo", "ADM");
	const resultado = await repo.atualizar(entidade);

	assert.equal(resultado, true);
	assert.match(sqlExecutado, /UPDATE usuario SET/i);
	assert.deepEqual(paramsExecutados, ["atualizado@sage.com", "hashNovo", "ADM", 12]);
});

test("UsuarioRepository.obter retorna entidade quando encontra e null quando não", async () => {
	const mockDb = {
		async ExecutaComando(sql, params) {
			if (params[0] === 5) {
				return [{ id: 5, email: "user5@sage.com", senha: "123", perfil: "ADM" }];
			}
			return [];
		},
	};

	const repo = new UsuarioRepository(mockDb);
	const user = await repo.obter(5);
	assert.ok(user);
	assert.equal(user.usu_id, 5);

	const inexistente = await repo.obter(999);
	assert.equal(inexistente, null);
});

test("UsuarioRepository.obterComRelacionamento retorna profissional com usuário mapeado", async () => {
	const mockDb = {
		async ExecutaComando(sql, params) {
			if (params[0] === 2) {
				return [
					{
						usuario_id: 2,
						email: "mariana@sage.com",
						senha: "hash",
						perfil: "PROFISSIONAL",
						profissional_id: 1,
						nome: "Mariana Costa",
						cpf: "11122233344",
						telefone: "18991112233",
					},
				];
			}
			return [];
		},
	};

	const repo = new UsuarioRepository(mockDb);
	const rel = await repo.obterComRelacionamento(2);
	assert.ok(rel);
	assert.equal(rel.pro_id, 1);
	assert.equal(rel.pro_nome, "Mariana Costa");
	assert.equal(rel.usu_id.usu_id, 2);
	assert.equal(rel.usu_id.usu_email, "mariana@sage.com");
});

test("UsuarioRepository.validarAcesso retorna entidade para credenciais corretas e null para incorretas", async () => {
	const mockDb = {
		async ExecutaComando(sql, params) {
			if (params[0] === "admin@sage.com" && params[1] === "segredo123") {
				return [{ id: 1, email: "admin@sage.com", senha: "segredo123", perfil: "ADM" }];
			}
			return [];
		},
	};

	const repo = new UsuarioRepository(mockDb);
	const ok = await repo.validarAcesso("admin@sage.com", "segredo123");
	assert.ok(ok);
	assert.equal(ok.usu_id, 1);

	const fail = await repo.validarAcesso("admin@sage.com", "errada");
	assert.equal(fail, null);
});

test("UsuarioRepository.obterPorEmail busca pelo email", async () => {
	const mockDb = {
		async ExecutaComando(sql, params) {
			if (params[0] === "admin@sage.com") {
				return [{ id: 1, email: "admin@sage.com", senha: "123", perfil: "ADM" }];
			}
			return [];
		},
	};

	const repo = new UsuarioRepository(mockDb);
	const user = await repo.obterPorEmail("admin@sage.com");
	assert.ok(user);
	assert.equal(user.usu_email, "admin@sage.com");

	const inexistente = await repo.obterPorEmail("naoexiste@sage.com");
	assert.equal(inexistente, null);
});

test("UsuarioRepository.excluir executa DELETE", async () => {
	let paramsExecutados = [];
	const mockDb = {
		async ExecutaComandoNonQuery(sql, params) {
			paramsExecutados = params;
			return true;
		},
	};

	const repo = new UsuarioRepository(mockDb);
	const resultado = await repo.excluir(4);
	assert.equal(resultado, true);
	assert.deepEqual(paramsExecutados, [4]);
});

