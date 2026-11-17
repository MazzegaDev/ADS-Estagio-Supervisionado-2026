"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Save } from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";

function RedefinirSenhaForm() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const token = searchParams.get("token") || "";

	const [senha, setSenha] = useState("");
	const [confirmacao, setConfirmacao] = useState("");
	const [mostrarSenha, setMostrarSenha] = useState(false);
	const [enviando, setEnviando] = useState(false);
	const [sucesso, setSucesso] = useState(false);

	async function salvar(event) {
		event.preventDefault();

		if (!token) {
			toast.error("Link inválido ou expirado.");
			return;
		}
		if (senha.length < 6) {
			toast.error("A senha deve ter pelo menos 6 caracteres.");
			return;
		}
		if (new TextEncoder().encode(senha).length > 72) {
			toast.error("A senha deve ter no máximo 72 bytes.");
			return;
		}
		if (senha !== confirmacao) {
			toast.error("As senhas não conferem.");
			return;
		}

		setEnviando(true);
		try {
			const response = await apiClient.post("/auth/redefinir-senha", { token, senha });
			if (response) {
				setSucesso(true);
				toast.success("Senha redefinida com sucesso!");
				setTimeout(() => router.replace("/"), 2500);
			}
		} finally {
			setEnviando(false);
		}
	}

	if (!token) {
		return (
			<div className="space-y-4 p-6 sm:p-10">
				<p className="text-sm text-[#514743]">Link inválido ou expirado. Solicite um novo link de recuperação.</p>
				<Link
					href="/recuperar-senha"
					className="flex h-12 w-full items-center justify-center rounded-lg bg-[#b9827d] px-4 text-sm font-semibold text-white hover:bg-[#a66f6b]"
				>
					Solicitar novo link
				</Link>
			</div>
		);
	}

	return sucesso ? (
		<div className="space-y-4 p-6 sm:p-10">
			<p className="text-sm leading-6 text-[#514743]">
				Sua senha foi redefinida com sucesso! Você será redirecionado para o login em instantes.
			</p>
			<Link
				href="/"
				className="flex h-12 w-full items-center justify-center rounded-lg bg-[#b9827d] px-4 text-sm font-semibold text-white hover:bg-[#a66f6b]"
			>
				Ir para o login
			</Link>
		</div>
	) : (
		<form onSubmit={salvar} className="space-y-5 p-6 sm:p-10">
			<div className="space-y-2">
				<label htmlFor="nova-senha" className="text-sm font-semibold">
					Nova senha
				</label>
				<div className="relative">
					<LockKeyhole
						className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b89555]"
						size={18}
					/>
					<input
						id="nova-senha"
						type={mostrarSenha ? "text" : "password"}
						value={senha}
						onChange={(e) => setSenha(e.target.value)}
						autoComplete="new-password"
						placeholder="Mínimo de 6 caracteres"
						className="h-12 w-full rounded-lg border border-[#eadbd7] bg-[#fff8f7] pl-11 pr-12 text-sm outline-none transition placeholder:text-[#b49da1] focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20"
					/>
					<button
						type="button"
						onClick={() => setMostrarSenha((v) => !v)}
						aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
						className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-[#8a7773] hover:bg-[#f3d6d2]"
					>
						{mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
					</button>
				</div>
			</div>

			<div className="space-y-2">
				<label htmlFor="confirmar-senha" className="text-sm font-semibold">
					Confirmar nova senha
				</label>
				<input
					id="confirmar-senha"
					type="password"
					value={confirmacao}
					onChange={(e) => setConfirmacao(e.target.value)}
					autoComplete="new-password"
					placeholder="Repita a senha"
					className="h-12 w-full rounded-lg border border-[#eadbd7] bg-[#fff8f7] px-4 text-sm outline-none transition placeholder:text-[#b49da1] focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20"
				/>
			</div>

			<button
				type="submit"
				disabled={enviando}
				className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 text-sm font-semibold text-white transition hover:bg-[#a66f6b] disabled:cursor-not-allowed disabled:opacity-60"
			>
				<Save size={17} />
				{enviando ? "Salvando..." : "Salvar nova senha"}
			</button>

			<div className="text-center text-sm text-[#8a7773]">
				<Link href="/" className="font-semibold text-[#b05f58] hover:text-[#8b5f5b]">
					Voltar para o login
				</Link>
			</div>
		</form>
	);
}

export default function RedefinirSenhaPage() {
	return (
		<div className="flex min-h-screen items-center justify-center bg-[#fff8f7] px-5 py-10 text-[#514743] sm:px-8">
			<Toaster position="top-right" />
			<main className="w-full max-w-md overflow-hidden rounded-2xl border border-[#eadbd7] bg-white shadow-[0_24px_70px_rgba(81,71,67,0.12)]">
				<div className="flex items-center gap-4 bg-[#fefae0] px-6 py-5 sm:px-10">
					<Link
						href="/"
						aria-label="Voltar para o login"
						className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#d8a6a1] hover:bg-white/50"
					>
						<ArrowLeft size={20} />
					</Link>
					<div>
						<h1 className="text-xl font-semibold">Nova senha</h1>
						<p className="mt-1 text-sm text-[#8a7773]">
							Defina uma nova senha para sua conta.
						</p>
					</div>
				</div>
				<Suspense fallback={<div className="p-10 text-sm text-[#8a7773]">Carregando...</div>}>
					<RedefinirSenhaForm />
				</Suspense>
			</main>
		</div>
	);
}
