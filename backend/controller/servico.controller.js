import ServicoRepository from "../repositories/servico.repository.js";
import ServicoEntity from "../entities/servico.entity.js";
import AppError from "../exceptions/appError.js";

const timeRegex = /^\d{2}:[0-5]\d(:[0-5]\d)?$/;

export default class ServicoController {
	#serv_repo;
	constructor() {
		this.#serv_repo = new ServicoRepository();
	}

	async cadastrar(req, res) {
		try {
			const body = req.body;

			let { serv_nome, serv_duracao, serv_valor } = body;

			if (!serv_nome?.trim()) {
				throw new AppError("Informe um nome para o serviço", 400);
			}
			if (!timeRegex.test(serv_duracao)) {
				throw new AppError("Informe uma duração media para o serviço", 400);
			}
			if (serv_valor <= 0) {
				throw new AppError("O valor do serviço deve ser maior que R$0", 400);
			}

			if (serv_duracao && serv_duracao.length > 5) {
				serv_duracao = serv_duracao.slice(0, 5);
			}

			const servicoEntity = new ServicoEntity(0, serv_nome.trim(), serv_duracao, serv_valor);
			const servico = await this.#serv_repo.cadastrar(servicoEntity);
			if (!servico) {
				throw new AppError("Não foi possivel cadastrar o serviço", 500);
			}

			return res.status(201).json({ msg: "Serviço cadastrado" });
		} catch (error) {
			console.log(error);
			if (error.statusCode) {
				return res.status(error.statusCode).json({
					msg: error.message,
				});
			}

			return res.status(500).json({ msg: "Erro interno no servidor" });
		}
	}

	async consultar(req, res) {
		try {
			const servicos = await this.#serv_repo.consultar();

			return res.status(200).json(servicos);
		} catch (error) {
			console.log(error);

			if (error.statusCode) {
				return res.status(error.statusCode).json({
					msg: error.message,
				});
			}

			return res.status(500).json({ msg: "Erro interno no servidor" });
		}
	}

	async consultarRelatorio(req, res) {
		try {
			const relatorio = await this.#serv_repo.consultarRelatorio();

			return res.status(200).json(relatorio);
		} catch (error) {
			console.log(error);

			if (error.statusCode) {
				return res.status(error.statusCode).json({
					msg: error.message,
				});
			}

			return res.status(500).json({ msg: "Erro interno no servidor" });
		}
	}

	async consultarPorId(req, res) {
		try {
			const { id } = req.params;

			const servico = await this.#serv_repo.consultarPorId(id);
			if (!servico) {
				throw new AppError("Serviço não encontrado", 404);
			}

			return res.status(200).json(servico);
		} catch (error) {
			console.log(error);

			if (error.statusCode) {
				return res.status(error.statusCode).json({
					msg: error.message,
				});
			}

			return res.status(500).json({ msg: "Erro interno no servidor" });
		}
	}
	async atualizar(req, res) {
		try {
			const body = req.body;

			let { serv_nome, serv_duracao, serv_valor, serv_id } = body;

			const servicoEncontrado = await this.#serv_repo.consultarPorId(serv_id);
			if (!servicoEncontrado) {
				throw new AppError("Serviço não encontrado", 404);
			}

			if (!serv_nome?.trim()) {
				throw new AppError("Informe um nome para o serviço", 400);
			}
			if (!timeRegex.test(serv_duracao)) {
				throw new AppError("Informe uma duração media para o serviço", 400);
			}
			if (serv_valor <= 0) {
				throw new AppError("O valor do serviço deve ser maior que R$0", 400);
			}

			if (serv_duracao && serv_duracao.length > 5) {
				serv_duracao = serv_duracao.slice(0, 5);
			}

			const servicoEntity = new ServicoEntity(serv_id, serv_nome.trim(), serv_duracao, serv_valor);
			const servico = await this.#serv_repo.atualizar(servicoEntity);
			if (!servico) {
				throw new AppError("Não foi possivel atualizar o serviço", 500);
			}

			return res.status(200).json({ msg: "Dados do serviço atualizado" });
		} catch (error) {
			console.log(error);

			if (error.statusCode) {
				return res.status(error.statusCode).json({
					msg: error.message,
				});
			}

			return res.status(500).json({ msg: "Erro interno no servidor" });
		}
	}
	async consultarAgendamentos(req, res) {
		try {
			const { id } = req.params;

			const servico = await this.#serv_repo.consultarPorId(id);
			if (!servico) {
				throw new AppError("Serviço não encontrado", 404);
			}

			const agendamentos = await this.#serv_repo.consultarAgendamentos(id);
			return res.status(200).json(agendamentos);
		} catch (error) {
			console.log(error);

			if (error.statusCode) {
				return res.status(error.statusCode).json({
					msg: error.message,
				});
			}

			return res.status(500).json({ msg: "Erro interno no servidor" });
		}
	}

	async deletar(req, res) {
		try {
			const { id } = req.params;

			const servico = await this.#serv_repo.consultarPorId(id);
			if (!servico) {
				throw new AppError("Serviço não encontrado", 404);
			}

			const agendamentos = await this.#serv_repo.consultarAgendamentos(id);
			if (agendamentos && agendamentos.length > 0) {
				return res.status(400).json({
					msg: "Não é possível desativar/excluir este serviço porque existem agendamentos vinculados a ele.",
					agendamentos: agendamentos,
				});
			}

			try {
				await this.#serv_repo.deletar(id);
			} catch (dbError) {
				if (dbError.code === "ER_ROW_IS_REFERENCED_2" || dbError.errno === 1451) {
					return res.status(400).json({
						msg: "Não é possível excluir este serviço pois ele está vinculado a outros registros no sistema (como tratamentos ou insumos).",
					});
				}
				throw dbError;
			}

			return res.status(200).json({ msg: "Serviço deletado" });
		} catch (error) {
			console.log(error);

			if (error.statusCode) {
				return res.status(error.statusCode).json({
					msg: error.message,
				});
			}

			return res.status(500).json({ msg: "Erro interno no servidor" });
		}
	}
}
