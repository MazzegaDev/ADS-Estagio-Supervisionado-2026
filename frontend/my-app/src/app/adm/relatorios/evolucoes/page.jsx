"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
	Area,
	AreaChart,
	Bar,
	BarChart,
	CartesianGrid,
	Legend,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";
import {
	Activity,
	CalendarDays,
	Camera,
	ClipboardCheck,
	Download,
	ExternalLink,
	FileText,
	LoaderCircle,
	RotateCcw,
	Search,
	Users,
} from "lucide-react";
import { apiClient } from "../../../../../utils/apiClient";

const CORES_GRAFICO = {
	evolucoes: "#8b5f5b",
	comFotos: "#8b5f5b",
	semFotos: "#b9827d",
};

function datasDoMesAtual() {
	const hoje = new Date();
	const dataFim = [
		hoje.getFullYear(),
		String(hoje.getMonth() + 1).padStart(2, "0"),
		String(hoje.getDate()).padStart(2, "0"),
	].join("-");
	return {
		dataInicio: `${dataFim.slice(0, 7)}-01`,
		dataFim,
		id_profissional: "",
		paciente: "",
		comFotos: "todos",
	};
}

function formatarData(data) {
	if (!data) return "—";
	const partes = String(data).slice(0, 10).split("-");
	return partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : "—";
}

function formatarQuantidade(valor) {
	return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 }).format(Number(valor) || 0);
}

function csvSeguro(valor) {
	const texto = String(valor ?? "").replace(/^\uFEFF/, "");
	const protegido = /^[\s\uFEFF]*[=+\-@]/.test(texto) ? `'${texto}` : texto;
	return `"${protegido.replace(/"/g, '""')}"`;
}

function CartaoIndicador({ titulo, valor, detalhe, icone: Icone, destaque = false }) {
	return (
		<article
			className={`relative overflow-hidden rounded-2xl border p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
				destaque
					? "border-[#b9827d] bg-gradient-to-br from-[#8b5f5b] to-[#b9827d] text-white"
					: "border-[#eadbd7] bg-white text-[#514743]"
			}`}
		>
			<div className="flex items-start justify-between gap-3">
				<div className="min-w-0">
					<p className={`text-sm font-medium ${destaque ? "text-white/80" : "text-[#8b7b76]"}`}>
						{titulo}
					</p>
					<p className={`mt-3 truncate text-2xl font-semibold ${destaque ? "text-white" : "text-[#514743]"}`}>
						{valor}
					</p>
					{detalhe && (
						<p className={`mt-1 text-xs ${destaque ? "text-white/75" : "text-[#8b7b76]"}`}>
							{detalhe}
						</p>
					)}
				</div>
				<span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
					destaque ? "bg-white/15 text-white" : "bg-[#fcf0ee] text-[#b9827d]"
				}`}>
					<Icone size={19} aria-hidden="true" />
				</span>
			</div>
		</article>
	);
}

function PainelGrafico({ titulo, descricao, children }) {
	return (
		<section className="rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-sm sm:p-6">
			<div className="mb-5">
				<h2 className="text-base font-semibold text-[#514743]">{titulo}</h2>
				<p className="mt-1 text-xs text-[#8b7b76]">{descricao}</p>
			</div>
			{children}
		</section>
	);
}

function TooltipEvolucoes({ active, payload, label }) {
	if (!active || !payload?.length) return null;
	return (
		<div className="rounded-xl border border-[#eadbd7] bg-white px-3 py-2 shadow-lg">
			<p className="text-xs font-medium text-[#8b7b76]">{label}</p>
			<p className="mt-1 text-sm font-semibold text-[#8b5f5b]">
				{formatarQuantidade(payload[0].value)} {payload[0].value === 1 ? "evolução" : "evoluções"}
			</p>
		</div>
	);
}

function TooltipProfissionais({ active, payload, label }) {
	if (!active || !payload?.length) return null;
	return (
		<div className="rounded-xl border border-[#eadbd7] bg-white px-3 py-2 shadow-lg">
			<p className="text-xs font-semibold text-[#514743]">{label}</p>
			{payload.map((item) => (
				<p key={item.dataKey} className="mt-1 text-xs" style={{ color: item.color }}>
					{item.name}: {formatarQuantidade(item.value)}
				</p>
			))}
		</div>
	);
}

export default function RelatorioEvolucoesPage() {
	const [filtros, setFiltros] = useState(datasDoMesAtual);
	const [filtrosAplicados, setFiltrosAplicados] = useState(datasDoMesAtual);
	const [profissionais, setProfissionais] = useState([]);
	const [relatorio, setRelatorio] = useState({
		estatisticas: {
			totalEvolucoes: 0,
			pacientesUnicos: 0,
			mediaPorPaciente: 0,
			taxaDocumentacaoFotografica: 0,
			totalFotos: 0,
			totalFotosAntes: 0,
			totalFotosDepois: 0,
		},
		graficos: { agrupamento: "diario", volumePorPeriodo: [], porProfissional: [] },
		listaDetalhada: [],
	});
	const [carregando, setCarregando] = useState(true);
	const [erro, setErro] = useState("");
	const [erroProfissionais, setErroProfissionais] = useState("");
	const requisicaoAtual = useRef(0);

	useEffect(() => {
		let ativo = true;
		async function carregarProfissionais() {
			try {
				const resposta = await apiClient.get("/profissional", { throwHttpErrors: true });
				if (!Array.isArray(resposta)) {
					throw new Error("Formato inesperado na resposta de profissionais.");
				}
				if (ativo) setProfissionais(resposta);
			} catch (error) {
				console.error("Erro ao carregar profissionais do relatório de evoluções", error);
				if (ativo) setErroProfissionais("Não foi possível carregar a lista de profissionais.");
			}
		}
		carregarProfissionais();
		return () => {
			ativo = false;
		};
	}, []);

	const carregarRelatorio = useCallback(async (filtrosAtivos) => {
		const requisicao = ++requisicaoAtual.current;
		const parametros = new URLSearchParams({
			dataInicio: filtrosAtivos.dataInicio,
			dataFim: filtrosAtivos.dataFim,
			comFotos: filtrosAtivos.comFotos,
		});
		if (filtrosAtivos.id_profissional) {
			parametros.set("id_profissional", filtrosAtivos.id_profissional);
		}
		if (filtrosAtivos.paciente) {
			parametros.set("paciente", filtrosAtivos.paciente);
		}

		setCarregando(true);
		setErro("");
		try {
			const resposta = await apiClient.get(
				`/relatorios/evolucoes?${parametros.toString()}`,
				{ throwHttpErrors: true },
			);
			if (requisicao !== requisicaoAtual.current) return;
			if (
				!resposta?.estatisticas
				|| !resposta?.graficos
				|| !Array.isArray(resposta.graficos.volumePorPeriodo)
				|| !Array.isArray(resposta.graficos.porProfissional)
				|| !Array.isArray(resposta.listaDetalhada)
			) {
				throw new Error("Formato inesperado na resposta do relatório de evoluções.");
			}
			setRelatorio(resposta);
		} catch (error) {
			console.error("Erro ao gerar relatório de evoluções", error);
			if (requisicao === requisicaoAtual.current) {
				setErro(error?.message || "Não foi possível gerar o relatório. Tente novamente.");
				setRelatorio({
					estatisticas: {
						totalEvolucoes: 0,
						pacientesUnicos: 0,
						mediaPorPaciente: 0,
						taxaDocumentacaoFotografica: 0,
						totalFotos: 0,
						totalFotosAntes: 0,
						totalFotosDepois: 0,
					},
					graficos: { agrupamento: "diario", volumePorPeriodo: [], porProfissional: [] },
					listaDetalhada: [],
				});
			}
		} finally {
			if (requisicao === requisicaoAtual.current) setCarregando(false);
		}
	}, []);

	useEffect(() => {
		carregarRelatorio(filtrosAplicados);
	}, [carregarRelatorio, filtrosAplicados]);

	function alterarFiltro(chave, valor) {
		setFiltros((atuais) => ({ ...atuais, [chave]: valor }));
	}

	function buscarRelatorio(event) {
		event.preventDefault();
		const hoje = datasDoMesAtual().dataFim;
		if (!filtros.dataInicio || !filtros.dataFim) {
			setErro("Informe a data inicial e a data final.");
			return;
		}
		if (filtros.dataInicio > filtros.dataFim) {
			setErro("A data inicial não pode ser posterior à data final.");
			return;
		}
		if (filtros.dataFim > hoje) {
			setErro("A data final não pode ser futura.");
			return;
		}
		setFiltrosAplicados({ ...filtros });
	}

	function limparFiltros() {
		const filtrosLimpos = datasDoMesAtual();
		setFiltros(filtrosLimpos);
		setFiltrosAplicados(filtrosLimpos);
	}

	function exportarCsv() {
		const cabecalho = [
			"Data",
			"Paciente",
			"Profissional",
			"Anotações",
			"Fotos Antes",
			"Fotos Depois",
			"Total de Fotos",
		];
		const linhas = relatorio.listaDetalhada.map((evolucao) => [
			formatarData(evolucao.data),
			evolucao.paciente_nome || "—",
			evolucao.profissional_nome || "—",
			evolucao.descricao || "—",
			evolucao.fotos_antes ?? 0,
			evolucao.fotos_depois ?? 0,
			evolucao.total_fotos ?? 0,
		]);
		const conteudo = [cabecalho, ...linhas]
			.map((linha) => linha.map(csvSeguro).join(";"))
			.join("\r\n");
		const arquivo = new Blob(["\uFEFF", conteudo], { type: "text/csv;charset=utf-8;" });
		const url = URL.createObjectURL(arquivo);
		const link = document.createElement("a");
		link.href = url;
		link.download = `relatorio-evolucoes-${filtrosAplicados.dataInicio}-${filtrosAplicados.dataFim}.csv`;
		document.body.appendChild(link);
		link.click();
		link.remove();
		window.setTimeout(() => URL.revokeObjectURL(url), 1000);
	}

	const classeCampo = "mt-1 w-full rounded-xl border border-[#eadbd7] bg-white px-3.5 py-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20";
	const estatisticas = relatorio.estatisticas;
	const mensagemErro = erro || erroProfissionais;

	return (
		<main className="mx-auto w-full max-w-[1500px] px-5 py-8 text-[#514743] sm:px-8 sm:py-10 lg:px-12 lg:py-12">
			<header className="flex flex-col gap-4 border-b border-[#eadbd7] pb-7 sm:flex-row sm:items-end sm:justify-between sm:pb-9">
				<div>
					<div className="inline-flex items-center gap-2 rounded-full bg-[#fcf0ee] px-3 py-1.5 text-xs font-semibold text-[#8b5f5b]">
						<Activity size={14} /> PAINEL CLÍNICO
					</div>
					<h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">
						Relatório de Evolução dos Clientes
					</h1>
					<p className="mt-2 max-w-2xl text-sm text-[#8b7b76]">
						Acompanhe os registros clínicos e a documentação fotográfica das evoluções.
					</p>
				</div>
				<div className="hidden items-center gap-2 rounded-xl border border-[#eadbd7] bg-white px-4 py-3 text-sm text-[#8b7b76] sm:flex">
					<CalendarDays size={17} className="text-[#b9827d]" />
					<span>{formatarData(filtros.dataInicio)} — {formatarData(filtros.dataFim)}</span>
				</div>
			</header>

			<form
				onSubmit={buscarRelatorio}
				className="mt-7 grid gap-4 rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-[1fr_1fr_1.1fr_1.3fr_1.1fr_auto_auto_auto] xl:items-end"
			>
				<div>
					<label htmlFor="evolucoes-data-inicio" className="text-xs font-semibold uppercase tracking-wide text-[#8b7b76]">
						Data Inicial
					</label>
					<input
						id="evolucoes-data-inicio"
						type="date"
						lang="pt-BR"
						required
						max={datasDoMesAtual().dataFim}
						value={filtros.dataInicio}
						onChange={(event) => alterarFiltro("dataInicio", event.target.value)}
						className={classeCampo}
					/>
				</div>
				<div>
					<label htmlFor="evolucoes-data-fim" className="text-xs font-semibold uppercase tracking-wide text-[#8b7b76]">
						Data Final
					</label>
					<input
						id="evolucoes-data-fim"
						type="date"
						lang="pt-BR"
						required
						max={datasDoMesAtual().dataFim}
						value={filtros.dataFim}
						onChange={(event) => alterarFiltro("dataFim", event.target.value)}
						className={classeCampo}
					/>
				</div>
				<div>
					<label htmlFor="evolucoes-profissional" className="text-xs font-semibold uppercase tracking-wide text-[#8b7b76]">
						Profissional
					</label>
					<select
						id="evolucoes-profissional"
						value={filtros.id_profissional}
						onChange={(event) => alterarFiltro("id_profissional", event.target.value)}
						className={classeCampo}
					>
						<option value="">Todos os profissionais</option>
						{profissionais.map((profissional) => (
							<option key={profissional.pro_id} value={profissional.pro_id}>
								{profissional.pro_nome}
							</option>
						))}
					</select>
				</div>
				<div>
					<label htmlFor="evolucoes-paciente" className="text-xs font-semibold uppercase tracking-wide text-[#8b7b76]">
						Paciente
					</label>
					<input
						id="evolucoes-paciente"
						type="search"
						maxLength={100}
						placeholder="Nome ou CPF"
						value={filtros.paciente}
						onChange={(event) => alterarFiltro("paciente", event.target.value)}
						className={classeCampo}
					/>
				</div>
				<div>
					<label htmlFor="evolucoes-com-fotos" className="text-xs font-semibold uppercase tracking-wide text-[#8b7b76]">
						Documentação fotográfica
					</label>
					<select
						id="evolucoes-com-fotos"
						value={filtros.comFotos}
						onChange={(event) => alterarFiltro("comFotos", event.target.value)}
						className={classeCampo}
					>
						<option value="todos">Todos</option>
						<option value="com_fotos">Com fotos</option>
						<option value="sem_fotos">Sem fotos</option>
					</select>
				</div>
				<button
					type="submit"
					disabled={carregando}
					className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#8b5f5b] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#754d49] focus:outline-none focus:ring-2 focus:ring-[#b9827d] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
				>
					{carregando ? <LoaderCircle size={17} className="animate-spin" /> : <Search size={17} />}
					{carregando ? "Consultando..." : "Filtrar / Consultar"}
				</button>
				<button
					type="button"
					onClick={limparFiltros}
					disabled={carregando}
					className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#eadbd7] bg-white px-4 py-3 text-sm font-semibold text-[#8b5f5b] transition hover:bg-[#fffaf9] focus:outline-none focus:ring-2 focus:ring-[#b9827d] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
				>
					<RotateCcw size={16} /> Limpar filtros
				</button>
				<button
					type="button"
					onClick={exportarCsv}
					disabled={carregando || relatorio.listaDetalhada.length === 0}
					className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#b9827d] bg-[#fcf0ee] px-4 py-3 text-sm font-semibold text-[#8b5f5b] transition hover:bg-[#f5e1dd] focus:outline-none focus:ring-2 focus:ring-[#b9827d] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
				>
					<Download size={17} /> Exportar CSV
				</button>
			</form>

			{mensagemErro && (
				<div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
					{mensagemErro}
				</div>
			)}

			<section aria-label="Indicadores das evoluções" className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
				<CartaoIndicador
					titulo="Total de evoluções"
					valor={carregando ? "—" : formatarQuantidade(estatisticas.totalEvolucoes)}
					detalhe="Registros no período filtrado"
					icone={ClipboardCheck}
				/>
				<CartaoIndicador
					titulo="Pacientes acompanhados"
					valor={carregando ? "—" : formatarQuantidade(estatisticas.pacientesUnicos)}
					detalhe="Pacientes únicos com evolução"
					icone={Users}
					destaque
				/>
				<CartaoIndicador
					titulo="Média por paciente"
					valor={carregando ? "—" : formatarQuantidade(estatisticas.mediaPorPaciente)}
					detalhe="Evoluções por paciente no período"
					icone={Activity}
				/>
				<CartaoIndicador
					titulo="Documentação fotográfica"
					valor={carregando ? "—" : `${formatarQuantidade(estatisticas.taxaDocumentacaoFotografica)}%`}
					detalhe={carregando
						? "—"
						: `${formatarQuantidade(estatisticas.totalFotosAntes)} Antes · ${formatarQuantidade(estatisticas.totalFotosDepois)} Depois (${formatarQuantidade(estatisticas.totalFotos)} fotos)`}
					icone={Camera}
				/>
			</section>

			<section aria-label="Gráficos do relatório" className="mt-7 grid gap-5 xl:grid-cols-[1.65fr_1fr]">
				<PainelGrafico
					titulo="Ritmo das evoluções"
					descricao={`Volume ${relatorio.graficos.agrupamento === "diario" ? "diário" : "semanal"} no período selecionado`}
				>
					{carregando ? (
						<div className="flex h-[290px] items-center justify-center gap-2 text-sm text-[#8b7b76]">
							<LoaderCircle size={18} className="animate-spin text-[#b9827d]" /> Carregando gráfico...
						</div>
					) : relatorio.graficos.volumePorPeriodo.length === 0 ? (
						<div className="flex h-[290px] flex-col items-center justify-center rounded-xl border border-dashed border-[#eadbd7] bg-[#fffaf9] text-center">
							<Activity size={24} className="text-[#b9827d]" />
							<p className="mt-3 text-sm font-medium text-[#514743]">Sem evoluções neste período</p>
							<p className="mt-1 text-xs text-[#8b7b76]">Ajuste os filtros para visualizar o ritmo de acompanhamento.</p>
						</div>
					) : (
						<ResponsiveContainer width="100%" height={290}>
							<AreaChart data={relatorio.graficos.volumePorPeriodo} margin={{ top: 8, right: 12, left: -20, bottom: 4 }}>
								<defs>
									<linearGradient id="evolucoesArea" x1="0" y1="0" x2="0" y2="1">
										<stop offset="0%" stopColor="#b9827d" stopOpacity={0.28} />
										<stop offset="95%" stopColor="#b9827d" stopOpacity={0.02} />
									</linearGradient>
								</defs>
								<CartesianGrid stroke="#f0e5e2" strokeDasharray="4 4" vertical={false} />
								<XAxis dataKey="periodo" tickLine={false} axisLine={false} tick={{ fill: "#8b7b76", fontSize: 11 }} minTickGap={18} />
								<YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#8b7b76", fontSize: 11 }} width={42} />
								<Tooltip content={<TooltipEvolucoes />} cursor={{ stroke: "#d8a6a1", strokeDasharray: "4 4" }} />
								<Area
									type="monotone"
									dataKey="quantidade"
									name="Evoluções"
									stroke={CORES_GRAFICO.evolucoes}
									strokeWidth={3}
									fill="url(#evolucoesArea)"
									activeDot={{ r: 6, stroke: "#fff", strokeWidth: 2, fill: CORES_GRAFICO.evolucoes }}
								/>
							</AreaChart>
						</ResponsiveContainer>
					)}
				</PainelGrafico>

				<PainelGrafico
					titulo="Evoluções por profissional"
					descricao="Comparativo de registros com e sem documentação fotográfica"
				>
					{carregando ? (
						<div className="flex h-[290px] items-center justify-center gap-2 text-sm text-[#8b7b76]">
							<LoaderCircle size={18} className="animate-spin text-[#b9827d]" /> Carregando gráfico...
						</div>
					) : relatorio.graficos.porProfissional.length === 0 ? (
						<div className="flex h-[290px] flex-col items-center justify-center rounded-xl border border-dashed border-[#eadbd7] bg-[#fffaf9] text-center">
							<Users size={24} className="text-[#b9827d]" />
							<p className="mt-3 text-sm font-medium text-[#514743]">Sem dados por profissional</p>
						</div>
					) : (
						<ResponsiveContainer width="100%" height={290}>
							<BarChart data={relatorio.graficos.porProfissional} margin={{ top: 8, right: 8, left: -20, bottom: 4 }}>
								<CartesianGrid stroke="#f0e5e2" strokeDasharray="4 4" vertical={false} />
								<XAxis dataKey="profissional" tickLine={false} axisLine={false} tick={{ fill: "#8b7b76", fontSize: 10 }} interval={0} angle={-15} textAnchor="end" height={56} />
								<YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#8b7b76", fontSize: 11 }} width={42} />
								<Tooltip content={<TooltipProfissionais />} cursor={{ fill: "#fcf0ee" }} />
								<Legend wrapperStyle={{ fontSize: "11px", color: "#8b7b76" }} />
								<Bar dataKey="comFotos" name="Com fotos" stackId="fotos" fill={CORES_GRAFICO.comFotos} radius={[0, 0, 0, 0]} />
								<Bar dataKey="semFotos" name="Sem fotos" stackId="fotos" fill={CORES_GRAFICO.semFotos} radius={[4, 4, 0, 0]} />
							</BarChart>
						</ResponsiveContainer>
					)}
				</PainelGrafico>
			</section>

			<section className="mt-7 overflow-hidden rounded-2xl border border-[#eadbd7] bg-white shadow-sm">
				<div className="flex flex-col gap-3 border-b border-[#eadbd7] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
					<div>
						<h2 className="text-base font-semibold text-[#514743]">Evoluções detalhadas</h2>
						<p className="mt-1 text-xs text-[#8b7b76]">
							{carregando ? "Atualizando resultados..." : `${relatorio.listaDetalhada.length} registro(s) encontrados`}
						</p>
					</div>
					<span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#fcf0ee] px-3 py-1.5 text-xs font-medium text-[#8b5f5b]">
						<CalendarDays size={14} /> Mais recentes primeiro
					</span>
				</div>
				{carregando ? (
					<div className="flex min-h-52 flex-col items-center justify-center gap-3 text-sm text-[#8b7b76]">
						<LoaderCircle size={26} className="animate-spin text-[#b9827d]" />
						<span>Carregando evoluções...</span>
					</div>
				) : erro ? (
					<div className="flex min-h-52 flex-col items-center justify-center px-5 text-center">
						<p className="text-sm font-semibold text-[#514743]">Não foi possível carregar os registros</p>
						<p className="mt-1 text-xs text-[#8b7b76]">Revise os filtros ou tente consultar novamente.</p>
					</div>
				) : relatorio.listaDetalhada.length === 0 ? (
					<div className="flex min-h-52 flex-col items-center justify-center px-5 text-center">
						<span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fcf0ee] text-[#b9827d]">
							<FileText size={22} />
						</span>
						<p className="mt-3 text-sm font-semibold text-[#514743]">Nenhuma evolução encontrada</p>
						<p className="mt-1 text-xs text-[#8b7b76]">Ajuste o período, paciente, profissional ou documentação fotográfica.</p>
					</div>
				) : (
					<div className="overflow-x-auto">
						<table className="w-full min-w-[1050px] border-collapse text-left">
							<thead className="bg-[#fffaf9]">
								<tr className="text-[11px] font-semibold uppercase tracking-wide text-[#8b7b76]">
									<th className="px-5 py-3.5">Data</th>
									<th className="px-5 py-3.5">Paciente</th>
									<th className="px-5 py-3.5">Profissional</th>
									<th className="px-5 py-3.5">Anotações</th>
									<th className="px-5 py-3.5">Documentação fotográfica</th>
									<th className="px-5 py-3.5">Prontuário</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-[#f1e8e5]">
								{relatorio.listaDetalhada.map((evolucao) => (
									<tr key={evolucao.evolucao_id} className="transition hover:bg-[#fffaf9]">
										<td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-[#514743]">
											{formatarData(evolucao.data)}
										</td>
										<td className="px-5 py-4 text-sm text-[#514743]">
											<span className="font-medium">{evolucao.paciente_nome || "—"}</span>
										</td>
										<td className="px-5 py-4 text-sm text-[#514743]">{evolucao.profissional_nome || "—"}</td>
										<td className="max-w-[360px] px-5 py-4 text-sm text-[#6f625e]">
											<p className="truncate" title={evolucao.descricao || ""}>{evolucao.descricao || "—"}</p>
										</td>
										<td className="px-5 py-4">
											<div className="flex flex-wrap gap-2">
												<span className="rounded-full bg-[#fcf0ee] px-2.5 py-1 text-xs font-medium text-[#8b5f5b]">
													{formatarQuantidade(evolucao.fotos_antes)} Antes
												</span>
												<span className="rounded-full bg-[#f5e8e4] px-2.5 py-1 text-xs font-medium text-[#8b5f5b]">
													{formatarQuantidade(evolucao.fotos_depois)} Depois
												</span>
											</div>
										</td>
										<td className="px-5 py-4">
											<Link
												href={`/adm/pacientes/evolucao/${evolucao.paciente_id}`}
												title={`Abrir prontuário de ${evolucao.paciente_nome || "paciente"}`}
												aria-label={`Abrir prontuário de evolução de ${evolucao.paciente_nome || "paciente"}`}
												className="inline-flex items-center gap-1.5 rounded-lg border border-[#eadbd7] px-3 py-2 text-xs font-semibold text-[#8b5f5b] transition hover:border-[#b9827d] hover:bg-[#fcf0ee] focus:outline-none focus:ring-2 focus:ring-[#b9827d]"
											>
												<ExternalLink size={14} /> Abrir
											</Link>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
			</section>
			<p className="mt-4 text-center text-[11px] text-[#a28f89]">
				A taxa fotográfica representa a proporção de evoluções com ao menos uma foto vinculada.
			</p>
		</main>
	);
}
