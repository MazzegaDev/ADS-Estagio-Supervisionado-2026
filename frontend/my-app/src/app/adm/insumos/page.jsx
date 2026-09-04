"use client";

import Link from "next/link";

import { useEffect, useState } from "react";
import { apiClient, ApiClient } from "../../../../utils/apiClient";
import toast, { Toaster } from "react-hot-toast";

import { Pencil, Trash2, SquarePlus } from "lucide-react";

export default function InsumoPage() {
	const [insumo, setInsumo] = useState([]);

	useEffect(() => {
		getInsumo();
	}, []);
	console.log(insumo);

	//Buscar insumos
	async function getInsumo() {
		console.log("Chamou insumo");
		try {
			const response = await apiClient.get("/insumo");
			if (response) {
				setInsumo(response);
			}
		} catch (error) {
			console.log("Erro ao buscar insumos", error);
		}
	}

	//Deletar Insumo
	async function deletarInsumo(id) {
		try {
			const response = await apiClient.delete(`/insumo/${id}`);
			if (response.msg) {
				getInsumo();

				toast.success(response.msg);
			}
		} catch (error) {
			console.log("Erro ao deletar o insumo", error);
		}
	}

	return (
		<div className="w-full">
			<div className="overflow-hidden rounded-lg bg-white shadow-md">
				{/* Cabeçalho */}
				<div className="flex items-center justify-between bg-gray-600 px-5 py-4">
					<div>
						<h1 className="text-lg font-semibold text-white">Gerenciar insumos</h1>
					</div>

					<Link
						href={"/adm/insumos/cadastrar"}
						className="
            rounded-md
            bg-green-500
            px-4
            py-2
            gap-2
            text-sm
            font-medium
            text-white
            transition
            hover:bg-green-600
            flex
            items-center
            justify-center
            "
					>
						<SquarePlus></SquarePlus>
						Cadastrar insumo
					</Link>
				</div>
				<div className="overflow-x-auto">
					<Toaster position="top-right" reverseOrder={false} />

					{!insumo?.length > 0 ? (
						<h1 className="px-5 py-3 text-center text-black">Nenhum insumo foi cadastrado</h1>
					) : (
						<table className="min-w-full">
							<thead className="bg-gray-300">
								<tr className="border-b border-gray-200 text-left text-xs font-semibold uppercase text-gray-500">
									<th className="px-5 py-3">ID</th>

									<th className="px-5 py-3">Nome</th>

									<th className="px-5 py-3">Quantidade</th>

									<th className="px-5 py-3 text-center">Ações</th>
								</tr>
							</thead>
							<tbody>
								{insumo.map((obj, index) => (
									<tr
										className="border-b border-gray-100 text-sm transition hover:bg-gray-100"
										key={index}
									>
										<td className="px-5 py-4 text-gray-500">{obj.ins_id}</td>

										<td className="px-5 py-4 font-medium text-gray-800">
											{obj.ins_nome}
										</td>

										<td className="px-5 py-4 text-gray-600">{obj.ins_quantidade}</td>

										<td className="px-5 py-4">
											<div className="flex justify-center gap-3">
												<Link
													href={`/adm/insumos/alterar/${obj.ins_id}`}
													className="text-gray-500 transition hover:text-blue-500"
												>
													<Pencil size={17} />
												</Link>

												<button
													className="text-gray-500 transition hover:text-red-500"
													onClick={() => deletarInsumo(obj.ins_id)}
												>
													<Trash2 size={17} />
												</button>
											</div>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					)}
				</div>
			</div>
		</div>
	);
}
