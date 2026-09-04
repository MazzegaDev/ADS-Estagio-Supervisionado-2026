"use client";
import Link from "next/link";
import { ArrowLeft, Save, PencilOff } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast, Toaster } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";

export default function FormInsumo({ insumo }) {
	const [alterar, setAlterar] = useState(false);
	const router = useRouter();
	const nomeRef = useRef("");
	const quantidadeRef = useRef("");

	useEffect(() => {
		buscarInsumo();
	}, [insumo]);

	//Buscar o insumo caso seja um update
	function buscarInsumo() {
		if (insumo) {
			nomeRef.current.value = insumo.ins_nome;
			quantidadeRef.current.value = insumo.ins_quantidade;
			setAlterar(true);
		}
	}

	//Cadastrar
	async function cadastrarInsumo() {
		const ins_nome = nomeRef.current.value.trim();
		const ins_quantidade = parseInt(quantidadeRef.current.value);

		const insumoObj = { ins_nome, ins_quantidade };

		if (!ins_nome || !ins_quantidade) {
			toast.error("Preencha todos os campos corretamente");
			return;
		}

		try {
			const response = await apiClient.post("/insumo", insumoObj);

			if (response) {
				toast.success(response.msg);
				nomeRef.current.value = "";
				quantidadeRef.current.value = "";
			}
		} catch (error) {
			console.log(error);
		}
	}

	//Atualizar
	async function alterarInsumo() {
		const ins_id = insumo.ins_id;
		const ins_nome = nomeRef.current.value.trim();
		const ins_quantidade = parseInt(quantidadeRef.current.value);

		const insumoObj = { ins_id, ins_nome, ins_quantidade };

		if (!ins_nome || !ins_quantidade) {
			toast.error("Preencha todos os campos corretamente");
			return;
		}

		try {
			const response = await apiClient.put("/insumo", insumoObj);

			if (response) {
				router.replace("/adm/insumos");
				toast.success(response.msg);
				nomeRef.current.value = "";
				quantidadeRef.current.value = "";
			}
		} catch (error) {
			console.log(error);
		}
	}

	return (
		<div className="h-full w-full p-4 sm:p-6">
			<Toaster position="top-right" reverseOrder={false} />

			<div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
				{/* Cabeçalho */}
				<div className="flex flex-col gap-4 bg-gray-700 px-4 py-4 sm:flex-row sm:items-center sm:px-6">
					{/* Voltar */}
					<Link
						href="/adm/insumos"
						aria-label="Voltar para insumos"
						className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 text-gray-200 transition hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-green-300"
					>
						<ArrowLeft size={20} />
					</Link>

					{/* Título + Botão */}
					<div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
						{/* Título */}
						<div>
							<p className="text-xs font-medium uppercase tracking-wider text-gray-300">
								Cadastro de estoque
							</p>
							<h1 className="mt-1 text-xl font-semibold text-white">
								{alterar ? "Alterar insumo" : "Cadastrar insumo"}
							</h1>
						</div>

						{/* Botão */}
						<button
							type="submit"
							className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-300 focus:ring-offset-2 sm:w-auto"
							onClick={alterar ? alterarInsumo : cadastrarInsumo}
						>
							{alterar ? (
								<>
									<PencilOff size={18} />
									Alterar insumo
								</>
							) : (
								<>
									<Save size={18} />
									Cadastrar insumo
								</>
							)}
						</button>
					</div>
				</div>
				{/* Conteúdo */}
				<div className="flex flex-1 flex-col">
					<form className="flex flex-1 flex-col p-5 sm:p-8">
						<div className="grid grid-cols-1 gap-5 md:grid-cols-2">
							{/* Nome */}
							<div className="flex flex-col gap-2">
								<label htmlFor="nome" className="text-sm font-semibold text-gray-700">
									Nome do insumo
								</label>
								<input
									id="nome"
									name="nome"
									type="text"
									ref={nomeRef}
									placeholder="Digite o nome do insumo"
									className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 shadow-sm outline-none transition hover:border-gray-300 hover:bg-white placeholder:text-gray-400 focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
								/>
							</div>
							{/* Quantidade */}
							<div className="flex flex-col gap-2">
								<label htmlFor="quantidade" className="text-sm font-semibold text-gray-700">
									Quantidade
								</label>
								<input
									id="quantidade"
									name="quantidade"
									type="text"
									ref={quantidadeRef}
									min="0"
									placeholder="Digite a quantidade"
									className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 shadow-sm outline-none transition hover:border-gray-300 hover:bg-white placeholder:text-gray-400 focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
								/>
							</div>
						</div>
						{/* Área inferior */}
						<div className="mt-8 flex justify-end border-t border-gray-100 pt-6"></div>
					</form>
				</div>
			</div>
		</div>
	);
}
