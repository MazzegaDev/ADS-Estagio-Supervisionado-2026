import assert from "node:assert/strict";
import test, { after } from "node:test";
import AuthController from "../../controller/auth.controller.js";
import UsuarioEntity from "../../entities/usuario.entity.js";
import Database from "../../database/db.js";

after(async () => {
	await Database.fecharPool();
});

function criarContexto() {
	const opcoesCookie = [];
	const controller = new AuthController(
		{
			async validarAcesso() {
				return new UsuarioEntity(1, "admin@example.com", "", "ADM");
			},
			async obterComRelacionamento() {
				return null;
			},
		},
		{
			gerarToken() {
				return "jwt-de-teste";
			},
		},
	);
	const res = {
		statusCode: null,
		status(code) {
			this.statusCode = code;
			return this;
		},
		json(payload) {
			this.payload = payload;
			return this;
		},
		cookie(nome, valor, opcoes) {
			opcoesCookie.push({ nome, valor, opcoes, limpar: false });
		},
		clearCookie(nome, opcoes) {
			opcoesCookie.push({ nome, opcoes, limpar: true });
		},
	};

	return { controller, res, opcoesCookie };
}

test("AuthController define flags de cookie compatíveis com produção", async () => {
	const ambienteOriginal = process.env.NODE_ENV;
	process.env.NODE_ENV = "production";

	try {
		const { controller, res, opcoesCookie } = criarContexto();
		await controller.login({ body: { email: "admin@example.com", senha: "secret" } }, res);

		assert.equal(res.statusCode, 200);
		assert.deepEqual(opcoesCookie[0].opcoes, {
			httpOnly: true,
			secure: true,
			sameSite: "lax",
		});
	} finally {
		if (ambienteOriginal === undefined) delete process.env.NODE_ENV;
		else process.env.NODE_ENV = ambienteOriginal;
	}
});

test("AuthController limpa cookie com as mesmas flags de sessão", async () => {
	const { controller, res, opcoesCookie } = criarContexto();
	await controller.logout({}, res);

	assert.equal(res.statusCode, 200);
	assert.equal(opcoesCookie[0].limpar, true);
	assert.deepEqual(opcoesCookie[0].opcoes, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
	});
});

test("cadastro público ignora perfis enviados e cria conta e paciente em transação", async () => {
	const chamadasUsuario = [];
	let pacienteCriado;
	let transacoes = 0;
	const controller = new AuthController(
		{
			async obterPorEmail() {
				return null;
			},
			async gravarCadastroPublico(...args) {
				chamadasUsuario.push(args);
				return 14;
			},
		},
		{},
		{
			async gravar(paciente) {
				pacienteCriado = paciente;
				return true;
			},
		},
		{
			async ExecutaTransacao(operacao) {
				transacoes += 1;
				return operacao();
			},
		},
	);
	const res = {
		statusCode: null,
		status(code) {
			this.statusCode = code;
			return this;
		},
		json(payload) {
			this.payload = payload;
			return this;
		},
	};

	await controller.cadastrarPublico({
		body: {
			email: "paciente@example.com",
			senha: "senhaSegura123",
			nome: "Maria Silva",
			cpf: "529.982.247-25",
			telefone: "(18) 99999-0000",
			perfil: "ADM",
			usu_perfil: "ADM",
			tipo: "ADMIN",
			role: "ADM",
		},
	}, res);

	assert.equal(res.statusCode, 201);
	assert.equal(transacoes, 1);
	assert.deepEqual(chamadasUsuario, [["paciente@example.com", "senhaSegura123"]]);
	assert.equal(pacienteCriado.pac_nome, "Maria Silva");
	assert.equal(pacienteCriado.pac_cpf, "52998224725");
	assert.equal(pacienteCriado.pac_telefone, "(18) 99999-0000");
});

test("cadastro público rejeita CPF inválido antes de persistir dados", async () => {
	let consultouEmail = false;
	const controller = new AuthController(
		{
			async obterPorEmail() {
				consultouEmail = true;
				return null;
			},
		},
		{},
		{},
		{},
	);
	const res = {
		statusCode: null,
		status(code) {
			this.statusCode = code;
			return this;
		},
		json(payload) {
			this.payload = payload;
			return this;
		},
	};

	await controller.cadastrarPublico({
		body: {
			email: "paciente@example.com",
			senha: "senhaSegura123",
			nome: "Maria Silva",
			cpf: "111.111.111-11",
			telefone: "(18) 99999-0000",
		},
	}, res);

	assert.equal(res.statusCode, 400);
	assert.equal(consultouEmail, false);
});

test("login não concede sessão administrativa a contas de paciente", async () => {
	const cookies = [];
	const controller = new AuthController(
		{
			async validarAcesso() {
				return new UsuarioEntity(20, "paciente@example.com", "", "PACIENTE");
			},
		},
		{
			gerarToken() {
				assert.fail("Conta de paciente não deve receber token do sistema interno.");
			},
		},
	);
	const res = {
		statusCode: null,
		status(code) {
			this.statusCode = code;
			return this;
		},
		json(payload) {
			this.payload = payload;
			return this;
		},
		cookie(...args) {
			cookies.push(args);
		},
	};

	await controller.login({
		body: { email: "paciente@example.com", senha: "senhaSegura123" },
	}, res);

	assert.equal(res.statusCode, 403);
	assert.equal(cookies.length, 0);
});
