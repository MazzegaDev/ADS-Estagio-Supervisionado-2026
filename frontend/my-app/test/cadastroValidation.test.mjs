import assert from "node:assert/strict";
import test from "node:test";
import {
	formatarCPF,
	formatarTelefone,
	validarCPF,
	validarEmail,
	validarTelefone,
} from "../utils/cadastroValidation.mjs";

test("CPF formata progressivamente e limita a onze dígitos", () => {
	assert.equal(formatarCPF("529"), "529");
	assert.equal(formatarCPF("52998224725"), "529.982.247-25");
	assert.equal(formatarCPF("52998224725999"), "529.982.247-25");
});

test("valida os dígitos verificadores e rejeita CPFs repetidos", () => {
	assert.equal(validarCPF("529.982.247-25"), true);
	assert.equal(validarCPF("529.982.247-24"), false);
	assert.equal(validarCPF("111.111.111-11"), false);
});

test("formata telefone fixo e celular e valida a quantidade de dígitos", () => {
	assert.equal(formatarTelefone("1832750000"), "(18) 3275-0000");
	assert.equal(formatarTelefone("18999990000"), "(18) 99999-0000");
	assert.equal(validarTelefone("(18) 3275-0000"), true);
	assert.equal(validarTelefone("(18) 99999-0000"), true);
	assert.equal(validarTelefone("(18) 3275-000"), false);
});

test("valida formato básico de e-mail", () => {
	assert.equal(validarEmail("pessoa@example.com"), true);
	assert.equal(validarEmail("pessoa@exemplo"), false);
	assert.equal(validarEmail("pessoa exemplo@example.com"), false);
});
