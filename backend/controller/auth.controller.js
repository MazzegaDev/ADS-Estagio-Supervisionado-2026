import AppError from "../exceptions/appError.js";
import AuthService from "../service/auth.service.js";

export default class AuthController {
	#auth;
	constructor() {
		this.#auth = new AuthService();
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

			const usuarioToken = await this.#auth.login(body);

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
			const usuario = await this.#auth.cadastrar(req.body);
			return res.status(201).json({ msg: "Usuário cadastrado com sucesso", usuario });
		} catch (error) {
			console.log(error);
			return res.status(error.statusCode || 500).json({
				msg: error.message || "Não foi possível cadastrar o usuário",
			});
		}
	}
}
