import jwt from "jsonwebtoken";
import UsuarioRepository from "../repositories/usuario.repository.js";

export default class AuthMiddleware {
	#userRepo;
	constructor(userRepo = new UsuarioRepository()) {
		this.#userRepo = userRepo;
	}

	gerarToken(id, email, perfil, nomeProfissional, idProfissional) {
		const JWT = jwt.sign(
			{
				id,
				email,
				perfil,
				nomeProfissional,
				idProfissional,
			},
			process.env.SECRET,
			{ expiresIn: "5h" },
		);

		return JWT;
	}

	validarToken = (req, res, next) => this.#validarToken(req, res, next, false);

	validarAdmin = (req, res, next) => this.#validarToken(req, res, next, true);

	async #validarToken(req, res, next, apenasAdministrador) {
		if (!req.cookies.token) {
			return res.status(401).json({ msg: "Token não encontrado" });
		}
		let token = req.cookies.token;
		try {
			let payload = jwt.verify(token, process.env.SECRET);

			let usuario = await this.#userRepo.obterComRelacionamento(payload.id);

			if (!usuario) {
				const usuarioSemProfissional = await this.#userRepo.obter(payload.id);
				if (!usuarioSemProfissional) {
					return res.status(404).json({ msg: "Usuario não encontrado" });
				}

				if (usuarioSemProfissional.usu_perfil?.toUpperCase() === "PACIENTE") {
					return res.status(403).json({ msg: "Perfil sem acesso ao sistema interno" });
				}

				if (
					apenasAdministrador &&
					usuarioSemProfissional.usu_perfil?.toUpperCase() !== "ADM"
				) {
					return res.status(403).json({ msg: "Usuario sem permissão" });
				}

				req.usuarioLogado = usuarioSemProfissional;
				return next();
			}

			if (usuario.usu_id?.usu_perfil?.toUpperCase() === "PACIENTE") {
				return res.status(403).json({ msg: "Perfil sem acesso ao sistema interno" });
			}

			if (
				apenasAdministrador &&
				usuario.usu_id?.usu_perfil?.toUpperCase() !== "ADM"
			) {
				return res.status(403).json({ msg: "Usuario sem permissão" });
			}

			req.usuarioLogado = usuario;
			return next();
		} catch (error) {
			console.log(error);
			return res.status(401).json({ msg: "Token invalido" });
		}
	}
}
