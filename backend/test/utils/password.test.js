import assert from "node:assert/strict";
import test from "node:test";
import { hashPassword, isPasswordHashed, verifyPassword } from "../../utils/password.js";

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
