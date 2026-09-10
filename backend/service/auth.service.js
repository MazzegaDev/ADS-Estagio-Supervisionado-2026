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

		const token = this.#middleware.gerarToken(
			usuarioCompleto.usu_id.usu_id,
			usuarioCompleto.usu_id.usu_nome,
			usuarioCompleto.usu_id.usu_email,
			usuarioCompleto.usu_id.usu_perfil,
			usuarioCompleto.pro_nome,
		);

		return token;
	}
}
