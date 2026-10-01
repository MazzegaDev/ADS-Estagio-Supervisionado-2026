"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { ArrowLeft, ClipboardCheck, Download, Pencil, Pill } from "lucide-react";
import { apiClient } from "../../../../../utils/apiClient";

function formatarData(data) {
	if (!data) return "Não informada";

	const dataFormatada = new Date(data);
	if (Number.isNaN(dataFormatada.getTime())) return data;

	return dataFormatada.toLocaleDateString("pt-BR");
}

function formatarQuantidade(valor) {
	if (valor === null || valor === undefined || valor === "") return "Não informada";

	const numero = Number(valor);
	if (Number.isNaN(numero)) return String(valor);

	return String(numero).replace(/\.0+$/, "");
}

function normalizarTipo(tipo) {
	return tipo?.toLowerCase();
}

export default function ReceitaMedicaDetalhesPage({ params }) {
	const { id } = use(params);
	const [receita, setReceita] = useState(null);
	const [pacienteNome, setPacienteNome] = useState("");
	const [carregando, setCarregando] = useState(true);
	const [exportando, setExportando] = useState(false);
	const [erro, setErro] = useState(false);

	async function exportarPdf() {
		setExportando(true);

		try {
			const respostaArquivo = await apiClient.getBlob(`/receita-medica/exportar-pdf/${id}`);
			if (!respostaArquivo?.blob) return;

			const nomeArquivo = respostaArquivo.contentDisposition?.match(
				/filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i,
			);
			const nome = decodeURIComponent(
				nomeArquivo?.[1] || nomeArquivo?.[2] || `receita-${id}.pdf`,
			);

			const url = URL.createObjectURL(respostaArquivo.blob);
			const link = document.createElement("a");
			link.href = url;
			link.download = nome;
			document.body.appendChild(link);
			link.click();
			link.remove();
			URL.revokeObjectURL(url);
		} catch (error) {
			console.log("Erro ao exportar receita médica", error);
		} finally {
			setExportando(false);
		}
	}

	useEffect(() => {
		async function carregarReceita() {
			try {
				const [receitaResponse, pacientesResponse, receitasResponse] = await Promise.all([
					apiClient.get(`/receita-medica/consultarReceitaCompleta/${id}`),
					apiClient.get("/paciente"),
					apiClient.get("/receita-medica/consultarReceitas"),
				]);
				const dadosReceita = receitaResponse?.receita ?? receitaResponse;
				const itens = Array.isArray(receitaResponse?.itens)
					? receitaResponse.itens
					: Array.isArray(dadosReceita?.itensReceita)
						? dadosReceita.itensReceita
						: [];
				const receitaListada = (Array.isArray(receitasResponse) ? receitasResponse : []).find(
					(item) => String(item.reme_id) === String(id),
				);
				const pacienteId =
					typeof dadosReceita?.pac_id === "object"
						? dadosReceita.pac_id?.pac_id
						: dadosReceita?.pac_id;
				const paciente = (Array.isArray(pacientesResponse) ? pacientesResponse : []).find(
					(item) => String(item.pac_id) === String(pacienteId),
				);

				if (!dadosReceita) {
					setErro(true);
					return;
				}

				setReceita({ ...dadosReceita, itens });
				setPacienteNome(
					dadosReceita?.pac_id?.pac_nome ||
						receitaListada?.pac_id?.pac_nome ||
						paciente?.pac_nome ||
						"Não informado",
				);
			} catch (error) {
				console.log("Erro ao buscar detalhes da receita médica", error);
				setErro(true);
			} finally {
				setCarregando(false);
			}
		}

		carregarReceita();
	}, [id]);

	if (carregando) {
		return (
			<p className="py-10 text-center text-sm text-[#8b7b76]">
				Carregando detalhes da receita...
			</p>
		);
	}

	if (erro || !receita) {
		return (
			<div className="rounded-xl border border-[#eadbd7] bg-white px-5 py-12 text-center shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<ClipboardCheck className="mx-auto text-[#b9827d]" size={32} strokeWidth={1.8} />
				<h1 className="mt-4 text-lg font-semibold text-[#514743]">Receita não encontrada</h1>
				<Link
					href="/adm/receitas-medicas"
					className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#b9827d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b]"
				>
					<ArrowLeft size={17} />
					Voltar para receitas
				</Link>
			</div>
		);
	}

	return (
		<div className="w-full">
			<div className="mb-5 flex flex-wrap items-center justify-between gap-3">
				<Link
					href="/adm/receitas-medicas"
					className="inline-flex items-center gap-2 text-sm font-semibold text-[#8b5f5b] transition hover:text-[#514743]"
				>
					<ArrowLeft size={18} />
					Voltar para receitas
				</Link>
				<div className="flex flex-wrap items-center gap-4">
					<Link
						href={`/adm/receitas-medicas/alterar/${id}`}
						aria-label="Alterar itens da receita médica"
						title="Alterar itens da receita médica"
						className="inline-flex items-center gap-2 rounded-lg border border-[#d8a6a1] px-4 py-2.5 text-sm font-semibold text-[#8b5f5b] transition hover:bg-[#fcf0ee] hover:text-[#514743]"
					>
						<Pencil size={17} />
						Alterar itens
					</Link>
					<button
						type="button"
						onClick={exportarPdf}
						disabled={exportando}
						className="inline-flex items-center gap-2 rounded-lg bg-[#b9827d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b] disabled:cursor-not-allowed disabled:opacity-60"
					>
						<Download size={17} />
						{exportando ? "Exportando..." : "Exportar PDF"}
					</button>
				</div>
			</div>

			<div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<div className="bg-[#f3e1de] px-5 py-5 sm:px-8">
					<h1 className="mt-1 text-2xl font-semibold text-[#514743]">Detalhes da receita</h1>
				</div>

				<div className="space-y-7 px-5 py-6 sm:px-8 sm:py-8">
					<div className="grid gap-4 border-b border-[#eadbd7] pb-6 text-sm sm:grid-cols-3">
						<div>
							<p className="font-semibold text-[#514743]">Paciente</p>
							<p className="mt-1 text-[#6f615d]">{pacienteNome}</p>
						</div>
						<div>
							<p className="font-semibold text-[#514743]">Data</p>
							<p className="mt-1 text-[#6f615d]">{formatarData(receita.reme_data)}</p>
						</div>
						<div>
							<p className="font-semibold text-[#514743]">Atendimento</p>
							<p className="mt-1 text-[#6f615d]">{receita.ate_id}</p>
						</div>
					</div>

					<section>
						<div className="flex items-center justify-between gap-3">
							<h2 className="text-base font-semibold text-[#514743]">
								Medicamentos prescritos
							</h2>
							<span className="text-sm text-[#8b7b76]">{receita.itens.length} item(ns)</span>
						</div>
						<div className="mt-4 overflow-x-auto rounded-lg border border-[#eadbd7]">
							<table className="min-w-full divide-y divide-[#eadbd7]">
								<thead className="bg-[#fffaf8]">
									<tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-[#8b5f5b]">
										<th className="px-4 py-3">Medicamento</th>
										<th className="px-4 py-3">Uso</th>
										<th className="px-4 py-3">Quantidade por uso</th>
										<th className="px-4 py-3">Periodo de uso</th>
										<th className="px-4 py-3">Orientação</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-[#eadbd7]">
									{receita.itens.map((item) => (
										<tr key={item.itreme_id} className="bg-white text-sm align-top">
											<td className="px-4 py-4 font-semibold text-[#514743]">
												<div className="flex items-center gap-2">
													<Pill size={16} className="shrink-0 text-[#b89555]" />
													{item.med_id?.med_principioAtivo} -
													<span className="text-[#8b7b76]">
														{item.med_id?.med_unidadeDeMedida}
													</span>
												</div>
											</td>
											<td className="px-4 py-4 capitalize text-[#6f615d]">
												{normalizarTipo(item.med_id?.med_tipo)}
											</td>
											<td className="px-4 py-4 text-[#6f615d]">
												{formatarQuantidade(item.itreme_dosagem)} - {}
												{item.med_id?.med_unidadeDeMedida}
											</td>
											<td className="max-w-xs px-4 py-4 leading-6 text-[#6f615d]">
												{item.itreme_tempoConsumo}
											</td>
											<td className="max-w-xs px-4 py-4 leading-6 text-[#6f615d]">
												{item.itreme_observacao}
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</section>
				</div>
			</div>
		</div>
	);
}
