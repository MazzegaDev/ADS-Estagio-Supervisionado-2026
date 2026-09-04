import ServicoInsumoService from "../service/servicoInsumo.service.js";

export default class ServicoInsumoController {
	#servIns_service;
	constructor() {
		this.#servIns_service = new ServicoInsumoService();
	}

	async listarServicoInsumo(req, res) {
		try {
			const servicoInsumos = await this.#servIns_service.listarServicoInsumo();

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
