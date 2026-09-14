"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ClipboardCheck, FilePlus2 } from "lucide-react";
import { Toaster } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";

function agruparReceitas(itens) {
	const receitas = new Map();

	itens.forEach((item) => {
		const receita = item.reme_id;
		const receitaId = receita?.reme_id;
		if (!receitaId) return;

		if (!receitas.has(receitaId)) {
			receitas.set(receitaId, {
				id: receitaId,
				observacoes: receita.reme_observacoes,
				atendimentoId: receita.ate_id,
				medicamentos: [],
				quantidade: item.itreme_quantidade,
			});
		}

		const receitaAgrupada = receitas.get(receitaId);
		if (item.med_id?.med_nome && !receitaAgrupada.medicamentos.includes(item.med_id.med_nome)) {
			receitaAgrupada.medicamentos.push(item.med_id.med_nome);
		}
	});

	return [...receitas.values()];
}

export default function ReceitasMedicasPage() {
	const [receitas, setReceitas] = useState([]);
	const [carregando, setCarregando] = useState(true);

	useEffect(() => {
		async function carregarReceitas() {
			try {
				const response = await apiClient.get("/receita-medica");
				setReceitas(Array.isArray(response) ? agruparReceitas(response) : []);
			} catch (error) {
				console.log("Erro ao buscar receitas médicas", error);
				setReceitas([]);
			} finally {
				setCarregando(false);
			}
		}

		carregarReceitas();
	}, []);

	return (
		<div className="w-full">
			<Toaster position="top-right" reverseOrder={false} />
			<div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<div className="flex flex-col gap-4 bg-[#f3e1de] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
					<div>
						<h1 className="text-lg font-semibold text-[#514743]">
							Gerenciar receitas médicas
						</h1>
						<p className="mt-1 text-sm text-[#8b7b76]">
							Consulte as prescrições registradas na clínica.
						</p>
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
							<p className="mt-1 text-sm text-[#8b7b76]">
								Cadastre uma prescrição para começar.
							</p>
						</div>
					) : (
						<table className="min-w-full divide-y divide-[#eadbd7]">
							<thead className="bg-[#fcefed]">
								<tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-[#514743]">
									<th className="px-5 py-3.5">ID</th>
									<th className="px-5 py-3.5">Atendimento</th>
									<th className="px-5 py-3.5">Medicamentos</th>
									<th className="px-5 py-3.5">Quantidade</th>
									<th className="px-5 py-3.5">Observações</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-[#eadbd7]">
								{receitas.map((receita) => (
									<tr
										key={receita.id}
										className="bg-white text-sm transition-colors hover:bg-[#fcf0ee]"
									>
										<td className="px-5 py-4 text-[#8b7b76]">#{receita.id}</td>
										<td className="px-5 py-4 font-medium text-[#514743]">
											#{receita.atendimentoId}
										</td>
										<td className="max-w-70 px-5 py-4 text-[#514743]">
											{receita.medicamentos.join(", ")}
										</td>
										<td className="px-5 py-4">
											<span className="inline-flex min-w-10 justify-center rounded-md bg-[#f3d6d2] px-2.5 py-1 text-xs font-semibold text-[#8b5f5b]">
												{receita.quantidade}
											</span>
										</td>
										<td className="max-w-90 px-5 py-4 text-[#8b7b76]">
											{receita.observacoes}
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
