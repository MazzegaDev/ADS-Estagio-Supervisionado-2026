import AppError from "../exceptions/appError.js";
import UsuarioRepository from "../repositories/usuario.repository.js";
import PacienteRepository from "../repositories/paciente.repository.js";
import AuthMiddleware from "../middleware/auth.middleware.js";
import Database from "../database/db.js";
import PacienteEntity from "../entities/paciente.entity.js";
import {
	formatarTelefone,
	obterDigitos,
	validarCPF,
} from "../utils/cadastroPublico.validation.js";
import { randomBytes } from "node:crypto";
import { hashPasswordBcrypt } from "../utils/password.js";
import { enviarEmailRedefinicaoSenha } from "../utils/email.js";

export default class AuthController {
	#userRepo;
	#middleware;
	#pacienteRepo;
	#banco;

	constructor(
		userRepo = new UsuarioRepository(),
		middleware = new AuthMiddleware(),
		pacienteRepo = new PacienteRepository(),
		banco = new Database(),
	) {
		this.#userRepo = userRepo;
		this.#middleware = middleware;
		this.#pacienteRepo = pacienteRepo;
		this.#banco = banco;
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
			if (validado.usu_perfil?.toUpperCase() === "PACIENTE") {
				throw new AppError("Contas de paciente não têm acesso ao sistema interno.", 403);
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
			if (error.statusCode) {
				return res.status(error.statusCode).json({
					msg: error.message,
				});
			}

			console.log(error);
			return res.status(500).json({ msg: "Erro interno no servidor" });
		}
	}

	async cadastrarPublico(req, res) {
		try {
			const body = req.body || {};
			const email = typeof body.email === "string" ? body.email.trim() : "";
			const senha = typeof body.senha === "string" ? body.senha : "";
			const nome = typeof body.nome === "string" ? body.nome.trim() : "";
			const cpf = typeof body.cpf === "string" ? obterDigitos(body.cpf) : "";
			const telefoneDigitos = typeof body.telefone === "string"
				? obterDigitos(body.telefone)
				: "";
			const telefone = formatarTelefone(telefoneDigitos);
			const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

			if (
				!emailValido
				|| email.length > 100
				|| !nome
				|| nome.length > 100
				|| !validarCPF(cpf)
				|| !telefone
				|| Buffer.byteLength(senha) < 6
				|| Buffer.byteLength(senha) > 72
			) {
				return res.status(400).json({ msg: "Informe dados válidos para criar a conta." });
			}

			if (await this.#userRepo.obterPorEmail(email)) {
				return res.status(409).json({ msg: "Já existe uma conta cadastrada com este e-mail." });
			}

			await this.#banco.ExecutaTransacao(async () => {
				const usuarioId = await this.#userRepo.gravarCadastroPublico(email, senha);
				if (!usuarioId) throw new Error("Não foi possível criar a conta.");
				await this.#pacienteRepo.gravar(
					new PacienteEntity(0, nome, cpf, null, telefone, null),
				);
			});

			return res.status(201).json({
				msg: "Conta de paciente criada. O sistema atual é destinado à equipe da clínica.",
			});
		} catch (error) {
			if (error.code === "ER_DUP_ENTRY") {
				return res.status(409).json({ msg: "O e-mail ou CPF informado já está cadastrado." });
			}
			console.error("Erro ao criar conta pública", error?.code || error?.name || "Error");
			return res.status(500).json({ msg: "Não foi possível criar a conta." });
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

	async solicitarResetSenha(req, res) {
		try {
			const email = typeof req.body?.email === "string" ? req.body.email.trim() : "";
			const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
			if (!email || !emailRegex.test(email)) {
				return res.status(400).json({ msg: "Informe um e-mail válido." });
			}

			const usuario = await this.#userRepo.obterPorEmail(email);
			const msgGenerica = "Se este e-mail estiver cadastrado, você receberá as instruções em breve.";
			if (!usuario) {
				return res.status(200).json({ msg: msgGenerica });
			}

			const token = randomBytes(32).toString("hex");
			const expiracao = new Date(Date.now() + 60 * 60 * 1000);

			await this.#userRepo.gravarTokenReset(usuario.usu_id, token, expiracao);
			await enviarEmailRedefinicaoSenha(email, token);

			return res.status(200).json({ msg: msgGenerica });
		} catch (error) {
			console.error("Erro ao solicitar reset de senha:", error?.code || error?.name || "Error");
			return res.status(500).json({ msg: "Não foi possível processar a solicitação." });
		}
	}

	async redefinirSenha(req, res) {
		try {
			const token = typeof req.body?.token === "string" ? req.body.token.trim() : "";
			const senha = typeof req.body?.senha === "string" ? req.body.senha : "";

			if (!token || !senha || Buffer.byteLength(senha) < 6 || Buffer.byteLength(senha) > 72) {
				return res.status(400).json({ msg: "Token ou senha inválidos." });
			}

			const idUsuario = await this.#userRepo.consumirTokenReset(token);
			if (!idUsuario) {
				return res.status(400).json({ msg: "Link inválido ou expirado." });
			}

			const senhaHash = await hashPasswordBcrypt(senha);
			await this.#banco.ExecutaComandoNonQuery(
				"UPDATE usuario SET senha = ? WHERE id = ?",
				[senhaHash, idUsuario],
			);

			return res.status(200).json({ msg: "Senha redefinida com sucesso." });
		} catch (error) {
			console.error("Erro ao redefinir senha:", error?.code || error?.name || "Error");
			return res.status(500).json({ msg: "Não foi possível redefinir a senha." });
		}
	}
}
