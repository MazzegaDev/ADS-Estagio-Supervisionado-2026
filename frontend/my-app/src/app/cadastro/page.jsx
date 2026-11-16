"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
	ArrowLeft,
	Eye,
	EyeOff,
	IdCard,
	LockKeyhole,
	Mail,
	Phone,
	Save,
	User,
} from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import { apiClient } from "../../../utils/apiClient";
import {
	formatarCPF,
	formatarTelefone,
	obterDigitos,
	validarCPF,
	validarEmail,
	validarTelefone,
} from "../../../utils/cadastroValidation.mjs";
import styles from "../components/cadastroForm.module.css";

export default function CadastroPage() {
	const [email, setEmail] = useState("");
	const [senha, setSenha] = useState("");
	const [confirmacao, setConfirmacao] = useState("");
	const [nome, setNome] = useState("");
	const [cpf, setCpf] = useState("");
	const [telefone, setTelefone] = useState("");
	const [mostrarSenha, setMostrarSenha] = useState(false);
	const [enviando, setEnviando] = useState(false);
	const [sucesso, setSucesso] = useState(false);
	const [erros, setErros] = useState({});
	const refs = {
		nome: useRef(null),
		cpf: useRef(null),
		telefone: useRef(null),
		email: useRef(null),
		senha: useRef(null),
		confirmacao: useRef(null),
	};

	function obterErros() {
		const novosErros = {};
		if (!nome.trim()) novosErros.nome = "Informe seu nome completo.";
		if (!validarCPF(cpf)) novosErros.cpf = "Informe um CPF válido.";
		if (!validarTelefone(telefone)) {
			novosErros.telefone = "Informe um telefone com 10 ou 11 dígitos.";
		}
		if (!validarEmail(email)) novosErros.email = "Informe um e-mail válido.";
		if (senha.length < 6) novosErros.senha = "A senha deve ter pelo menos 6 caracteres.";
		if (new TextEncoder().encode(senha).length > 72) {
			novosErros.senha = "A senha deve ter no máximo 72 bytes.";
		}
		if (senha !== confirmacao) novosErros.confirmacao = "As senhas não conferem.";
		return novosErros;
	}

	function validarCampo(campo) {
		let mensagem = "";
		if (campo === "nome" && !nome.trim()) mensagem = "Informe seu nome completo.";
		if (campo === "cpf" && !validarCPF(cpf)) mensagem = "Informe um CPF válido.";
		if (campo === "telefone" && !validarTelefone(telefone)) {
			mensagem = "Informe um telefone com 10 ou 11 dígitos.";
		}
		if (campo === "email" && !validarEmail(email)) mensagem = "Informe um e-mail válido.";
		if (campo === "senha" && senha.length < 6) {
			mensagem = "A senha deve ter pelo menos 6 caracteres.";
		}
		if (campo === "senha" && new TextEncoder().encode(senha).length > 72) {
			mensagem = "A senha deve ter no máximo 72 bytes.";
		}
		if (campo === "confirmacao" && senha !== confirmacao) {
			mensagem = "As senhas não conferem.";
		}
		setErros((atuais) => ({ ...atuais, [campo]: mensagem }));
	}

	async function cadastrar(event) {
		event.preventDefault();
		if (enviando) return;

		const novosErros = obterErros();
		setErros(novosErros);
		const primeiroCampoComErro = Object.keys(refs).find((campo) => novosErros[campo]);
		if (primeiroCampoComErro) {
			refs[primeiroCampoComErro].current?.focus();
			return;
		}

		setEnviando(true);
		try {
			const response = await apiClient.post("/auth/cadastro", {
				email: email.trim(),
				senha,
				nome: nome.trim(),
				cpf: obterDigitos(cpf),
				telefone,
			});
			if (response) {
				setSucesso(true);
				toast.success(response.msg || "Conta de paciente criada.");
			}
		} catch (error) {
			console.error("Não foi possível criar a conta:", error);
			toast.error(error.message || "Não foi possível criar a conta.");
		} finally {
			setEnviando(false);
		}
	}

	return (
		<div className="flex min-h-screen items-center justify-center bg-[#fff8f7] px-5 py-10 text-[#514743] sm:px-8">
			<Toaster position="top-right" />
			<main className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#eadbd7] bg-white shadow-[0_24px_70px_rgba(81,71,67,0.12)]">
				<div className="flex items-center gap-4 bg-[#fefae0] px-6 py-5 sm:px-10">
					<Link
						href="/"
						aria-label="Voltar para o login"
						className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#d8a6a1] hover:bg-white/50"
					>
						<ArrowLeft size={20} />
					</Link>
					<div>
						<h1 className="text-xl font-semibold">Criar conta</h1>
						<p className="mt-1 text-sm text-[#8a7773]">
							Cadastre-se como paciente da clínica.
						</p>
					</div>
				</div>

				{sucesso ? (
					<div className="space-y-4 p-6 sm:p-10">
						<p className="text-sm leading-6 text-[#514743]">
							Sua conta de paciente foi criada. O sistema administrativo é reservado à equipe da clínica.
						</p>
						<Link
							href="/"
							className="flex h-12 w-full items-center justify-center rounded-lg bg-[#b9827d] px-4 text-sm font-semibold text-white transition hover:bg-[#a66f6b]"
						>
							Voltar para entrar
						</Link>
					</div>
				) : (
					<form noValidate onSubmit={cadastrar} className="space-y-5 p-6 sm:p-10">
						<div className="space-y-2">
							<label htmlFor="cadastro-nome" className="text-sm font-semibold">
								Nome completo
							</label>
							<div className="relative">
								<User className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b89555]" size={18} />
								<input
									id="cadastro-nome"
									ref={refs.nome}
									type="text"
									value={nome}
									onChange={(event) => setNome(event.target.value)}
									maxLength={100}
									onBlur={() => validarCampo("nome")}
									placeholder="Ex.: Maria Silva"
									aria-invalid={Boolean(erros.nome)}
									aria-describedby={erros.nome ? "cadastro-nome-erro" : undefined}
									className={`h-12 w-full rounded-lg border border-[#eadbd7] bg-[#fff8f7] pl-11 pr-4 text-sm outline-none focus:border-[#b9827d] ${erros.nome ? styles.invalidField : ""}`}
								/>
							</div>
							{erros.nome && <span id="cadastro-nome-erro" className={styles.fieldError}>{erros.nome}</span>}
						</div>

						<div className="grid gap-5 sm:grid-cols-2">
							<div className="space-y-2">
								<label htmlFor="cadastro-cpf" className="text-sm font-semibold">CPF</label>
								<div className="relative">
									<IdCard className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b89555]" size={18} />
									<input
										id="cadastro-cpf"
										ref={refs.cpf}
										type="text"
										value={cpf}
										onChange={(event) => setCpf(formatarCPF(event.target.value))}
										onBlur={() => validarCampo("cpf")}
										inputMode="numeric"
										maxLength={14}
										placeholder="000.000.000-00"
										aria-invalid={Boolean(erros.cpf)}
										aria-describedby={erros.cpf ? "cadastro-cpf-erro" : undefined}
										className={`h-12 w-full rounded-lg border border-[#eadbd7] bg-[#fff8f7] pl-11 pr-4 text-sm outline-none focus:border-[#b9827d] ${styles.numericInput} ${erros.cpf ? styles.invalidField : ""}`}
									/>
								</div>
								{erros.cpf && <span id="cadastro-cpf-erro" className={styles.fieldError}>{erros.cpf}</span>}
							</div>

							<div className="space-y-2">
								<label htmlFor="cadastro-telefone" className="text-sm font-semibold">Telefone</label>
								<div className="relative">
									<Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b89555]" size={18} />
									<input
										id="cadastro-telefone"
										ref={refs.telefone}
										type="tel"
										value={telefone}
										onChange={(event) => setTelefone(formatarTelefone(event.target.value))}
										onBlur={() => validarCampo("telefone")}
										inputMode="numeric"
										maxLength={15}
										placeholder="(18) 99999-9999"
										aria-invalid={Boolean(erros.telefone)}
										aria-describedby={erros.telefone ? "cadastro-telefone-erro" : undefined}
										className={`h-12 w-full rounded-lg border border-[#eadbd7] bg-[#fff8f7] pl-11 pr-4 text-sm outline-none focus:border-[#b9827d] ${styles.numericInput} ${erros.telefone ? styles.invalidField : ""}`}
									/>
								</div>
								{erros.telefone && <span id="cadastro-telefone-erro" className={styles.fieldError}>{erros.telefone}</span>}
							</div>
						</div>

						<div className="space-y-2">
							<label htmlFor="cadastro-email" className="text-sm font-semibold">E-mail</label>
							<div className="relative">
								<Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b89555]" size={18} />
								<input
									id="cadastro-email"
									ref={refs.email}
									type="email"
									value={email}
									onChange={(event) => setEmail(event.target.value)}
									maxLength={100}
									onBlur={() => validarCampo("email")}
									placeholder="seu@email.com"
									aria-invalid={Boolean(erros.email)}
									aria-describedby={erros.email ? "cadastro-email-erro" : undefined}
									className={`h-12 w-full rounded-lg border border-[#eadbd7] bg-[#fff8f7] pl-11 pr-4 text-sm outline-none focus:border-[#b9827d] ${erros.email ? styles.invalidField : ""}`}
								/>
							</div>
							{erros.email && <span id="cadastro-email-erro" className={styles.fieldError}>{erros.email}</span>}
						</div>

						<div className="grid gap-5 sm:grid-cols-2">
							<div className="space-y-2">
								<label htmlFor="cadastro-senha" className="text-sm font-semibold">Senha</label>
								<div className="relative">
									<LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b89555]" size={18} />
									<input
										id="cadastro-senha"
										ref={refs.senha}
										type={mostrarSenha ? "text" : "password"}
										value={senha}
										onChange={(event) => setSenha(event.target.value)}
										onBlur={() => validarCampo("senha")}
										autoComplete="new-password"
										placeholder="Mínimo de 6 caracteres"
										aria-invalid={Boolean(erros.senha)}
										aria-describedby={erros.senha ? "cadastro-senha-erro" : undefined}
										className={`h-12 w-full rounded-lg border border-[#eadbd7] bg-[#fff8f7] pl-11 pr-12 text-sm outline-none focus:border-[#b9827d] ${erros.senha ? styles.invalidField : ""}`}
									/>
									<button
										type="button"
										onClick={() => setMostrarSenha((mostrar) => !mostrar)}
										aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
										className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-[#8a7773] hover:bg-[#f3d6d2]"
									>
										{mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
									</button>
								</div>
								{erros.senha && <span id="cadastro-senha-erro" className={styles.fieldError}>{erros.senha}</span>}
							</div>

							<div className="space-y-2">
								<label htmlFor="cadastro-confirmacao" className="text-sm font-semibold">Confirmar senha</label>
								<input
									id="cadastro-confirmacao"
									ref={refs.confirmacao}
									type="password"
									value={confirmacao}
									onChange={(event) => setConfirmacao(event.target.value)}
									onBlur={() => validarCampo("confirmacao")}
									autoComplete="new-password"
									placeholder="Repita a senha"
									aria-invalid={Boolean(erros.confirmacao)}
									aria-describedby={erros.confirmacao ? "cadastro-confirmacao-erro" : undefined}
									className={`h-12 w-full rounded-lg border border-[#eadbd7] bg-[#fff8f7] px-4 text-sm outline-none focus:border-[#b9827d] ${erros.confirmacao ? styles.invalidField : ""}`}
								/>
								{erros.confirmacao && <span id="cadastro-confirmacao-erro" className={styles.fieldError}>{erros.confirmacao}</span>}
							</div>
						</div>

						<button
							type="submit"
							disabled={enviando}
							className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 text-sm font-semibold text-white transition hover:bg-[#a66f6b] disabled:cursor-not-allowed disabled:opacity-60"
						>
							<Save size={17} />
							{enviando ? "Criando conta..." : "Criar conta"}
						</button>
					</form>
				)}
			</main>
		</div>
	);
}
