import AppError from "../exceptions/appError.js";
import UsuarioRepository from "../repositories/usuario.repository.js";
import AuthMiddleware from "../middleware/auth.middleware.js";

export default class AuthService {
	#userRepo;
	#middleware;
	constructor() {
		this.#userRepo = new UsuarioRepository();
		this.#middleware = new AuthMiddleware();
	}

	async login(data) {
		const { email, senha } = data;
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
			throw new AppError("Usuário não possui um profissional relacionado", 403);
		}

		const token = this.#middleware.gerarToken(
			validado.usu_id,
			usuarioCompleto.pro_nome,
			validado.usu_email,
			validado.usu_perfil,
			usuarioCompleto.pro_nome,
			usuarioCompleto.pro_id,
		);

		return token;
	}
}
