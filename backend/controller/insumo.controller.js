import InsumoService from "../service/insumo.service.js";
import LogService from "../service/log.service.js";

export default class InsumoController {
	#ins_serv;
	#log_serv;
	constructor() {
		this.#ins_serv = new InsumoService();
		this.#log_serv = new LogService();
	}

	async cadastrar(req, res) {
		try {
			const body = req.body;

			const insumo = await this.#ins_serv.cadastrar(body);

			await this.#log_serv.gerarLog(
				req.usuarioLogado.usu_id,
				"CADASTRO",
				"INSUMO",
				insumo,
				"Foi criado um novo insumo "
			);

			return res.status(201).json({ msg: "Insumo cadastrado" });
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
			const insumos = await this.#ins_serv.consultar();

			return res.status(200).json(insumos);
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

			const insumos = await this.#ins_serv.consultarPorId(id);

			return res.status(200).json(insumos);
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

	async consultarPorNome(req, res) {
		try {
			const { nome } = req.params;

			const insumo = await this.#ins_serv.consultarPorNome(nome);

			return res.status(200).json(insumo);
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

			await this.#ins_serv.atualizar(body);

			return res.status(200).json({ msg: "Dados do insumo atualizado" });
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

			await this.#ins_serv.deletar(id);

			return res.status(200).json({ msg: "Insumo deletado" });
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

	async registrarConsumo(req, res) {
		try {
			const body = req.body;

			await this.#ins_serv.registrarConsumo(body);

			return res.status(201).json({ msg: "Consumo registrado" });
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
