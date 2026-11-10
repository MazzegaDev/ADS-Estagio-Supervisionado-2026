import AppError from "../exceptions/appError.js";
import UsuarioRepository from "../repositories/usuario.repository.js";
import AuthMiddleware from "../middleware/auth.middleware.js";

export default class AuthController {
	#userRepo;
	#middleware;
	constructor(userRepo = new UsuarioRepository(), middleware = new AuthMiddleware()) {
		this.#userRepo = userRepo;
		this.#middleware = middleware;
	}

	#opcoesCookie() {
		return {
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "lax",
		};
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

			if (!usuarioCompleto) {
				const usuarioToken = this.#middleware.gerarToken(
					validado.usu_id,
					validado.usu_email,
					validado.usu_perfil,
					"Usuario",
				);

				res.cookie("token", usuarioToken, this.#opcoesCookie());

				return res.status(200).json(usuarioToken);
			}

			const usuarioToken = this.#middleware.gerarToken(
				validado.usu_id,
				validado.usu_email,
				validado.usu_perfil,
				usuarioCompleto.pro_nome,
				usuarioCompleto.pro_id,
			);

			res.cookie("token", usuarioToken, this.#opcoesCookie());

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

	async logout(req, res) {
		try {
			res.clearCookie("token", this.#opcoesCookie());
			return res.status(200).json({ msg: "Sessão encerrada com sucesso." });
		} catch (error) {
			console.log("Erro ao efetuar logout:", error);
			return res.status(500).json({ msg: "Não foi possível encerrar a sessão." });
		}
	}
}
