import AppError from "../exceptions/appError.js";
import UsuarioRepository from "../repositories/usuario.repository.js";
import AuthMiddleware from "../middleware/auth.middleware.js";
import UsuarioEntity from "../entities/usuario.entity.js";
import ProfissionalRepository from "../repositories/profissional.repository.js";
import ProfissionalEntity from "../entities/profissional.entity.js";

export default class AuthController {
	#userRepo;
	#middleware;
	#proRepo;
	constructor() {
		this.#proRepo = new ProfissionalRepository();
		this.#userRepo = new UsuarioRepository();
		this.#middleware = new AuthMiddleware();
	}

	async usuarioLogado(req, res) {
		try {
			if (!req.usuarioLogado) {
				throw new AppError("Token não encontrado", 404);
			}
			return res.status(200).json(req.usuarioLogado);
		} catch (error) {
			console.log(error);
			return res.status(500).json({ msg: "Não foi possivel processar a requisição." });
		}
	}

	async login(req, res) {
		try {
			let body = req.body;

			const { email, senha } = body;
			if (!email || !senha) {
				throw new AppError("Informe dados validos", 400);
			}

			const validado = await this.#userRepo.validarAcesso(email, senha);

			if (!validado) {
				throw new AppError("Email ou senha não batem", 403);
			}

			//Pegar id pelo validado e procurar o completo
			const usuarioCompleto = await this.#userRepo.obterComRelacionamento(validado.usu_id);
			console.log(usuarioCompleto);

			if (!usuarioCompleto) {
				const usuarioToken = this.#middleware.gerarToken(
					validado.usu_id,
					validado.usu_email,
					validado.usu_perfil,
					"Usuario",
				);

				res.cookie(`token`, usuarioToken, {
					httpOnly: true,
				});

				return res.status(200).json(usuarioToken);
			}

			const usuarioToken = this.#middleware.gerarToken(
				validado.usu_id,
				validado.usu_email,
				validado.usu_perfil,
				usuarioCompleto.pro_nome,
				usuarioCompleto.pro_id,
			);

			res.cookie(`token`, usuarioToken, {
				httpOnly: true,
			});

			return res.status(200).json(usuarioToken);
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

	async cadastrar(req, res) {
		try {
			//Em prod removor os dados do proficionalm
			const { email, senha, nome, cpf, telefone, especialidade } = req.body;
			if (!email || !email.includes("@") || !senha) {
				throw new AppError("Informe um e-mail e uma senha válidos", 400);
			}

			const existente = await this.#userRepo.obterPorEmail(email.trim());
			if (existente) {
				throw new AppError("Este usuário já está cadastrado", 409);
			}

			const usuario = new UsuarioEntity(0, email.trim(), senha, "ADM");
			if (!usuario.validar()) {
				throw new AppError("Dados inválidos para cadastro", 400);
			}

			//Função para criar usuario e profissional DEVE SER EXCLUIDA EM PROD

			const usuarioId = await this.#userRepo.gravar(usuario);

			const profissionalEntity = new ProfissionalEntity(
				0,
				nome,
				cpf,
				telefone,
				especialidade,
				usuarioId,
			);

			if (!profissionalEntity.validar()) {
				return res.status(400).json({ msg: "Dados do profissional invalido" });
			}

			await this.#proRepo.gravar(profissionalEntity);

			return res.status(201).json({
				msg: "Usuário cadastrado com sucesso",
			});
		} catch (error) {
			console.log(error);
			return res.status(error.statusCode || 500).json({
				msg: error.message || "Não foi possível cadastrar o usuário",
			});
		}
	}

	async logout(req, res) {
		try {
			res.clearCookie("token", {
				httpOnly: true,
			});
			return res.status(200).json({ msg: "Sessão encerrada com sucesso." });
		} catch (error) {
			console.log("Erro ao efetuar logout:", error);
			return res.status(500).json({ msg: "Não foi possível encerrar a sessão." });
		}
	}
}
