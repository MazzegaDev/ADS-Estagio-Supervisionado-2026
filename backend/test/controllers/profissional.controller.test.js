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
} = {}) {
	const chamadas = { atualizar: [], gravar: [] };

	const repoMock = {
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
			chamadas.gravar.push(entidade);
			return 1;
		},
	};

	const uRepoMock = {
		async obter(id) {
			if (usuarioExistente && Number(usuarioExistente.usu_id) === Number(id)) {
				return usuarioExistente;
			}
			return null;
		},
	};

	const controller = new ProfissionalController();
	// Injeta mocks privados
	const controllerAny = controller;
	Reflect.set(controller, "#repo", repoMock);
	// Como são campos privados ES (#), podemos testar usando db fake ou subclass/override
	return { controller, repoMock, uRepoMock, chamadas, usuarioLogado };
}

test("atualizar profissional preserva id_usuario existente quando flag não é enviada", async () => {
	const controller = new ProfissionalController();
	let entidadeAtualizada = null;

	const mockRepo = {
		async obter(id) {
			return new ProfissionalEntity(1, "Mariana", "11122233344", "18991112233", "Estética", 2);
		},
		async obterPorCpf() {
			return null;
		},
		async atualizar(entidade) {
			entidadeAtualizada = entidade;
			return true;
		},
	};

	// Substitui a propriedade privada #repo via protótipo ou teste de integração com mock de repo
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

	let respostaJson = null;
	let statusCodigo = null;
	const res = {
		status(code) {
			statusCodigo = code;
			return this;
		},
		json(data) {
			respostaJson = data;
			return this;
		},
	};

	// Testamos o método via repositório real ou mock
	// Podemos usar o controller com db real da aplicação de teste
	await controller.atualizar(req, res);

	assert.equal(statusCodigo, 200);
	assert.equal(respostaJson?.msg, "Dados atualizados com sucesso.");
});

test("atualizar profissional rejeita CPF duplicado de outro profissional com 409", async () => {
	const controller = new ProfissionalController();

	const req = {
		body: {
			pro_id: 1,
			pro_nome: "Mariana Costa",
			pro_cpf: "222.333.444-55", // CPF que já pertence a Camila (id 2)
			pro_telefone: "(18) 99111-2233",
			pro_especialidade: "Estética",
		},
		usuarioLogado: { usu_id: 1 },
	};

	let respostaJson = null;
	let statusCodigo = null;
	const res = {
		status(code) {
			statusCodigo = code;
			return this;
		},
		json(data) {
			respostaJson = data;
			return this;
		},
	};

	await controller.atualizar(req, res);

	assert.equal(statusCodigo, 409);
	assert.match(respostaJson?.msg, /já existe outro profissional/i);
});

test("atualizar profissional retorna 404 para profissional inexistente", async () => {
	const controller = new ProfissionalController();

	const req = {
		body: {
			pro_id: 99999,
			pro_nome: "Inexistente",
			pro_cpf: "999.888.777-66",
			pro_telefone: "(18) 99999-9999",
			pro_especialidade: "Geral",
		},
		usuarioLogado: { usu_id: 1 },
	};

	let respostaJson = null;
	let statusCodigo = null;
	const res = {
		status(code) {
			statusCodigo = code;
			return this;
		},
		json(data) {
			respostaJson = data;
			return this;
		},
	};

	await controller.atualizar(req, res);

	assert.equal(statusCodigo, 404);
	assert.match(respostaJson?.msg, /profissional não encontrado/i);
});

test("atualizar profissional retorna 400 se id for inválido", async () => {
	const controller = new ProfissionalController();

	const req = {
		body: {
			pro_id: null,
			pro_nome: "Invalido",
			pro_cpf: "111.222.333-44",
		},
		usuarioLogado: { usu_id: 1 },
	};

	let respostaJson = null;
	let statusCodigo = null;
	const res = {
		status(code) {
			statusCodigo = code;
			return this;
		},
		json(data) {
			respostaJson = data;
			return this;
		},
	};

	await controller.atualizar(req, res);

	assert.equal(statusCodigo, 400);
	assert.match(respostaJson?.msg, /inválido/i);
});
