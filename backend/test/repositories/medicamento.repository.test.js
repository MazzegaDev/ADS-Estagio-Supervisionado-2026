import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import MedicamentoRepository from "../../repositories/medicamento.repository.js";
import MedicamentoEntity from "../../entities/medicamento.entity.js";

after(async () => {
	await Database.fecharPool();
});

test("MedicamentoRepository.listar retorna medicamentos mapeados", async () => {
	let sqlExecutado = "";
	const mockDb = {
		async ExecutaComando(sql) {
			sqlExecutado = sql;
			return [{ id: 1, principioAtivo: "Retinol", tipo: "Externo", modoDeConsumo: "Dermatológica", unidadeDeMedida: "%" }];
		},
	};

	const repo = new MedicamentoRepository(mockDb);
	const lista = await repo.listar();

	assert.equal(lista.length, 1);
	assert.equal(lista[0].med_principioAtivo, "Retinol");
	assert.match(sqlExecutado, /SELECT \* FROM Medicamentos/i);
});

test("MedicamentoRepository.gravar insere medicamento e define med_id", async () => {
	let sqlExecutado = "";
	let paramsExecutados = [];
	const mockDb = {
		async ExecutaComandoLastInserted(sql, params) {
			sqlExecutado = sql;
			paramsExecutados = params;
			return 19;
		},
	};

	const repo = new MedicamentoRepository(mockDb);
	const entidade = new MedicamentoEntity(0, "Vitamina C", "Externo", "Dermatológica", "%");
	const resultado = await repo.gravar(entidade);

	assert.equal(resultado, true);
	assert.equal(entidade.med_id, 19);
	assert.match(sqlExecutado, /INSERT INTO Medicamentos/i);
	assert.deepEqual(paramsExecutados, ["Vitamina C", "Externo", "Dermatológica", "%"]);
});

test("MedicamentoRepository.atualizar executa UPDATE com parâmetros corretos", async () => {
	let sqlExecutado = "";
	let paramsExecutados = [];
	const mockDb = {
		async ExecutaComandoNonQuery(sql, params) {
			sqlExecutado = sql;
			paramsExecutados = params;
			return true;
		},
	};

	const repo = new MedicamentoRepository(mockDb);
	const entidade = new MedicamentoEntity(19, "Vitamina C 20%", "Externo", "Dermatológica", "%");
	const resultado = await repo.atualizar(entidade);

	assert.equal(resultado, true);
	assert.match(sqlExecutado, /UPDATE Medicamentos SET/i);
	assert.deepEqual(paramsExecutados, ["Vitamina C 20%", "Externo", "Dermatológica", "%", 19]);
});

test("MedicamentoRepository.obter retorna entidade quando encontra e null quando não", async () => {
	const mockDb = {
		async ExecutaComando(sql, params) {
			if (params[0] === 5) {
				return [{ id: 5, principioAtivo: "Arnica", tipo: "Externo", modoDeConsumo: "Dermatológica", unidadeDeMedida: "g" }];
			}
			return [];
		},
	};

	const repo = new MedicamentoRepository(mockDb);
	const encontrado = await repo.obter(5);
	assert.ok(encontrado);
	assert.equal(encontrado.med_id, 5);

	const naoEncontrado = await repo.obter(999);
	assert.equal(naoEncontrado, null);
});

test("MedicamentoRepository.excluir executa comando de exclusão", async () => {
	let paramsExecutados = [];
	const mockDb = {
		async ExecutaComandoNonQuery(sql, params) {
			paramsExecutados = params;
			return true;
		},
	};

	const repo = new MedicamentoRepository(mockDb);
	const resultado = await repo.excluir(5);

	assert.equal(resultado, true);
	assert.deepEqual(paramsExecutados, [5]);
});

