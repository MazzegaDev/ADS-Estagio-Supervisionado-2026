"use client";
import Link from "next/link";
import { ArrowLeft, Save, PencilOff, Pen } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast, Toaster } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";
import { router } from "next/client";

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
		<div className="h-full w-full p-6">
			<Toaster position="top-right" reverseOrder={false} />

			<div className="flex h-full w-full flex-col overflow-hidden rounded-lg bg-white shadow-md">
				{/* Cabeçalho */}
				<div className="flex items-center gap-4 bg-gray-600 px-6 py-5">
					{/* Voltar */}
					<Link
						href="/adm/insumos"
						className="
                  flex h-9 w-9
                  items-center justify-center
                  rounded-md
                  text-gray-200
                  transition
                  hover:bg-gray-500
                  hover:text-white
               "
					>
						<ArrowLeft size={20} />
					</Link>

					{/* Título + Botão */}
					<div className="flex flex-1 items-center justify-between">
						{/* Título */}
						<div>
							<h1 className="text-xl font-semibold text-white">Cadastrar insumo</h1>
						</div>

						{/* Botão */}
						<button
							type="submit"
							className="
										flex
										items-center
										justify-center
										gap-2
										rounded-md
										bg-green-500
										px-6
										py-3
										text-sm
										font-medium
										text-white
										transition
										hover:bg-green-600
									"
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
					<form className="flex flex-1 flex-col p-8">
						<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
							{/* Nome */}
							<div className="flex flex-col gap-2">
								<label htmlFor="nome" className="text-sm font-medium text-gray-700">
									Nome do insumo
								</label>
								<input
									id="nome"
									name="nome"
									type="text"
									ref={nomeRef}
									placeholder="Digite o nome do insumo"
									className=" w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:ring-1 focus:ring-green-500 "
								/>
							</div>
							{/* Quantidade */}
							<div className="flex flex-col gap-2">
								<label htmlFor="quantidade" className="text-sm font-medium text-gray-700">
									Quantidade
								</label>
								<input
									id="quantidade"
									name="quantidade"
									type="text"
									ref={quantidadeRef}
									min="0"
									placeholder="Digite a quantidade"
									className=" w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:ring-1 focus:ring-green-500 "
								/>
							</div>
						</div>
						{/* Área inferior */}
						<div className="mt-auto flex justify-end border-t border-gray-200 pt-6"></div>
					</form>
				</div>
			</div>
		</div>
	);
}
