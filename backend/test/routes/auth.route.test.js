import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import authRouter from "../../routes/auth.route.js";

after(async () => {
	await Database.fecharPool();
});

test("rota de autenticação não disponibiliza cadastro público", () => {
	const caminhos = authRouter.stack
		.filter((camada) => camada.route)
		.map((camada) => camada.route.path);

	assert.equal(caminhos.includes("/cadastro"), false);
	assert.deepEqual(caminhos, ["/", "/", "/logout"]);
});
