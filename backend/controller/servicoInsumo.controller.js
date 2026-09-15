import ServicoInsumoRepository from "../repositories/servicoInsumo.repository.js";

export default class ServicoInsumoController {
	#serv_repo;
	constructor() {
		this.#serv_repo = new ServicoInsumoRepository();
	}

	async listarServicoInsumo(req, res) {
		try {
			const servicoInsumos = await this.#serv_repo.listarServicoInsumo();

			return res.status(200).json(servicoInsumos);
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
