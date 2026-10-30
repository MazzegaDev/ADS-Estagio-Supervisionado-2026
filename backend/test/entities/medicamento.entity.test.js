import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import MedicamentoEntity from "../../entities/medicamento.entity.js";

after(async () => {
	await Database.fecharPool();
});

test("MedicamentoEntity valida corretamente dados completos", () => {
	const med = new MedicamentoEntity(1, "Ácido Hialurônico", "Externo", "Dermatológica", "ml");

	assert.equal(med.validar(), true);
	assert.equal(med.med_id, 1);
	assert.equal(med.med_principioAtivo, "Ácido Hialurônico");
	assert.equal(med.med_tipo, "Externo");
	assert.equal(med.med_modoDeConsumo, "Dermatológica");
	assert.equal(med.med_unidadeDeMedida, "ml");
});

test("MedicamentoEntity rejeita campos obrigatórios ausentes ou vazios", () => {
	const semPrincipio = new MedicamentoEntity(0, "", "Externo", "Oral", "mg");
	assert.equal(semPrincipio.validar(), false);

	const semTipo = new MedicamentoEntity(0, "Dipirona", "", "Oral", "mg");
	assert.equal(semTipo.validar(), false);

	const semModo = new MedicamentoEntity(0, "Dipirona", "Interno", "", "mg");
	assert.equal(semModo.validar(), false);

	const semUnidade = new MedicamentoEntity(0, "Dipirona", "Interno", "Oral", "");
	assert.equal(semUnidade.validar(), false);
});

test("MedicamentoEntity setters atualizam propriedades", () => {
	const med = new MedicamentoEntity(0, "Antigo", "Interno", "Oral", "mg");
	med.med_id = 12;
	med.med_principioAtivo = "Toxina Botulínica";
	med.med_tipo = "Externo";
	med.med_modoDeConsumo = "Subcutanea";
	med.med_unidadeDeMedida = "UI";

	assert.equal(med.med_id, 12);
	assert.equal(med.med_principioAtivo, "Toxina Botulínica");
	assert.equal(med.med_tipo, "Externo");
	assert.equal(med.med_modoDeConsumo, "Subcutanea");
	assert.equal(med.med_unidadeDeMedida, "UI");
});

test("MedicamentoEntity.toMap converte linha do banco em entidade", () => {
	const row = {
		id: 4,
		principioAtivo: "Colágeno",
		tipo: "Interno",
		modoDeConsumo: "Oral",
		unidadeDeMedida: "g",
	};

	const entidade = MedicamentoEntity.toMap(row);
	assert.ok(entidade instanceof MedicamentoEntity);
	assert.equal(entidade.med_id, 4);
	assert.equal(entidade.med_principioAtivo, "Colágeno");
	assert.equal(entidade.med_tipo, "Interno");
	assert.equal(entidade.med_modoDeConsumo, "Oral");
	assert.equal(entidade.med_unidadeDeMedida, "g");
});

