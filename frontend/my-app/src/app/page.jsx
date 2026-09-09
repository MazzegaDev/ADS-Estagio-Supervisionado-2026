"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LockKeyhole, Mail, Stethoscope } from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import { apiClient } from "../../utils/apiClient";

export default function Home() {
	const router = useRouter();
	const [email, setEmail] = useState("");
	const [senha, setSenha] = useState("");
	const [mostrarSenha, setMostrarSenha] = useState(false);
	const [enviando, setEnviando] = useState(false);

	async function entrar(event) {
		event.preventDefault();

		if (!email.trim() || !senha) {
			toast.error("Informe seu e-mail e sua senha");
			return;
		}

		setEnviando(true);
		const response = await apiClient.post("/auth/", {
			email: email.trim(),
			senha,
		});

		if (response) {
			toast.success("Login realizado com sucesso");
			router.replace("/adm");
		} else {
			setEnviando(false);
		}
	}

	return (
		<div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#fff8f7] px-5 py-10 text-[#514743] sm:px-8">
			<Toaster position="top-right" />
			<div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-[#f3d6d2]/60 blur-3xl" />
			<div className="pointer-events-none absolute -bottom-40 -right-24 h-96 w-96 rounded-full bg-[#fefae0]/90 blur-3xl" />

			<main className="relative grid w-full max-w-5xl overflow-hidden rounded-2xl border border-[#eadbd7] bg-white shadow-[0_24px_70px_rgba(81,71,67,0.12)] lg:grid-cols-[0.9fr_1.1fr]">
				<section className="hidden flex-col justify-between bg-[#ffe3dc] p-10 lg:flex xl:p-14">
					<div>
						<div className="mb-10 flex items-center gap-3">
							<div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#fff8f7] text-[#b89555]">
								<Stethoscope size={27} strokeWidth={1.8} />
							</div>
							<div>
								<p className="text-xl font-semibold text-[#b89555]">Clínica Pro</p>
								<p className="text-xs font-medium tracking-[0.25em] text-[#514743]">SAGE</p>
							</div>
						</div>
						<p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#b89555]">
							Gestão clínica
						</p>
						<h1 className="max-w-sm text-4xl font-semibold leading-tight text-[#514743] xl:text-5xl">
							Cuidado que começa com organização.
						</h1>
					</div>
					<p className="max-w-xs text-sm leading-6 text-[#776763]">
						Acesse seu ambiente de trabalho e acompanhe a rotina da clínica com mais clareza.
					</p>
				</section>

				<section className="p-7 sm:p-10 lg:p-14">
					<div className="mb-9 flex items-center gap-3 lg:hidden">
						<div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ffe3dc] text-[#b89555]">
							<Stethoscope size={25} strokeWidth={1.8} />
						</div>
						<div>
							<p className="text-lg font-semibold text-[#b89555]">Clínica Pro</p>
							<p className="text-[10px] font-medium tracking-[0.25em] text-[#514743]">
								SAGE
							</p>
						</div>
					</div>

					<div className="mb-8">
						<p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-[#b89555]">
							Bem-vindo de volta
						</p>
						<h2 className="text-3xl font-semibold text-[#514743]">Entrar na sua conta</h2>
						<p className="mt-2 text-sm leading-6 text-[#8a7773]">
							Use suas credenciais para acessar o sistema.
						</p>
					</div>

					<form className="space-y-5" onSubmit={entrar}>
						<div className="space-y-2">
							<label htmlFor="email" className="text-sm font-semibold text-[#514743]">
								E-mail
							</label>
							<div className="relative">
								<Mail
									className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b89555]"
									size={18}
								/>
								<input
									id="email"
									name="email"
									type="email"
									autoComplete="email"
									value={email}
									onChange={(event) => setEmail(event.target.value)}
									placeholder="seu@email.com"
									className="h-12 w-full rounded-lg border border-[#eadbd7] bg-[#fff8f7] pl-11 pr-4 text-sm outline-none transition placeholder:text-[#b49da1] focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20"
								/>
							</div>
						</div>

						<div className="space-y-2">
							<label htmlFor="senha" className="text-sm font-semibold text-[#514743]">
								Senha
							</label>
							<div className="relative">
								<LockKeyhole
									className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b89555]"
									size={18}
								/>
								<input
									id="senha"
									name="senha"
									type={mostrarSenha ? "text" : "password"}
									autoComplete="current-password"
									value={senha}
									onChange={(event) => setSenha(event.target.value)}
									placeholder="Digite sua senha"
									className="h-12 w-full rounded-lg border border-[#eadbd7] bg-[#fff8f7] pl-11 pr-12 text-sm outline-none transition placeholder:text-[#b49da1] focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20"
								/>
								<button
									type="button"
									onClick={() => setMostrarSenha(!mostrarSenha)}
									aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
									className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-[#8a7773] transition hover:bg-[#f3d6d2] hover:text-[#514743]"
								>
									{mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
								</button>
							</div>
						</div>

						<button
							type="submit"
							disabled={enviando}
							className="flex h-12 w-full items-center justify-center rounded-lg bg-[#b9827d] px-4 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] disabled:cursor-not-allowed disabled:opacity-60"
						>
							{enviando ? "Entrando..." : "Entrar"}
						</button>
					</form>
				</section>
			</main>
		</div>
	);
}
