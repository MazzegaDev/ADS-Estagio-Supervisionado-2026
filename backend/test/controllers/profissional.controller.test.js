import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import ProfissionalController from "../../controller/profissional.controller.js";
import ProfissionalEntity from "../../entities/profissional.entity.js";

after(async () => {
	await Database.fecharPool();
});

function criarContexto({
	profissionalExistente = new ProfissionalEntity(1, "Mariana Costa", "11122233344", "18991112233", "Estética facial", 2),
	outroProfissionalComCpf = null,
	usuarioExistente = { usu_id: 2, usu_email: "mariana@clinicasage.com.br" },
	usuarioLogado = { usu_id: 1, pro_id: null },
	erroGravar = null,
	erroExcluir = null,
} = {}) {
	const chamadas = { atualizar: [], gravar: [], excluir: [] };

	const repoMock = {
		async listar() {
			return profissionalExistente ? [profissionalExistente] : [];
		},
		async obter(id) {
			if (profissionalExistente && Number(profissionalExistente.pro_id) === Number(id)) {
				return profissionalExistente;
			}
			return null;
		},
		async obterPorCpf(cpf) {
			const cpfLimpo = String(cpf).replace(/\D/g, "");
			if (outroProfissionalComCpf && outroProfissionalComCpf.pro_cpf.replace(/\D/g, "") === cpfLimpo) {
				return outroProfissionalComCpf;
			}
			if (profissionalExistente && profissionalExistente.pro_cpf.replace(/\D/g, "") === cpfLimpo) {
				return profissionalExistente;
			}
			return null;
		},
		async obterPorUsuarioId(id) {
			if (profissionalExistente && Number(profissionalExistente.usu_id) === Number(id)) {
				return profissionalExistente;
			}
			return null;
		},
		async atualizar(entidade) {
			chamadas.atualizar.push(entidade);
			return true;
		},
		async gravar(entidade) {
			if (erroGravar) throw erroGravar;
			chamadas.gravar.push(entidade);
			entidade.pro_id = 99;
			return true;
		},
		async excluir(id) {
			chamadas.excluir.push(id);
			if (erroExcluir) throw erroExcluir;
			return profissionalExistente && Number(profissionalExistente.pro_id) === Number(id);
		},
	};

	const uRepoMock = {
		async obter(id) {
			if (usuarioExistente && Number(usuarioExistente.usu_id) === Number(id)) {
				return usuarioExistente;
			}
			return null;
		},
		async gravar(entidade) {
			return 10;
		},
	};

	const mockBanco = {
		async ExecutaTransacao(fn) {
			return await fn();
		},
	};

	const controller = new ProfissionalController(repoMock, uRepoMock, mockBanco);

	const res = {
		statusCode: 200,
		corpo: null,
		status(code) {
			this.statusCode = code;
			return this;
		},
		json(data) {
			this.corpo = data;
			return this;
		},
	};

	return { controller, res, repoMock, uRepoMock, chamadas, usuarioLogado };
}

test("cadastrar profissional simples com dados válidos retorna 201", async () => {
	const { controller, res, chamadas } = criarContexto();
	const req = {
		body: {
			pro_nome: "Dra. Beatriz",
			pro_cpf: "777.888.999-00",
			pro_telefone: "18991114444",
			pro_especialidade: "Biomedicina",
			flag: false,
		},
	};

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 201);
	assert.equal(res.corpo?.msg, "Profissional cadastrado com sucesso");
	assert.equal(chamadas.gravar.length, 1);
});

test("cadastrar profissional com usuário cria ambos em transação e retorna 201", async () => {
	const { controller, res, chamadas } = criarContexto();
	const req = {
		body: {
			pro_nome: "Dr. Marcelo",
			pro_cpf: "888.999.000-11",
			pro_telefone: "18991115555",
			pro_especialidade: "Dermatologia",
			flag: true,
			usu_email: "marcelo@clinicasage.com.br",
			usu_senha: "senha123Marcelo",
			usu_perfil: "PROFISSIONAL",
		},
	};

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 201);
	assert.equal(res.corpo?.msg, "Profissional e seu usuario cadastrado com sucesso");
	assert.equal(chamadas.gravar.length, 1);
	assert.equal(chamadas.gravar[0].usu_id, 10);
});

test("cadastrar profissional rejeita dados obrigatórios ausentes com 400", async () => {
	const { controller, res } = criarContexto();
	const req = { body: { pro_nome: "", pro_cpf: "" } };

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 400);
	assert.match(res.corpo?.msg, /parâmetros incorretos/i);
});

test("cadastrar profissional rejeita CPF já existente com 409", async () => {
	const { controller, res } = criarContexto();
	const req = {
		body: {
			pro_nome: "Mariana Duplicada",
			pro_cpf: "111.222.333-44",
			pro_telefone: "18991112233",
			pro_especialidade: "Estética",
		},
	};

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 409);
	assert.match(res.corpo?.msg, /já existe um profissional cadastrado/i);
});

test("cadastrar profissional com flag rejeita dados de usuário inválidos com 400", async () => {
	const { controller, res } = criarContexto();
	const req = {
		body: {
			pro_nome: "Dr. Sem Email",
			pro_cpf: "999.888.777-66",
			flag: true,
			usu_email: "email-invalido",
			usu_senha: "",
			usu_perfil: "",
		},
	};

	await controller.cadastrar(req, res);

	assert.equal(res.statusCode, 400);
	assert.match(res.corpo?.msg, /dados validos ao usuario/i);
});

test("consultar profissionais retorna 200 e lista", async () => {
	const { controller, res } = criarContexto();
	await controller.consultar({}, res);

	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo.length, 1);
});

test("consultarPorId retorna 200 quando encontra e 404 quando não encontra", async () => {
	const { controller, res } = criarContexto();

	await controller.consultarPorId({ params: { id: "1" } }, res);
	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo.pro_id, 1);

	await controller.consultarPorId({ params: { id: "999" } }, res);
	assert.equal(res.statusCode, 404);
	assert.match(res.corpo?.msg, /não encontrado/i);
});

test("atualizar profissional preserva id_usuario existente quando flag não é enviada", async () => {
	const { controller, res, chamadas } = criarContexto();
	const req = {
		body: {
			pro_id: 1,
			pro_nome: "Mariana Costa Alterada",
			pro_cpf: "111.222.333-44",
			pro_telefone: "(18) 99111-9999",
			pro_especialidade: "Dermatologia Estética",
			flag: false,
		},
		usuarioLogado: { usu_id: 1 },
	};

	await controller.atualizar(req, res);

	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo?.msg, "Dados atualizados com sucesso.");
	assert.equal(chamadas.atualizar.length, 1);
	assert.equal(chamadas.atualizar[0].usu_id, 2);
});

test("atualizar profissional rejeita CPF duplicado de outro profissional com 409", async () => {
	const outro = new ProfissionalEntity(2, "Camila", "22233344455", "111", "Esp", 3);
	const { controller, res } = criarContexto({ outroProfissionalComCpf: outro });

	const req = {
		body: {
			pro_id: 1,
			pro_nome: "Mariana Costa",
			pro_cpf: "222.333.444-55",
			pro_telefone: "(18) 99111-2233",
			pro_especialidade: "Estética",
		},
		usuarioLogado: { usu_id: 1 },
	};

	await controller.atualizar(req, res);

	assert.equal(res.statusCode, 409);
	assert.match(res.corpo?.msg, /já existe outro profissional/i);
});

test("atualizar profissional retorna 404 para profissional inexistente", async () => {
	const { controller, res } = criarContexto();

	const req = {
		body: {
			pro_id: 99999,
			pro_nome: "Inexistente",
			pro_cpf: "999.888.777-66",
			pro_telefone: "18999998888",
			pro_especialidade: "Geral",
		},
		usuarioLogado: { usu_id: 1 },
	};

	await controller.atualizar(req, res);

	assert.equal(res.statusCode, 404);
	assert.match(res.corpo?.msg, /profissional não encontrado/i);
});

test("atualizar profissional retorna 400 se id for inválido", async () => {
	const { controller, res } = criarContexto();

	const req = {
		body: {
			pro_id: null,
			pro_nome: "Invalido",
			pro_cpf: "111.222.333-44",
		},
		usuarioLogado: { usu_id: 1 },
	};

	await controller.atualizar(req, res);

	assert.equal(res.statusCode, 400);
	assert.match(res.corpo?.msg, /inválido/i);
});

test("atualizar profissional vincula usuário válido com flag=true", async () => {
	const usuarioNovo = { usu_id: 5, usu_email: "novo@sage.com" };
	const { controller, res, chamadas } = criarContexto({
		usuarioExistente: usuarioNovo,
		usuarioLogado: { usu_id: 1 },
	});

	const req = {
		body: {
			pro_id: 1,
			pro_nome: "Mariana Costa",
			pro_cpf: "111.222.333-44",
			pro_telefone: "18991112233",
			pro_especialidade: "Facial",
			flag: true,
			usu_id: 5,
		},
		usuarioLogado: { usu_id: 1 },
	};

	await controller.atualizar(req, res);

	assert.equal(res.statusCode, 200);
	assert.match(res.corpo?.msg, /usuário definido ao profissional/i);
	assert.equal(chamadas.atualizar.length, 1);
	assert.equal(chamadas.atualizar[0].usu_id, 5);
});

test("atualizar profissional impede alteração do próprio usuário logado com 400", async () => {
	const { controller, res } = criarContexto({
		usuarioExistente: { usu_id: 5 },
		usuarioLogado: { usu_id: 5 },
	});

	const req = {
		body: {
			pro_id: 1,
			pro_nome: "Mariana Costa",
			pro_cpf: "111.222.333-44",
			pro_telefone: "18991112233",
			pro_especialidade: "Facial",
			flag: true,
			usu_id: 5,
		},
		usuarioLogado: { usu_id: 5 },
	};

	await controller.atualizar(req, res);

	assert.equal(res.statusCode, 400);
	assert.match(res.corpo?.msg, /não deve se alterar o usuário/i);
});

test("deletar profissional exclui com sucesso e retorna 200", async () => {
	const { controller, res, chamadas } = criarContexto({ usuarioLogado: { pro_id: 99 } });

	await controller.deletar({ params: { id: "1" }, usuarioLogado: { pro_id: 99 } }, res);

	assert.equal(res.statusCode, 200);
	assert.equal(res.corpo?.msg, "Registro deletado");
	assert.deepEqual(chamadas.excluir, ["1"]);
});

test("deletar profissional impede exclusão do profissional do próprio usuário logado com 400", async () => {
	const { controller, res, chamadas } = criarContexto({ usuarioLogado: { pro_id: 1 } });

	await controller.deletar({ params: { id: "1" }, usuarioLogado: { pro_id: 1 } }, res);

	assert.equal(res.statusCode, 400);
	assert.match(res.corpo?.msg, /não pode ser excluido/i);
	assert.equal(chamadas.excluir.length, 0);
});

test("deletar profissional retorna 404 para profissional inexistente", async () => {
	const { controller, res } = criarContexto();

	await controller.deletar({ params: { id: "999" }, usuarioLogado: { pro_id: 1 } }, res);

	assert.equal(res.statusCode, 404);
	assert.match(res.corpo?.msg, /registro não encontrado/i);
});

test("deletar profissional retorna 409 quando possui vínculos com outras tabelas", async () => {
	const erroFk = new Error("Row is referenced");
	erroFk.code = "ER_ROW_IS_REFERENCED_2";
	const { controller, res } = criarContexto({ erroExcluir: erroFk, usuarioLogado: { pro_id: 99 } });

	await controller.deletar({ params: { id: "1" }, usuarioLogado: { pro_id: 99 } }, res);

	assert.equal(res.statusCode, 409);
	assert.match(res.corpo?.msg, /possui registros vinculados/i);
});
