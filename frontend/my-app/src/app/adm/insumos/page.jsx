"use client";

import Link from "next/link";

import { useEffect, useState } from "react";
import { apiClient } from "../../../../utils/apiClient";
import toast, { Toaster } from "react-hot-toast";

import { PackageOpen, Pencil, Trash2, SquarePlus } from "lucide-react";

export default function InsumoPage() {
	const [insumo, setInsumo] = useState([]);

	useEffect(() => {
		getInsumo();
	}, []);

	//Buscar insumos
	async function getInsumo() {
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
			<div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
				{/* Cabeçalho */}
				<div className="flex flex-col gap-3 bg-gray-700 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
					<div>
						<p className="text-xs font-medium uppercase tracking-wider text-gray-300">
							Estoque
						</p>
						<h1 className="mt-1 text-lg font-semibold text-white">Gerenciar insumos</h1>
					</div>

					<Link
						href="/adm/insumos/cadastrar"
						className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-300 focus:ring-offset-2 sm:w-auto"
					>
						<SquarePlus size={19} />
						Cadastrar insumo
					</Link>
				</div>
				<div className="overflow-x-auto">
					<Toaster position="top-right" reverseOrder={false} />

					{!insumo?.length ? (
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-600">
								<PackageOpen size={24} strokeWidth={1.8} />
							</div>
							<h2 className="mt-4 text-sm font-semibold text-gray-800">
								Nenhum insumo cadastrado
							</h2>
							<p className="mt-1 text-sm text-gray-500">
								Cadastre um insumo para acompanhar o estoque.
							</p>
						</div>
					) : (
						<table className="min-w-full divide-y divide-gray-200">
							<thead className="bg-gray-50">
								<tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500">
									<th scope="col" className="whitespace-nowrap px-5 py-3.5">
										ID
									</th>

									<th scope="col" className="px-5 py-3.5">
										Nome
									</th>

									<th scope="col" className="px-5 py-3.5">
										Quantidade
									</th>

									<th scope="col" className="px-5 py-3.5 text-center">
										Ações
									</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-gray-100">
								{insumo.map((obj) => (
									<tr
										className="text-sm transition-colors hover:bg-green-50/40"
										key={obj.ins_id}
									>
										<td className="px-5 py-4 text-gray-500">{obj.ins_id}</td>

										<td className="px-5 py-4 font-medium text-gray-800">
											{obj.ins_nome}
										</td>

										<td className="px-5 py-4">
											<span className="inline-flex min-w-10 justify-center rounded-md bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
												{obj.ins_quantidade}
											</span>
										</td>

										<td className="px-5 py-4">
											<div className="flex justify-center gap-3">
												<Link
													href={`/adm/insumos/alterar/${obj.ins_id}`}
													aria-label={`Editar insumo ${obj.ins_nome}`}
													title="Editar insumo"
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200"
												>
													<Pencil size={17} />
												</Link>

												<button
													aria-label={`Excluir insumo ${obj.ins_nome}`}
													title="Excluir insumo"
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-200"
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
