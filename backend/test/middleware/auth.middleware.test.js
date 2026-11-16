import assert from "node:assert/strict";
import test from "node:test";
import AuthMiddleware from "../../middleware/auth.middleware.js";
import Database from "../../database/db.js";

const SECRET_ORIGINAL = process.env.SECRET;
process.env.SECRET = "test-secret-for-auth-middleware";

function criarResposta() {
	return {
		statusCode: null,
		corpo: null,
		status(code) {
			this.statusCode = code;
			return this;
		},
		json(corpo) {
			this.corpo = corpo;
			return this;
		},
	};
}

test("usuário ADM autenticado pelo perfil do banco recebe autorização administrativa", async () => {
	const auth = new AuthMiddleware({
		async obterComRelacionamento() {
			return { usu_id: { usu_id: 7, usu_perfil: "ADM" } };
		},
	});
	const token = auth.gerarToken(7, "admin@example.com", "PROFISSIONAL");
	const req = { cookies: { token } };
	const res = criarResposta();
	let chamouProximo = false;

	await auth.validarAdmin(req, res, () => {
		chamouProximo = true;
	});

	assert.equal(chamouProximo, true);
	assert.equal(req.usuarioLogado.usu_id.usu_perfil, "ADM");
	assert.equal(res.statusCode, null);
});

test("usuário não ADM recebe acesso geral mesmo com perfil ADM adulterado no JWT", async () => {
	const auth = new AuthMiddleware({
		async obterComRelacionamento() {
			return { usu_id: { usu_id: 8, usu_perfil: "PROFISSIONAL" } };
		},
	});
	const token = auth.gerarToken(8, "profissional@example.com", "ADM");
	const req = { cookies: { token } };
	const res = criarResposta();
	let chamouProximo = false;

	await auth.validarToken(req, res, () => {
		chamouProximo = true;
	});

	assert.equal(chamouProximo, true);
	assert.equal(req.usuarioLogado.usu_id.usu_perfil, "PROFISSIONAL");
	assert.equal(res.statusCode, null);
});

test("requisição sem token recebe 401", async () => {
	const auth = new AuthMiddleware({
		async obterComRelacionamento() {
			assert.fail("A consulta do usuário não deve ocorrer sem token.");
		},
	});
	const res = criarResposta();

	await auth.validarToken({ cookies: {} }, res, () => {
		assert.fail("A requisição não autenticada não deve prosseguir.");
	});

	assert.equal(res.statusCode, 401);
});

test("usuário não ADM sem profissional recebe acesso geral", async () => {
	const auth = new AuthMiddleware({
		async obterComRelacionamento() {
			return null;
		},
		async obter() {
			return { usu_id: 9, usu_perfil: "SECRETARIA" };
		},
	});
	const token = auth.gerarToken(9, "secretaria@example.com", "ADM");
	const res = criarResposta();
	let chamouProximo = false;

	await auth.validarToken({ cookies: { token } }, res, () => {
		chamouProximo = true;
	});

	assert.equal(chamouProximo, true);
	assert.equal(res.statusCode, null);
});

test("usuário PACIENTE não acessa rotas internas autenticadas", async () => {
	const auth = new AuthMiddleware({
		async obterComRelacionamento() {
			return null;
		},
		async obter() {
			return { usu_id: 15, usu_perfil: "PACIENTE" };
		},
	});
	const token = auth.gerarToken(15, "paciente@example.com", "PACIENTE");
	const res = criarResposta();

	await auth.validarToken({ cookies: { token } }, res, () => {
		assert.fail("Conta de paciente não deve acessar endpoints internos.");
	});

	assert.equal(res.statusCode, 403);
});

test("usuário não ADM sem profissional não recebe acesso administrativo", async () => {
	const auth = new AuthMiddleware({
		async obterComRelacionamento() {
			return null;
		},
		async obter() {
			return { usu_id: 9, usu_perfil: "SECRETARIA" };
		},
	});
	const token = auth.gerarToken(9, "secretaria@example.com", "ADM");
	const res = criarResposta();

	await auth.validarAdmin({ cookies: { token } }, res, () => {
		assert.fail("Usuário não ADM não deve prosseguir para rotas administrativas.");
	});

	assert.equal(res.statusCode, 403);
});

test("usuário não ADM não recebe acesso administrativo mesmo com perfil ADM adulterado no JWT", async () => {
	const auth = new AuthMiddleware({
		async obterComRelacionamento() {
			return { usu_id: { usu_id: 8, usu_perfil: "PROFISSIONAL" } };
		},
	});
	const token = auth.gerarToken(8, "profissional@example.com", "ADM");
	const res = criarResposta();

	await auth.validarAdmin({ cookies: { token } }, res, () => {
		assert.fail("Usuário não ADM não deve prosseguir para rotas administrativas.");
	});

	assert.equal(res.statusCode, 403);
});

test("usuário ADM sem profissional recebe acesso administrativo", async () => {
	const auth = new AuthMiddleware({
		async obterComRelacionamento() {
			return null;
		},
		async obter() {
			return { usu_id: 10, usu_perfil: "ADM" };
		},
	});
	const token = auth.gerarToken(10, "admin@example.com", "PROFISSIONAL");
	const res = criarResposta();
	let chamouProximo = false;

	await auth.validarAdmin({ cookies: { token } }, res, () => {
		chamouProximo = true;
	});

	assert.equal(chamouProximo, true);
	assert.equal(res.statusCode, null);
});

test.after(async () => {
	if (SECRET_ORIGINAL === undefined) delete process.env.SECRET;
	else process.env.SECRET = SECRET_ORIGINAL;
	await Database.fecharPool();
});
