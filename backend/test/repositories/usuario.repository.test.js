import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import UsuarioRepository from "../../repositories/usuario.repository.js";
import UsuarioEntity from "../../entities/usuario.entity.js";
import { hashPassword, isPasswordHashed, verifyPassword } from "../../utils/password.js";

after(async () => {
	await Database.fecharPool();
});

test("UsuarioRepository.listar retorna lista mapeada de usuários", async () => {
	let sqlExecutado = "";
	const mockDb = {
		async ExecutaComando(sql) {
			sqlExecutado = sql;
			return [{ id: 1, email: "admin@sage.com", perfil: "ADM" }];
		},
	};

	const repo = new UsuarioRepository(mockDb);
	const lista = await repo.listar();

	assert.equal(lista.length, 1);
	assert.equal(lista[0].usu_email, "admin@sage.com");
	assert.match(sqlExecutado, /SELECT id, email, perfil FROM usuario/i);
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
	assert.equal(paramsExecutados[0], "novo@sage.com");
	assert.equal(paramsExecutados[2], "PROFISSIONAL");
	assert.equal(isPasswordHashed(paramsExecutados[1]), true);
	assert.equal(await verifyPassword("hash123", paramsExecutados[1]), true);
});

test("gravarCadastroPublico fixa o perfil PACIENTE e usa bcrypt", async () => {
	let sqlExecutado = "";
	let paramsExecutados = [];
	const repo = new UsuarioRepository({
		async ExecutaComandoLastInserted(sql, params) {
			sqlExecutado = sql;
			paramsExecutados = params;
			return 25;
		},
	});

	const id = await repo.gravarCadastroPublico("paciente@example.com", "senhaSegura123");

	assert.equal(id, 25);
	assert.match(sqlExecutado, /INSERT INTO usuario \(email, senha, perfil\) VALUES \(\?, \?, \?\)/i);
	assert.equal(paramsExecutados[0], "paciente@example.com");
	assert.equal(paramsExecutados[2], "PACIENTE");
	assert.match(paramsExecutados[1], /^\$2[aby]\$12\$/);
	assert.equal(await verifyPassword("senhaSegura123", paramsExecutados[1]), true);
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
	assert.equal(paramsExecutados[0], "atualizado@sage.com");
	assert.equal(paramsExecutados[2], "ADM");
	assert.equal(paramsExecutados[3], 12);
	assert.equal(await verifyPassword("hashNovo", paramsExecutados[1]), true);
});

test("UsuarioRepository.atualizar preserva senha quando o campo está vazio", async () => {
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
	await repo.atualizar(new UsuarioEntity(12, "atualizado@sage.com", "", "ADM"));

	assert.match(sqlExecutado, /UPDATE usuario SET email = \?, perfil = \? WHERE id = \?/i);
	assert.deepEqual(paramsExecutados, ["atualizado@sage.com", "ADM", 12]);
});

test("UsuarioRepository.obter retorna entidade quando encontra e null quando não", async () => {
	let sqlExecutado = "";
	const mockDb = {
		async ExecutaComando(sql, params) {
			sqlExecutado = sql;
			if (params[0] === 5) {
				return [{ id: 5, email: "user5@sage.com", perfil: "ADM" }];
			}
			return [];
		},
	};

	const repo = new UsuarioRepository(mockDb);
	const user = await repo.obter(5);
	assert.ok(user);
	assert.equal(user.usu_id, 5);
	assert.match(sqlExecutado, /SELECT id, email, perfil FROM usuario/i);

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
	let senhaPersistida = "segredo123";
	const comandosAtualizacao = [];
	const mockDb = {
		async ExecutaComando(sql, params) {
			if (params[0] === "admin@sage.com") {
				return [{ id: 1, email: "admin@sage.com", senha: senhaPersistida, perfil: "ADM" }];
			}
			return [];
		},
		async ExecutaComandoNonQuery(sql, params) {
			comandosAtualizacao.push({ sql, params });
			senhaPersistida = params[0];
			return true;
		},
	};

	const repo = new UsuarioRepository(mockDb);
	const ok = await repo.validarAcesso("admin@sage.com", "segredo123");
	assert.ok(ok);
	assert.equal(ok.usu_id, 1);
	assert.equal(isPasswordHashed(senhaPersistida), true);
	assert.equal(comandosAtualizacao.length, 1);
	assert.match(comandosAtualizacao[0].sql, /WHERE id = \? AND senha = \?/i);

	const fail = await repo.validarAcesso("admin@sage.com", "errada");
	assert.equal(fail, null);
});

test("UsuarioRepository.validarAcesso aceita hashes e não os regrava", async () => {
	const senhaPersistida = await hashPassword("segredo123");
	let atualizacoes = 0;
	const repo = new UsuarioRepository({
		async ExecutaComando() {
			return [{ id: 1, email: "admin@sage.com", senha: senhaPersistida, perfil: "ADM" }];
		},
		async ExecutaComandoNonQuery() {
			atualizacoes++;
		},
	});

	const usuario = await repo.validarAcesso("admin@sage.com", "segredo123");
	assert.equal(usuario.usu_id, 1);
	assert.equal(atualizacoes, 0);
});

test("UsuarioRepository.migrarSenhasLegadas atualiza somente senhas sem hash", async () => {
	const senhaHash = await hashPassword("ja protegida");
	const atualizacoes = [];
	const repo = new UsuarioRepository({
		async ExecutaComando() {
			return [
				{ id: 1, senha: "senha legada" },
				{ id: 2, senha: senhaHash },
			];
		},
		async ExecutaComandoNonQuery(sql, params) {
			atualizacoes.push({ sql, params });
			return true;
		},
	});

	const total = await repo.migrarSenhasLegadas();

	assert.equal(total, 1);
	assert.equal(atualizacoes.length, 1);
	assert.equal(atualizacoes[0].params[1], 1);
	assert.equal(await verifyPassword("senha legada", atualizacoes[0].params[0]), true);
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
