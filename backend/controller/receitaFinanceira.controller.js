import ReceitaFinanceiraRepository from "../repositories/receitaFinanceira.repository.js";
import ReceitaFinanceiraEntity from "../entities/receitaFinanceira.entity.js";

export default class ReceitaFinanceiraController {
	#repo;

	constructor() {
		this.#repo = new ReceitaFinanceiraRepository();
	}

	async cadastrar(req, res) {
		try {
			const body = req.body;
			const entidade = new ReceitaFinanceiraEntity(0, body.rece_data, body.rece_valor, body.rece_pagamento, body.ate_id);
			if (!entidade.validar()) return res.status(400).json({ msg: "Parâmetros incorretos ou faltando." });

			await this.#repo.gravar(entidade);
			return res.status(201).json({ msg: "Receita financeira cadastrada com sucesso" });
		} catch (error) {
			console.log(error);
			return res.status(error.statusCode || 500).json({ msg: error.message || "Erro interno no servidor" });
		}
	}

	async consultar(req, res) {
		try {
			return res.status(200).json(await this.#repo.listar());
		} catch (error) {
			console.log(error);
			return res.status(error.statusCode || 500).json({ msg: error.message || "Erro interno no servidor" });
		}
	}

	async consultarPorAtendimento(req, res) {
		try {
			return res.status(200).json(await this.#repo.listarPorAtendimento(req.params.idAtendimento));
		} catch (error) {
			console.log(error);
			return res.status(error.statusCode || 500).json({ msg: error.message || "Erro interno no servidor" });
		}
	}

	async consultarPorId(req, res) {
		try {
			const item = await this.#repo.obter(req.params.id);
			if (!item) return res.status(404).json({ msg: "Registro não encontrado" });
			return res.status(200).json(item);
		} catch (error) {
			console.log(error);
			return res.status(error.statusCode || 500).json({ msg: error.message || "Erro interno no servidor" });
		}
	}

	async atualizar(req, res) {
		try {
			const body = req.body;
			const entidade = new ReceitaFinanceiraEntity(body.rece_id, body.rece_data, body.rece_valor, body.rece_pagamento, body.ate_id);
			if (!body.rece_id || !entidade.validar()) return res.status(400).json({ msg: "Dados inválidos para atualização." });
			if (!await this.#repo.obter(body.rece_id)) return res.status(404).json({ msg: "Registro não encontrado" });

			await this.#repo.atualizar(entidade);
			return res.status(200).json({ msg: "Dados atualizados com sucesso" });
		} catch (error) {
			console.log(error);
			return res.status(error.statusCode || 500).json({ msg: error.message || "Erro interno no servidor" });
		}
	}

	async deletar(req, res) {
		try {
			const excluido = await this.#repo.excluir(req.params.id);
			if (!excluido) return res.status(404).json({ msg: "Registro não encontrado" });
			return res.status(200).json({ msg: "Registro deletado" });
		} catch (error) {
			console.log(error);
			return res.status(error.statusCode || 500).json({ msg: error.message || "Erro interno no servidor" });
		}
	}
}
