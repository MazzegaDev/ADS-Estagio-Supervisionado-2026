"use client";

import Link from "next/link";
import { ArrowLeft, PencilOff, Save } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast, Toaster } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";

export default function FormMedicamento({ medicamento }) {
	const [alterar, setAlterar] = useState(false);
	const router = useRouter();
	const nomeRef = useRef(null);
	const principioAtivoRef = useRef(null);

	useEffect(() => {
		if (medicamento) {
			nomeRef.current.value = medicamento.med_nome || "";
			principioAtivoRef.current.value = medicamento.med_principioAtivo || "";
			setAlterar(true);
		}
	}, [medicamento]);

	function obterDados() {
		return {
			med_nome: nomeRef.current.value.trim(),
			med_principioAtivo: principioAtivoRef.current.value.trim(),
		};
	}

	function validarDados({ med_nome, med_principioAtivo }) {
		if (!med_nome || !med_principioAtivo) {
			toast.error("Preencha todos os campos corretamente");
			return false;
		}
		return true;
	}

	async function salvarMedicamento(event) {
		event.preventDefault();
		const dados = obterDados();
		if (!validarDados(dados)) return;

		try {
			const response = alterar
				? await apiClient.put("/medicamento", { med_id: medicamento.med_id, ...dados })
				: await apiClient.post("/medicamento", dados);

			if (response) {
				toast.success(response.msg);
				router.replace("/adm/medicamentos");
			}
		} catch (error) {
			console.log("Erro ao salvar o medicamento", error);
		}
	}

	return (
		<div className="h-full w-full p-4 sm:p-6">
			<Toaster position="top-right" reverseOrder={false} />
			<div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<div className="flex flex-col gap-4 bg-[#fefae0] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
					<Link
						href="/adm/medicamentos"
						aria-label="Voltar para medicamentos"
						className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#d8a6a1] text-[#514743] transition hover:bg-white/40 hover:text-[#b89555] focus:outline-none focus:ring-2 focus:ring-[#c9a45c]"
					>
						<ArrowLeft size={20} />
					</Link>
					<div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
						<h1 className="text-xl font-semibold text-[#514743]">
							{alterar ? "Alterar medicamento" : "Cadastrar medicamento"}
						</h1>
						<button
							type="submit"
							form="form-medicamento"
							className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] sm:w-auto"
						>
							{alterar ? <PencilOff size={18} /> : <Save size={18} />}
							{alterar ? "Alterar medicamento" : "Cadastrar medicamento"}
						</button>
					</div>
				</div>

				<form
					id="form-medicamento"
					onSubmit={salvarMedicamento}
					className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-8"
				>
					<div className="flex flex-col gap-2">
						<label htmlFor="nome-medicamento" className="text-sm font-semibold text-[#514743]">
							Nome do medicamento
						</label>
						<input
							id="nome-medicamento"
							type="text"
							ref={nomeRef}
							maxLength={100}
							placeholder="Digite o nome do medicamento"
							className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20"
						/>
					</div>
					<div className="flex flex-col gap-2">
						<label htmlFor="principio-ativo" className="text-sm font-semibold text-[#514743]">
							Princípio ativo
						</label>
						<input
							id="principio-ativo"
							type="text"
							ref={principioAtivoRef}
							maxLength={100}
							placeholder="Digite o princípio ativo"
							className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20"
						/>
					</div>
				</form>
			</div>
		</div>
	);
}
