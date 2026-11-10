import Database from "../database/db.js";
import UsuarioRepository from "../repositories/usuario.repository.js";

try {
	const totalMigrado = await new UsuarioRepository().migrarSenhasLegadas();
	console.log(`Migração concluída: ${totalMigrado} senha(s) atualizada(s).`);
} catch (error) {
	console.error(`Falha na migração de senhas: ${error?.code || error?.name || "Error"}`);
	process.exitCode = 1;
}

try {
	await Database.fecharPool();
} catch (error) {
	console.error(`Falha ao encerrar conexão após migração: ${error?.code || error?.name || "Error"}`);
	process.exitCode = 1;
}
