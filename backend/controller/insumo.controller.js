import InsumoEntity from "../entities/insumo.entity.js";
import ServicoInsumoEntity from "../entities/servicoInsumo.entity.js";
import ServicoEntity from "../entities/servico.entity.js";
import InsumoRepository from "../repositories/insumo.repository.js";
import ServicoRepository from "../repositories/servico.repository.js";
import AppError from "../exceptions/appError.js";

export default class InsumoController {
	#ins_repo;
	#serv_repo;
	constructor() {
		this.#ins_repo = new InsumoRepository();
		this.#serv_repo = new ServicoRepository();
	}

	async cadastrar(req, res) {
		try {
			const body = req.body;

			const { ins_nome, ins_quantidade } = body;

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
			const insumos = await this.#ins_repo.consultar();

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

			const insumo = await this.#ins_repo.consultarPorId(id);
			if (!insumo) {
				throw new AppError("Insumo não encontrado", 404);
			}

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

	async consultarPorNome(req, res) {
		try {
			const { nome } = req.params;

			if (!nome?.trim()) {
				throw new AppError("Informe o nome do insumo", 400);
			}

			const insumo = await this.#ins_repo.listarPorNome(nome);
			if (!insumo) {
				throw new AppError("Insumo não encontrado", 404);
			}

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

			const { ins_id, ins_nome, ins_quantidade } = body;

			const insumoEncontrado = await this.#ins_repo.consultarPorId(ins_id);
			if (!insumoEncontrado) {
				throw new AppError("Insumo não encontrado", 404);
			}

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

			const insumoEncontrado = await this.#ins_repo.consultarPorId(id);
			if (!insumoEncontrado) {
				throw new AppError("Insumo não encontrado", 404);
			}

			const deletado = await this.#ins_repo.deletar(id);
			if (!deletado) {
				throw new AppError("Não foi possivel deletar o insumo", 500);
			}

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

			const { servIns_unidades, serv_id, ins_id } = body;
			const idServico = typeof serv_id === "object" && serv_id !== null ? serv_id.serv_id : serv_id;
			const idInsumo = typeof ins_id === "object" && ins_id !== null ? ins_id.ins_id : ins_id;

			const servico = await this.#serv_repo.consultarPorId(idServico);
			if (!servico) {
				throw new AppError("Serviço não encontrado", 404);
			}

			const insumo = await this.#ins_repo.consultarPorId(idInsumo);
			if (!insumo) {
				throw new AppError("Insumo não encontrado", 404);
			}

			if (servIns_unidades === undefined || servIns_unidades === null || Number(servIns_unidades) <= 0) {
				throw new AppError("A unidade deve ser maior que zero", 400);
			}

			const insumoServicoEntity = new ServicoInsumoEntity(
				0,
				Number(servIns_unidades),
				new ServicoEntity(idServico),
				new InsumoEntity(idInsumo),
			);

			const insumoServico = await this.#ins_repo.registrarConsumo(insumoServicoEntity);

			if (!insumoServico) {
				throw new AppError("Não foi possivel registrar o consumo", 500);
			}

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
