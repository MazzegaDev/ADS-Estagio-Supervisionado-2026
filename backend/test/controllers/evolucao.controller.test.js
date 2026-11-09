import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import EvolucaoController from "../../controller/evolucao.controller.js";
import FotoEntity from "../../entities/foto.entity.js";
import ProgressaoEntity from "../../entities/progressao.entity.js";

after(async () => {
	await Database.fecharPool();
});

const corpoValido = {
	data: "2026-10-28",
	prog_descricao: "Procedimento concluído sem intercorrências.",
	pac_id: 2,
	pro_id: 4,
};

function criarContexto({
	paciente = { pac_id: 2 },
	profissional = { pro_id: 4 },
	evolucao = null,
	gravarId = 12,
	gravarErro = null,
	atualizarResultado = true,
	excluirResultado = true,
	fotos = [],
	fotoStorage = null,
} = {}) {
	const chamadas = { gravar: [], listar: [], atualizar: [], excluir: [], listarFotos: [] };
	const evolucoes = new Map(evolucao ? [[evolucao.prog_id, evolucao]] : []);
	const arquivosFotos = new Map(fotos.map((foto) => [foto.foto_id, foto]));
	const arquivosRemovidos = [];
	let proximoFotoId = 30;
	const evolucaoRepository = {
		async gravar(entidade) {
			chamadas.gravar.push(entidade);
			if (gravarErro) throw gravarErro;
			const salva = ProgressaoEntity.toMap({
				prog_id: gravarId,
				data: entidade.data,
				prog_descricao: entidade.prog_descricao,
				pac_id: entidade.pac_id,
				pro_id: entidade.pro_id,
				pro_nome: "Profissional",
			});
			evolucoes.set(gravarId, salva);
			return gravarId;
		},
		async listarPorPaciente(id) {
			chamadas.listar.push(id);
			return [...evolucoes.values()].filter((item) => item.pac_id === id);
		},
		async obterPorId(id) {
			return evolucoes.get(Number(id)) ?? null;
		},
		async atualizar(entidade) {
			chamadas.atualizar.push(entidade);
			if (atualizarResultado) evolucoes.set(entidade.prog_id, entidade);
			return atualizarResultado;
		},
		async excluir(id) {
			chamadas.excluir.push(id);
			if (excluirResultado) evolucoes.delete(Number(id));
			return excluirResultado;
		},
		async listarFotosPorEvolucao(id) {
			chamadas.listarFotos.push(id);
			return [...arquivosFotos.values()].filter((foto) => String(foto.prog_id) === String(id));
		},
		async registrarFotos(itens) {
			return itens.map((foto) => {
				const id = proximoFotoId++;
				const salvo = new FotoEntity(
					id,
					foto.foto_caminho,
					foto.foto_tipo,
					foto.prog_id,
					foto.descricao,
				);
				arquivosFotos.set(id, salvo);
				return id;
			});
		},
		async obterFotoPorId(id) {
			return arquivosFotos.get(Number(id)) ?? null;
		},
		async excluirFoto(id) {
			return arquivosFotos.delete(Number(id));
		},
	};
	const pacienteRepository = {
		async obter(id) {
			return paciente && String(id) === String(paciente.pac_id) ? paciente : null;
		},
	};
	const profissionalRepository = {
		async obter(id) {
			return profissional && String(id) === String(profissional.pro_id) ? profissional : null;
		},
	};
	const armazenamentoFoto = fotoStorage ?? {
		identificar(buffer) {
			return buffer?.[0] === 0xff && buffer?.[1] === 0xd8 && buffer?.[2] === 0xff
				? { tipo: "image/jpeg", extensao: ".jpg" }
				: null;
		},
		async salvar() {
			return `foto-${arquivosRemovidos.length + arquivosFotos.size + 1}.jpg`;
		},
		caminho(nome) {
			return `/safe-upload-dir/${nome}`;
		},
		async excluir(nome) {
			arquivosRemovidos.push(nome);
		},
	};
	const controller = new EvolucaoController({
		evolucaoRepository,
		pacienteRepository,
		profissionalRepository,
		fotoStorage: armazenamentoFoto,
	});
	const res = {
		statusCode: 200,
		body: null,
		status(code) {
			this.statusCode = code;
			return this;
		},
		json(body) {
			this.body = body;
			return this;
		},
		type(contentType) {
			this.contentType = contentType;
			return this;
		},
		sendFile(filePath, callback) {
			this.filePath = filePath;
			callback?.(null);
			return this;
		},
		headersSent: false,
	};

	return { controller, res, chamadas, arquivosRemovidos };
}

test("cadastrar creates an evolution and returns 201", async () => {
	const { controller, res, chamadas } = criarContexto();

	await controller.cadastrar({ body: corpoValido }, res);

	assert.equal(res.statusCode, 201);
	assert.equal(res.body.evolucao.prog_id, 12);
	assert.equal(chamadas.gravar.length, 1);
});

test("cadastrar returns 400 for invalid input without persisting", async () => {
	const { controller, res, chamadas } = criarContexto();

	await controller.cadastrar({ body: { ...corpoValido, data: "2026-02-30" } }, res);

	assert.equal(res.statusCode, 400);
	assert.equal(chamadas.gravar.length, 0);
});

test("cadastrar returns 404 for an unknown patient or professional", async (t) => {
	await t.test("unknown patient", async () => {
		const { controller, res, chamadas } = criarContexto({ paciente: null });
		await controller.cadastrar({ body: corpoValido }, res);
		assert.equal(res.statusCode, 404);
		assert.equal(chamadas.gravar.length, 0);
	});

	await t.test("unknown professional", async () => {
		const { controller, res, chamadas } = criarContexto({ profissional: null });
		await controller.cadastrar({ body: corpoValido }, res);
		assert.equal(res.statusCode, 404);
		assert.equal(chamadas.gravar.length, 0);
	});
});

test("cadastrar reports repository exceptions as HTTP 500", async () => {
	const { controller, res } = criarContexto({ gravarErro: new Error("database failure") });
	const originalError = console.error;
	console.error = () => {};
	try {
		await controller.cadastrar({ body: corpoValido }, res);
	} finally {
		console.error = originalError;
	}
	assert.equal(res.statusCode, 500);
});

test("consultarPorPaciente validates the id, patient, and returns history", async (t) => {
	await t.test("invalid id", async () => {
		const { controller, res, chamadas } = criarContexto();
		await controller.consultarPorPaciente({ params: { id: "x" } }, res);
		assert.equal(res.statusCode, 400);
		assert.equal(chamadas.listar.length, 0);
	});

	await t.test("unknown patient", async () => {
		const { controller, res, chamadas } = criarContexto({ paciente: null });
		await controller.consultarPorPaciente({ params: { id: "2" } }, res);
		assert.equal(res.statusCode, 404);
		assert.equal(chamadas.listar.length, 0);
	});

	await t.test("valid patient", async () => {
		const { controller, res, chamadas } = criarContexto();
		await controller.consultarPorPaciente({ params: { id: "2" } }, res);
		assert.equal(res.statusCode, 200);
		assert.deepEqual(res.body, []);
		assert.deepEqual(chamadas.listar, [2]);
	});
});

test("atualizar validates ids, prevents patient reassignment, and updates a record", async (t) => {
	const existente = ProgressaoEntity.toMap({
		prog_id: 12,
		data: "2026-10-27",
		prog_descricao: "Original",
		pac_id: 2,
		pro_id: 4,
	});

	await t.test("invalid id", async () => {
		const { controller, res } = criarContexto({ evolucao: existente });
		await controller.atualizar({ body: { ...corpoValido, prog_id: "bad" } }, res);
		assert.equal(res.statusCode, 400);
	});

	await t.test("unknown evolution", async () => {
		const { controller, res } = criarContexto();
		await controller.atualizar({ body: { ...corpoValido, prog_id: 12 } }, res);
		assert.equal(res.statusCode, 404);
	});

	await t.test("cannot reassign patient", async () => {
		const { controller, res, chamadas } = criarContexto({ evolucao: existente });
		await controller.atualizar({ body: { ...corpoValido, pac_id: 8, prog_id: 12 } }, res);
		assert.equal(res.statusCode, 400);
		assert.equal(chamadas.atualizar.length, 0);
	});

	await t.test("successful update", async () => {
		const { controller, res, chamadas } = criarContexto({ evolucao: existente });
		await controller.atualizar({
			body: { ...corpoValido, prog_descricao: "Evolução atualizada", prog_id: 12 },
		}, res);
		assert.equal(res.statusCode, 200);
		assert.equal(res.body.evolucao.prog_descricao, "Evolução atualizada");
		assert.equal(chamadas.atualizar.length, 1);
	});
});

test("deletar validates the id, checks existence, and removes only existing records", async (t) => {
	const existente = ProgressaoEntity.toMap({
		prog_id: 12,
		data: "2026-10-27",
		prog_descricao: "Original",
		pac_id: 2,
		pro_id: 4,
	});

	await t.test("invalid id", async () => {
		const { controller, res } = criarContexto();
		await controller.deletar({ params: { id: "invalid" } }, res);
		assert.equal(res.statusCode, 400);
	});

	await t.test("unknown evolution", async () => {
		const { controller, res, chamadas } = criarContexto();
		await controller.deletar({ params: { id: "12" } }, res);
		assert.equal(res.statusCode, 404);
		assert.equal(chamadas.excluir.length, 0);
	});

	await t.test("successful deletion", async () => {
		const foto = new FotoEntity(
			7,
			"123e4567-e89b-42d3-a456-426614174000.jpg",
			"ANTES",
			12,
			"Antes",
		);
		const { controller, res, chamadas, arquivosRemovidos } = criarContexto({
			evolucao: existente,
			fotos: [foto],
		});
		await controller.deletar({ params: { id: "12" } }, res);
		assert.equal(res.statusCode, 200);
		assert.deepEqual(chamadas.excluir, [12]);
		assert.deepEqual(chamadas.listarFotos, [12]);
		assert.deepEqual(arquivosRemovidos, ["123e4567-e89b-42d3-a456-426614174000.jpg"]);
	});
});

test("adicionarFotos validates the evolution and image signatures before saving", async (t) => {
	const evolucao = ProgressaoEntity.toMap({
		prog_id: 12,
		data: "2026-10-27",
		prog_descricao: "Original",
		pac_id: 2,
		pro_id: 4,
	});

	await t.test("unknown evolution", async () => {
		const { controller, res } = criarContexto();
		await controller.adicionarFotos({ params: { id: "12" }, files: {} }, res);
		assert.equal(res.statusCode, 404);
	});

	await t.test("no files", async () => {
		const { controller, res } = criarContexto({ evolucao });
		await controller.adicionarFotos({ params: { id: "12" }, files: {} }, res);
		assert.equal(res.statusCode, 400);
	});

	await t.test("invalid image contents", async () => {
		const { controller, res } = criarContexto({ evolucao });
		await controller.adicionarFotos({
			params: { id: "12" },
			files: { antes: [{ buffer: Buffer.from("not an image") }] },
			body: { "legendasAntes[]": ["Foto antes"] },
		}, res);
		assert.equal(res.statusCode, 400);
	});

	await t.test("requires a non-empty caption for every image", async () => {
		const { controller, res } = criarContexto({ evolucao });
		await controller.adicionarFotos({
			params: { id: "12" },
			files: {
				antes: [
					{ buffer: Buffer.from([0xff, 0xd8, 0xff, 0xe0]) },
					{ buffer: Buffer.from([0xff, 0xd8, 0xff, 0xe0]) },
				],
			},
			body: { "legendasAntes[]": ["Primeira legenda"] },
		}, res);
		assert.equal(res.statusCode, 400);
		assert.equal(res.body.msg, "Informe uma legenda de até 255 caracteres para cada foto.");
	});

	await t.test("valid before and after images", async () => {
		const { controller, res } = criarContexto({ evolucao });
		await controller.adicionarFotos({
			params: { id: "12" },
			files: {
				antes: [{ buffer: Buffer.from([0xff, 0xd8, 0xff, 0xe0]) }],
				depois: [{ buffer: Buffer.from([0xff, 0xd8, 0xff, 0xe0]) }],
			},
			body: {
				"legendasAntes[]": ["Redução de edema"],
				"legendasDepois[]": ["Resultado após procedimento"],
			},
		}, res);
		assert.equal(res.statusCode, 201);
		assert.deepEqual(res.body.fotos.map((foto) => foto.foto_tipo), ["ANTES", "DEPOIS"]);
		assert.deepEqual(res.body.fotos.map((foto) => foto.prog_id), [12, 12]);
		assert.deepEqual(res.body.fotos.map((foto) => foto.legenda), [
			"Redução de edema",
			"Resultado após procedimento",
		]);
	});
});

test("adicionarFotos removes already-written files if storage fails partway through", async () => {
	const evolucao = ProgressaoEntity.toMap({
		prog_id: 12,
		data: "2026-10-27",
		prog_descricao: "Original",
		pac_id: 2,
		pro_id: 4,
	});
	let saves = 0;
	const storage = {
		identificar: () => ({ tipo: "image/jpeg", extensao: ".jpg" }),
		async salvar() {
			saves += 1;
			if (saves === 2) throw new Error("storage failure");
			return "saved-image.jpg";
		},
		caminho: () => null,
		async excluir(nome) {
			assert.equal(nome, "saved-image.jpg");
		},
	};
	const { controller, res } = criarContexto({ evolucao, fotoStorage: storage });
	const originalError = console.error;
	console.error = () => {};
	try {
		await controller.adicionarFotos({
			params: { id: "12" },
			files: {
				antes: [{ buffer: Buffer.from([1]) }],
				depois: [{ buffer: Buffer.from([2]) }],
			},
			body: {
				"legendasAntes[]": ["Foto antes"],
				"legendasDepois[]": ["Foto depois"],
			},
		}, res);
	} finally {
		console.error = originalError;
	}
	assert.equal(res.statusCode, 500);
});

test("obterFoto serves only a database-linked image with a generated safe path", async () => {
	const foto = new FotoEntity(
		7,
		"123e4567-e89b-42d3-a456-426614174000.jpg",
		"ANTES",
		12,
		"Antes",
	);
	const { controller, res } = criarContexto({ fotos: [foto] });

	await controller.obterFoto({ params: { id: "7" } }, res);

	assert.equal(res.statusCode, 200);
	assert.equal(res.contentType, "image/jpeg");
	assert.match(res.filePath, /123e4567-e89b-42d3-a456-426614174000\.jpg$/);
});

test("deletarFoto removes the database record and stored file", async () => {
	const foto = new FotoEntity(
		7,
		"123e4567-e89b-42d3-a456-426614174000.jpg",
		"DEPOIS",
		12,
		"Depois",
	);
	const { controller, res, arquivosRemovidos } = criarContexto({ fotos: [foto] });

	await controller.deletarFoto({ params: { id: "7" } }, res);

	assert.equal(res.statusCode, 200);
	assert.deepEqual(arquivosRemovidos, ["123e4567-e89b-42d3-a456-426614174000.jpg"]);
});

test("deletarFoto reports a storage cleanup warning after removing the database record", async () => {
	const foto = new FotoEntity(
		7,
		"123e4567-e89b-42d3-a456-426614174000.jpg",
		"DEPOIS",
		12,
		"Depois",
	);
	const storage = {
		identificar: () => null,
		salvar: async () => "",
		caminho: () => null,
		async excluir() {
			throw new Error("storage failure");
		},
	};
	const { controller, res } = criarContexto({ fotos: [foto], fotoStorage: storage });
	const originalError = console.error;
	console.error = () => {};
	try {
		await controller.deletarFoto({ params: { id: "7" } }, res);
	} finally {
		console.error = originalError;
	}

	assert.equal(res.statusCode, 200);
	assert.equal(res.body.aviso, "Não foi possível limpar o arquivo de imagem armazenado.");
});
