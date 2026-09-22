"use client";

import { Activity, Pencil, SquarePlus, Trash2, Eye } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { apiClient } from "../../../../utils/apiClient";
import toast, { Toaster } from "react-hot-toast";

export default function TratamentoPage() {
	const [tratamentos, setTratamentos] = useState([]);

	useEffect(() => {
		getTratamentos();
	}, []);
	console.log(tratamentos)
	async function getTratamentos() {
		try {
			const response = await apiClient.get("/tratamento");
			if (response && Array.isArray(response)) {
				// Group by tra_id.tra_id to avoid duplicates if backend returns multiple services per treatment
				const uniqueTratamentos = [];
				const map = new Map();
				for (const item of response) {
					const id = item?.tra_id?.tra_id || item?.tra_id || item?.id;
					if (id) {
						if (!map.has(id)) {
							map.set(id, true);
							uniqueTratamentos.push(item);
						}
					}
				}
				setTratamentos(uniqueTratamentos.length > 0 ? uniqueTratamentos : response);
			} else if (response) {
				setTratamentos(response);
			}
		} catch (erro) {
			console.log("Erro ao buscar tratamentos", erro);
		}
	}

	async function deletarTratamento(id) {
		try {
			const response = await apiClient.delete(`/tratamento/${id}`);
			if (response?.msg) {
				await getTratamentos();
				toast.success(response.msg);
			}
		} catch (error) {
			console.log("Erro ao deletar", error);
		}
	}

	return (
		<div className="w-full">
			<Toaster position="top-right" reverseOrder={false} />
			<div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<div className="bg-[#f3e1de] px-5 py-4">
					<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
						<h1 className="mt-1 text-lg font-semibold text-[#514743]">
							Gerenciar Tratamentos
						</h1>
						<Link
							href="/adm/tratamentos/cadastrar"
							className="flex items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b]"
						>
							<SquarePlus size={19} /> Cadastrar tratamento
						</Link>
					</div>
				</div>

				<div className="overflow-x-auto">
					{!tratamentos.length ? (
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b89555]">
								<Activity size={24} strokeWidth={1.8} />
							</div>
							<h2 className="mt-4 text-sm font-semibold text-[#514743]">
								Nenhum tratamento cadastrado
							</h2>
						</div>
					) : (
						<table className="min-w-full divide-y divide-[#eadbd7]">
							<thead className="bg-[#fcefed]">
								<tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-[#514743]">
									<th className="px-5 py-3.5">ID</th>
									<th className="px-5 py-3.5">Nome do Pacote</th>
									<th className="px-5 py-3.5">Paciente</th>
									<th className="px-5 py-3.5">Sessões</th>
									<th className="px-5 py-3.5">Valor Total</th>
									<th className="px-5 py-3.5 text-center">Ações</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-[#eadbd7]">
								{tratamentos.map((obj) => (
									<tr
										className="bg-white text-sm transition-colors hover:bg-[#fcf0ee]"
										key={obj.tra_id?.tra_id || obj.tra_id || obj.id || Math.random()}
									>
										<td className="px-5 py-4 text-[#8b7b76]">
											{obj.tra_id?.tra_id || obj.tra_id || obj.id}
										</td>
										<td className="px-5 py-4 font-medium text-[#514743]">
											{obj.tra_id?.tra_nome || obj.tra_nome || obj.nome}
										</td>
										<td className="px-5 py-4 text-[#8b7b76]">
											{obj.tra_id?.pac_id?.pac_nome || obj.pac_nome || "-"}
										</td>
										<td className="px-5 py-4 text-[#8b7b76]">
											{obj.tra_id?.tra_quantidadeSessoes || obj.tra_quantidadeSessoes || obj.quantidadeSessoes}
										</td>
										<td className="px-5 py-4 text-[#8b7b76]">
											{(obj.tra_id?.tra_valorTotal != null || obj.tra_valorTotal != null)
												? `R$ ${Number(obj.tra_id?.tra_valorTotal || obj.tra_valorTotal).toFixed(2).replace(".", ",")}`
												: "-"}
										</td>
										<td className="px-5 py-4">
											<div className="flex justify-center gap-3">
												<Link
													href={`/adm/tratamentos/${obj.tra_id?.tra_id}`}
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#b9827d] hover:bg-[#fcf0ee] hover:text-[#b9827d]"
												>
													<Eye size={17} />
												</Link>
												{/* <Link
													href={`/adm/tratamentos/alterar/${obj.tra_id?.tra_id || obj.tra_id || obj.id}`}
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#d8a6a1] hover:bg-[#fcf0ee]"
												>
													<Pencil size={17} />
												</Link> */}
												<button
													type="button"
													onClick={() =>
														deletarTratamento(obj.tra_id?.tra_id || obj.tra_id || obj.id)
													}
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#e5b8b0] hover:bg-[#fcf0ee] hover:text-[#b05f58]"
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
