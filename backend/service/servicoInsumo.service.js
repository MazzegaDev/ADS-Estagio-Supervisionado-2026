import ServicoInsumoRepository from "../repositories/servicoInsumo.repository.js";

export default class ServicoInsumoService {
	#serv_repo;

	constructor() {
		this.#serv_repo = new ServicoInsumoRepository();
	}

	async listarServicoInsumo() {
		const servicoInsumo = await this.#serv_repo.listarServicoInsumo();

		if (!servicoInsumo?.length) {
			throw new AppError("Não foi registrado nenhum consumo", 404);
		}

		return servicoInsumo;
	}
}
