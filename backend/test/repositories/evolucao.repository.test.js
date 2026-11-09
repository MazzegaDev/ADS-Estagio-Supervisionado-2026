import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import EvolucaoRepository from "../../repositories/evolucao.repository.js";
import ProgressaoEntity from "../../entities/progressao.entity.js";

after(async () => {
	await Database.fecharPool();
});

function fakeDatabase() {
	return {
		commands: [],
		nextResult: [],
		nextResults: [],
		nextInsertId: 0,
		nextAffectedRows: true,
		async ExecutaComando(sql, values = []) {
			this.commands.push({ method: "query", sql, values });
			if (this.nextResults.length > 0) return this.nextResults.shift();
			return this.nextResult;
		},
		async ExecutaComandoLastInserted(sql, values = []) {
			this.commands.push({ method: "insert", sql, values });
			return this.nextInsertId;
		},
		async ExecutaComandoNonQuery(sql, values = []) {
			this.commands.push({ method: "nonQuery", sql, values });
			return this.nextAffectedRows;
		},
		async ExecutaTransacao(operacao) {
			return await operacao();
		},
	};
}

test("gravar inserts an evolution with nullable appointment and returns its id", async () => {
	const db = fakeDatabase();
	db.nextInsertId = 24;
	const repository = new EvolucaoRepository(db);
	const evolucao = new ProgressaoEntity(0, "2026-10-28", " Evolução clínica ", 3, 5);

	assert.equal(await repository.gravar(evolucao), 24);
	assert.match(db.commands[0].sql, /INSERT INTO progressao/);
	assert.deepEqual(db.commands[0].values, ["2026-10-28", "Evolução clínica", 3, 5, null]);
});

test("listarPorPaciente filters by patient, sorts newest first, and maps the results", async () => {
	const db = fakeDatabase();
	db.nextResult = [
		{
			prog_id: 2,
			data: "2026-10-28",
			prog_descricao: "Mais recente",
			pac_id: 3,
			pro_id: 5,
			ate_id: null,
			pro_nome: "Profissional",
		},
	];
	db.nextResults = [
		[{
			prog_id: 2,
			data: "2026-10-28",
			prog_descricao: "Mais recente",
			pac_id: 3,
			pro_id: 5,
			ate_id: null,
			pro_nome: "Profissional",
		}],
		[{
			foto_id: 7,
			foto_caminho: "imagem.webp",
			descricao: "Antes do procedimento",
			foto_legenda: "Edema antes do tratamento",
			foto_tipo: "ANTES",
			prog_id: 2,
		}],
	];
	const repository = new EvolucaoRepository(db);

	const results = await repository.listarPorPaciente(3);

	assert.match(db.commands[0].sql, /WHERE pg\.id_paciente = \?/);
	assert.match(db.commands[0].sql, /ORDER BY pg\.data DESC, pg\.id DESC/);
	assert.deepEqual(db.commands[0].values, [3]);
	assert.equal(results.length, 1);
	assert.ok(results[0] instanceof ProgressaoEntity);
	assert.equal(results[0].prog_descricao, "Mais recente");
	assert.equal(results[0].fotos[0].foto_id, 7);
	assert.equal(results[0].fotos[0].foto_tipo, "ANTES");
	assert.equal(results[0].fotos[0].legenda, "Edema antes do tratamento");
	assert.match(db.commands[1].sql, /FROM foto/);
});

test("obterPorId returns null when no evolution exists", async () => {
	const db = fakeDatabase();
	db.nextResult = [];
	const repository = new EvolucaoRepository(db);

	assert.equal(await repository.obterPorId(90), null);
	assert.match(db.commands[0].sql, /WHERE pg\.id = \?/);
	assert.deepEqual(db.commands[0].values, [90]);
});

test("atualizar updates editable fields and reports an unchanged existing row", async () => {
	const db = fakeDatabase();
	db.nextAffectedRows = false;
	db.nextResult = [{
		prog_id: 8,
		data: "2026-10-28",
		prog_descricao: "Atualizada",
		pac_id: 2,
		pro_id: 4,
		ate_id: null,
		pro_nome: "Profissional",
	}];
	const repository = new EvolucaoRepository(db);
	const evolucao = new ProgressaoEntity(8, "2026-10-28", " Atualizada ", 2, 4);

	assert.equal(await repository.atualizar(evolucao), true);
	assert.match(db.commands[0].sql, /SET data = \?, descricao = \?, id_profissional = \? WHERE id = \?/);
	assert.deepEqual(db.commands[0].values, ["2026-10-28", "Atualizada", 4, 8]);
	assert.equal(db.commands[1].method, "query");
});

test("atualizar returns false when the target row no longer exists", async () => {
	const db = fakeDatabase();
	db.nextAffectedRows = false;
	db.nextResult = [];
	const repository = new EvolucaoRepository(db);

	assert.equal(
		await repository.atualizar(new ProgressaoEntity(8, "2026-10-28", "Texto", 2, 4)),
		false,
	);
});

test("excluir deletes only the selected evolution id", async () => {
	const db = fakeDatabase();
	const repository = new EvolucaoRepository(db);

	assert.equal(await repository.excluir(8), true);
	assert.match(db.commands[0].sql, /DELETE FROM progressao WHERE id = \?/);
	assert.deepEqual(db.commands[0].values, [8]);
});

test("registrarFotos inserts all before/after photos in one transaction", async () => {
	const db = fakeDatabase();
	db.nextInsertId = 31;
	const repository = new EvolucaoRepository(db);
	const fotos = [
		{ foto_caminho: "antes.jpg", descricao: "Antes", legenda: "Antes do procedimento", foto_tipo: "ANTES", prog_id: 6 },
		{ foto_caminho: "depois.jpg", descricao: "Depois", legenda: "Depois do procedimento", foto_tipo: "DEPOIS", prog_id: 6 },
	];

	assert.deepEqual(await repository.registrarFotos(fotos), [31, 31]);
	assert.equal(db.commands.length, 2);
	assert.ok(db.commands.every(({ sql }) => /INSERT INTO foto .*legenda/.test(sql)));
	assert.deepEqual(db.commands[1].values, ["depois.jpg", "Depois", "Depois do procedimento", "DEPOIS", 6]);
});

test("obterFotoPorId maps the photo and excluirFoto deletes by id", async () => {
	const db = fakeDatabase();
	db.nextResult = [{
		foto_id: 7,
		foto_caminho: "foto.png",
		descricao: "Depois",
		foto_tipo: "DEPOIS",
		prog_id: 6,
	}];
	const repository = new EvolucaoRepository(db);

	const foto = await repository.obterFotoPorId(7);
	assert.equal(foto.foto_id, 7);
	assert.equal(foto.foto_tipo, "DEPOIS");
	assert.deepEqual(db.commands[0].values, [7]);

	db.nextAffectedRows = true;
	assert.equal(await repository.excluirFoto(7), true);
	assert.match(db.commands[1].sql, /DELETE FROM foto WHERE id = \?/);
	assert.deepEqual(db.commands[1].values, [7]);
});
