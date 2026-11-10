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

	validarToken = async (req, res, next) => {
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

				if (usuarioSemProfissional.usu_perfil.toUpperCase() != "ADM") {
					return res.status(403).json({ msg: "Usuario sem permissão" });
				}

				req.usuarioLogado = usuarioSemProfissional;
				console.log("id usuario atual " + req.usuarioLogado.usu_id);
				console.log("Usuario sem profissional");
				return next();
			}

			if (usuario.usu_id.usu_perfil.toUpperCase() != "ADM") {
				return res.status(403).json({ msg: "Usuario sem permissão" });
			}

			req.usuarioLogado = usuario;
			console.log("id usuario atual " + req.usuarioLogado.usu_id.usu_id);
			console.log("Profisional autal " + req.usuarioLogado.pro_nome);
			return next();
		} catch (error) {
			console.log(error);
			return res.status(401).json({ msg: "Token invalido" });
		}
	};
}
