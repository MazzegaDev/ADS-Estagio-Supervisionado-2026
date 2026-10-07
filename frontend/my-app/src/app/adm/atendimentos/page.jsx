"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Activity, Eye, FilePlus2 } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";

function formatarData(data) {
	if (!data) return "Não informada";

	const dataString = String(data);
	const dataSomente = dataString.match(/^(\d{4})-(\d{2})-(\d{2})/);
	const dataFormatada = dataSomente
		? new Date(Number(dataSomente[1]), Number(dataSomente[2]) - 1, Number(dataSomente[3]))
		: new Date(data);

	if (Number.isNaN(dataFormatada.getTime())) return dataString;
	return dataFormatada.toLocaleDateString("pt-BR");
}

function obterId(valor) {
	return valor && typeof valor === "object" ? valor.age_id : valor;
}

export default function AtendimentosPage() {
	const [atendimentos, setAtendimentos] = useState([]);
	const [agendamentos, setAgendamentos] = useState([]);
	const [carregando, setCarregando] = useState(true);

	useEffect(() => {
		async function carregarAtendimentos() {
			try {
				const [atendimentosResponse, agendamentosResponse] = await Promise.all([
					apiClient.get("/atendimento"),
					apiClient.get("/agendamento"),
				]);

				if (!Array.isArray(atendimentosResponse)) {
					throw new Error("A resposta de atendimentos está indisponível.");
				}

				setAtendimentos(atendimentosResponse);
				setAgendamentos(Array.isArray(agendamentosResponse) ? agendamentosResponse : []);
			} catch (error) {
				console.error("Erro ao carregar atendimentos", error);
				toast.error("Não foi possível carregar os atendimentos.");
			} finally {
				setCarregando(false);
			}
		}

		carregarAtendimentos();
	}, []);

	function obterAgendamento(atendimento) {
		return agendamentos.find(
			(agendamento) =>
				String(agendamento.age_id) === String(obterId(atendimento.age_id)),
		);
	}

	return (
		<div className="w-full">
			<Toaster position="top-right" reverseOrder={false} />
			<div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<div className="flex flex-col gap-4 bg-[#f3e1de] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
					<h1 className="text-lg font-semibold text-[#514743]">Gerenciar Atendimentos</h1>
					<Link
						href="/adm/atendimentos/cadastrar"
						className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] sm:w-auto"
					>
						<FilePlus2 size={18} />
						Cadastrar atendimento
					</Link>
				</div>

				<div className="overflow-x-auto">
					{carregando ? (
						<div className="px-5 py-14 text-center text-sm text-[#8b7b76]">
							Carregando atendimentos...
						</div>
					) : !atendimentos.length ? (
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b89555]">
								<Activity size={24} strokeWidth={1.8} />
							</div>
							<h2 className="mt-4 text-sm font-semibold text-[#514743]">
								Nenhum atendimento encontrado
							</h2>
						</div>
					) : (
						<table className="min-w-full divide-y divide-[#eadbd7]">
							<thead className="bg-[#fcefed]">
								<tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-[#514743]">
									<th className="px-5 py-3.5">Data do atendimento</th>
									<th className="px-5 py-3.5">Profissional</th>
									<th className="px-5 py-3.5">Tipo</th>
									<th className="px-5 py-3.5">Situação</th>
									<th className="px-5 py-3.5 text-center">Ações</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-[#eadbd7]">
								{atendimentos.map((atendimento) => {
									const agendamento = obterAgendamento(atendimento);

									return (
										<tr
											key={atendimento.ate_id}
											className="bg-white text-sm transition-colors hover:bg-[#fcf0ee]"
										>
											<td className="px-5 py-4 font-medium text-[#514743]">
												{formatarData(
													atendimento.ate_data || atendimento.age_id?.age_data,
												)}
											</td>
											<td className="px-5 py-4 text-[#6f615d]">
												{agendamento?.profissional_nome ||
													atendimento.profissional_nome ||
													atendimento.age_id?.profissional_nome ||
													"Não informado"}
											</td>
											<td className="px-5 py-4 text-[#6f615d]">
												{atendimento.ate_tipo || "Não informado"}
											</td>
											<td className="px-5 py-4 text-[#6f615d]">
												{atendimento.age_id?.age_status ||
													agendamento?.age_status ||
													atendimento.ate_status ||
													"Não informada"}
											</td>
											<td className="px-5 py-4">
												<div className="flex justify-center">
													<Link
														href={`/adm/atendimentos/${atendimento.ate_id}`}
														aria-label={`Mais detalhes do atendimento ${atendimento.ate_id}`}
														title="Mais detalhes"
														className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] transition hover:border-[#b9827d] hover:bg-[#fcf0ee] hover:text-[#b9827d] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1]"
													>
														<Eye size={17} />
													</Link>
												</div>
											</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					)}
				</div>
			</div>
		</div>
	);
}
