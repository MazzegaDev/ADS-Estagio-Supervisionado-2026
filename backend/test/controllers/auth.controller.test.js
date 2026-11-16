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
