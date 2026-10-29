"use client";

import Link from "next/link";
import { ArrowLeft, Save, PencilOff } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast, Toaster } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";

function formatarDuracao(duracao) {
	if (!duracao) return "";
	const partes = String(duracao).split(":");
	if (partes.length >= 2) {
		const horas = partes[0].padStart(2, "0");
		const minutos = partes[1].padStart(2, "0");
		return `${horas}:${minutos}`;
	}
	return String(duracao);
}

export default function FormServico({ servico }) {
	const [alterar, setAlterar] = useState(false);
	const router = useRouter();
	const nomeRef = useRef(null);
	const duracaoRef = useRef(null);
	const valorRef = useRef(null);

	useEffect(() => {
		if (servico) {
			if (nomeRef.current) nomeRef.current.value = servico.serv_nome || "";
			if (duracaoRef.current) duracaoRef.current.value = formatarDuracao(servico.serv_duracao);
			if (valorRef.current) valorRef.current.value = servico.serv_valor ?? "";
			setAlterar(true);
		}
	}, [servico]);

	function obterDados() {
		const valorStr = String(valorRef.current?.value || "").replace(",", ".");
		return {
			serv_nome: nomeRef.current?.value?.trim() || "",
			serv_duracao: formatarDuracao(duracaoRef.current?.value || ""),
			serv_valor: Number(valorStr),
		};
	}

	function validarDados({ serv_nome, serv_duracao, serv_valor }) {
		if (
			!serv_nome ||
			!/^\d{2}:[0-5]\d$/.test(serv_duracao) ||
			!Number.isFinite(serv_valor) ||
			serv_valor <= 0
		) {
			toast.error("Preencha todos os campos corretamente");
			return false;
		}

		return true;
	}

	async function cadastrarServico(event) {
		event.preventDefault();
		const servicoObj = obterDados();

		if (!validarDados(servicoObj)) return;

		try {
			const response = await apiClient.post("/servico", servicoObj);

			if (response) {
				toast.success(response.msg || "Serviço cadastrado");
				router.replace("/adm/servicos");
			}
		} catch (error) {
			console.log("Erro ao cadastrar o serviço", error);
		}
	}

	async function alterarServico(event) {
		event.preventDefault();
		const servicoObj = { serv_id: servico.serv_id, ...obterDados() };

		if (!validarDados(servicoObj)) return;

		try {
			const response = await apiClient.put("/servico", servicoObj);

			if (response) {
				toast.success(response.msg || "Dados do serviço atualizado");
				router.replace("/adm/servicos");
			}
		} catch (error) {
			console.log("Erro ao alterar o serviço", error);
		}
	}

	return (
		<div className="h-full w-full p-4 sm:p-6">
			<Toaster position="top-right" reverseOrder={false} />

			<div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<div className="flex flex-col gap-4 bg-[#fefae0] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
					<Link
						href="/adm/servicos"
						aria-label="Voltar para serviços"
						className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#d8a6a1] text-[#514743] transition hover:bg-white/40 hover:text-[#b89555] focus:outline-none focus:ring-2 focus:ring-[#c9a45c]"
					>
						<ArrowLeft size={20} />
					</Link>

					<div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
						<div>
							<h1 className="mt-1 text-xl font-semibold text-[#514743]">
								{alterar ? "Alterar serviço" : "Cadastrar serviço"}
							</h1>
						</div>

						<button
							type="submit"
							form="form-servico"
							className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] sm:w-auto"
						>
							{alterar ? (
								<>
									<PencilOff size={18} />
									Alterar serviço
								</>
							) : (
								<>
									<Save size={18} />
									Cadastrar serviço
								</>
							)}
						</button>
					</div>
				</div>

				<div className="flex flex-1 flex-col">
					<form
						id="form-servico"
						className="flex flex-1 flex-col p-5 sm:p-8"
						onSubmit={alterar ? alterarServico : cadastrarServico}
					>
						<div className="grid grid-cols-1 gap-5 md:grid-cols-3">
							<div className="flex flex-col gap-2 md:col-span-1">
								<label htmlFor="nome" className="text-sm font-semibold text-[#514743]">
									Nome do serviço
								</label>
								<input
									id="nome"
									name="nome"
									type="text"
									ref={nomeRef}
									placeholder="Digite o nome do serviço"
									className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] shadow-sm outline-none transition hover:border-[#d8a6a1] hover:bg-white placeholder:text-[#b49da1] focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20"
								/>
							</div>

							<div className="flex flex-col gap-2">
								<label htmlFor="duracao" className="text-sm font-semibold text-[#514743]">
									Duração média
								</label>
								<div className="relative">
									<input
										id="duracao"
										name="duracao"
										type="time"
										ref={duracaoRef}
										step="60"
										pattern="[0-9]{2}:[0-5][0-9]"
										title="Use o formato HH:MM, por exemplo 00:45"
										className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 pr-12 text-sm text-[#514743] shadow-sm outline-none transition hover:border-[#d8a6a1] hover:bg-white placeholder:text-[#b49da1] focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20"
									/>
									<span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8b7b76]">
										HH:MM
									</span>
								</div>
								<p className="text-[11px] text-[#8b7b76]">
									Formato: horas e minutos (ex.: 00:45)
								</p>
							</div>

							<div className="flex flex-col gap-2">
								<label htmlFor="valor" className="text-sm font-semibold text-[#514743]">
									Valor
								</label>
								<input
									id="valor"
									name="valor"
									type="number"
									ref={valorRef}
									min="0.01"
									step="0.01"
									placeholder="Digite o valor"
									className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] shadow-sm outline-none transition hover:border-[#d8a6a1] hover:bg-white placeholder:text-[#b49da1] focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20"
								/>
							</div>
						</div>
					</form>
				</div>
			</div>
		</div>
	);
}
