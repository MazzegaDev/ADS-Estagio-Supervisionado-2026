import UsuarioRepository from "../repositories/usuario.repository.js";
import UsuarioEntity from "../entities/usuario.entity.js";
import LogRepository from "../repositories/log.repository.js";
import AppError from "../exceptions/appError.js";

export default class UsuarioController {
	#repo;
	#logRepo;
	constructor() {
		this.#repo = new UsuarioRepository();
		this.#logRepo = new LogRepository();
	}

	async gerarLog(usu_id, log_acao, log_modulo, log_registro, log_descricao) {
		if (!log_acao?.trim() || !log_modulo?.trim() || !log_descricao?.trim()) {
			throw new AppError("Informe dados validos ao gerador de log!", 400);
		}

		const usuario = new UsuarioEntity(usu_id);
		console.log(usuario);

		const log = await this.#logRepo.gerarLog(
			usuario.usu_id,
			log_acao,
			log_modulo,
			log_registro,
			log_descricao,
		);

		if (!log) {
			throw new AppError("Não foi possivel gerar o log!", 500);
		}

		return log;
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

			await this.gerarLog(
				req.usuarioLogado.usu_id,
				"CADASTRO",
				"TABELA_USUARIO",
				usuario,
				"Novo usuario cadastrado",
			);

			return res.status(201).json({ msg: "Usuário cadastrado com sucesso" });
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
			const entidade = new UsuarioEntity(
				body.usu_id,
				body.usu_email,
				body.usu_senha,
				body.usu_perfil,
			);

			if (!entidade.validar() || !body.usu_id) {
				return res.status(400).json({ msg: "Dados inválidos para atualização." });
			}

			//Pegamos o ID do registro que queremos alterar
			const usuarioEncontrado = await this.#repo.obter(body.usu_id);
			if (!usuarioEncontrado) {
				return res.status(404).json({ msg: "Usuario não encontrado" });
			}

			const usuario = await this.#repo.atualizar(entidade);

			if (!usuario) {
				return res.status(500).json({ msg: "Não foi possivel atualizar os dados do usuario" });
			}

			await this.gerarLog(
				req.usuarioLogado.usu_id,
				"ATUALIZAÇÃO",
				"TABELA_USUARIO",
				usuarioEncontrado.usu_id, // ID do registro
				"Dados do usuario foi atualizados",
			);

			return res.status(200).json({ msg: "Usuário atualizado com sucesso" });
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

			const excluido = await this.#repo.excluir(id);
			if (!excluido) return res.status(404).json({ msg: "Registro não encontrado" });

			await this.gerarLog(
				req.usuarioLogado.usu_id,
				"DELECAO",
				"TABELA_USUARIO",
				id, // ID do registro
				"Usuario deletado",
			);

			return res.status(200).json({ msg: "Registro deletado" });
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
