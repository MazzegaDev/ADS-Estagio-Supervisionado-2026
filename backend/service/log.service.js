import UsuarioEntity from "../entities/usuario.entity.js";
import LogEntity from "../entities/log.entity.js";
import LogRepository from "../repositories/log.repository.js";
import AppError from "../exceptions/appError.js";

export default class LogService {
	#logRepo;
	constructor() {
		this.#logRepo = new LogRepository();
	}

	async gerarLog(usu_id, log_acao, log_modulo, log_registro, log_descricao) {
		if (!log_acao?.trim() || !log_modulo?.trim() || !log_descricao?.trim()) {
			throw new AppError("Informe dados validos ao gerador de log!", 400);
		}

		const usuario = new UsuarioEntity(usu_id);
		console.log(usuario);

		const log = await this.#logRepo.gerarLog(
			usuario.usu_id,
			log_acao,
			log_modulo,
			log_registro,
			log_descricao,
		);

		if (!log) {
			throw new AppError("Não foi possivel gerar o log!", 500);
		}

		return log;
	}
}
