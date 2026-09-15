"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiClient } from "../../../../utils/apiClient";
import toast, { Toaster } from "react-hot-toast";
import { Pill, Pencil, Search, SquarePlus, Trash2, X } from "lucide-react";

export default function MedicamentoPage() {
	const [medicamentos, setMedicamentos] = useState([]);
	const [busca, setBusca] = useState("");

	useEffect(() => {
		buscarMedicamentos();
	}, []);

	async function buscarMedicamentos() {
		try {
			const response = await apiClient.get("/medicamento");
			if (response) setMedicamentos(response);
		} catch (error) {
			console.log("Erro ao buscar medicamentos", error);
		}
	}

	async function deletarMedicamento(id) {
		try {
			const response = await apiClient.delete(`/medicamento/${id}`);
			if (response?.msg) {
				await buscarMedicamentos();
				toast.success(response.msg);
			}
		} catch (error) {
			console.log("Erro ao deletar o medicamento", error);
		}
	}

	const termo = busca.trim().toLowerCase();
	const medicamentosFiltrados = medicamentos.filter((medicamento) =>
		[medicamento.med_nome, medicamento.med_principioAtivo]
			.some((campo) => campo?.toLowerCase().includes(termo)),
	);

	return (
		<div className="w-full">
			<Toaster position="top-right" reverseOrder={false} />
			<div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<div className="flex flex-col gap-3 bg-[#f3e1de] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
					<h1 className="text-lg font-semibold text-[#514743]">Gerenciar medicamentos</h1>
					<Link
						href="/adm/medicamentos/cadastrar"
						className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] sm:w-auto"
					>
						<SquarePlus size={19} />
						Cadastrar medicamento
					</Link>
				</div>

				<div className="border-b border-[#eadbd7] bg-white px-5 py-4">
					<div className="relative w-full sm:max-w-md">
						<Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#b89555]" />
						<input
							value={busca}
							onChange={(event) => setBusca(event.target.value)}
							placeholder="Buscar medicamento"
							aria-label="Buscar medicamento"
							className="h-10 w-full rounded-lg border border-[#eadbd7] bg-white px-10 pr-10 text-sm text-[#514743] outline-none transition placeholder:text-[#b49da1] focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
						/>
						{busca && (
							<button
								type="button"
								onClick={() => setBusca("")}
								aria-label="Limpar busca"
								title="Limpar busca"
								className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[#b89555] hover:bg-[#fcf0ee]"
							>
								<X size={15} />
							</button>
						)}
					</div>
				</div>

				<div className="overflow-x-auto">
					{!medicamentos.length || !medicamentosFiltrados.length ? (
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b89555]">
								<Pill size={24} strokeWidth={1.8} />
							</div>
							<h2 className="mt-4 text-sm font-semibold text-[#514743]">
								{medicamentos.length ? "Nenhum medicamento encontrado" : "Nenhum medicamento cadastrado"}
							</h2>
						</div>
					) : (
						<table className="min-w-full divide-y divide-[#eadbd7]">
							<thead className="bg-[#fcefed]">
								<tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-[#514743]">
									<th scope="col" className="whitespace-nowrap px-5 py-3.5">ID</th>
									<th scope="col" className="px-5 py-3.5">Nome</th>
									<th scope="col" className="px-5 py-3.5">Princípio ativo</th>
									<th scope="col" className="px-5 py-3.5 text-center">Ações</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-[#eadbd7]">
								{medicamentosFiltrados.map((medicamento) => (
									<tr className="bg-white text-sm transition-colors hover:bg-[#fcf0ee]" key={medicamento.med_id}>
										<td className="px-5 py-4 text-[#8b7b76]">{medicamento.med_id}</td>
										<td className="px-5 py-4 font-medium text-[#514743]">{medicamento.med_nome}</td>
										<td className="px-5 py-4 text-[#514743]">{medicamento.med_principioAtivo}</td>
										<td className="px-5 py-4">
											<div className="flex justify-center gap-3">
												<Link
													href={`/adm/medicamentos/alterar/${medicamento.med_id}`}
													aria-label={`Editar medicamento ${medicamento.med_nome}`}
													title="Editar medicamento"
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] bg-white text-[#b89555] shadow-sm transition hover:border-[#d8a6a1] hover:bg-[#fcf0ee] hover:text-[#8b5f5b]"
												>
													<Pencil size={17} />
												</Link>
												<button
													type="button"
													aria-label={`Excluir medicamento ${medicamento.med_nome}`}
													title="Excluir medicamento"
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] bg-white text-[#b89555] shadow-sm transition hover:border-[#e5b8b0] hover:bg-[#fcf0ee] hover:text-[#b05f58]"
													onClick={() => deletarMedicamento(medicamento.med_id)}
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