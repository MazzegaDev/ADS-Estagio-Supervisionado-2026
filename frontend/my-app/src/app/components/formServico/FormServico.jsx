"use client";

import Link from "next/link";
import { ArrowLeft, Save, PencilOff } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast, Toaster } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";

export default function FormServico({ servico }) {
	const [alterar, setAlterar] = useState(false);
	const router = useRouter();
	const nomeRef = useRef(null);
	const duracaoRef = useRef(null);
	const valorRef = useRef(null);

	useEffect(() => {
		if (servico) {
			nomeRef.current.value = servico.serv_nome;
			duracaoRef.current.value = servico.serv_duracao;
			valorRef.current.value = servico.serv_valor;
			setAlterar(true);
		}
	}, [servico]);

	function obterDados() {
		return {
			serv_nome: nomeRef.current.value.trim(),
			serv_duracao: duracaoRef.current.value,
			serv_valor: Number(valorRef.current.value),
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
				toast.success(response.msg);
				nomeRef.current.value = "";
				duracaoRef.current.value = "";
				valorRef.current.value = "";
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
				router.replace("/adm/servicos");
				toast.success(response.msg);
			}
		} catch (error) {
			console.log("Erro ao alterar o serviço", error);
		}
	}

	return (
		<div className="h-full w-full p-4 sm:p-6">
			<Toaster position="top-right" reverseOrder={false} />

			<div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
				<div className="flex flex-col gap-4 bg-gray-700 px-4 py-4 sm:flex-row sm:items-center sm:px-6">
					<Link
						href="/adm/servicos"
						aria-label="Voltar para serviços"
						className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 text-gray-200 transition hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-green-300"
					>
						<ArrowLeft size={20} />
					</Link>

					<div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
						<div>
							<p className="text-xs font-medium uppercase tracking-wider text-gray-300">
								Catálogo de serviços
							</p>
							<h1 className="mt-1 text-xl font-semibold text-white">
								{alterar ? "Alterar serviço" : "Cadastrar serviço"}
							</h1>
						</div>

						<button
							type="submit"
							form="form-servico"
							className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-300 focus:ring-offset-2 sm:w-auto"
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
								<label htmlFor="nome" className="text-sm font-semibold text-gray-700">
									Nome do serviço
								</label>
								<input
									id="nome"
									name="nome"
									type="text"
									ref={nomeRef}
									placeholder="Digite o nome do serviço"
									className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 shadow-sm outline-none transition hover:border-gray-300 hover:bg-white placeholder:text-gray-400 focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
								/>
							</div>

							<div className="flex flex-col gap-2">
								<label htmlFor="duracao" className="text-sm font-semibold text-gray-700">
									Duração média
								</label>
								<input
									id="duracao"
									name="duracao"
									type="time"
									ref={duracaoRef}
									step="60"
									className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 shadow-sm outline-none transition hover:border-gray-300 hover:bg-white placeholder:text-gray-400 focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
								/>
							</div>

							<div className="flex flex-col gap-2">
								<label htmlFor="valor" className="text-sm font-semibold text-gray-700">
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
									className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 shadow-sm outline-none transition hover:border-gray-300 hover:bg-white placeholder:text-gray-400 focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
								/>
							</div>
						</div>

						<div className="mt-8 flex justify-end border-t border-gray-100 pt-6" />
					</form>
				</div>
			</div>
		</div>
	);
}
