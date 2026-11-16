import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import profissionalRouter from "../../routes/profissional.route.js";
import usuarioRouter from "../../routes/usuario.route.js";

after(async () => {
	await Database.fecharPool();
});

function assertRotasAdministrativas(router, metodos) {
	for (const camada of router.stack.filter((item) => item.route)) {
		for (const metodo of metodos) {
			if (!camada.route.methods[metodo]) continue;
			assert.equal(
				camada.route.stack[0].name,
				"validarAdmin",
				`${metodo.toUpperCase()} ${camada.route.path} deve exigir administrador`,
			);
		}
	}
}

test("rotas de gerenciamento de usuários exigem administrador", () => {
	assertRotasAdministrativas(usuarioRouter, ["get", "post", "put", "delete"]);
});

test("criação, alteração e exclusão de profissionais exigem administrador", () => {
	assertRotasAdministrativas(profissionalRouter, ["post", "put", "delete"]);
});
