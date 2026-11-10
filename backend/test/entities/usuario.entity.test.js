import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import UsuarioEntity from "../../entities/usuario.entity.js";

after(async () => {
	await Database.fecharPool();
});

test("UsuarioEntity valida corretamente com dados válidos", () => {
	const usuario = new UsuarioEntity(1, "admin@clinicasage.com.br", "senha123", "ADM");

	assert.equal(usuario.validar(), true);
	assert.equal(usuario.usu_id, 1);
	assert.equal(usuario.usu_email, "admin@clinicasage.com.br");
	assert.equal(usuario.usu_senha, "senha123");
	assert.equal(usuario.usu_perfil, "ADM");
});

test("UsuarioEntity rejeita email inválido ou sem arroba", () => {
	const semArroba = new UsuarioEntity(0, "adminsememail.com", "senha123", "ADM");
	assert.equal(semArroba.validar(), false);

	const emailVazio = new UsuarioEntity(0, "", "senha123", "ADM");
	assert.equal(emailVazio.validar(), false);

	const emailNulo = new UsuarioEntity(0, null, "senha123", "ADM");
	assert.equal(emailNulo.validar(), false);
});

test("UsuarioEntity rejeita senha vazia ou nula", () => {
	const senhaVazia = new UsuarioEntity(0, "user@teste.com", "", "ADM");
	assert.equal(senhaVazia.validar(), false);

	const senhaNula = new UsuarioEntity(0, "user@teste.com", null, "ADM");
	assert.equal(senhaNula.validar(), false);
});

test("UsuarioEntity rejeita perfil vazio ou nulo", () => {
	const perfilVazio = new UsuarioEntity(0, "user@teste.com", "senha123", "");
	assert.equal(perfilVazio.validar(), false);

	const perfilNulo = new UsuarioEntity(0, "user@teste.com", "senha123", null);
	assert.equal(perfilNulo.validar(), false);
});

test("UsuarioEntity setters atualizam campos", () => {
	const usuario = new UsuarioEntity(0, "antigo@teste.com", "123", "USER");
	usuario.usu_id = 15;
	usuario.usu_email = "novo@teste.com";
	usuario.usu_senha = "456";
	usuario.usu_perfil = "PROFISSIONAL";

	assert.equal(usuario.usu_id, 15);
	assert.equal(usuario.usu_email, "novo@teste.com");
	assert.equal(usuario.usu_senha, "456");
	assert.equal(usuario.usu_perfil, "PROFISSIONAL");
});

test("UsuarioEntity.toMap converte linha de banco em entidade", () => {
	const row = {
		id: 8,
		email: "teste@clinica.com",
		senha: "hash_senha",
		perfil: "SECRETARIA",
	};

	const entidade = UsuarioEntity.toMap(row);
	assert.ok(entidade instanceof UsuarioEntity);
	assert.equal(entidade.usu_id, 8);
	assert.equal(entidade.usu_email, "teste@clinica.com");
	assert.equal(entidade.usu_senha, "hash_senha");
	assert.equal(entidade.usu_perfil, "SECRETARIA");
});

test("UsuarioEntity.toJSON não expõe senha nem hash", () => {
	const usuario = new UsuarioEntity(8, "teste@clinica.com", "scrypt$v1$salt$hash", "ADM");

	assert.deepEqual(JSON.parse(JSON.stringify(usuario)), {
		usu_id: 8,
		usu_email: "teste@clinica.com",
		usu_perfil: "ADM",
	});
});
