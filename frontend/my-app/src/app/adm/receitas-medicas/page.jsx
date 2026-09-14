"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ClipboardCheck, Eye, FilePlus2, X } from "lucide-react";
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
				data: receita.reme_data,
				pacienteId: receita.pac_id,
				atendimentoId: receita.ate_id,
				itens: [],
			});
		}

		const receitaAgrupada = receitas.get(receitaId);
		receitaAgrupada.itens.push(item);
	});

	return [...receitas.values()];
}

function formatarData(data) {
	if (!data) return "Não informada";

	const dataFormatada = new Date(data);
	if (Number.isNaN(dataFormatada.getTime())) return data;

	return dataFormatada.toLocaleDateString("pt-BR");
}

function normalizarTipo(tipo) {
	return tipo?.toLowerCase();
}

function SecaoMedicamentos({ titulo, itens }) {
	return (
		<section className="rounded-lg border border-[#eadbd7] bg-[#fffaf8] p-4 sm:p-5">
			<h3 className="border-b border-[#eadbd7] pb-3 text-sm font-bold uppercase tracking-[0.16em] text-[#8b5f5b]">
				{titulo}
			</h3>
			{itens.length ? (
				<ol className="mt-4 space-y-5">
					{itens.map((item) => (
						<li key={item.itreme_id} className="text-sm text-[#514743]">
							<div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 font-semibold">
								<span>{item.med_id?.med_nome || "Medicamento não informado"}</span>
								<span className="text-[#8b7b76]">
									{item.itreme_dosagem ?? "Dosagem não informada"}
								</span>
							</div>
							<p className="mt-2 leading-6 text-[#6f615d]">
								<span className="font-semibold text-[#514743]">Modo de usar: </span>
								{item.med_id?.med_modoDeUso || "Não informado"}
							</p>
						</li>
					))}
				</ol>
			) : (
				<p className="mt-4 text-sm text-[#8b7b76]">Nenhum medicamento nesta seção.</p>
			)}
		</section>
	);
}

function ReceitaCompleta({ receita, pacienteNome, aoFechar }) {
	const itensExternos = receita.itens.filter(
		(item) => normalizarTipo(item.med_id?.med_tipo) === "externo",
	);
	const itensInternos = receita.itens.filter(
		(item) => normalizarTipo(item.med_id?.med_tipo) === "interno",
	);

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-[#514743]/50 p-4 sm:p-6">
			<div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-[#fffdfb] shadow-2xl">
				<div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#eadbd7] bg-[#fffdfb] px-5 py-4 sm:px-8">
					<div>
						<p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#b9827d]">
							Receita médica
						</p>
						<h2 className="mt-1 text-2xl font-semibold text-[#514743]">Dados da receita</h2>
					</div>
					<button
						type="button"
						onClick={aoFechar}
						aria-label="Fechar receita médica"
						className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#8b7b76] transition hover:bg-[#f3e1de] hover:text-[#514743]"
					>
						<X size={20} />
					</button>
				</div>

				<div className="space-y-6 px-5 py-6 sm:px-8 sm:py-8">
					<div className="grid gap-4 border-b border-[#eadbd7] pb-6 text-sm sm:grid-cols-2">
						<div>
							<span className="font-semibold text-[#514743]">Paciente: </span>
							<span className="text-[#6f615d]">{pacienteNome || "Não informado"}</span>
						</div>
						<div>
							<span className="font-semibold text-[#514743]">Data: </span>
							<span className="text-[#6f615d]">{formatarData(receita.data)}</span>
						</div>
						<div>
							<span className="font-semibold text-[#514743]">Atendimento: </span>
							<span className="text-[#6f615d]">#{receita.atendimentoId}</span>
						</div>
					</div>

					<div className="space-y-5">
						<SecaoMedicamentos titulo="Uso externo" itens={itensExternos} />
						<SecaoMedicamentos titulo="Uso interno" itens={itensInternos} />
					</div>
				</div>
			</div>
		</div>
	);
}

export default function ReceitasMedicasPage() {
	const [receitas, setReceitas] = useState([]);
	const [pacientes, setPacientes] = useState({});
	const [receitaSelecionada, setReceitaSelecionada] = useState(null);
	const [carregando, setCarregando] = useState(true);

	useEffect(() => {
		async function carregarReceitas() {
			try {
				const [receitasResponse, pacientesResponse] = await Promise.all([
					apiClient.get("/receita-medica"),
					apiClient.get("/paciente"),
				]);
				const pacientesPorId = Object.fromEntries(
					(Array.isArray(pacientesResponse) ? pacientesResponse : []).map((paciente) => [
						paciente.pac_id,
						paciente.pac_nome,
					]),
				);
				setPacientes(pacientesPorId);
				setReceitas(Array.isArray(receitasResponse) ? agruparReceitas(receitasResponse) : []);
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
									<th className="px-5 py-3.5">Paciente</th>
									<th className="px-5 py-3.5">Data</th>
									<th className="px-5 py-3.5">Resumo</th>
									<th className="px-5 py-3.5">Ações</th>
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
										<td className="px-5 py-4 text-[#514743]">
											{pacientes[receita.pacienteId] || "Não informado"}
										</td>
										<td className="px-5 py-4 text-[#6f615d]">
											{formatarData(receita.data)}
										</td>
										<td className="max-w-70 px-5 py-4 text-[#6f615d]">
											{receita.itens.length} medicamento(s)
										</td>
										<td className="px-5 py-4">
											<button
												type="button"
												onClick={() => setReceitaSelecionada(receita)}
												className="inline-flex items-center gap-2 rounded-lg bg-[#b9827d] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1]"
											>
												<Eye size={15} />
												Mostrar mais detalhes
											</button>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					)}
				</div>
			</div>
			{receitaSelecionada && (
				<ReceitaCompleta
					receita={receitaSelecionada}
					pacienteNome={pacientes[receitaSelecionada.pacienteId]}
					aoFechar={() => setReceitaSelecionada(null)}
				/>
			)}
		</div>
	);
}
