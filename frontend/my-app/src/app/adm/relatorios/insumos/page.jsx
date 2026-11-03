"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Download, Package, RefreshCw } from "lucide-react";
import { apiClient } from "../../../../../utils/apiClient";

export default function RelatorioInsumosPage() {
	const calcularPercentual = (valor, itens) => {
		const maxValor = Math.max(1, ...itens.map((item) => Number(item.total || 0)));
		return Math.min(100, (Number(valor || 0) / maxValor) * 100);
	};

	const [filtros, setFiltros] = useState({ dataInicio: "", dataFim: "" });
	const [resultado, setResultado] = useState({
		indicadores: {},
		grafico: [],
		insumos: [],
		paginacao: {},
	});
	const [carregando, setCarregando] = useState(false);
	const [erro, setErro] = useState("");

	async function carregarRelatorio() {
		setCarregando(true);
		setErro("");
		const params = new URLSearchParams();
		if (filtros.dataInicio) params.set("dataInicio", filtros.dataInicio);
		if (filtros.dataFim) params.set("dataFim", filtros.dataFim);
		try {
			const resposta = await apiClient.get(`/relatorios/insumos?${params.toString()}`);
			if (!resposta) {
				setResultado({ indicadores: {}, grafico: [], insumos: [], paginacao: {} });
				return;
			}
			setResultado({
				indicadores: resposta.indicadores || {},
				grafico: resposta.grafico || [],
				insumos: resposta.insumos || [],
				paginacao: resposta.paginacao || {},
			});
		} catch (error) {
			setErro("Não foi possível carregar o relatório de insumos.");
		} finally {
			setCarregando(false);
		}
	}

	async function exportarRelatorioPDF() {
		const params = new URLSearchParams();
		if (filtros.dataInicio) params.set("dataInicio", filtros.dataInicio);
		if (filtros.dataFim) params.set("dataFim", filtros.dataFim);
		const resposta = await apiClient.getBlob(`/relatorios/insumos/pdf?${params.toString()}`);
		if (!resposta || !resposta.blob) return;
		const url = window.URL.createObjectURL(resposta.blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = `relatorio-insumos-${new Date().toISOString().slice(0, 10)}.pdf`;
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
					<h1 className="mt-1 text-2xl font-bold text-[#514743]">Relatório de Insumos</h1>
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

			<div className="grid gap-4 md:grid-cols-4">
				{[
					{ label: "Insumos cadastrados", value: resultado?.indicadores?.totalInsumos ?? 0 },
					{ label: "Unidades utilizadas", value: resultado?.indicadores?.totalUnidadesUtilizadas ?? 0 },
					{ label: "Atendimentos com insumo", value: resultado?.indicadores?.atendimentosComInsumos ?? 0 },
					{ label: "Mais usado", value: resultado?.indicadores?.insumoMaisUtilizado || "Nenhum" },
				].map((card) => (
					<div key={card.label} className="rounded-2xl border border-[#eadbd7] bg-white p-4 shadow-sm">
						<div className="flex items-center justify-between">
							<span className="text-xs font-semibold uppercase tracking-wider text-[#8b7b76]">{card.label}</span>
							<Package size={16} className="text-[#b9827d]" />
						</div>
						<p className="mt-4 text-2xl font-bold text-[#514743]">{card.value}</p>
					</div>
				))}
			</div>

			<div className="rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-sm">
				<h2 className="mb-4 text-lg font-semibold text-[#514743]">Uso por período</h2>
				{resultado.grafico && resultado.grafico.length ? (
					<div className="space-y-2">
						{resultado.grafico.map((item) => (
							<div key={item.periodo} className="flex items-center gap-3">
								<span className="w-16 text-xs text-[#8b7b76]">{item.rotulo}</span>
								<div className="h-3 flex-1 rounded-full bg-[#f4e6e2]">
									<div
										className="h-3 rounded-full bg-[#b9827d]"
										style={{ width: `${calcularPercentual(item.total, resultado.grafico)}%` }}
									/>
								</div>
								<span className="w-12 text-right text-xs text-[#514743]">{item.total}</span>
							</div>
						))}
					</div>
				) : (
					<p className="text-sm text-[#8b7b76]">Nenhum dado disponível para o período selecionado.</p>
				)}
			</div>

			<div className="rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-sm">
				<h2 className="mb-4 text-lg font-semibold text-[#514743]">Detalhamento</h2>
				<div className="overflow-x-auto">
					<table className="min-w-full text-left text-sm">
						<thead className="bg-[#fffaf9] text-[#514743]">
							<tr>
								<th className="px-3 py-3">Insumo</th>
								<th className="px-3 py-3">Quantidade</th>
								<th className="px-3 py-3">Paciente</th>
								<th className="px-3 py-3">Data</th>
							</tr>
						</thead>
						<tbody>
							{resultado.insumos?.length ? (
								resultado.insumos.map((item, index) => (
									<tr key={`${item.insumo?.id ?? index}-${item.dataUtilizacao ?? index}`} className="border-t border-[#eadbd7]">
										<td className="px-3 py-3">{item.insumo?.nome || "—"}</td>
										<td className="px-3 py-3">{item.quantidadeUtilizada ?? 0}</td>
										<td className="px-3 py-3">{item.paciente?.nome || "—"}</td>
										<td className="px-3 py-3">{item.dataUtilizacao || "—"}</td>
									</tr>
								))
							) : (
								<tr>
									<td colSpan={4} className="px-3 py-6 text-center text-[#8b7b76]">Nenhum insumo encontrado.</td>
								</tr>
							)}
						</tbody>
					</table>
				</div>
			</div>
		</div>
	);
}
