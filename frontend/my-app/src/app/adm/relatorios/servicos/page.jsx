"use client";

import { useCallback, useEffect, useState } from "react";
import {
	Bar,
	BarChart,
	CartesianGrid,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";
import { Download, LoaderCircle, RefreshCw, Search, Wrench } from "lucide-react";
import { apiClient } from "../../../../../utils/apiClient";
import { baixarPDFAutenticado } from "../../../../../utils/downloadPdf";

const relatorioVazio = {
	estatisticas: { totalServicos: 0, valorMedio: 0, servicoMaisDemandado: null },
	graficos: [],
	listaDetalhada: [],
};

function datasDoMesAtual() {
	const hoje = new Date();
	const dataFim = [
		hoje.getFullYear(),
		String(hoje.getMonth() + 1).padStart(2, "0"),
		String(hoje.getDate()).padStart(2, "0"),
	].join("-");
	return { dataInicio: `${dataFim.slice(0, 7)}-01`, dataFim, busca: "" };
}

function formatarMoeda(valor) {
	return Number(valor || 0).toLocaleString("pt-BR", {
		style: "currency",
		currency: "BRL",
		minimumFractionDigits: 2,
	});
}

function Indicador({ titulo, valor, detalhe }) {
	return (
		<article className="rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-sm">
			<div className="flex items-center justify-between gap-3">
				<p className="text-sm font-medium text-[#8b7b76]">{titulo}</p>
				<Wrench size={17} className="text-[#b9827d]" aria-hidden="true" />
			</div>
			<p className="mt-3 truncate text-2xl font-semibold text-[#514743]">{valor}</p>
			{detalhe && <p className="mt-1 text-xs text-[#8b7b76]">{detalhe}</p>}
		</article>
	);
}

export default function RelatorioServicosPage() {
	const [filtros, setFiltros] = useState(datasDoMesAtual);
	const [filtrosAtivos, setFiltrosAtivos] = useState(datasDoMesAtual);
	const [relatorio, setRelatorio] = useState(relatorioVazio);
	const [carregando, setCarregando] = useState(true);
	const [exportandoPdf, setExportandoPdf] = useState(false);
	const [erro, setErro] = useState("");

	const carregarRelatorio = useCallback(async (criterios) => {
		const parametros = new URLSearchParams();
		for (const chave of ["dataInicio", "dataFim", "busca"]) {
			if (criterios[chave]) parametros.set(chave, criterios[chave]);
		}

		setCarregando(true);
		setErro("");
		try {
			const query = parametros.toString();
			const resposta = await apiClient.get(
				`/relatorios/servicos${query ? `?${query}` : ""}`,
				{ throwHttpErrors: true },
			);
			if (
				!resposta?.estatisticas
				|| !Array.isArray(resposta.graficos)
				|| !Array.isArray(resposta.listaDetalhada)
			) {
				throw new Error("Formato inesperado na resposta do relatório de serviços.");
			}
			setRelatorio(resposta);
			setFiltrosAtivos(criterios);
		} catch (error) {
			console.error("Erro ao carregar relatório de serviços", error);
			setRelatorio(relatorioVazio);
			setErro(error.message || "Não foi possível gerar o relatório de serviços.");
		} finally {
			setCarregando(false);
		}
	}, []);

	useEffect(() => {
		carregarRelatorio(datasDoMesAtual());
	}, [carregarRelatorio]);

	function consultar(event) {
		event.preventDefault();
		if (filtros.dataInicio && filtros.dataFim && filtros.dataInicio > filtros.dataFim) {
			setErro("A data inicial não pode ser posterior à data final.");
			return;
		}
		carregarRelatorio({ ...filtros, busca: filtros.busca.trim() });
	}

	function limparFiltros() {
		const limpos = { dataInicio: "", dataFim: "", busca: "" };
		setFiltros(limpos);
		carregarRelatorio(limpos);
	}

	async function exportarPDF() {
		setExportandoPdf(true);
		setErro("");
		try {
			const parametros = new URLSearchParams();
			for (const chave of ["dataInicio", "dataFim", "busca"]) {
				if (filtrosAtivos[chave]) parametros.set(chave, filtrosAtivos[chave]);
			}
			const query = parametros.toString();
			await baixarPDFAutenticado(
				`/relatorios/servicos/pdf${query ? `?${query}` : ""}`,
				`relatorio-servicos-${new Date().toISOString().slice(0, 10)}.pdf`,
			);
		} catch (error) {
			console.error("Erro ao exportar relatório de serviços", error);
			setErro(error.message || "Não foi possível exportar o relatório em PDF.");
		} finally {
			setExportandoPdf(false);
		}
	}

	const servicoMaisDemandado = relatorio.estatisticas.servicoMaisDemandado;
	const classeCampo = "mt-1 w-full rounded-xl border border-[#eadbd7] bg-white px-3.5 py-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20";

	return (
		<main className="mx-auto w-full max-w-[1500px] space-y-6 px-5 py-8 text-[#514743] sm:px-8 sm:py-10 lg:px-12 lg:py-12">
			<header className="border-b border-[#eadbd7] pb-7">
				<p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8b7b76]">Relatórios</p>
				<h1 className="mt-1 text-2xl font-bold sm:text-3xl">Relatório de Serviços</h1>
				<p className="mt-1 text-sm text-[#8b7b76]">
					Catálogo e demanda de serviços em agendamentos não cancelados.
				</p>
			</header>

			<form
				onSubmit={consultar}
				className="grid gap-4 rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
			>
				<label className="text-xs font-semibold text-[#8b7b76]">
					Data inicial do agendamento
					<input
						type="date"
						value={filtros.dataInicio}
						onChange={(event) => setFiltros({ ...filtros, dataInicio: event.target.value })}
						className={classeCampo}
					/>
				</label>
				<label className="text-xs font-semibold text-[#8b7b76]">
					Data final do agendamento
					<input
						type="date"
						value={filtros.dataFim}
						onChange={(event) => setFiltros({ ...filtros, dataFim: event.target.value })}
						className={classeCampo}
					/>
				</label>
				<label className="text-xs font-semibold text-[#8b7b76] sm:col-span-2 lg:col-span-1">
					Buscar serviço
					<input
						type="search"
						maxLength={100}
						value={filtros.busca}
						onChange={(event) => setFiltros({ ...filtros, busca: event.target.value })}
						placeholder="Nome do serviço"
						className={classeCampo}
					/>
				</label>
				<div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-2">
					<button
						type="submit"
						disabled={carregando}
						className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#8b5f5b] px-4 py-3 text-sm font-semibold text-white hover:bg-[#754e4a] disabled:opacity-60"
					>
						{carregando ? <LoaderCircle size={16} className="animate-spin" /> : <Search size={16} />}
						{carregando ? "Consultando..." : "Filtrar / Consultar"}
					</button>
					<button
						type="button"
						onClick={limparFiltros}
						disabled={carregando}
						className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#eadbd7] px-4 py-3 text-sm font-semibold text-[#8b5f5b] hover:bg-[#fffaf9] disabled:opacity-50"
					>
						<RefreshCw size={16} /> Limpar filtros
					</button>
					<button
						type="button"
						onClick={exportarPDF}
						disabled={carregando || exportandoPdf || relatorio.listaDetalhada.length === 0}
						className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#b9827d] bg-[#fcf0ee] px-4 py-3 text-sm font-semibold text-[#8b5f5b] hover:bg-[#f5e1dd] disabled:cursor-not-allowed disabled:opacity-50"
					>
						<Download size={16} /> {exportandoPdf ? "Gerando PDF..." : "Exportar PDF"}
					</button>
				</div>
			</form>

			{erro && (
				<div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
					{erro}
				</div>
			)}

			<section aria-label="Indicadores de serviços" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
				<Indicador titulo="Serviços cadastrados" valor={relatorio.estatisticas.totalServicos ?? 0} />
				<Indicador titulo="Valor médio" valor={formatarMoeda(relatorio.estatisticas.valorMedio)} />
				<Indicador
					titulo="Serviço mais demandado"
					valor={servicoMaisDemandado?.nome || "—"}
					detalhe={`${servicoMaisDemandado?.totalAgendamentos ?? 0} agendamentos no período`}
				/>
				<Indicador
					titulo="Vínculos serviço-agendamento"
					valor={relatorio.listaDetalhada.reduce(
						(total, servico) => total + Number(servico.totalAgendamentos || 0),
						0,
					)}
					detalhe="Uma consulta pode conter mais de um serviço"
				/>
			</section>

			<section className="rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-sm">
				<div className="mb-5">
					<h2 className="text-lg font-semibold">Serviços mais agendados</h2>
					<p className="mt-1 text-xs text-[#8b7b76]">Agendamentos não cancelados, incluindo serviços vinculados a tratamentos.</p>
				</div>
				{carregando ? (
					<p role="status" className="py-12 text-center text-sm text-[#8b7b76]">Carregando gráfico...</p>
				) : relatorio.graficos.length ? (
					<div className="overflow-x-auto">
						<div className="min-w-[520px]">
							<ResponsiveContainer width="100%" height={Math.max(260, relatorio.graficos.length * 38)}>
								<BarChart data={relatorio.graficos} layout="vertical" margin={{ left: 16, right: 24 }}>
									<CartesianGrid stroke="#eadbd7" strokeDasharray="3 3" horizontal={false} />
									<XAxis type="number" allowDecimals={false} tick={{ fill: "#8b7b76", fontSize: 11 }} />
									<YAxis type="category" dataKey="nome" width={160} tick={{ fill: "#514743", fontSize: 11 }} />
									<Tooltip
										formatter={(valor) => [`${valor} agendamentos`, "Demanda"]}
										contentStyle={{ borderColor: "#eadbd7", borderRadius: 12 }}
									/>
									<Bar dataKey="totalAgendamentos" name="Agendamentos" fill="#b9827d" radius={[0, 5, 5, 0]} />
								</BarChart>
							</ResponsiveContainer>
						</div>
					</div>
				) : (
					<p className="py-12 text-center text-sm text-[#8b7b76]">Nenhum serviço encontrado para os filtros aplicados.</p>
				)}
			</section>

			<section className="overflow-hidden rounded-2xl border border-[#eadbd7] bg-white shadow-sm">
				<div className="border-b border-[#eadbd7] px-5 py-4">
					<h2 className="font-semibold">Detalhamento dos serviços</h2>
					<p className="mt-1 text-xs text-[#8b7b76]">{relatorio.listaDetalhada.length} serviços no catálogo filtrado</p>
				</div>
				{carregando ? (
					<p role="status" className="px-5 py-12 text-center text-sm text-[#8b7b76]">Carregando relatório...</p>
				) : relatorio.listaDetalhada.length ? (
					<div className="overflow-x-auto">
						<table className="min-w-full text-left text-sm">
							<thead className="bg-[#fffaf9] text-[#514743]">
								<tr>
									{["Serviço", "Duração", "Valor", "Agendamentos no período"].map((coluna) => (
										<th key={coluna} className="whitespace-nowrap px-4 py-3 font-semibold">{coluna}</th>
									))}
								</tr>
							</thead>
							<tbody>
								{relatorio.listaDetalhada.map((servico) => (
									<tr key={servico.id} className="border-t border-[#eadbd7]">
										<td className="px-4 py-3 font-medium">{servico.nome || "—"}</td>
										<td className="whitespace-nowrap px-4 py-3">{servico.duracao || "—"}</td>
										<td className="whitespace-nowrap px-4 py-3">{formatarMoeda(servico.valor)}</td>
										<td className="px-4 py-3">{servico.totalAgendamentos ?? 0}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				) : (
					<p className="px-5 py-12 text-center text-sm text-[#8b7b76]">
						Nenhum serviço encontrado. Ajuste a busca ou consulte outro período.
					</p>
				)}
			</section>
		</main>
	);
}
