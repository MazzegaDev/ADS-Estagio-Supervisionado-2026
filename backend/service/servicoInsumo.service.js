import ServicoInsumoRepository from "../repositories/servicoInsumo.repository.js";

export default class ServicoInsumoService {
	#serv_repo;

	constructor() {
		this.#serv_repo = new ServicoInsumoRepository();
	}

	async listarServicoInsumo() {
		const servicoInsumo = await this.#serv_repo.listarServicoInsumo();



		return servicoInsumo;
	}
}
