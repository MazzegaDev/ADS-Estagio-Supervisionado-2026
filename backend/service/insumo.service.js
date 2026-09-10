import InsumoEntity from "../entities/insumo.entity.js";
import ServicoInsumoEntity from "../entities/servicoInsumo.entity.js";
import ServicoEntity from "../entities/servico.entity.js";

import InsumoRepository from "../repositories/insumo.repository.js";
import ServicoService from "../service/servico.service.js";
import AppError from "../exceptions/appError.js";

export default class InsumoService {
	#ins_repo;
	#serv_serv;
	constructor() {
		this.#ins_repo = new InsumoRepository();
		this.#serv_serv = new ServicoService();
	}

	async cadastrar(insumoData) {
		const { ins_nome, ins_quantidade } = insumoData;

		if (!ins_nome?.trim()) {
			throw new AppError("Informe um nome para o insumo", 400);
		}

		if (ins_quantidade <= 0) {
			throw new AppError("A quantidade do insumo precisa ser maior que zero", 400);
		}

		const insumoEntity = new InsumoEntity(0, ins_nome, ins_quantidade);

		const insumo = await this.#ins_repo.cadastrar(insumoEntity);

		if (!insumo) {
			throw new AppError("Não foi possivel cadastrar o insumo", 500);
		}

		return insumo;
	}

	async consultar() {
		const insumos = await this.#ins_repo.consultar();

		return insumos;
	}

	async consultarPorId(id) {
		const insumo = await this.#ins_repo.consultarPorId(id);
		if (!insumo) {
			throw new AppError("Insumo não encontrado", 404);
		}

		return insumo;
	}

	async consultarPorNome(nome) {
		if (!nome?.trim()) {
			throw new AppError("Informe o nome do insumo", 400);
		}

		const insumo = await this.#ins_repo.listarPorNome(nome);
		if (!insumo) {
			throw new AppError("Insumo não encontrado", 404);
		}

		return insumo;
	}

	async atualizar(insumoData) {
		const { ins_id, ins_nome, ins_quantidade } = insumoData;

		//Espera a promisse desse metodo ser resolvida antes de avançar
		await this.consultarPorId(ins_id);

		if (!ins_nome?.trim()) {
			throw new AppError("Informe um nome para o insumo", 400);
		}

		if (ins_quantidade <= 0) {
			throw new AppError("A quantidade do insumo precisa ser maior que zero", 400);
		}

		const insumoEntity = new InsumoEntity(ins_id, ins_nome, ins_quantidade);

		const insumo = await this.#ins_repo.atualizar(insumoEntity);

		if (!insumo) {
			throw new AppError("Não foi possivel cadastrar o insumo", 500);
		}
	}

	async deletar(id) {
		await this.consultarPorId(id);

		const deletado = await this.#ins_repo.deletar(id);
		if (!deletado) {
			throw new AppError("Não foi possivel deletar o insumo", 500);
		}
	}

	//Validar regra de negocio
	async registrarConsumo(consumoData) {
		const { servIns_unidades, serv_id, ins_id } = consumoData;

		await this.#serv_serv.consultarPorId(serv_id.serv_id);

		await this.#ins_repo.consultarPorId(ins_id.ins_id);

		if (servIns_unidades > 0) {
			throw new AppError("A unidade deve ser maior que zero", 400);
		}

		const insumoServicoEntity = new ServicoInsumoEntity(
			0,
			servIns_unidades,
			new ServicoEntity(serv_id.serv_id),
			new InsumoEntity(ins_id.ins_id),
		);

		const insumoServico = await this.#ins_repo.registrarConsumo(insumoServicoEntity);

		if (!insumoServico) {
			throw new AppError("Não foi possivel registrar o consumo", 500);
		}
	}
}
