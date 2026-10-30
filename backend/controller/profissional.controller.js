import ProfissionalRepository from "../repositories/profissional.repository.js";
import ProfissionalEntity from "../entities/profissional.entity.js";
import UsuarioEntity from "../entities/usuario.entity.js";
import UsuarioRepository from "../repositories/usuario.repository.js";
import Database from "../database/db.js";

export default class ProfissionalController {
	#repo;
	#uRepository;
	#banco;

	constructor(repo = new ProfissionalRepository(), uRepo = new UsuarioRepository(), banco = new Database()) {
		this.#repo = repo;
		this.#uRepository = uRepo;
		this.#banco = banco;
	}

	async cadastrar(req, res) {
		let banco = this.#banco;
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

			const profissionalComCpf = await this.#repo.obterPorCpf(body.pro_cpf);
			if (profissionalComCpf) {
				return res.status(409).json({ msg: "Já existe um profissional cadastrado com este CPF." });
			}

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

				await banco.ExecutaTransacao(async () => {
					const usuarioId = await this.#uRepository.gravar(usuarioEntity);
					if (!usuarioId) {
						throw new Error("Não foi possivel cadastrar o usuario");
					}

					entidade.usu_id = usuarioId;

					const profissional = await this.#repo.gravar(entidade);
					if (!profissional) {
						throw new Error("Não foi possivel cadastrar o profissional");
					}
				});

				return res
					.status(201)
					.json({ msg: "Profissional e seu usuario cadastrado com sucesso" });
			}

			await this.#repo.gravar(entidade);
			return res.status(201).json({ msg: "Profissional cadastrado com sucesso" });
		} catch (error) {
			console.log(error);
			if (error.code === "ER_DUP_ENTRY") {
				return res.status(409).json({ msg: "Já existe um profissional cadastrado com este CPF." });
			}
			return res
				.status(error.statusCode || 500)
				.json({ msg: error.message || "Erro interno no servidor" });
		}
	}

	async atualizar(req, res) {
		let banco = this.#banco;
		try {
			const body = req.body;
			const proId = Number(body.pro_id);

			if (!proId || isNaN(proId)) {
				return res.status(400).json({ msg: "ID do profissional inválido para atualização." });
			}

			const profissionalExistente = await this.#repo.obter(proId);
			if (!profissionalExistente) {
				return res.status(404).json({ msg: "Profissional não encontrado." });
			}

			// Preserva o usu_id atual por padrão
			let usuIdParaVincular = profissionalExistente.usu_id;

			// Se o payload enviou usu_id explicitamente (mesmo sem flag)
			if (body.usu_id !== undefined) {
				usuIdParaVincular = body.usu_id ? Number(body.usu_id) : null;
			}

			const entidade = new ProfissionalEntity(
				proId,
				body.pro_nome,
				body.pro_cpf,
				body.pro_telefone,
				body.pro_especialidade,
				usuIdParaVincular,
			);

			if (!entidade.validar()) {
				return res.status(400).json({ msg: "Dados inválidos para atualização." });
			}

			// Valida duplicidade de CPF em outro profissional
			const profissionalComCpf = await this.#repo.obterPorCpf(body.pro_cpf);
			if (profissionalComCpf && Number(profissionalComCpf.pro_id) !== proId) {
				return res.status(409).json({ msg: "Já existe outro profissional cadastrado com este CPF." });
			}

			if (body.flag && body.usu_id) {
				const usu_id = Number(body.usu_id);

				const idUsuarioLogado = Number(
					req.usuarioLogado?.usu_id?.usu_id ?? req.usuarioLogado?.usu_id ?? 0,
				);

				if (idUsuarioLogado && idUsuarioLogado === usu_id && Number(profissionalExistente.usu_id) !== usu_id) {
					return res.status(400).json({ msg: "Não deve se alterar o usuário enquanto utiliza o sistema." });
				}

				const usuarioEncontrado = await this.#uRepository.obter(usu_id);
				if (!usuarioEncontrado) {
					return res.status(404).json({ msg: "Usuário não encontrado." });
				}

				const usuarioJaVinculado = await this.#repo.obterPorUsuarioId(usu_id);
				if (usuarioJaVinculado && Number(usuarioJaVinculado.pro_id) !== proId) {
					return res.status(409).json({ msg: "Esse usuário já pertence a outro profissional." });
				}

				entidade.usu_id = usuarioEncontrado.usu_id;

				await banco.ExecutaTransacao(async () => {
					await this.#repo.atualizar(entidade);
				});

				return res.status(200).json({ msg: "Usuário definido ao profissional com sucesso." });
			}

			await this.#repo.atualizar(entidade);
			return res.status(200).json({ msg: "Dados atualizados com sucesso." });
		} catch (error) {
			console.log(error);
			if (error.code === "ER_DUP_ENTRY") {
				return res.status(409).json({ msg: "Já existe outro profissional cadastrado com este CPF." });
			}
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
			if (req.usuarioLogado?.pro_id && req.params.id == req.usuarioLogado.pro_id) {
				return res
					.status(400)
					.json({ msg: "O profissional pertence ao usuario logado e não pode ser excluido" });
			}
			const excluido = await this.#repo.excluir(req.params.id);

			if (!excluido) return res.status(404).json({ msg: "Registro não encontrado" });

			return res.status(200).json({ msg: "Registro deletado" });
		} catch (error) {
			console.log(error);
			if (error.code === "ER_ROW_IS_REFERENCED_2" || error.code === "ER_ROW_IS_REFERENCED") {
				return res.status(409).json({ msg: "Não é possível excluir o profissional pois possui registros vinculados." });
			}
			return res
				.status(error.statusCode || 500)
				.json({ msg: error.message || "Erro interno no servidor" });
		}
	}
}
