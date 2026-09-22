import ProfissionalRepository from "../repositories/profissional.repository.js";
import ProfissionalEntity from "../entities/profissional.entity.js";
import UsuarioEntity from "../entities/usuario.entity.js";
import UsuarioRepository from "../repositories/usuario.repository.js";
import Database from "../database/db.js";

export default class ProfissionalController {
	#repo;
	#uRepository;
	constructor() {
		this.#repo = new ProfissionalRepository();
		this.#uRepository = new UsuarioRepository();
	}

	async cadastrar(req, res) {
		let banco = new Database();
		let transacaoAberta = false;
		try {
			const body = req.body;
			const entidade = new ProfissionalEntity(
				0,
				body.pro_nome,
				body.pro_cpf,
				body.pro_telefone,
				body.pro_especialidade,
			);

			if (!entidade.validar())
				return res.status(400).json({ msg: "Parâmetros incorretos ou faltando." });

			if (body.flag) {
				const usuarioEntity = new UsuarioEntity(
					0,
					body.usu_email,
					body.usu_senha,
					body.usu_perfil,
				);
				if (!usuarioEntity.validar()) {
					return res.status(400).json({ msg: "Informe dados validos ao usuario" });
				}

				await banco.AbreTransacao();
				transacaoAberta = true;

				const usuarioId = await this.#uRepository.gravar(usuarioEntity);
				if (!usuarioId) {
					throw new Error("Não foi possivel cadastrar o usuario");
				}

				const usuarioJaVinculado = await this.#repo.obterPorUsuarioId(usuarioId);

				if (usuarioJaVinculado && usuarioJaVinculado.pro_id !== entidade.pro_id) {
					throw new Error("Esse usuario já pertence a outro profissional");
				}

				entidade.usu_id = usuarioId;

				const profissional = await this.#repo.gravar(entidade);
				if (!profissional) {
					throw new Error("Não foi possivel cadastrar o profissional");
				}

				await banco.Commit();

				return res
					.status(201)
					.json({ msg: "Profissional e seu usuario cadastrado com sucesso" });
			}

			await this.#repo.gravar(entidade);
			return res.status(201).json({ msg: "Profissional cadastrado com sucesso" });
		} catch (error) {
			if (transacaoAberta) {
				await banco.Rollback();
			}
			console.log(error);
			return res
				.status(error.statusCode || 500)
				.json({ msg: error.message || "Erro interno no servidor" });
		}
	}
	async atualizar(req, res) {
		let banco = new Database();
		let transacaoAberta = false;
		try {
			const body = req.body;
			const entidade = new ProfissionalEntity(
				body.pro_id,
				body.pro_nome,
				body.pro_cpf,
				body.pro_telefone,
				body.pro_especialidade,
			);

			if (!entidade.validar()) {
				return res.status(400).json({ msg: "Dados inválidos para atualização." });
			}

			if (body.flag) {
				const usu_id = body.usu_id;

				if (req.usuarioLogado.usu_id === usu_id) {
					throw new Error("Não deve se alterar o usuario enquanto utiliza o sistema");
				}

				const usuarioEncontrado = await this.#uRepository.obter(usu_id);
				if (!usuarioEncontrado) {
					throw new Error("Usuario não encontrado");
				}

				const usuarioJaVinculado = await this.#repo.obterPorUsuarioId(usu_id);

				if (usuarioJaVinculado && usuarioJaVinculado.pro_id !== entidade.pro_id) {
					throw new Error("Esse usuario já pertence a outro profissional");
				}

				if (!(await this.#repo.obter(body.pro_id)))
					return res.status(404).json({ msg: "Profissional não encontrado" });

				entidade.usu_id = usuarioEncontrado.usu_id;

				await banco.AbreTransacao();
				transacaoAberta = true;

				const profissionalComUsuario = await this.#repo.atualizar(entidade);
				if (!profissionalComUsuario) {
					throw new Error("Não foi possivel definir um usuario ao profissional");
				}
				await banco.Commit();

				return res.status(200).json({ msg: "Usuario definido ao profissional com sucesso" });
			}

			if (!(await this.#repo.obter(body.pro_id)))
				return res.status(404).json({ msg: "Profissional não encontrado" });

			await this.#repo.atualizar(entidade);
			return res.status(200).json({ msg: "Dados atualizados com sucesso" });
		} catch (error) {
			if (transacaoAberta) {
				await banco.Rollback();
			}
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

	async deletar(req, res) {
		try {
			/*
				Verifica se o ID do profissional que desejamos deletar, é igual ao do profissional vinculado ao usuario logado
			
			*/
			if (req.params.id == req.usuarioLogado.pro_id) {
				return res
					.status(400)
					.json({ msg: "O profissional pertence ao usuario logado e não pode ser excluido" });
			}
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
