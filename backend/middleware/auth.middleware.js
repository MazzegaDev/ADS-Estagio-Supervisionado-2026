import jwt from "jsonwebtoken";
import UsuarioController from "../controller/usuario.controller.js";

export default class AuthMiddleware {
	#userCtrl;
	constructor() {
		this.#userCtrl = new UsuarioController();
	}

	gerarToken(id, nome, email, perfil) {
		const JWT = jwt.sign(
			{
				id,
				nome,
				email,
				perfil,
			},
			process.env.SECRET,
			{ expiresIn: "1h" },
		);

		return JWT;
	}

	async validarToken(req, res, next) {
		if (!req.cookies.token) {
			return res.status(404).json({ msg: "Token não encontrado" });
		}
		let token = req.cookies.token;
		try {
			let payload = jwt.verify(token, process.env.SECRET);

			let usuario = await this.#userCtrl.consultarPorId(payload.id);

			if (!usuario) {
				return res.status(404).json({ msg: "Usuario não encontrado" });
			}

			if (usuario.usu_perfil.toUpper() != "ADM") {
				return res.status(403).json({ msg: "Usuario sem permissão" });
			}

			req.usuarioLogado = usuario;
			next();
		} catch (error) {
			console.log(error);
			return res.status(404).json({ msg: "Token invalido" });
		}
	}
}
