import ProfissionalRepository from "../repositories/profissional.repository.js";
import ProfissionalEntity from "../entities/profissional.entity.js";

export default class ProfissionalController {
	#repo;

	constructor() {
		this.#repo = new ProfissionalRepository();
	}

	async cadastrar(req, res) {
		try {
			const body = req.body;
			const entidade = new ProfissionalEntity(0, body.pro_nome, body.pro_cpf, body.pro_telefone, body.pro_especialidade, body.usu_id);
			if (!entidade.validar()) return res.status(400).json({ msg: "Parâmetros incorretos ou faltando." });

			await this.#repo.gravar(entidade);
			return res.status(201).json({ msg: "Profissional cadastrado com sucesso" });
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
			const entidade = new ProfissionalEntity(body.pro_id, body.pro_nome, body.pro_cpf, body.pro_telefone, body.pro_especialidade, body.usu_id);
			if (!body.pro_id || !entidade.validar()) return res.status(400).json({ msg: "Dados inválidos para atualização." });
			if (!await this.#repo.obter(body.pro_id)) return res.status(404).json({ msg: "Registro não encontrado" });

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
