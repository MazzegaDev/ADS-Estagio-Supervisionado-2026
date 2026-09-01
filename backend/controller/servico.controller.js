import ServicoService from "../service/servico.service.js";

export default class ServicoController {
	#serv_service;
	constructor() {
		this.#serv_service = new ServicoService();
	}

	async cadastrar(req, res) {
		try {
			const body = req.body;

			const servico = await this.#serv_service.cadastrar(body);

			return res.status(201).json({ msg: "Serviço cadastrado", servico });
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
			const servicos = await this.#serv_service.consultar();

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
	async consultarPorId(req, res) {
		try {
			const { id } = req.params;

			const servico = await this.#serv_service.consultarPorId(id);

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

			const servico = await this.#serv_service.atualizar(body);

			return res.status(200).json({ msg: "Dados do serviço atualizado", servico });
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

			await this.#serv_service.deletar(id);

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
