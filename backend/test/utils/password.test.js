import assert from "node:assert/strict";
import test from "node:test";
import {
	hashPassword,
	hashPasswordBcrypt,
	isPasswordHashed,
	verifyPassword,
} from "../../utils/password.js";

test("hashPassword gera hashes diferentes e verificáveis", async () => {
	const primeiro = await hashPassword("Senha segura 123");
	const segundo = await hashPassword("Senha segura 123");

	assert.notEqual(primeiro, segundo);
	assert.equal(isPasswordHashed(primeiro), true);
	assert.equal(await verifyPassword("Senha segura 123", primeiro), true);
	assert.equal(await verifyPassword("senha incorreta", primeiro), false);
});

test("verifyPassword aceita senha legada em texto simples para migração de login", async () => {
	assert.equal(await verifyPassword("legada", "legada"), true);
	assert.equal(await verifyPassword("outra", "legada"), false);
});

test("password helpers rejeitam senha maior que o limite", async () => {
	const senhaGrande = "a".repeat(1025);

	await assert.rejects(() => hashPassword(senhaGrande), TypeError);
	assert.equal(await verifyPassword(senhaGrande, "legada"), false);
});

test("hashPasswordBcrypt gera hash bcrypt verificável", async () => {
	const hash = await hashPasswordBcrypt("Senha paciente 123");

	assert.match(hash, /^\$2[aby]\$12\$/);
	assert.equal(isPasswordHashed(hash), true);
	assert.equal(await verifyPassword("Senha paciente 123", hash), true);
	assert.equal(await verifyPassword("senha incorreta", hash), false);
});

test("hashPasswordBcrypt rejeita senhas maiores que o limite do bcrypt", async () => {
	await assert.rejects(() => hashPasswordBcrypt("a".repeat(73)), TypeError);
});
