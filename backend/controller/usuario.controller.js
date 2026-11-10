import UsuarioRepository from "../repositories/usuario.repository.js";
import UsuarioEntity from "../entities/usuario.entity.js";
import Log from "../utils/Log.js";
import ProfissionalEntity from "../entities/profissional.entity.js";
import ProfissionalRepository from "../repositories/profissional.repository.js";
import Database from "../database/db.js";

export default class UsuarioController {
	#repo;
	#log;
	#proRepo;
	#banco;

	constructor(
		repo = new UsuarioRepository(),
		log = new Log(),
		proRepo = new ProfissionalRepository(),
		banco = new Database(),
	) {
		this.#repo = repo;
		this.#log = log;
		this.#proRepo = proRepo;
		this.#banco = banco;
	}

	async cadastrarEVincular(req, res) {
		let banco = this.#banco;
		try {
			const {
				usu_email,
				usu_senha,
				usu_perfil,
				pro_nome,
				pro_cpf,
				pro_telefone,
				pro_especialidade,
			} = req.body;

			const usuarioEntity = new UsuarioEntity(0, usu_email, usu_senha, usu_perfil);
			if (!usuarioEntity.validar()) {
				return res.status(400).json({ msg: "Informe dados validos ao usuario" });
			}

			const usuario = await banco.ExecutaTransacao(async () => {
				const usuario = await this.#repo.gravar(usuarioEntity);

				if (!usuario) {
					throw new Error("Não foi possivel cadastrar o usuario");
				}

				const profissionalEntity = new ProfissionalEntity(
					0,
					pro_nome,
					pro_cpf,
					pro_telefone,
					pro_especialidade,
					usuario,
				);
				if (!profissionalEntity.validar()) {
					throw new Error("Informe dados validos ao profissional");
				}

				const profissional = await this.#proRepo.gravar(profissionalEntity);

				if (!profissional) {
					throw new Error("Não foi possivel cadastrar o profissional");
				}

				return usuario;
			});

			await this.#log.gerarLog(
				req.usuarioLogado?.usu_id,
				"CRIAR",
				"USUARIO | PROFISSIONAL",
				usuario,
				"Novo usuario e profissional cadastrado",
			);

			return res
				.status(201)
				.json({ msg: "Profissional e seu usuario foram cadastrado com sucesso" });
		} catch (error) {
			console.log(error);
			if (error.code === "ER_DUP_ENTRY") {
				return res.status(409).json({ msg: "Email ou CPF já cadastrado no sistema." });
			}
			if (error.statusCode) {
				return res.status(error.statusCode).json({
					msg: error.message,
				});
			}

			return res.status(500).json({ msg: "Erro interno no servidor" });
		}
	}

	async cadastrar(req, res) {
		try {
			const body = req.body;

			const entidade = new UsuarioEntity(0, body.usu_email, body.usu_senha, body.usu_perfil);

			if (!entidade.validar()) {
				return res.status(400).json({ msg: "Parâmetros incorretos ou faltando." });
			}

			const usuario = await this.#repo.gravar(entidade);

			if (!usuario) {
				return res.status(500).json({ msg: "Não foi possivel cadastrar o usuario" });
			}
			await this.#log.gerarLog(
				req.usuarioLogado?.usu_id,
				"CRIAR",
				"USUARIO",
				usuario,
				"Novo usuario cadastrado",
			);

			return res.status(201).json({ msg: "Usuário cadastrado com sucesso" });
		} catch (error) {
			console.log(error);
			if (error.code === "ER_DUP_ENTRY") {
				return res.status(409).json({ msg: "Já existe um usuário cadastrado com este e-mail." });
			}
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
			const lista = await this.#repo.listar();
			return res.status(200).json(lista);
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
			const item = await this.#repo.obter(id);
			if (!item) return res.status(404).json({ msg: "Registro não encontrado" });

			return res.status(200).json(item);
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

	async validar(req, res) {
		try {
			const { email, senha } = req.body;
			const user = await this.#repo.validarAcesso(email, senha);
			if (!user) return res.status(404).json({ msg: "Registro não encontrado" });

			return res.status(200).json(user);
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
			const senhaValida = body.usu_senha === undefined
				|| body.usu_senha === null
				|| typeof body.usu_senha === "string";
			const emailValido = typeof body.usu_email === "string" && body.usu_email.includes("@");
			const perfilValido = typeof body.usu_perfil === "string" && body.usu_perfil.length > 0;
			if (!body.usu_id || !emailValido || !perfilValido || !senhaValida) {
				return res.status(400).json({ msg: "Dados inválidos para atualização." });
			}

			const entidade = new UsuarioEntity(
				body.usu_id,
				body.usu_email,
				body.usu_senha || "",
				body.usu_perfil,
			);

			//Pegamos o ID do registro que queremos alterar
			const usuarioEncontrado = await this.#repo.obter(body.usu_id);
			if (!usuarioEncontrado) {
				return res.status(404).json({ msg: "Usuario não encontrado" });
			}

			const usuario = await this.#repo.atualizar(entidade);

			if (!usuario) {
				return res.status(500).json({ msg: "Não foi possivel atualizar os dados do usuario" });
			}

			await this.#log.gerarLog(
				req.usuarioLogado?.usu_id,
				"ATUALIZAR",
				"USUARIO",
				usuarioEncontrado.usu_id, // ID do registro
				"Dados do usuario foi atualizados",
			);

			return res.status(200).json({ msg: "Usuário atualizado com sucesso" });
		} catch (error) {
			console.log(error);
			if (error.code === "ER_DUP_ENTRY") {
				return res.status(409).json({ msg: "Já existe outro usuário com este e-mail." });
			}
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

			if (req.usuarioLogado?.usu_id && id == req.usuarioLogado.usu_id) {
				return res.status(400).json({ msg: "Não pode se auto-excluir" });
			}

			const excluido = await this.#repo.excluir(id);

			if (!excluido) return res.status(404).json({ msg: "Registro não encontrado" });

			await this.#log.gerarLog(
				req.usuarioLogado?.usu_id,
				"EXCLUIR",
				"USUARIO",
				id, // ID do registro
				"Usuario deletado",
			);

			return res.status(200).json({ msg: "Registro deletado" });
		} catch (error) {
			console.log(error);
			if (error.code === "ER_ROW_IS_REFERENCED_2" || error.code === "ER_ROW_IS_REFERENCED") {
				return res.status(409).json({ msg: "Não é possível excluir o usuário pois ele está vinculado a um profissional." });
			}
			if (error.statusCode) {
				return res.status(error.statusCode).json({
					msg: error.message,
				});
			}

			return res.status(500).json({ msg: "Erro interno no servidor" });
		}
	}
}
