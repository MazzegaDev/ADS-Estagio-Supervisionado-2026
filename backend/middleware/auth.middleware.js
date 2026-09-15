import jwt from "jsonwebtoken";
import UsuarioRepository from "../repositories/usuario.repository.js";

export default class AuthMiddleware {
	#userRepo;
	constructor() {
		this.#userRepo = new UsuarioRepository();
	}

	gerarToken(id, nome, email, perfil, nomeProfissional, idProfissional) {
		const JWT = jwt.sign(
			{
				id,
				nome,
				email,
				perfil,
				nomeProfissional,
				idProfissional,
			},
			process.env.SECRET,
			{ expiresIn: "1h" },
		);

		return JWT;
	}

	validarToken = async (req, res, next) => {
		if (!req.cookies.token) {
			return res.status(401).json({ msg: "Token não encontrado" });
		}
		let token = req.cookies.token;
		try {
			let payload = jwt.verify(token, process.env.SECRET);

			let usuario = await this.#userRepo.obterComRelacionamento(payload.id);
			// Alteração: todos os perfis autenticados podem acessar as rotas.
			// Antes, além do token, o usuário precisava estar vinculado a um profissional.
			if (!usuario) {
				usuario = await this.#userRepo.obter(payload.id);
			}

			if (!usuario) {
				return res.status(401).json({ msg: "Usuario não encontrado" });
			}

			// A checagem abaixo era usada antes para permitir somente ADM.
			// Ela foi removida para que Profissional, Recepcionista e outros perfis
			// também possam consultar e alterar as áreas administrativas.
			// if (usuario.usu_id.usu_perfil.toUpperCase() != "ADM") {
			// 	return res.status(403).json({ msg: "Usuario sem permissão" });
			// }

			req.usuarioLogado = usuario;
			next();
		} catch (error) {
			console.log(error);
			return res.status(401).json({ msg: "Token invalido" });
		}
	};
}
