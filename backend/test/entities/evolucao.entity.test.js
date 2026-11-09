import assert from "node:assert/strict";
import test from "node:test";
import FotoEntity from "../../entities/foto.entity.js";
import ProgressaoEntity from "../../entities/progressao.entity.js";

test("ProgressaoEntity maps database columns and validates a complete evolution", () => {
	const evolucao = ProgressaoEntity.toMap({
		id: 12,
		data: "2026-10-28",
		descricao: "Procedimento realizado sem intercorrências.",
		id_paciente: 4,
		id_profissional: 7,
		id_atendimento: null,
		profissional_nome: "Profissional de teste",
	});

	assert.equal(evolucao.prog_id, 12);
	assert.equal(evolucao.data, "2026-10-28");
	assert.equal(evolucao.prog_descricao, "Procedimento realizado sem intercorrências.");
	assert.equal(evolucao.pac_id, 4);
	assert.equal(evolucao.pro_id, 7);
	assert.equal(evolucao.ate_id, null);
	assert.equal(evolucao.pro_nome, "Profissional de teste");
	assert.equal(evolucao.validar(), true);
});

test("ProgressaoEntity supports API aliases and rejects missing required fields", () => {
	const aliases = ProgressaoEntity.toMap({
		prog_id: 3,
		data: "2024-02-29",
		prog_descricao: "Registro válido.",
		pac_id: 2,
		pro_id: 1,
		ate_id: 8,
		pro_nome: "Profissional",
	});

	assert.equal(aliases.validar(), true);
	assert.equal(new ProgressaoEntity(0, "2026-10-28", "Descrição", null, 1).validar(), false);
	assert.equal(new ProgressaoEntity(0, "2026-10-28", "Descrição", 1, null).validar(), false);
	assert.equal(new ProgressaoEntity(0, "2026-10-28", "  ", 1, 1).validar(), false);
});

test("ProgressaoEntity rejects malformed and impossible dates", () => {
	for (const data of ["2026-2-08", "2026-02-29", "2026-13-01", "28/10/2026", ""]) {
		assert.equal(new ProgressaoEntity(0, data, "Descrição", 1, 1).validar(), false, data);
	}
});

test("ProgressaoEntity getters and setters preserve edited values", () => {
	const evolucao = new ProgressaoEntity(1, "2026-10-28", "Inicial", 2, 3);
	evolucao.data = "2026-10-29";
	evolucao.prog_descricao = "Atualizada";
	evolucao.pac_id = 4;
	evolucao.pro_id = 5;

	assert.equal(evolucao.data, "2026-10-29");
	assert.equal(evolucao.prog_descricao, "Atualizada");
	assert.equal(evolucao.pac_id, 4);
	assert.equal(evolucao.pro_id, 5);
});

test("FotoEntity maps the database description and keeps it optional", () => {
	const foto = FotoEntity.toMap({
		id: 4,
		caminho: "/uploads/foto.jpg",
		descricao: "Antes do procedimento",
		legenda: "Aspecto inicial observado",
		tipo: "ANTES",
		id_progressao: 12,
	});

	assert.equal(foto.foto_id, 4);
	assert.equal(foto.foto_caminho, "/uploads/foto.jpg");
	assert.equal(foto.descricao, "Antes do procedimento");
	assert.equal(foto.legenda, "Aspecto inicial observado");
	assert.equal(foto.foto_tipo, "ANTES");
	assert.equal(foto.prog_id, 12);
	assert.equal(foto.validar(), true);

	const fotoSemDescricao = FotoEntity.toMap({
		id: 5,
		caminho: "/uploads/depois.jpg",
		descricao: null,
		tipo: "DEPOIS",
		id_progressao: 12,
	});
	assert.equal(fotoSemDescricao.descricao, null);
	assert.equal(fotoSemDescricao.validar(), true);
});

test("FotoEntity rejects missing path, type, and progress link", () => {
	assert.equal(new FotoEntity(0, "", "ANTES", 1).validar(), false);
	assert.equal(new FotoEntity(0, "/foto.jpg", "", 1).validar(), false);
	assert.equal(new FotoEntity(0, "/foto.jpg", "ANTES", null).validar(), false);
});
