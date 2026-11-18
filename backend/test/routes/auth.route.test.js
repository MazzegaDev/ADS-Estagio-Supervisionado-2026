import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import authRouter from "../../routes/auth.route.js";

after(async () => {
	await Database.fecharPool();
});

test("rota de autenticação expõe somente cadastro público de paciente", () => {
	const caminhos = authRouter.stack
		.filter((camada) => camada.route)
		.map((camada) => camada.route.path);

	assert.deepEqual(caminhos, [
		"/",
		"/",
		"/cadastro",
		"/logout",
		"/recuperar-senha",
		"/redefinir-senha",
	]);
	const cadastro = authRouter.stack.find(
		(camada) => camada.route?.path === "/cadastro",
	);
	assert.equal(cadastro.route.methods.post, true);
	assert.equal(cadastro.route.stack.length, 1);
});
