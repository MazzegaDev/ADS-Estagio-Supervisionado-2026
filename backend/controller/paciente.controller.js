import PacienteRepository from "../repositories/paciente.repository.js";
import PacienteEntity from "../entities/paciente.entity.js";

export default class PacienteController {
	#repo;

	constructor(repo = new PacienteRepository()) {
		this.#repo = repo;
	}

	async cadastrar(req, res) {
		try {
			const body = req.body;
			const entidade = new PacienteEntity(0, body.pac_nome, body.pac_cpf, body.pac_dataNascimento, body.pac_telefone, body.pac_observacoes);
			if (!entidade.validar()) return res.status(400).json({ msg: "Parâmetros incorretos ou faltando." });

			await this.#repo.gravar(entidade);
			return res.status(201).json({ msg: "Paciente cadastrado com sucesso" });
		} catch (error) {
			console.log(error);
			if (error.code === "ER_DUP_ENTRY") {
				return res.status(409).json({ msg: "Já existe um paciente cadastrado com este CPF." });
			}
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
			const entidade = new PacienteEntity(body.pac_id, body.pac_nome, body.pac_cpf, body.pac_dataNascimento, body.pac_telefone, body.pac_observacoes);
			if (!body.pac_id || !entidade.validar()) return res.status(400).json({ msg: "Dados inválidos para atualização." });
			if (!await this.#repo.obter(body.pac_id)) return res.status(404).json({ msg: "Registro não encontrado" });

			await this.#repo.atualizar(entidade);
			return res.status(200).json({ msg: "Dados atualizados com sucesso" });
		} catch (error) {
			console.log(error);
			if (error.code === "ER_DUP_ENTRY") {
				return res.status(409).json({ msg: "Já existe outro paciente cadastrado com este CPF." });
			}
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
			if (error.code === "ER_ROW_IS_REFERENCED_2" || error.code === "ER_ROW_IS_REFERENCED") {
				return res.status(409).json({ msg: "Não é possível excluir o paciente pois possui registros vinculados." });
			}
			return res.status(error.statusCode || 500).json({ msg: error.message || "Erro interno no servidor" });
		}
	}
}
