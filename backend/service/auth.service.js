import AppError from "../exceptions/appError.js";
import UsuarioRepository from "../repositories/usuario.repository.js";
import AuthMiddleware from "../middleware/auth.middleware.js";
import UsuarioEntity from "../entities/usuario.entity.js";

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
		// Alteração: a existência de um profissional vinculado não é requisito para login.
		// Isso corrige o caso de um ADM cadastrado sem vínculo profissional.
		const nome = usuarioCompleto?.pro_nome || validado.usu_email;
		const idProfissional = usuarioCompleto?.pro_id || null;

		// Regra anterior, que causava a mensagem "não possui um profissional relacionado":
		// if (!usuarioCompleto) {
		// 	throw new AppError("Usuário não possui um profissional relacionado", 403);
		// }

		const token = this.#middleware.gerarToken(
			validado.usu_id,
			nome,
			validado.usu_email,
			validado.usu_perfil,
			nome,
			idProfissional,
		);

		return token;
	}

	async cadastrar(data) {
		const { email, senha } = data;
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

		await this.#userRepo.gravar(usuario);
		return { usu_email: usuario.usu_email };
	}
}
