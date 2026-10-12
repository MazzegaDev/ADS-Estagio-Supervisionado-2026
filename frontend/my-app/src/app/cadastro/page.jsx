"use client";

import Link from "next/link";
import {
	ArrowLeft,
	Eye,
	EyeOff,
	IdCard,
	LockKeyhole,
	Mail,
	Phone,
	Save,
	Stethoscope,
	User,
	UserPlus,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Toaster, toast } from "react-hot-toast";
import { apiClient } from "../../../utils/apiClient";

export default function CadastroPage() {
	const router = useRouter();
	const [email, setEmail] = useState("");
	const [senha, setSenha] = useState("");
	const [confirmacao, setConfirmacao] = useState("");
	const [nome, setNome] = useState("");
	const [cpf, setCpf] = useState("");
	const [telefone, setTelefone] = useState("");
	const [especialidade, setEspecialidade] = useState("");
	const [mostrarSenha, setMostrarSenha] = useState(false);
	const [enviando, setEnviando] = useState(false);

	async function cadastrar(event) {
		event.preventDefault();

		if (
			!email.trim() ||
			!senha ||
			!nome.trim() ||
			!cpf.trim() ||
			!telefone.trim() ||
			!especialidade.trim() ||
			senha !== confirmacao
		) {
			toast.error("Preencha os campos corretamente e confirme a senha");
			return;
		}

		setEnviando(true);
		try {
			const response = await apiClient.post("/auth/cadastro", {
				email: email.trim(),
				senha,
				nome: nome.trim(),
				cpf: cpf.trim(),
				telefone: telefone.trim(),
				especialidade: especialidade.trim(),
			});

			if (response) {
				toast.success(response.msg || "Usuário cadastrado!");
				sessionStorage.setItem("cadastroEmail", email.trim());
				sessionStorage.setItem("cadastroSenha", senha);
				router.replace("/");
			}
		} catch (error) {
			console.error("Não foi possível cadastrar o usuário:", error);
			toast.error("Não foi possível cadastrar o usuário");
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
						<h1 className="text-xl font-semibold">Criar usuário</h1>
						<p className="mt-1 text-sm text-[#8a7773]">
							Cadastre seus dados para acessar o sistema.
						</p>
					</div>
				</div>

				<form onSubmit={cadastrar} className="space-y-5 p-6 sm:p-10">
					<div className="border-b border-[#eadbd7] pb-4">
						<h2 className="text-base font-semibold text-[#514743]">Dados do profissional</h2>
						<p className="mt-1 text-sm text-[#8a7773]">
							Esses dados serão vinculados ao usuário cadastrado.
						</p>
					</div>

					<div className="space-y-2">
						<label htmlFor="cadastro-nome" className="text-sm font-semibold">
							Nome completo
						</label>
						<div className="relative">
							<User
								className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b89555]"
								size={18}
							/>
							<input
								id="cadastro-nome"
								type="text"
								value={nome}
								onChange={(event) => setNome(event.target.value)}
								placeholder="Nome do profissional"
								required
								className="h-12 w-full rounded-lg border border-[#eadbd7] bg-[#fff8f7] pl-11 pr-4 text-sm outline-none focus:border-[#b9827d]"
							/>
						</div>
					</div>

					<div className="grid gap-5 sm:grid-cols-2">
						<div className="space-y-2">
							<label htmlFor="cadastro-cpf" className="text-sm font-semibold">
								CPF
							</label>
							<div className="relative">
								<IdCard
									className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b89555]"
									size={18}
								/>
								<input
									id="cadastro-cpf"
									type="text"
									value={cpf}
									onChange={(event) => setCpf(event.target.value)}
									placeholder="CPF do profissional"
									required
									className="h-12 w-full rounded-lg border border-[#eadbd7] bg-[#fff8f7] pl-11 pr-4 text-sm outline-none focus:border-[#b9827d]"
								/>
							</div>
						</div>

						<div className="space-y-2">
							<label htmlFor="cadastro-telefone" className="text-sm font-semibold">
								Telefone
							</label>
							<div className="relative">
								<Phone
									className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b89555]"
									size={18}
								/>
								<input
									id="cadastro-telefone"
									type="tel"
									value={telefone}
									onChange={(event) => setTelefone(event.target.value)}
									placeholder="Telefone do profissional"
									required
									className="h-12 w-full rounded-lg border border-[#eadbd7] bg-[#fff8f7] pl-11 pr-4 text-sm outline-none focus:border-[#b9827d]"
								/>
							</div>
						</div>
					</div>

					<div className="space-y-2">
						<label htmlFor="cadastro-especialidade" className="text-sm font-semibold">
							Especialidade
						</label>
						<div className="relative">
							<Stethoscope
								className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b89555]"
								size={18}
							/>
							<input
								id="cadastro-especialidade"
								type="text"
								value={especialidade}
								onChange={(event) => setEspecialidade(event.target.value)}
								placeholder="Especialidade do profissional"
								required
								className="h-12 w-full rounded-lg border border-[#eadbd7] bg-[#fff8f7] pl-11 pr-4 text-sm outline-none focus:border-[#b9827d]"
							/>
						</div>
					</div>

					<div className="border-b border-[#eadbd7] pb-4 pt-2">
						<h2 className="text-base font-semibold text-[#514743]">Dados de acesso</h2>
					</div>

					<div className="space-y-2">
						<label htmlFor="cadastro-email" className="text-sm font-semibold">
							E-mail
						</label>
						<div className="relative">
							<Mail
								className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b89555]"
								size={18}
							/>
							<input
								id="cadastro-email"
								type="email"
								value={email}
								onChange={(event) => setEmail(event.target.value)}
								placeholder="seu@email.com"
								required
								className="h-12 w-full rounded-lg border border-[#eadbd7] bg-[#fff8f7] pl-11 pr-4 text-sm outline-none focus:border-[#b9827d]"
							/>
						</div>
					</div>

					<div className="space-y-2">
						<label htmlFor="cadastro-senha" className="text-sm font-semibold">
							Senha
						</label>
						<div className="relative">
							<LockKeyhole
								className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b89555]"
								size={18}
							/>
							<input
								id="cadastro-senha"
								type={mostrarSenha ? "text" : "password"}
								value={senha}
								onChange={(event) => setSenha(event.target.value)}
								placeholder="Digite sua senha"
								required
								minLength={6}
								className="h-12 w-full rounded-lg border border-[#eadbd7] bg-[#fff8f7] pl-11 pr-12 text-sm outline-none focus:border-[#b9827d]"
							/>
							<button
								type="button"
								onClick={() => setMostrarSenha(!mostrarSenha)}
								aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
								className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-[#8a7773] hover:bg-[#f3d6d2]"
							>
								{mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
							</button>
						</div>
					</div>

					<div className="space-y-2">
						<label htmlFor="confirmacao-senha" className="text-sm font-semibold">
							Confirmar senha
						</label>
						<input
							id="confirmacao-senha"
							type={mostrarSenha ? "text" : "password"}
							value={confirmacao}
							onChange={(event) => setConfirmacao(event.target.value)}
							placeholder="Repita sua senha"
							required
							minLength={6}
							className="h-12 w-full rounded-lg border border-[#eadbd7] bg-[#fff8f7] px-4 text-sm outline-none focus:border-[#b9827d]"
						/>
					</div>

					<button
						type="submit"
						disabled={enviando}
						className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 text-sm font-semibold text-white hover:bg-[#a66f6b] disabled:cursor-not-allowed disabled:opacity-60"
					>
						{enviando ? (
							"Cadastrando..."
						) : (
							<>
								<Save size={18} /> Cadastrar usuário
							</>
						)}
					</button>
					<Link
						href="/"
						className="flex items-center justify-center gap-2 text-sm font-semibold text-[#b05f58] hover:text-[#8b5f5b]"
					>
						<UserPlus size={16} /> Já tenho uma conta
					</Link>
				</form>
			</main>
		</div>
	);
}
