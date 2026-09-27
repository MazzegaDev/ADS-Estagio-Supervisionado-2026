"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ClipboardCheck, Eye, FilePlus2, Trash2 } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";

function formatarData(data) {
	if (!data) return "Não informada";

	const dataFormatada = new Date(data);
	if (Number.isNaN(dataFormatada.getTime())) return data;

	return dataFormatada.toLocaleDateString("pt-BR");
}

export default function ReceitasMedicasPage() {
	const [receitas, setReceitas] = useState([]);
	const [carregando, setCarregando] = useState(true);

	useEffect(() => {
		async function carregarReceitas() {
			try {
				const receitasResponse = await apiClient.get("/receita-medica/consultarReceitas");
				setReceitas(receitasResponse);
			} catch (error) {
				console.log("Erro ao buscar receitas médicas", error);
				setReceitas([]);
			} finally {
				setCarregando(false);
			}
		}

		carregarReceitas();
	}, []);
	console.log(receitas);
	async function deletarReceita(id) {
		try {
			const response = await apiClient.delete(`/receita-medica/${id}`);
			if (response?.msg) {
				setReceitas((receitasAtuais) => receitasAtuais.filter((receita) => receita.id !== id));
				toast.success(response.msg);
			}
		} catch (error) {
			console.log("Erro ao deletar receita médica", error);
		}
	}

	return (
		<div className="w-full">
			<Toaster position="top-right" reverseOrder={false} />
			<div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<div className="flex flex-col gap-4 bg-[#f3e1de] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
					<div>
						<h1 className="text-lg font-semibold text-[#514743]">
							Gerenciar receitas médicas
						</h1>
					</div>
					<Link
						href="/adm/receitas-medicas/cadastrar"
						className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] sm:w-auto"
					>
						<FilePlus2 size={18} />
						Cadastrar receita
					</Link>
				</div>

				<div className="overflow-x-auto">
					{carregando ? (
						<div className="px-5 py-14 text-center text-sm text-[#8b7b76]">
							Carregando receitas médicas...
						</div>
					) : !receitas.length ? (
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b89555]">
								<ClipboardCheck size={24} strokeWidth={1.8} />
							</div>
							<h2 className="mt-4 text-sm font-semibold text-[#514743]">
								Nenhuma receita médica cadastrada
							</h2>
						</div>
					) : (
						<table className="min-w-full divide-y divide-[#eadbd7]">
							<thead className="bg-[#fcefed]">
								<tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-[#514743]">
									<th className="px-5 py-3.5">ID</th>
									<th className="px-5 py-3.5">Atendimento</th>
									<th className="px-5 py-3.5">Paciente</th>
									<th className="px-5 py-3.5">Data</th>
									<th className="px-5 py-3.5">Ações</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-[#eadbd7]">
								{receitas.map((receita) => (
									<tr
										key={receita.reme_id}
										className="bg-white text-sm transition-colors hover:bg-[#fcf0ee]"
									>
										<td className="px-5 py-4 text-[#8b7b76]">{receita.reme_id}</td>
										<td className="px-5 py-4 font-medium text-[#514743]">
											{receita.ate_id}
										</td>
										<td className="px-5 py-4 text-[#514743]">
											{receita.pac_id.pac_nome || "Não informado"}
										</td>
										<td className="px-5 py-4 text-[#6f615d]">
											{formatarData(receita.reme_data)}
										</td>
										<td className="px-5 py-4">
											<div className="flex items-center gap-3">
												<Link
													href={`/adm/receitas-medicas/${receita.reme_id}`}
													className="inline-flex items-center gap-2 rounded-lg bg-[#b9827d] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1]"
												>
													<Eye size={15} />
													Mostrar mais detalhes
												</Link>
												<button
													type="button"
													onClick={() => deletarReceita(receita.reme_id)}
													aria-label={`Deletar receita médica ${receita.reme_id}`}
													title="Deletar receita médica"
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] transition hover:border-[#e5b8b0] hover:bg-[#fcf0ee] hover:text-[#b05f58] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1]"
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
