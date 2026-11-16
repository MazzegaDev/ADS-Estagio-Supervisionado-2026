"use client";

import { useEffect, useState } from "react";
import { Download, LoaderCircle, Package, RefreshCw, Search } from "lucide-react";
import { apiClient } from "../../../../../utils/apiClient";
import { baixarPDFAutenticado } from "../../../../../utils/downloadPdf";

export default function RelatorioInsumosPage() {
	const calcularPercentual = (valor, itens) => {
		const maxValor = Math.max(1, ...itens.map((item) => Number(item.total || 0)));
		return Math.min(100, (Number(valor || 0) / maxValor) * 100);
	};

	const [resultado, setResultado] = useState({
		indicadores: {},
		grafico: [],
		insumos: [],
		paginacao: {},
	});
	const [carregando, setCarregando] = useState(false);
	const [exportandoPdf, setExportandoPdf] = useState(false);
	const [erro, setErro] = useState("");
	const [filtros, setFiltros] = useState({ dataInicio: "", dataFim: "" });
	const [filtrosAtivos, setFiltrosAtivos] = useState({ dataInicio: "", dataFim: "" });

	async function carregarRelatorio(criterios = filtrosAtivos) {
		setCarregando(true);
		setErro("");
		try {
			const parametros = new URLSearchParams();
			if (criterios.dataInicio) parametros.set("dataInicio", criterios.dataInicio);
			if (criterios.dataFim) parametros.set("dataFim", criterios.dataFim);
			const query = parametros.toString();
			const resposta = await apiClient.get(`/relatorios/insumos${query ? `?${query}` : ""}`);
			if (!resposta) {
				throw new Error("Não foi possível gerar o relatório de insumos.");
			}
			setResultado({
				indicadores: resposta.indicadores || {},
				grafico: resposta.grafico || [],
				insumos: resposta.insumos || [],
				paginacao: resposta.paginacao || {},
			});
			setFiltrosAtivos(criterios);
		} catch (error) {
			console.error("Erro ao carregar relatório de insumos", error);
			setResultado({ indicadores: {}, grafico: [], insumos: [], paginacao: {} });
			setErro(error.message || "Não foi possível carregar o relatório de insumos.");
		} finally {
			setCarregando(false);
		}
	}

	function consultar(event) {
		event.preventDefault();
		if (filtros.dataInicio && filtros.dataFim && filtros.dataInicio > filtros.dataFim) {
			setErro("A data inicial não pode ser posterior à data final.");
			return;
		}
		carregarRelatorio({ ...filtros });
	}

	function limparFiltros() {
		const limpos = { dataInicio: "", dataFim: "" };
		setFiltros(limpos);
		carregarRelatorio(limpos);
	}

	async function exportarRelatorioPDF() {
		setExportandoPdf(true);
		setErro("");
		try {
			const parametros = new URLSearchParams();
			if (filtrosAtivos.dataInicio) parametros.set("dataInicio", filtrosAtivos.dataInicio);
			if (filtrosAtivos.dataFim) parametros.set("dataFim", filtrosAtivos.dataFim);
			const query = parametros.toString();
			await baixarPDFAutenticado(
				`/relatorios/insumos/pdf${query ? `?${query}` : ""}`,
				`relatorio-insumos-${new Date().toISOString().slice(0, 10)}.pdf`,
			);
		} catch (error) {
			console.error("Erro ao exportar relatório de insumos", error);
			setErro(error.message || "Não foi possível exportar o relatório em PDF.");
		} finally {
			setExportandoPdf(false);
		}
	}

	useEffect(() => {
		carregarRelatorio({ dataInicio: "", dataFim: "" });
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
						onClick={() => carregarRelatorio()}
						disabled={carregando}
						className="inline-flex items-center gap-2 rounded-lg border border-[#eadbd7] bg-[#fffaf9] px-3 py-2 text-sm font-medium text-[#514743]"
					>
						<RefreshCw size={16} className={carregando ? "animate-spin" : ""} />
						Atualizar
					</button>
					<button
						type="button"
						onClick={exportarRelatorioPDF}
						disabled={carregando || exportandoPdf || resultado.insumos.length === 0}
						className="inline-flex items-center gap-2 rounded-lg bg-[#b9827d] px-3 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
					>
						<Download size={16} />
						{exportandoPdf ? "Gerando PDF..." : "Exportar PDF"}
					</button>
				</div>
			</div>

			<form
				onSubmit={consultar}
				className="grid gap-3 rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-4 lg:items-end"
			>
				<label className="text-xs font-semibold text-[#8b7b76]">
					Data inicial de utilização
					<input
						type="date"
						value={filtros.dataInicio}
						onChange={(event) => setFiltros({ ...filtros, dataInicio: event.target.value })}
						className="mt-1 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2.5 text-sm text-[#514743] outline-none focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
					/>
				</label>
				<label className="text-xs font-semibold text-[#8b7b76]">
					Data final de utilização
					<input
						type="date"
						value={filtros.dataFim}
						onChange={(event) => setFiltros({ ...filtros, dataFim: event.target.value })}
						className="mt-1 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2.5 text-sm text-[#514743] outline-none focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
					/>
				</label>
				<div className="flex flex-wrap gap-2 sm:col-span-2">
					<button
						type="submit"
						disabled={carregando}
						className="inline-flex items-center gap-2 rounded-lg bg-[#8b5f5b] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
					>
						{carregando ? <LoaderCircle size={16} className="animate-spin" /> : <Search size={16} />}
						{carregando ? "Consultando..." : "Filtrar / Consultar"}
					</button>
					<button
						type="button"
						onClick={limparFiltros}
						disabled={carregando}
						className="rounded-lg border border-[#eadbd7] px-4 py-2.5 text-sm font-semibold text-[#8b5f5b] disabled:opacity-50"
					>
						Limpar filtros
					</button>
				</div>
			</form>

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
					<p className="text-sm text-[#8b7b76]">Nenhum dado de utilização disponível.</p>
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
