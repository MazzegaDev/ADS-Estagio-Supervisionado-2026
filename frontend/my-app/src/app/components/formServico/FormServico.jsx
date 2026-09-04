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
		<div className="h-full w-full p-6">
			<Toaster position="top-right" reverseOrder={false} />

			<div className="flex h-full w-full flex-col overflow-hidden rounded-lg bg-white shadow-md">
				<div className="flex items-center gap-4 bg-gray-600 px-6 py-5">
					<Link
						href="/adm/servicos"
						className="flex h-9 w-9 items-center justify-center rounded-md text-gray-200 transition hover:bg-gray-500 hover:text-white"
					>
						<ArrowLeft size={20} />
					</Link>

					<div className="flex flex-1 items-center justify-between">
						<div>
							<h1 className="text-xl font-semibold text-white">
								{alterar ? "Alterar serviço" : "Cadastrar serviço"}
							</h1>
						</div>

						<button
							type="submit"
							form="form-servico"
							className="flex items-center justify-center gap-2 rounded-md bg-green-500 px-6 py-3 text-sm font-medium text-white transition hover:bg-green-600"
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
						className="flex flex-1 flex-col p-8"
						onSubmit={alterar ? alterarServico : cadastrarServico}
					>
						<div className="grid grid-cols-1 gap-6 md:grid-cols-3">
							<div className="flex flex-col gap-2 md:col-span-1">
								<label htmlFor="nome" className="text-sm font-medium text-gray-700">
									Nome do serviço
								</label>
								<input
									id="nome"
									name="nome"
									type="text"
									ref={nomeRef}
									placeholder="Digite o nome do serviço"
									className="w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:ring-1 focus:ring-green-500"
								/>
							</div>

							<div className="flex flex-col gap-2">
								<label htmlFor="duracao" className="text-sm font-medium text-gray-700">
									Duração média
								</label>
								<input
									id="duracao"
									name="duracao"
									type="time"
									ref={duracaoRef}
									step="60"
									className="w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:ring-1 focus:ring-green-500"
								/>
							</div>

							<div className="flex flex-col gap-2">
								<label htmlFor="valor" className="text-sm font-medium text-gray-700">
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
									className="w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:ring-1 focus:ring-green-500"
								/>
							</div>
						</div>

						<div className="mt-auto flex justify-end border-t border-gray-200 pt-6" />
					</form>
				</div>
			</div>
		</div>
	);
}
