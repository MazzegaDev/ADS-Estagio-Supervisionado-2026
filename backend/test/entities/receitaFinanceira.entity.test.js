import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import ReceitaFinanceira from "../../entities/receitaFinanceira.entity.js";

after(async () => {
	await Database.fecharPool();
});

test("ReceitaFinanceira entity valida dados completos e corretos", () => {
	const receita = new ReceitaFinanceira(1, "2026-10-30", 150.5, "PIX", 10, "Ana Paula", "Limpeza Facial");

	assert.equal(receita.validar(), true);
	assert.equal(receita.rece_id, 1);
	assert.equal(receita.rece_data, "2026-10-30");
	assert.equal(receita.rece_valor, 150.5);
	assert.equal(receita.rece_pagamento, "PIX");
	assert.equal(receita.ate_id, 10);
	assert.equal(receita.paciente_nome, "Ana Paula");
	assert.equal(receita.procedimento_nome, "Limpeza Facial");
});

test("ReceitaFinanceira entity rejeita valor menor ou igual a zero e NaN", () => {
	const valorZero = new ReceitaFinanceira(0, "2026-10-30", 0, "PIX", 10);
	assert.equal(valorZero.validar(), false);

	const valorNegativo = new ReceitaFinanceira(0, "2026-10-30", -50, "PIX", 10);
	assert.equal(valorNegativo.validar(), false);

	const valorNaN = new ReceitaFinanceira(0, "2026-10-30", "invalido", "PIX", 10);
	assert.equal(valorNaN.validar(), false);
});

test("ReceitaFinanceira entity rejeita data ausente ou vazia", () => {
	const semData = new ReceitaFinanceira(0, "", 100, "PIX", 10);
	assert.equal(semData.validar(), false);

	const dataNula = new ReceitaFinanceira(0, null, 100, "PIX", 10);
	assert.equal(dataNula.validar(), false);
});

test("ReceitaFinanceira entity rejeita forma de pagamento ausente", () => {
	const semPagamento = new ReceitaFinanceira(0, "2026-10-30", 100, "", 10);
	assert.equal(semPagamento.validar(), false);

	const pagamentoNulo = new ReceitaFinanceira(0, "2026-10-30", 100, null, 10);
	assert.equal(pagamentoNulo.validar(), false);
});

test("ReceitaFinanceira entity rejeita atendimento não numérico ou menor que 1", () => {
	const ateInvalido = new ReceitaFinanceira(0, "2026-10-30", 100, "PIX", 0);
	assert.equal(ateInvalido.validar(), false);

	const ateNegativo = new ReceitaFinanceira(0, "2026-10-30", 100, "PIX", -5);
	assert.equal(ateNegativo.validar(), false);

	const ateNaoInteiro = new ReceitaFinanceira(0, "2026-10-30", 100, "PIX", 1.5);
	assert.equal(ateNaoInteiro.validar(), false);
});

test("ReceitaFinanceira entity getters e setters preservam valores", () => {
	const receita = new ReceitaFinanceira(0, "2026-10-01", 100, "Dinheiro", 1);
	receita.rece_id = 7;
	receita.rece_data = "2026-10-15";
	receita.rece_valor = 250.75;
	receita.rece_pagamento = "Cartão de Crédito";
	receita.ate_id = 8;
	receita.paciente_nome = "Mariana";
	receita.procedimento_nome = "Drenagem";

	assert.equal(receita.rece_id, 7);
	assert.equal(receita.rece_data, "2026-10-15");
	assert.equal(receita.rece_valor, 250.75);
	assert.equal(receita.rece_pagamento, "Cartão de Crédito");
	assert.equal(receita.ate_id, 8);
	assert.equal(receita.paciente_nome, "Mariana");
	assert.equal(receita.procedimento_nome, "Drenagem");
});

test("ReceitaFinanceira.toMap mapeia linha do banco com campos padrão", () => {
	const row = {
		id: 4,
		data: "2026-10-25",
		valor: 300,
		pagamento: "PIX",
		id_atendimento: 12,
		paciente_nome: "Patrícia",
		procedimento_nome: "Microagulhamento",
	};

	const entidade = ReceitaFinanceira.toMap(row);
	assert.ok(entidade instanceof ReceitaFinanceira);
	assert.equal(entidade.rece_id, 4);
	assert.equal(entidade.rece_data, "2026-10-25");
	assert.equal(entidade.rece_valor, 300);
	assert.equal(entidade.rece_pagamento, "PIX");
	assert.equal(entidade.ate_id, 12);
	assert.equal(entidade.paciente_nome, "Patrícia");
	assert.equal(entidade.procedimento_nome, "Microagulhamento");
});

