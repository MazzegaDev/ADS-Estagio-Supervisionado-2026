import LogRepository from "../repositories/log.repository.js";
import AppError from "../exceptions/appError.js";

export default class Log {
	#logRepo;
	constructor() {
		this.#logRepo = new LogRepository();
	}

	async gerarLog(usu_id, log_acao, log_modulo, log_registro, log_descricao) {
		try {
			if (!log_acao?.trim() || !log_modulo?.trim() || !log_descricao?.trim()) {
				throw new AppError("Informe dados validos ao gerador de log!", 400);
			}

			const log = await this.#logRepo.gerarLog(
				usu_id,
				log_acao,
				log_modulo,
				log_registro,
				log_descricao,
			);

			if (!log) {
				throw new AppError("Não foi possivel gerar o log!", 500);
			}

			return log;
		} catch (error) {
			console.error("Erro ao registrar log de auditoria:", error.message || error);
			// Retorna nulo para não interromper a requisição nem causar unhandled rejection
			return null;
		}
	}
}
