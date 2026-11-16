"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
	Area,
	AreaChart,
	CartesianGrid,
	Cell,
	Legend,
	Pie,
	PieChart,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";
import {
	Activity,
	CalendarDays,
	Check,
	ClipboardCheck,
	Download,
	LoaderCircle,
	RotateCcw,
	Search,
	Stethoscope,
	Users,
} from "lucide-react";
import { apiClient } from "../../../../../utils/apiClient";

const CORES_GRAFICO = ["#8b5f5b", "#b9827d", "#d8a6a1", "#c5a77d", "#9d8b83", "#eadbd7"];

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
			{destaque && (
				<div className="pointer-events-none absolute -bottom-8 -right-6 h-28 w-28 rounded-full border-[18px] border-white/10" />
			)}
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

function TooltipArea({ active, payload, label }) {
	if (!active || !payload?.length) return null;
	return (
		<div className="rounded-xl border border-[#eadbd7] bg-white px-3 py-2 shadow-lg">
			<p className="text-xs font-medium text-[#8b7b76]">{label}</p>
			<p className="mt-1 text-sm font-semibold text-[#8b5f5b]">
				{formatarQuantidade(payload[0].value)} {payload[0].value === 1 ? "avaliação" : "avaliações"}
			</p>
		</div>
	);
}

function TooltipRosca({ active, payload }) {
	if (!active || !payload?.length) return null;
	return (
		<div className="rounded-xl border border-[#eadbd7] bg-white px-3 py-2 shadow-lg">
			<p className="text-xs font-medium text-[#514743]">{payload[0].name}</p>
			<p className="mt-1 text-sm font-semibold text-[#8b5f5b]">
				{formatarQuantidade(payload[0].value)} {payload[0].value === 1 ? "avaliação" : "avaliações"}
			</p>
		</div>
	);
}

export default function RelatorioAvaliacoesPage() {
	const [filtros, setFiltros] = useState(datasDoMesAtual);
	const [filtrosAplicados, setFiltrosAplicados] = useState(datasDoMesAtual);
	const [profissionais, setProfissionais] = useState([]);
	const [relatorio, setRelatorio] = useState({
		estatisticas: { totalAvaliacoes: 0, mediaDiaria: 0 },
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
				console.error("Erro ao carregar profissionais do relatório de avaliações", error);
				if (ativo) setErroProfissionais("Não foi possível carregar a lista de profissionais.");
			}
		}
		carregarProfissionais();
		return () => {
			ativo = false;
		};
	}, []);

	const carregarRelatorio = useCallback(async (filtrosAplicados) => {
		const requisicao = ++requisicaoAtual.current;
		const parametros = new URLSearchParams({
			dataInicio: filtrosAplicados.dataInicio,
			dataFim: filtrosAplicados.dataFim,
		});
		if (filtrosAplicados.id_profissional) {
			parametros.set("id_profissional", filtrosAplicados.id_profissional);
		}
		if (filtrosAplicados.paciente) {
			parametros.set("paciente", filtrosAplicados.paciente);
		}
		setCarregando(true);
		setErro("");
		try {
			const resposta = await apiClient.get(
				`/relatorios/avaliacoes?${parametros.toString()}`,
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
				throw new Error("Formato inesperado na resposta do relatório de avaliações.");
			}
			setRelatorio(resposta);
		} catch (error) {
			console.error("Erro ao gerar relatório de avaliações", error);
			if (requisicao === requisicaoAtual.current) {
				setErro(error?.message || "Não foi possível gerar o relatório. Tente novamente.");
				setRelatorio({
					estatisticas: { totalAvaliacoes: 0, mediaDiaria: 0 },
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

	function limparFiltros() {
		const filtrosLimpos = datasDoMesAtual();
		setFiltros(filtrosLimpos);
		setFiltrosAplicados(filtrosLimpos);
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

	function exportarCsv() {
		const cabecalho = [
			"Data",
			"Paciente",
			"CPF do paciente",
			"Profissional responsável",
			"Queixa / objetivo",
			"Resultado / diagnóstico",
			"Status",
			"Observações",
		];
		const linhas = relatorio.listaDetalhada.map((avaliacao) => [
			formatarData(avaliacao.dataAvaliacao),
			avaliacao.paciente_nome || "—",
			avaliacao.paciente_cpf || "—",
			avaliacao.profissional_nome || "—",
			avaliacao.queixa || "—",
			avaliacao.resultado || "—",
			avaliacao.status || "—",
			avaliacao.observacao || "—",
		]);
		const conteudo = [cabecalho, ...linhas]
			.map((linha) => linha.map(csvSeguro).join(";"))
			.join("\r\n");
		const arquivo = new Blob(["\uFEFF", conteudo], { type: "text/csv;charset=utf-8;" });
		const url = URL.createObjectURL(arquivo);
		const link = document.createElement("a");
		link.href = url;
		link.download = `relatorio-avaliacoes-${filtrosAplicados.dataInicio}-${filtrosAplicados.dataFim}.csv`;
		document.body.appendChild(link);
		link.click();
		link.remove();
		URL.revokeObjectURL(url);
	}

	const melhorProfissional = relatorio.estatisticas.profissionalDestaque;
	const mensagemErro = erro || erroProfissionais;
	const classeCampo = "mt-1 w-full rounded-xl border border-[#eadbd7] bg-white px-3.5 py-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20";
	const dadosTemporais = relatorio.graficos.volumePorPeriodo;
	const distribuicao = relatorio.graficos.porProfissional;

	return (
		<main className="mx-auto w-full max-w-[1500px] px-5 py-8 text-[#514743] sm:px-8 sm:py-10 lg:px-12 lg:py-12">
			<header className="flex flex-col gap-4 border-b border-[#eadbd7] pb-7 sm:flex-row sm:items-end sm:justify-between sm:pb-9">
				<div>
					{/* <div className="inline-flex items-center gap-2 rounded-full bg-[#fcf0ee] px-3 py-1.5 text-xs font-semibold text-[#8b5f5b]">
						<Activity size={14} /> PAINEL EXECUTIVO
					</div> */}
					<h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">
						Relatório de Avaliações
					</h1>
					<p className="mt-2 max-w-2xl text-sm text-[#8b7b76]">
						Acompanhe o volume de avaliações e a distribuição por profissional no período selecionado.
					</p>
				</div>
				<div className="hidden items-center gap-2 rounded-xl border border-[#eadbd7] bg-white px-4 py-3 text-sm text-[#8b7b76] sm:flex">
					<CalendarDays size={17} className="text-[#b9827d]" />
					<span>
						{formatarData(filtros.dataInicio)} — {formatarData(filtros.dataFim)}
					</span>
				</div>
			</header>

			<form
				onSubmit={buscarRelatorio}
				className="mt-7 grid gap-4 rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.1fr_1.3fr_auto_auto_auto] lg:items-end"
			>
				<div>
					<label htmlFor="avaliacoes-data-inicio" className="text-xs font-semibold uppercase tracking-wide text-[#8b7b76]">
						Data Inicial
					</label>
					<input
						id="avaliacoes-data-inicio"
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
					<label htmlFor="avaliacoes-data-fim" className="text-xs font-semibold uppercase tracking-wide text-[#8b7b76]">
						Data Final
					</label>
					<input
						id="avaliacoes-data-fim"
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
					<label htmlFor="avaliacoes-profissional" className="text-xs font-semibold uppercase tracking-wide text-[#8b7b76]">
						Profissional
					</label>
					<select
						id="avaliacoes-profissional"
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
					<label htmlFor="avaliacoes-paciente" className="text-xs font-semibold uppercase tracking-wide text-[#8b7b76]">
						Paciente
					</label>
					<input
						id="avaliacoes-paciente"
						type="search"
						maxLength={100}
						placeholder="Nome ou CPF"
						value={filtros.paciente}
						onChange={(event) => alterarFiltro("paciente", event.target.value)}
						className={classeCampo}
					/>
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

			<section aria-label="Indicadores de avaliações" className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
				<CartaoIndicador
					titulo="Total de avaliações"
					valor={carregando ? "—" : formatarQuantidade(relatorio.estatisticas.totalAvaliacoes)}
					detalhe="Registros no período filtrado"
					icone={ClipboardCheck}
				/>
				<CartaoIndicador
					titulo="Pacientes únicos"
					valor={carregando ? "—" : formatarQuantidade(relatorio.estatisticas.pacientesUnicos)}
					detalhe="Pessoas avaliadas no período"
					icone={Users}
				/>
				<CartaoIndicador
					titulo="Profissional destaque"
					valor={carregando ? "—" : melhorProfissional?.nome || "—"}
					detalhe={melhorProfissional
						? `${formatarQuantidade(melhorProfissional.quantidade)} avaliação(ões) no período`
						: "Sem avaliações para o filtro selecionado"}
					icone={Stethoscope}
				/>
				<CartaoIndicador
					titulo="Média diária"
					valor={carregando ? "—" : formatarQuantidade(relatorio.estatisticas.mediaDiaria)}
					detalhe="Avaliações por dia corrido no período"
					icone={Activity}
				/>
			</section>

			<section aria-label="Gráficos do relatório" className="mt-7 grid gap-5 xl:grid-cols-[1.65fr_1fr]">
				<PainelGrafico
					titulo="Evolução das avaliações"
					descricao={`Volume ${relatorio.graficos.agrupamento === "diario" ? "diário" : "semanal"} no período selecionado`}
				>
					{carregando ? (
						<div className="flex h-[290px] items-center justify-center gap-2 text-sm text-[#8b7b76]">
							<LoaderCircle size={18} className="animate-spin text-[#b9827d]" /> Carregando gráfico...
						</div>
					) : dadosTemporais.length === 0 ? (
						<div className="flex h-[290px] flex-col items-center justify-center rounded-xl border border-dashed border-[#eadbd7] bg-[#fffaf9] text-center">
							<Activity size={24} className="text-[#b9827d]" />
							<p className="mt-3 text-sm font-medium text-[#514743]">Sem avaliações neste período</p>
							<p className="mt-1 text-xs text-[#8b7b76]">Ajuste os filtros para visualizar a evolução.</p>
						</div>
					) : (
						<ResponsiveContainer width="100%" height={290}>
							<AreaChart data={dadosTemporais} margin={{ top: 8, right: 12, left: -20, bottom: 4 }}>
								<defs>
									<linearGradient id="avaliacoesArea" x1="0" y1="0" x2="0" y2="1">
										<stop offset="0%" stopColor="#b9827d" stopOpacity={0.28} />
										<stop offset="95%" stopColor="#b9827d" stopOpacity={0.02} />
									</linearGradient>
								</defs>
								<CartesianGrid stroke="#f0e5e2" strokeDasharray="4 4" vertical={false} />
								<XAxis
									dataKey="periodo"
									tickLine={false}
									axisLine={false}
									tick={{ fill: "#8b7b76", fontSize: 11 }}
									minTickGap={18}
								/>
								<YAxis
									allowDecimals={false}
									tickLine={false}
									axisLine={false}
									tick={{ fill: "#8b7b76", fontSize: 11 }}
									width={42}
								/>
								<Tooltip content={<TooltipArea />} cursor={{ stroke: "#d8a6a1", strokeDasharray: "4 4" }} />
								<Area
									type="monotone"
									dataKey="quantidade"
									name="Avaliações"
									stroke="#8b5f5b"
									strokeWidth={3}
									fill="url(#avaliacoesArea)"
									activeDot={{ r: 6, stroke: "#fff", strokeWidth: 2, fill: "#8b5f5b" }}
								/>
							</AreaChart>
						</ResponsiveContainer>
					)}
				</PainelGrafico>

				<PainelGrafico
					titulo="Por profissional"
					descricao="Participação de cada profissional nas avaliações"
				>
					{carregando ? (
						<div className="flex h-[290px] items-center justify-center gap-2 text-sm text-[#8b7b76]">
							<LoaderCircle size={18} className="animate-spin text-[#b9827d]" /> Carregando gráfico...
						</div>
					) : distribuicao.length === 0 ? (
						<div className="flex h-[290px] flex-col items-center justify-center rounded-xl border border-dashed border-[#eadbd7] bg-[#fffaf9] text-center">
							<Users size={24} className="text-[#b9827d]" />
							<p className="mt-3 text-sm font-medium text-[#514743]">Sem dados por profissional</p>
						</div>
					) : (
						<div className="relative">
							<ResponsiveContainer width="100%" height={290}>
								<PieChart>
									<Pie
										data={distribuicao}
										dataKey="quantidade"
										nameKey="profissional"
										innerRadius={72}
										outerRadius={102}
										paddingAngle={3}
										stroke="#fff"
										strokeWidth={3}
									>
										{distribuicao.map((item, indice) => (
											<Cell key={`${item.profissional}-${indice}`} fill={CORES_GRAFICO[indice % CORES_GRAFICO.length]} />
										))}
									</Pie>
									<Tooltip content={<TooltipRosca />} />
									<Legend
										verticalAlign="bottom"
										iconType="circle"
										iconSize={8}
										wrapperStyle={{ fontSize: "11px", color: "#8b7b76" }}
									/>
								</PieChart>
							</ResponsiveContainer>
							<div className="pointer-events-none absolute inset-x-0 top-[85px] text-center">
								<p className="text-2xl font-semibold text-[#514743]">
									{formatarQuantidade(relatorio.estatisticas.totalAvaliacoes)}
								</p>
								<p className="text-[11px] text-[#8b7b76]">avaliações</p>
							</div>
						</div>
					)}
				</PainelGrafico>
			</section>

			<section className="mt-7 overflow-hidden rounded-2xl border border-[#eadbd7] bg-white shadow-sm">
				<div className="flex flex-col gap-3 border-b border-[#eadbd7] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
					<div>
						<h2 className="text-base font-semibold text-[#514743]">Avaliações detalhadas</h2>
						<p className="mt-1 text-xs text-[#8b7b76]">
							{carregando ? "Atualizando resultados..." : `${relatorio.listaDetalhada.length} registro(s) encontrados`}
						</p>
					</div>
					<span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#fcf0ee] px-3 py-1.5 text-xs font-medium text-[#8b5f5b]">
						<Check size={14} /> Ordenado da mais recente
					</span>
				</div>
				{carregando ? (
					<div className="flex min-h-52 flex-col items-center justify-center gap-3 text-sm text-[#8b7b76]">
						<LoaderCircle size={26} className="animate-spin text-[#b9827d]" />
						<span>Carregando avaliações...</span>
					</div>
				) : relatorio.listaDetalhada.length === 0 ? (
					<div className="flex min-h-52 flex-col items-center justify-center px-5 text-center">
						<span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fcf0ee] text-[#b9827d]">
							<ClipboardCheck size={22} />
						</span>
						<p className="mt-3 text-sm font-semibold text-[#514743]">Nenhuma avaliação encontrada</p>
						<p className="mt-1 text-xs text-[#8b7b76]">Tente outro período ou ajuste os filtros de paciente e profissional.</p>
					</div>
				) : (
					<div className="overflow-x-auto">
						<table className="w-full min-w-[1100px] border-collapse text-left">
							<thead className="bg-[#fffaf9]">
								<tr className="text-[11px] font-semibold uppercase tracking-wide text-[#8b7b76]">
									<th className="px-6 py-3.5">Data</th>
									<th className="px-6 py-3.5">Paciente</th>
									<th className="px-6 py-3.5">Profissional responsável</th>
									<th className="px-6 py-3.5">Queixa / objetivo</th>
									<th className="px-6 py-3.5">Resultado / diagnóstico</th>
									<th className="px-6 py-3.5">Status / observações</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-[#f1e8e5]">
								{relatorio.listaDetalhada.map((avaliacao) => (
									<tr key={avaliacao.avaliacao_id} className="transition hover:bg-[#fffaf9]">
										<td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-[#514743]">
											{formatarData(avaliacao.dataAvaliacao)}
										</td>
										<td className="px-6 py-4 text-sm text-[#514743]">
											{avaliacao.paciente_nome || "—"}
										</td>
										<td className="px-6 py-4 text-sm text-[#514743]">
											{avaliacao.profissional_nome || "—"}
										</td>
										<td className="max-w-[420px] px-6 py-4">
											<p className="text-sm text-[#6f625e]">{avaliacao.queixa || "—"}</p>
										</td>
										<td className="max-w-[420px] px-6 py-4">
											<p className="text-sm text-[#6f625e]">{avaliacao.resultado || "—"}</p>
										</td>
										<td className="max-w-[420px] px-6 py-4">
											<div className="flex flex-wrap items-center gap-2">
												<span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${
													avaliacao.status
														? "bg-[#f5e8e4] text-[#8b5f5b]"
														: "bg-[#f5f2f1] text-[#8b7b76]"
												}`}>
													{avaliacao.status || "—"}
												</span>
												<p className="min-w-0 flex-1 text-sm text-[#6f625e]" title={avaliacao.observacao || ""}>
													{avaliacao.observacao || "—"}
												</p>
											</div>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
			</section>
			<p className="mt-4 text-center text-[11px] text-[#a28f89]">
				Dados apresentados conforme os filtros selecionados. A média diária considera os dias corridos do intervalo.
			</p>
		</main>
	);
}
