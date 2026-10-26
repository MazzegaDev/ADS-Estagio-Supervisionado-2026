"use client";

import { useEffect, useMemo, useState } from "react";
import { apiClient } from "../../../../utils/apiClient";
import {
	Calendar,
	CreditCard,
	DollarSign,
	Eye,
	Filter,
	History,
	Pencil,
	Search,
	SquarePlus,
	Trash2,
	User,
	Wallet,
	X,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import Link from "next/link";
import ModalConfirmacao from "../../components/modal/ModalConfirmacao";

function extrairDataStr(data) {
	if (!data) return "";
	const str = String(data);
	const match = str.match(/^(\d{4}-\d{2}-\d{2})/);
	return match ? match[1] : "";
}

function formatarData(data) {
	if (!data) return "-";
	const dataString = String(data);
	const match = dataString.match(/^(\d{4})-(\d{2})-(\d{2})/);
	if (match) {
		return `${match[3]}/${match[2]}/${match[1]}`;
	}
	const d = new Date(data);
	if (Number.isNaN(d.getTime())) return dataString;
	return d.toLocaleDateString("pt-BR", { timeZone: "UTC" });
}

function formatarMoeda(valor) {
	const num = Number(valor) || 0;
	return num.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function FinanceiroPage() {
	const [receitas, setReceitas] = useState([]);
	const [carregando, setCarregando] = useState(true);
	const [buscaTexto, setBuscaTexto] = useState("");
	const [formaPagamentoFiltro, setFormaPagamentoFiltro] = useState("");
	const [filtroData, setFiltroData] = useState("");

	// Estado do modal de exclusão
	const [itemParaExcluir, setItemParaExcluir] = useState(null);
	const [excluindo, setExcluindo] = useState(false);

	useEffect(() => {
		getReceitas();
	}, []);

	async function getReceitas() {
		setCarregando(true);
		try {
			const response = await apiClient.get("/receita-financeira");
			if (response && Array.isArray(response)) {
				setReceitas(response);
			} else if (response) {
				setReceitas(response);
			}
		} catch (error) {
			console.log("Erro ao Buscar Receitas Financeiras", error);
			setReceitas([]);
		} finally {
			setCarregando(false);
		}
	}

	async function confirmarExclusao() {
		if (!itemParaExcluir) return;
		setExcluindo(true);

		try {
			const response = await apiClient.delete(`/receita-financeira/${itemParaExcluir.rece_id}`);
			if (response?.msg) {
				await getReceitas();
				toast.success(response.msg || "Receita financeira excluída com sucesso!");
			}
			setItemParaExcluir(null);
		} catch (error) {
			console.log("Erro ao deletar receita", error);
		} finally {
			setExcluindo(false);
		}
	}

	const formasDisponiveis = [
		...new Set(receitas.map((r) => r.rece_pagamento).filter(Boolean)),
	].sort();

	const receitasFiltradas = useMemo(() => {
		const termo = buscaTexto.trim().toLowerCase();

		return receitas.filter((obj) => {
			const nomePaciente = String(obj.paciente_nome || "").toLowerCase();
			const idAtendimento = String(obj.ate_id || "");
			const procedimento = String(obj.procedimento_nome || "").toLowerCase();

			const matchBusca =
				!termo ||
				nomePaciente.includes(termo) ||
				idAtendimento.includes(termo) ||
				procedimento.includes(termo);

			const matchPagamento =
				!formaPagamentoFiltro ||
				String(obj.rece_pagamento || "").toLowerCase() === formaPagamentoFiltro.toLowerCase();

			const dataReceita = extrairDataStr(obj.rece_data);
			const matchData = !filtroData || dataReceita === filtroData;

			return matchBusca && matchPagamento && matchData;
		});
	}, [receitas, buscaTexto, formaPagamentoFiltro, filtroData]);

	// Estatísticas de resumo financeiro
	const totais = useMemo(() => {
		let total = 0;
		let pix = 0;
		let cartao = 0;
		let dinheiro = 0;

		for (const r of receitasFiltradas) {
			const val = Number(r.rece_valor) || 0;
			total += val;
			const pag = String(r.rece_pagamento || "").toLowerCase();
			if (pag.includes("pix")) pix += val;
			else if (pag.includes("cartão") || pag.includes("cartao") || pag.includes("crédito") || pag.includes("débito")) cartao += val;
			else if (pag.includes("dinheiro")) dinheiro += val;
		}

		return { total, pix, cartao, dinheiro };
	}, [receitasFiltradas]);

	const temFiltroAtivo = Boolean(buscaTexto || formaPagamentoFiltro || filtroData);

	function limparFiltros() {
		setBuscaTexto("");
		setFormaPagamentoFiltro("");
		setFiltroData("");
	}

	return (
		<div className="w-full space-y-6">
			<Toaster position="top-right" reverseOrder={false} />

			{/* Modal de Confirmação Reutilizável */}
			<ModalConfirmacao
				aberto={Boolean(itemParaExcluir)}
				titulo="Excluir Lançamento Financeiro"
				descricao={
					itemParaExcluir
						? `Tem certeza que deseja excluir o recebimento de ${formatarMoeda(itemParaExcluir.rece_valor)} referente ao atendimento #${itemParaExcluir.ate_id}? Esta ação não pode ser desfeita.`
						: ""
				}
				textoConfirmar="Excluir Receita"
				textoCancelar="Voltar"
				carregando={excluindo}
				onConfirmar={confirmarExclusao}
				onCancelar={() => setItemParaExcluir(null)}
			/>

			{/* Resumo Financeiro (KPIs) */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
				<div className="rounded-xl border border-[#eadbd7] bg-white p-5 shadow-[0_10px_30px_rgba(81,71,67,0.05)]">
					<div className="flex items-center justify-between">
						<span className="text-xs font-semibold uppercase tracking-wider text-[#8b7b76]">
							Total Faturado
						</span>
						<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f3e1de] text-[#b9827d]">
							<DollarSign size={18} />
						</div>
					</div>
					<p className="mt-3 text-2xl font-bold text-[#514743]">
						{formatarMoeda(totais.total)}
					</p>
					<p className="mt-1 text-xs text-[#8b7b76]">
						{receitasFiltradas.length} {receitasFiltradas.length === 1 ? "recebimento" : "recebimentos"}
					</p>
				</div>

				<div className="rounded-xl border border-[#eadbd7] bg-white p-5 shadow-[0_10px_30px_rgba(81,71,67,0.05)]">
					<div className="flex items-center justify-between">
						<span className="text-xs font-semibold uppercase tracking-wider text-[#8b7b76]">
							Recebido em PIX
						</span>
						<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#edf6ef] text-[#4d7657]">
							<Wallet size={18} />
						</div>
					</div>
					<p className="mt-3 text-2xl font-bold text-[#4d7657]">
						{formatarMoeda(totais.pix)}
					</p>
					<p className="mt-1 text-xs text-[#8b7b76]">
						{totais.total > 0 ? `${((totais.pix / totais.total) * 100).toFixed(0)}% do total` : "0% do total"}
					</p>
				</div>

				<div className="rounded-xl border border-[#eadbd7] bg-white p-5 shadow-[0_10px_30px_rgba(81,71,67,0.05)]">
					<div className="flex items-center justify-between">
						<span className="text-xs font-semibold uppercase tracking-wider text-[#8b7b76]">
							Cartões (Crédito/Débito)
						</span>
						<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#edf4fc] text-[#45698d]">
							<CreditCard size={18} />
						</div>
					</div>
					<p className="mt-3 text-2xl font-bold text-[#45698d]">
						{formatarMoeda(totais.cartao)}
					</p>
					<p className="mt-1 text-xs text-[#8b7b76]">
						{totais.total > 0 ? `${((totais.cartao / totais.total) * 100).toFixed(0)}% do total` : "0% do total"}
					</p>
				</div>

				<div className="rounded-xl border border-[#eadbd7] bg-white p-5 shadow-[0_10px_30px_rgba(81,71,67,0.05)]">
					<div className="flex items-center justify-between">
						<span className="text-xs font-semibold uppercase tracking-wider text-[#8b7b76]">
							Dinheiro em Espécie
						</span>
						<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#fff5df] text-[#91651c]">
							<DollarSign size={18} />
						</div>
					</div>
					<p className="mt-3 text-2xl font-bold text-[#91651c]">
						{formatarMoeda(totais.dinheiro)}
					</p>
					<p className="mt-1 text-xs text-[#8b7b76]">
						{totais.total > 0 ? `${((totais.dinheiro / totais.total) * 100).toFixed(0)}% do total` : "0% do total"}
					</p>
				</div>
			</div>

			<div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<div className="bg-[#f3e1de] px-5 py-4">
					<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
						<div>
							<h1 className="mt-1 text-lg font-semibold text-[#514743]">Gestão Financeira e Receitas</h1>
							<p className="text-xs text-[#8b7b76]">Acompanhe entradas, pagamentos e receitas vinculadas aos atendimentos</p>
						</div>
						<Link
							href="/adm/financeiro/cadastrar"
							className="flex items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1]"
						>
							<SquarePlus size={19} /> Lançar Receita
						</Link>
					</div>
				</div>

				{/* Barra de Filtros */}
				<div className="border-b border-[#eadbd7] bg-white px-5 py-4">
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
						<div>
							<label htmlFor="filtro-busca-financeiro" className="mb-1.5 block text-xs font-semibold text-[#514743]">
								Paciente, Procedimento ou ID
							</label>
							<div className="relative">
								<Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8b7b76]" />
								<input
									id="filtro-busca-financeiro"
									type="search"
									value={buscaTexto}
									onChange={(e) => setBuscaTexto(e.target.value)}
									placeholder="Buscar por paciente ou procedimento..."
									className="h-10 w-full rounded-lg border border-[#eadbd7] bg-white pl-9 pr-3 text-sm text-[#514743] outline-none transition placeholder:text-[#a89a95] focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
								/>
							</div>
						</div>

						<div>
							<label htmlFor="filtro-pagamento-financeiro" className="mb-1.5 block text-xs font-semibold text-[#514743]">
								Forma de Pagamento
							</label>
							<div className="relative">
								<Filter size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#b89555]" />
								<select
									id="filtro-pagamento-financeiro"
									value={formaPagamentoFiltro}
									onChange={(e) => setFormaPagamentoFiltro(e.target.value)}
									className="h-10 w-full appearance-none rounded-lg border border-[#eadbd7] bg-white pl-9 pr-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
								>
									<option value="">Todas as formas</option>
									<option value="PIX">PIX</option>
									<option value="Cartão de Crédito">Cartão de Crédito</option>
									<option value="Cartão de Débito">Cartão de Débito</option>
									<option value="Dinheiro">Dinheiro</option>
									{formasDisponiveis
										.filter(
											(f) =>
												!["pix", "cartão de crédito", "cartão de débito", "dinheiro"].includes(
													f.toLowerCase(),
												),
										)
										.map((f) => (
											<option key={f} value={f}>
												{f}
											</option>
										))}
								</select>
							</div>
						</div>

						<div>
							<label htmlFor="filtro-data-financeiro" className="mb-1.5 block text-xs font-semibold text-[#514743]">
								Data da receita
							</label>
							<div className="relative">
								<Calendar size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#b89555]" />
								<input
									id="filtro-data-financeiro"
									type="date"
									value={filtroData}
									onChange={(e) => setFiltroData(e.target.value)}
									className="h-10 w-full rounded-lg border border-[#eadbd7] bg-white pl-9 pr-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
								/>
							</div>
						</div>

						{temFiltroAtivo && (
							<div className="flex items-end">
								<button
									type="button"
									onClick={limparFiltros}
									className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-[#eadbd7] bg-white px-3 text-sm font-medium text-[#514743] transition hover:border-[#d8a6a1] hover:bg-[#fcf0ee] hover:text-[#8b5f5b]"
								>
									<X size={16} />
									Limpar filtros
								</button>
							</div>
						)}
					</div>

					{temFiltroAtivo && (
						<div className="mt-3 text-xs text-[#8b7b76]">
							Exibindo <strong>{receitasFiltradas.length}</strong> de <strong>{receitas.length}</strong> receitas financeiras
						</div>
					)}
				</div>

				<div className="overflow-x-auto">
					{carregando ? (
						<div className="px-5 py-14 text-center text-sm text-[#8b7b76]">
							Carregando receitas financeiras...
						</div>
					) : !receitas.length ? (
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b89555]">
								<DollarSign size={24} strokeWidth={1.8} />
							</div>
							<h2 className="mt-4 text-sm font-semibold text-[#514743]">Nenhuma receita lançada</h2>
							<p className="mt-1 text-xs text-[#8b7b76]">Cadastre a primeira receita para começar o controle financeiro.</p>
						</div>
					) : !receitasFiltradas.length ? (
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fcf0ee] text-[#8b7b76]">
								<Filter size={22} strokeWidth={1.8} />
							</div>
							<h2 className="mt-4 text-sm font-semibold text-[#514743]">
								Nenhuma receita corresponde aos filtros
							</h2>
							<p className="mt-1 text-sm text-[#8b7b76]">
								Tente alterar os termos ou limpar os filtros informados.
							</p>
						</div>
					) : (
						<table className="min-w-full divide-y divide-[#eadbd7]">
							<thead className="bg-[#fcefed]">
								<tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-[#514743]">
									<th className="px-5 py-3.5">Data</th>
									<th className="px-5 py-3.5">Paciente</th>
									<th className="px-5 py-3.5">Atendimento / Procedimento</th>
									<th className="px-5 py-3.5">Valor</th>
									<th className="px-5 py-3.5">Forma de Pagamento</th>
									<th className="px-5 py-3.5 text-center">Ações</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-[#eadbd7]">
								{receitasFiltradas.map((obj) => (
									<tr className="bg-white text-sm transition-colors hover:bg-[#fcf0ee]" key={obj.rece_id}>
										<td className="px-5 py-4 font-medium text-[#514743]">
											{formatarData(obj.rece_data)}
										</td>
										<td className="px-5 py-4">
											<div className="font-semibold text-[#514743]">
												{obj.paciente_nome || "Paciente não informado"}
											</div>
										</td>
										<td className="px-5 py-4">
											<div className="flex items-center gap-2">
												<Link
													href={`/adm/atendimentos/${obj.ate_id}`}
													className="inline-flex items-center gap-1 rounded-md bg-[#f3e1de] px-2 py-0.5 text-xs font-semibold text-[#8b5f5b] hover:underline"
													title="Ver detalhes do atendimento"
												>
													<History size={13} />
													#{obj.ate_id}
												</Link>
												<span className="text-xs text-[#8b7b76]">
													{obj.procedimento_nome || "Atendimento Clínico"}
												</span>
											</div>
										</td>
										<td className="px-5 py-4 font-bold text-[#8b5f5b]">
											{formatarMoeda(obj.rece_valor)}
										</td>
										<td className="px-5 py-4">
											<span className="inline-flex items-center rounded-md border border-[#eadbd7] bg-[#fff8f7] px-2.5 py-1 text-xs font-medium text-[#514743]">
												{obj.rece_pagamento}
											</span>
										</td>
										<td className="px-5 py-4">
											<div className="flex justify-center gap-2">
												<Link
													href={`/adm/financeiro/alterar/${obj.rece_id}`}
													title="Alterar receita"
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] transition hover:border-[#d8a6a1] hover:bg-[#fcf0ee]"
												>
													<Pencil size={17} />
												</Link>
												<button
													type="button"
													title="Excluir receita"
													onClick={() => setItemParaExcluir(obj)}
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] transition hover:border-[#e5b8b0] hover:bg-[#fcf0ee] hover:text-[#b05f58]"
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