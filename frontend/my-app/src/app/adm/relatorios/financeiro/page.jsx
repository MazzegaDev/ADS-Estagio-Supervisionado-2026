"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, CreditCard, DollarSign, Download, RefreshCw, Wallet } from "lucide-react";
import { apiClient } from "../../../../../utils/apiClient";

function extrairDataStr(data) {
	if (!data) return "";
	const match = String(data).match(/^(\d{4}-\d{2}-\d{2})/);
	return match ? match[1] : "";
}

function formatarMoeda(valor) {
	return (Number(valor) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function RelatorioFinanceiroPage() {
	const calcularPercentual = (valor, itens) => {
		const maxValor = Math.max(1, ...itens.map((item) => Number(item.receitas || 0)));
		return Math.min(100, (Number(valor || 0) / maxValor) * 100);
	};

	const [filtros, setFiltros] = useState({ dataInicio: "", dataFim: "" });
	const [filtrosAplicados, setFiltrosAplicados] = useState({ dataInicio: "", dataFim: "" });
	const [resultado, setResultado] = useState({
		indicadores: {},
		grafico: [],
		movimentacoes: [],
		paginacao: {},
	});
	const [receitas, setReceitas] = useState([]);
	const [carregando, setCarregando] = useState(false);
	const [erro, setErro] = useState("");

	async function carregarRelatorio() {
		setCarregando(true);
		setErro("");
		const filtrosConsulta = { ...filtros };
		const params = new URLSearchParams();
		if (filtrosConsulta.dataInicio) params.set("dataInicio", filtrosConsulta.dataInicio);
		if (filtrosConsulta.dataFim) params.set("dataFim", filtrosConsulta.dataFim);
		try {
			const [resposta, receitasResposta] = await Promise.all([
				apiClient.get(`/relatorios/financeiro?${params.toString()}`),
				apiClient.get("/receita-financeira"),
			]);
			setReceitas(Array.isArray(receitasResposta) ? receitasResposta : []);
			setFiltrosAplicados(filtrosConsulta);
			if (!resposta) {
				setResultado({ indicadores: {}, grafico: [], movimentacoes: [], paginacao: {} });
				return;
			}
			setResultado({
				indicadores: resposta.indicadores || {},
				grafico: resposta.grafico || [],
				movimentacoes: resposta.movimentacoes || [],
				paginacao: resposta.paginacao || {},
			});
		} catch (error) {
			setErro("Não foi possível carregar o relatório financeiro.");
		} finally {
			setCarregando(false);
		}
	}

	const totais = useMemo(() => {
		const receitasFiltradas = receitas.filter((receita) => {
			const data = extrairDataStr(receita.rece_data);
			return (!filtrosAplicados.dataInicio || data >= filtrosAplicados.dataInicio)
				&& (!filtrosAplicados.dataFim || data <= filtrosAplicados.dataFim);
		});

		return receitasFiltradas.reduce((acumulado, receita) => {
			const valor = Number(receita.rece_valor) || 0;
			const pagamento = String(receita.rece_pagamento || "").toLowerCase();
			acumulado.total += valor;
			if (pagamento.includes("pix")) acumulado.pix += valor;
			else if (
				pagamento.includes("cartão")
				|| pagamento.includes("cartao")
				|| pagamento.includes("crédito")
				|| pagamento.includes("débito")
			) acumulado.cartao += valor;
			else if (pagamento.includes("dinheiro")) acumulado.dinheiro += valor;
			return acumulado;
		}, { total: 0, pix: 0, cartao: 0, dinheiro: 0, quantidade: receitasFiltradas.length });
	}, [receitas, filtrosAplicados.dataInicio, filtrosAplicados.dataFim]);

	async function exportarRelatorioPDF() {
		const params = new URLSearchParams();
		if (filtros.dataInicio) params.set("dataInicio", filtros.dataInicio);
		if (filtros.dataFim) params.set("dataFim", filtros.dataFim);
		const resposta = await apiClient.getBlob(`/relatorios/financeiro/pdf?${params.toString()}`);
		if (!resposta || !resposta.blob) return;
		const url = window.URL.createObjectURL(resposta.blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = `relatorio-financeiro-${new Date().toISOString().slice(0, 10)}.pdf`;
		link.click();
		window.URL.revokeObjectURL(url);
	}

	useEffect(() => {
		carregarRelatorio();
	}, []);

	return (
		<div className="space-y-5 p-6">
			<div className="flex flex-col gap-3 rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-sm md:flex-row md:items-end md:justify-between">
				<div>
					<p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8b7b76]">Relatórios</p>
					<h1 className="mt-1 text-2xl font-bold text-[#514743]">Relatório Financeiro</h1>
				</div>
				<div className="flex items-center gap-2">
					<button
						type="button"
						onClick={carregarRelatorio}
						className="inline-flex items-center gap-2 rounded-lg border border-[#eadbd7] bg-[#fffaf9] px-3 py-2 text-sm font-medium text-[#514743]"
					>
						<RefreshCw size={16} className={carregando ? "animate-spin" : ""} />
						Atualizar
					</button>
					<button
						type="button"
						onClick={exportarRelatorioPDF}
						className="inline-flex items-center gap-2 rounded-lg bg-[#b9827d] px-3 py-2 text-sm font-semibold text-white"
					>
						<Download size={16} />
						Exportar PDF
					</button>
				</div>
			</div>

			<div className="grid gap-4 rounded-2xl border border-[#eadbd7] bg-white p-5 md:grid-cols-4">
				<label className="text-sm font-medium text-[#514743]">
					<span className="mb-1 block">Data inicial</span>
					<input
						type="date"
						value={filtros.dataInicio}
						onChange={(event) => setFiltros((prev) => ({ ...prev, dataInicio: event.target.value }))}
						className="w-full rounded-lg border border-[#eadbd7] bg-[#fffaf9] px-3 py-2 outline-none"
					/>
				</label>
				<label className="text-sm font-medium text-[#514743]">
					<span className="mb-1 block">Data final</span>
					<input
						type="date"
						value={filtros.dataFim}
						onChange={(event) => setFiltros((prev) => ({ ...prev, dataFim: event.target.value }))}
						className="w-full rounded-lg border border-[#eadbd7] bg-[#fffaf9] px-3 py-2 outline-none"
					/>
				</label>
				<div className="flex items-end">
					<button
						type="button"
						onClick={carregarRelatorio}
						className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#f0d5a8] px-3 py-2.5 font-semibold text-[#514743]"
					>
						<CalendarDays size={16} />
						Aplicar filtros
					</button>
				</div>
			</div>

			{erro && (
				<div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{erro}</div>
			)}

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{[
					{
						label: "Total Faturado",
						value: formatarMoeda(totais.total),
						detalhe: `${totais.quantidade} ${totais.quantidade === 1 ? "recebimento" : "recebimentos"}`,
						icon: DollarSign,
						iconClass: "bg-[#f3e1de] text-[#b9827d]",
						valueClass: "text-[#514743]",
					},
					{
						label: "Recebido em PIX",
						value: formatarMoeda(totais.pix),
						detalhe: totais.total > 0 ? `${((totais.pix / totais.total) * 100).toFixed(0)}% do total` : "0% do total",
						icon: Wallet,
						iconClass: "bg-[#edf6ef] text-[#4d7657]",
						valueClass: "text-[#4d7657]",
					},
					{
						label: "Cartões (Crédito/Débito)",
						value: formatarMoeda(totais.cartao),
						detalhe: totais.total > 0 ? `${((totais.cartao / totais.total) * 100).toFixed(0)}% do total` : "0% do total",
						icon: CreditCard,
						iconClass: "bg-[#edf4fc] text-[#45698d]",
						valueClass: "text-[#45698d]",
					},
					{
						label: "Dinheiro em Espécie",
						value: formatarMoeda(totais.dinheiro),
						detalhe: totais.total > 0 ? `${((totais.dinheiro / totais.total) * 100).toFixed(0)}% do total` : "0% do total",
						icon: DollarSign,
						iconClass: "bg-[#fff5df] text-[#91651c]",
						valueClass: "text-[#91651c]",
					},
					{
						label: "Despesas",
						value: formatarMoeda(resultado?.indicadores?.totalDespesas),
						icon: DollarSign,
						iconClass: "bg-[#f3e1de] text-[#b9827d]",
						valueClass: "text-[#514743]",
					},
					{
						label: "Saldo",
						value: formatarMoeda(resultado?.indicadores?.saldoPeriodo),
						icon: DollarSign,
						iconClass: "bg-[#f3e1de] text-[#b9827d]",
						valueClass: "text-[#514743]",
					},
					{
						label: "Pendentes",
						value: resultado?.indicadores?.pendentes ?? 0,
						icon: DollarSign,
						iconClass: "bg-[#f3e1de] text-[#b9827d]",
						valueClass: "text-[#514743]",
					},
				].map((card) => (
					<div key={card.label} className="rounded-2xl border border-[#eadbd7] bg-white p-4 shadow-sm">
						<div className="flex items-center justify-between">
							<span className="text-xs font-semibold uppercase tracking-wider text-[#8b7b76]">{card.label}</span>
							<div className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.iconClass}`}>
								<card.icon size={18} />
							</div>
						</div>
						<p className={`mt-3 text-xl font-bold ${card.valueClass}`}>{card.value}</p>
						{card.detalhe && <p className="mt-1 text-xs text-[#8b7b76]">{card.detalhe}</p>}
					</div>
				))}
			</div>

			<div className="rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-sm">
				<h2 className="mb-4 text-lg font-semibold text-[#514743]">Evolução financeira</h2>
				{resultado.grafico && resultado.grafico.length ? (
					<div className="space-y-2">
						{resultado.grafico.map((item) => (
							<div key={item.periodo} className="flex items-center gap-3">
								<span className="w-16 text-xs text-[#8b7b76]">{item.rotulo}</span>
								<div className="h-3 flex-1 rounded-full bg-[#f4e6e2]">
									<div
										className="h-3 rounded-full bg-[#b9827d]"
										style={{ width: `${calcularPercentual(item.receitas, resultado.grafico)}%` }}
									/>
								</div>
								<span className="w-20 text-right text-xs text-[#514743]">R$ {Number(item.receitas || 0).toFixed(2)}</span>
							</div>
						))}
					</div>
				) : (
					<p className="text-sm text-[#8b7b76]">Nenhum dado disponível para o período selecionado.</p>
				)}
			</div>

			<div className="rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-sm">
				<h2 className="mb-4 text-lg font-semibold text-[#514743]">Movimentações financeiras</h2>
				<div className="overflow-x-auto">
					<table className="min-w-full text-left text-sm">
						<thead className="bg-[#fffaf9] text-[#514743]">
							<tr>
								<th className="px-3 py-3">ID</th>
								<th className="px-3 py-3">Data</th>
								<th className="px-3 py-3">Paciente</th>
								<th className="px-3 py-3">Valor</th>
								<th className="px-3 py-3">Status</th>
							</tr>
						</thead>
						<tbody>
							{resultado.movimentacoes?.length ? (
								resultado.movimentacoes.map((item, index) => (
									<tr key={`${item.mov_id ?? item.id ?? index}-${item.data ?? index}`} className="border-t border-[#eadbd7]">
										<td className="px-3 py-3">{item.mov_id ?? item.id ?? "—"}</td>
										<td className="px-3 py-3">{item.data || "—"}</td>
										<td className="px-3 py-3">{item.paciente?.nome || "—"}</td>
										<td className="px-3 py-3">R$ {Number(item.valor ?? 0).toFixed(2)}</td>
										<td className="px-3 py-3">{item.status || "Recebido"}</td>
									</tr>
								))
							) : (
								<tr>
									<td colSpan={5} className="px-3 py-6 text-center text-[#8b7b76]">Nenhuma movimentação financeira encontrada.</td>
								</tr>
							)}
						</tbody>
					</table>
				</div>
			</div>
		</div>
	);
}
