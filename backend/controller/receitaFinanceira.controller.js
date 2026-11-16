import ReceitaFinanceiraRepository from "../repositories/receitaFinanceira.repository.js";
import ReceitaFinanceiraEntity from "../entities/receitaFinanceira.entity.js";
import AtendimentoRepository from "../repositories/atendimento.repository.js";

export default class ReceitaFinanceiraController {
	#repo;
	#atendimentoRepo;

	constructor(
		repo = new ReceitaFinanceiraRepository(),
		atendimentoRepo = new AtendimentoRepository(),
	) {
		this.#repo = repo;
		this.#atendimentoRepo = atendimentoRepo;
	}

	async cadastrar(req, res) {
		try {
			const body = req.body;
			const entidade = new ReceitaFinanceiraEntity(
				0,
				body.rece_data,
				body.rece_valor,
				body.rece_pagamento,
				body.ate_id,
			);
			if (!entidade.validar()) {
				return res.status(400).json({ msg: "Parâmetros incorretos ou faltando." });
			}

			const atendimento = await this.#atendimentoRepo.consultarPorId(entidade.ate_id);
			if (!atendimento) {
				return res.status(404).json({ msg: "Atendimento não encontrado." });
			}
			const statusAgendamento = atendimento.age_id?.age_status ?? atendimento.age_status;
			if (atendimento.ate_status !== "Concluido" || statusAgendamento === "Cancelado") {
				return res
					.status(400)
					.json({ msg: "Apenas atendimentos realizados podem ter receita financeira." });
			}

			await this.#repo.gravar(entidade);
			return res.status(201).json({ msg: "Receita financeira cadastrada com sucesso" });
		} catch (error) {
			console.log(error);
			return res
				.status(error.statusCode || 500)
				.json({ msg: error.message || "Erro interno no servidor" });
		}
	}

	async consultar(req, res) {
		try {
			return res.status(200).json(await this.#repo.listar());
		} catch (error) {
			console.log(error);
			return res
				.status(error.statusCode || 500)
				.json({ msg: error.message || "Erro interno no servidor" });
		}
	}

	async consultarAtendimentosRealizados(req, res) {
		try {
			const { pacienteId, id_paciente, dataInicio, dataFim } = req.query;
			const filtros = {
				pacienteId: pacienteId || id_paciente || null,
				dataInicio: dataInicio || null,
				dataFim: dataFim || null,
			};
			const atendimentos = await this.#repo.consultarAtendimentosRealizados(filtros);
			return res.status(200).json(atendimentos);
		} catch (error) {
			console.log(error);
			return res
				.status(error.statusCode || 500)
				.json({ msg: error.message || "Erro interno no servidor" });
		}
	}

	async consultarPorAtendimento(req, res) {
		try {
			return res
				.status(200)
				.json(await this.#repo.listarPorAtendimento(req.params.idAtendimento));
		} catch (error) {
			console.log(error);
			return res
				.status(error.statusCode || 500)
				.json({ msg: error.message || "Erro interno no servidor" });
		}
	}

	async consultarPorId(req, res) {
		try {
			const item = await this.#repo.obter(req.params.id);
			if (!item) return res.status(404).json({ msg: "Registro não encontrado" });
			return res.status(200).json(item);
		} catch (error) {
			console.log(error);
			return res
				.status(error.statusCode || 500)
				.json({ msg: error.message || "Erro interno no servidor" });
		}
	}

	async atualizar(req, res) {
		try {
			const body = req.body;
			const entidade = new ReceitaFinanceiraEntity(
				body.rece_id,
				body.rece_data,
				body.rece_valor,
				body.rece_pagamento,
				body.ate_id,
			);
			if (!body.rece_id || !entidade.validar()) {
				return res.status(400).json({ msg: "Dados inválidos para atualização." });
			}
			if (!(await this.#repo.obter(body.rece_id))) {
				return res.status(404).json({ msg: "Registro não encontrado" });
			}

			const atendimento = await this.#atendimentoRepo.consultarPorId(entidade.ate_id);
			if (!atendimento) {
				return res.status(404).json({ msg: "Atendimento não encontrado." });
			}
			const statusAgendamento = atendimento.age_id?.age_status ?? atendimento.age_status;
			if (atendimento.ate_status !== "Concluido" || statusAgendamento === "Cancelado") {
				return res
					.status(400)
					.json({ msg: "Apenas atendimentos realizados podem ter receita financeira." });
			}

			await this.#repo.atualizar(entidade);
			return res.status(200).json({ msg: "Dados atualizados com sucesso" });
		} catch (error) {
			console.log(error);
			return res
				.status(error.statusCode || 500)
				.json({ msg: error.message || "Erro interno no servidor" });
		}
	}

	async deletar(req, res) {
		try {
			const excluido = await this.#repo.excluir(req.params.id);
			if (!excluido) return res.status(404).json({ msg: "Registro não encontrado" });
			return res.status(200).json({ msg: "Registro deletado" });
		} catch (error) {
			console.log(error);
			return res
				.status(error.statusCode || 500)
				.json({ msg: error.message || "Erro interno no servidor" });
		}
	}
}
