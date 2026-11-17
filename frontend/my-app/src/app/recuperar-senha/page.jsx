"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Mail, Send } from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";

export default function RecuperarSenhaPage() {
	const [email, setEmail] = useState("");
	const [enviando, setEnviando] = useState(false);
	const [sucesso, setSucesso] = useState(false);

	async function enviar(event) {
		event.preventDefault();
		if (!email.trim()) {
			toast.error("Informe seu e-mail.");
			return;
		}
		setEnviando(true);
		try {
			const response = await apiClient.post("/auth/recuperar-senha", { email: email.trim() });
			if (response) {
				setSucesso(true);
			}
		} finally {
			setEnviando(false);
		}
	}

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
						<h1 className="text-xl font-semibold">Recuperar senha</h1>
						<p className="mt-1 text-sm text-[#8a7773]">
							Enviaremos as instruções para o seu e-mail.
						</p>
					</div>
				</div>

				{sucesso ? (
					<div className="space-y-4 p-6 sm:p-10">
						<p className="text-sm leading-6 text-[#514743]">
							Se este e-mail estiver cadastrado, você receberá as instruções para redefinir sua senha em breve. Verifique sua caixa de entrada e a pasta de spam.
						</p>
						<Link
							href="/"
							className="flex h-12 w-full items-center justify-center rounded-lg bg-[#b9827d] px-4 text-sm font-semibold text-white transition hover:bg-[#a66f6b]"
						>
							Voltar para o login
						</Link>
					</div>
				) : (
					<form onSubmit={enviar} className="space-y-5 p-6 sm:p-10">
						<div className="space-y-2">
							<label htmlFor="email" className="text-sm font-semibold">
								E-mail cadastrado
							</label>
							<div className="relative">
								<Mail
									className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b89555]"
									size={18}
								/>
								<input
									id="email"
									type="email"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									placeholder="seu@email.com"
									autoComplete="email"
									className="h-12 w-full rounded-lg border border-[#eadbd7] bg-[#fff8f7] pl-11 pr-4 text-sm outline-none transition placeholder:text-[#b49da1] focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20"
								/>
							</div>
						</div>

						<button
							type="submit"
							disabled={enviando}
							className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 text-sm font-semibold text-white transition hover:bg-[#a66f6b] disabled:cursor-not-allowed disabled:opacity-60"
						>
							<Send size={17} />
							{enviando ? "Enviando..." : "Enviar instruções"}
						</button>

						<div className="text-center text-sm text-[#8a7773]">
							<Link href="/" className="font-semibold text-[#b05f58] hover:text-[#8b5f5b]">
								Voltar para o login
							</Link>
						</div>
					</form>
				)}
			</main>
		</div>
	);
}
