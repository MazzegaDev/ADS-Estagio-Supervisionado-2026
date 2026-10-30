"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import {
	Activity,
	AlertCircle,
	ArrowDown,
	ArrowUp,
	ArrowUpDown,
	CalendarDays,
	CheckCircle2,
	Clock3,
	Download,
	Filter,
	History,
	Info,
	RefreshCw,
	RotateCcw,
	Search,
	Stethoscope,
	UserRound,
	X,
	XCircle,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { apiClient } from "../../../../../utils/apiClient";

const STATUS_OPCOES = [
	{ valor: "", rotulo: "Todos os status" },
	{ valor: "Concluído", rotulo: "Concluído" },
	{ valor: "Em andamento", rotulo: "Em andamento" },
	{ valor: "Não iniciado", rotulo: "Não iniciado" },
	{ valor: "Cancelado", rotulo: "Cancelado" },
];

function formatarDataBR(dataStr) {
	if (!dataStr) return "—";
	const limpa = String(dataStr).slice(0, 10);
	const partes = limpa.split("-");
	if (partes.length === 3) {
		return `${partes[2]}/${partes[1]}/${partes[0]}`;
	}
	return dataStr;
}

function obterBadgeStatus(status) {
	const normalizado = String(status || "")
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase()
		.trim();

	if (normalizado === "concluido") {
		return {
			rotulo: "Concluído",
			classe: "bg-[#edf6ef] border-[#c9dfce] text-[#2d6a4f]",
			Icone: CheckCircle2,
		};
	}
	if (normalizado === "iniciado" || normalizado === "em andamento") {
		return {
			rotulo: "Em andamento",
			classe: "bg-[#edf4fc] border-[#c9d9ed] text-[#1d4ed8]",
			Icone: Activity,
		};
	}
	if (normalizado === "nao iniciado") {
		return {
			rotulo: "Não iniciado",
			classe: "bg-[#fff5df] border-[#eed6a5] text-[#b45309]",
			Icone: Clock3,
		};
	}
	if (normalizado === "cancelado") {
		return {
			rotulo: "Cancelado",
			classe: "bg-[#fef2f2] border-[#fecaca] text-[#b91c1c]",
			Icone: XCircle,
		};
	}

	return {
		rotulo: status || "Não informado",
		classe: "bg-[#f8f3f1] border-[#eadbd7] text-[#6f615d]",
		Icone: AlertCircle,
	};
}

function IndicadorCard({ titulo, valor, descricao, corDestaque, Icone }) {
	return (
		<div className="relative overflow-hidden rounded-xl border border-[#eadbd7] bg-white p-5 shadow-xs transition hover:shadow-md">
			<div className="flex items-center justify-between">
				<span className="text-xs font-semibold uppercase tracking-wider text-[#8b7b76]">
					{titulo}
				</span>
				<div
					className={`flex h-9 w-9 items-center justify-center rounded-lg ${corDestaque.fundoIcone}`}
				>
					<Icone size={18} className={corDestaque.textoIcone} />
				</div>
			</div>
			<div className="mt-3 flex items-baseline gap-2">
				<span className={`text-3xl font-bold tracking-tight ${corDestaque.textoValor}`}>
					{valor ?? "—"}
				</span>
			</div>
			{descricao && (
				<p className="mt-1 text-xs text-[#8b7b76]">{descricao}</p>
			)}
		</div>
	);
}

// Gráfico em SVG responsivo e interativo
function GraficoConcluidos({ dados = [] }) {
	const [hoverIndex, setHoverIndex] = useState(null);

	if (!dados || dados.length === 0) {
		return (
			<div className="flex h-44 items-center justify-center rounded-lg border border-dashed border-[#eadbd7] bg-[#fffaf9] p-6 text-center text-sm text-[#8b7b76]">
				Nenhum dado disponível para o período selecionado.
			</div>
		);
	}

	const valores = dados.map((d) => Number(d.total || 0));
	const maxValor = Math.max(1, ...valores);
	const totalConcluidos = valores.reduce((acc, v) => acc + v, 0);

	// Identificar maior período
	let maiorPeriodo = null;
	if (totalConcluidos > 0) {
		const maxQtd = Math.max(...valores);
		maiorPeriodo = dados.find((d) => Number(d.total) === maxQtd);
	}

	// Dimensões SVG
	const altura = 180;
	const margemTopo = 24;
	const margemBase = 32;
	const margemEsq = 36;
	const margemDir = 16;
	const areaAltura = altura - margemTopo - margemBase;

	// Linhas de grade no eixo Y
	const linhasGrade = [0, Math.ceil(maxValor / 2), maxValor];

	return (
		<div className="w-full">
			<div className="mb-3 flex flex-wrap items-center justify-between gap-2">
				<div>
					<span className="text-xs font-medium text-[#8b7b76]">
						Total concluído no período:{" "}
						<strong className="text-[#514743]">{totalConcluidos}</strong> atendimentos
					</span>
				</div>
				{maiorPeriodo && Number(maiorPeriodo.total) > 0 && (
					<div className="inline-flex items-center gap-1.5 rounded-full bg-[#edf6ef] px-2.5 py-0.5 text-xs font-medium text-[#2d6a4f]">
						<CheckCircle2 size={12} />
						Pico: {maiorPeriodo.rotuloCompleto || maiorPeriodo.rotulo} (
						{maiorPeriodo.total} {maiorPeriodo.total === 1 ? "atendimento" : "atendimentos"})
					</div>
				)}
			</div>

			<div className="relative overflow-x-auto">
				<div className="min-w-[500px]">
					<svg
						viewBox={`0 0 1000 ${altura}`}
						className="w-full overflow-visible"
						preserveAspectRatio="none"
					>
						{/* Linhas de Grade e Eixo Y */}
						{linhasGrade.map((val, idx) => {
							const y = margemTopo + areaAltura - (val / maxValor) * areaAltura;
							return (
								<g key={`grade-${idx}`}>
									<line
										x1={margemEsq}
										y1={y}
										x2={1000 - margemDir}
										y2={y}
										stroke="#eadbd7"
										strokeWidth="0.8"
										strokeDasharray={val === 0 ? "0" : "3,3"}
									/>
									<text
										x={margemEsq - 8}
										y={y + 3.5}
										fontSize="10"
										textAnchor="end"
										fill="#8b7b76"
										fontFamily="inherit"
									>
										{val}
									</text>
								</g>
							);
						})}

						{/* Barras do Gráfico */}
						{dados.map((item, idx) => {
							const qtdItens = dados.length;
							const larguraSlot = (1000 - margemEsq - margemDir) / qtdItens;
							const larguraBarra = Math.max(6, Math.min(28, larguraSlot * 0.65));
							const xCentro = margemEsq + idx * larguraSlot + larguraSlot / 2;
							const xBarra = xCentro - larguraBarra / 2;
							const val = Number(item.total || 0);
							const barraAltura = (val / maxValor) * areaAltura;
							const yBarra = margemTopo + areaAltura - barraAltura;
							const isHover = hoverIndex === idx;

							// Mostrar rótulos no eixo X (amostra se houver muitos)
							const passoRotulo = Math.ceil(qtdItens / 14);
							const mostrarRotulo = idx % passoRotulo === 0 || idx === qtdItens - 1;

							return (
								<g
									key={`barra-${idx}`}
									onMouseEnter={() => setHoverIndex(idx)}
									onMouseLeave={() => setHoverIndex(null)}
									className="cursor-pointer transition-all"
								>
									{/* Área de toque para hover suave */}
									<rect
										x={xCentro - larguraSlot / 2}
										y={margemTopo}
										width={larguraSlot}
										height={areaAltura + margemBase}
										fill="transparent"
									/>

									{/* Barra de fundo / zero */}
									{val === 0 ? (
										<circle
											cx={xCentro}
											cy={margemTopo + areaAltura}
											r="2.5"
											fill="#d8c5c0"
										/>
									) : (
										<>
											<rect
												x={xBarra}
												y={yBarra}
												width={larguraBarra}
												height={barraAltura}
												rx="3"
												fill={isHover ? "#8b5f5b" : "#b9827d"}
												className="transition-colors duration-150"
											/>
											{/* Rótulo de valor sobre a barra */}
											<text
												x={xCentro}
												y={yBarra - 5}
												fontSize="10"
												fontWeight="600"
												textAnchor="middle"
												fill={isHover ? "#754e4a" : "#514743"}
											>
												{val}
											</text>
										</>
									)}

									{/* Rótulo no Eixo X */}
									{mostrarRotulo && (
										<text
											x={xCentro}
											y={altura - 8}
											fontSize="9"
											textAnchor="middle"
											fill={isHover ? "#514743" : "#8b7b76"}
											fontWeight={isHover ? "600" : "400"}
										>
											{item.rotulo}
										</text>
									)}
								</g>
							);
						})}
					</svg>
				</div>
			</div>

			{/* Tooltip de detalhes ao passar o mouse */}
			{hoverIndex !== null && dados[hoverIndex] && (
				<div className="mt-2 rounded-lg bg-[#f3e1de] px-3 py-1.5 text-center text-xs text-[#514743]">
					<span className="font-semibold">
						{dados[hoverIndex].rotuloCompleto || dados[hoverIndex].rotulo}:
					</span>{" "}
					<span>
						{dados[hoverIndex].total}{" "}
						{dados[hoverIndex].total === 1
							? "atendimento concluído"
							: "atendimentos concluídos"}
					</span>
				</div>
			)}
		</div>
	);
}

export default function RelatorioAtendimentosPage() {
	// Filtros
	const [dataInicio, setDataInicio] = useState("");
	const [dataFim, setDataFim] = useState("");
	const [idPaciente, setIdPaciente] = useState("");
	const [idTratamento, setIdTratamento] = useState("");
	const [status, setStatus] = useState("");

	// Busca textual na tabela
	const [termoBuscaTabela, setTermoBuscaTabela] = useState("");

	// Listas auxiliares para seleção
	const [pacientes, setPacientes] = useState([]);
	const [tratamentos, setTratamentos] = useState([]);
	const [buscaPacienteInput, setBuscaPacienteInput] = useState("");

	// Ordenação e paginação
	const [ordenarPor, setOrdenarPor] = useState("data");
	const [ordem, setOrdem] = useState("desc");
	const [paginaAtual, setPaginaAtual] = useState(1);
	const [itensPorPagina, setItensPorPagina] = useState(10);

	// Dados carregados do backend
	const [indicadores, setIndicadores] = useState(null);
	const [grafico, setGrafico] = useState([]);
	const [atendimentos, setAtendimentos] = useState([]);
	const [paginacaoBackend, setPaginacaoBackend] = useState({
		paginaAtual: 1,
		itensPorPagina: 10,
		totalRegistros: 0,
		totalPaginas: 1,
	});

	// Estados de requisição
	const [carregando, setCarregando] = useState(true);
	const [exportandoPdf, setExportandoPdf] = useState(false);
	const [erro, setErro] = useState("");

	const reqIdRef = useRef(0);

	// Carregar pacientes e tratamentos iniciais
	useEffect(() => {
		let ativo = true;

		async function carregarDadosAuxiliares() {
			try {
				const [resPacientes, resTratamentos] = await Promise.all([
					apiClient.get("/paciente"),
					apiClient.get("/tratamento"),
				]);

				if (ativo && Array.isArray(resPacientes)) {
					setPacientes(resPacientes);
				}
				if (ativo && Array.isArray(resTratamentos)) {
					setTratamentos(resTratamentos);
				}
			} catch (error) {
				console.error("Erro ao carregar dados auxiliares do relatório", error);
			}
		}

		carregarDadosAuxiliares();
		return () => {
			ativo = false;
		};
	}, []);

	// Quando o paciente selecionado mudar, atualizar opções de tratamento
	useEffect(() => {
		let ativo = true;

		async function atualizarTratamentosPorPaciente() {
			try {
				const endpoint = idPaciente
					? `/tratamento?pacienteId=${idPaciente}`
					: "/tratamento";
				const res = await apiClient.get(endpoint);

				if (ativo && Array.isArray(res)) {
					setTratamentos(res);
					// Se o tratamento selecionado anteriormente não pertence a este paciente, limpa seleção
					if (idTratamento) {
						const existe = res.some(
							(t) => String(t.tra_id || t.id) === String(idTratamento)
						);
						if (!existe) {
							setIdTratamento("");
						}
					}
				}
			} catch (error) {
				console.error("Erro ao carregar tratamentos filtrados", error);
			}
		}

		atualizarTratamentosPorPaciente();
		return () => {
			ativo = false;
		};
	}, [idPaciente]);

	// Função principal para buscar o relatório no backend
	const carregarRelatorio = useCallback(
		async (pagina = paginaAtual, limite = itensPorPagina, col = ordenarPor, dir = ordem) => {
			if (dataInicio && dataFim && dataInicio > dataFim) {
				setErro("A data inicial não pode ser posterior à data final.");
				return;
			}

			const requisicaoAtual = ++reqIdRef.current;
			setCarregando(true);
			setErro("");

			const params = new URLSearchParams();
			if (dataInicio) params.set("dataInicio", dataInicio);
			if (dataFim) params.set("dataFim", dataFim);
			if (idPaciente) params.set("idPaciente", idPaciente);
			if (idTratamento) params.set("idTratamento", idTratamento);
			if (status) params.set("status", status);

			params.set("pagina", String(pagina));
			params.set("limite", String(limite));
			params.set("ordenarPor", col);
			params.set("ordem", dir);

			try {
				const resposta = await apiClient.get(`/relatorios/atendimentos?${params.toString()}`);

				if (requisicaoAtual !== reqIdRef.current) return;

				if (!resposta || !resposta.indicadores || !Array.isArray(resposta.atendimentos)) {
					throw new Error("Formato inválido de resposta do relatório.");
				}

				setIndicadores(resposta.indicadores);
				setGrafico(resposta.grafico || []);
				setAtendimentos(resposta.atendimentos);
				setPaginacaoBackend(
					resposta.paginacao || {
						paginaAtual: pagina,
						itensPorPagina: limite,
						totalRegistros: resposta.indicadores.total,
						totalPaginas: 1,
					}
				);
			} catch (error) {
				console.error("Erro ao carregar relatório de atendimentos", error);
				if (requisicaoAtual === reqIdRef.current) {
					setErro("Não foi possível carregar o relatório de atendimentos. Tente novamente.");
				}
			} finally {
				if (requisicaoAtual === reqIdRef.current) {
					setCarregando(false);
				}
			}
		},
		[dataInicio, dataFim, idPaciente, idTratamento, status, paginaAtual, itensPorPagina, ordenarPor, ordem]
	);

	// Dispara busca inicial
	useEffect(() => {
		carregarRelatorio(1, itensPorPagina, ordenarPor, ordem);
	}, []);

	// Ação manual: Aplicar Filtros
	function lidarComAplicarFiltros(e) {
		e?.preventDefault();
		setPaginaAtual(1);
		carregarRelatorio(1, itensPorPagina, ordenarPor, ordem);
	}

	// Ação manual: Limpar Filtros
	function lidarComLimparFiltros() {
		setDataInicio("");
		setDataFim("");
		setIdPaciente("");
		setIdTratamento("");
		setStatus("");
		setBuscaPacienteInput("");
		setTermoBuscaTabela("");
		setPaginaAtual(1);

		// Dispara busca sem filtros
		const requisicaoAtual = ++reqIdRef.current;
		setCarregando(true);
		setErro("");

		const params = new URLSearchParams({
			pagina: "1",
			limite: String(itensPorPagina),
			ordenarPor,
			ordem,
		});

		apiClient
			.get(`/relatorios/atendimentos?${params.toString()}`)
			.then((resposta) => {
				if (requisicaoAtual !== reqIdRef.current) return;
				if (resposta && resposta.indicadores) {
					setIndicadores(resposta.indicadores);
					setGrafico(resposta.grafico || []);
					setAtendimentos(resposta.atendimentos || []);
					setPaginacaoBackend(resposta.paginacao);
				}
			})
			.catch((err) => {
				console.error(err);
				setErro("Erro ao resetar filtros.");
			})
			.finally(() => {
				if (requisicaoAtual === reqIdRef.current) setCarregando(false);
			});
	}

	// Ordenação por coluna
	function alternarOrdenacao(coluna) {
		const novaOrdem = ordenarPor === coluna && ordem === "asc" ? "desc" : "asc";
		setOrdenarPor(coluna);
		setOrdem(novaOrdem);
		setPaginaAtual(1);
		carregarRelatorio(1, itensPorPagina, coluna, novaOrdem);
	}

	// Mudança de página
	function mudarPagina(novaPagina) {
		if (novaPagina < 1 || novaPagina > paginacaoBackend.totalPaginas) return;
		setPaginaAtual(novaPagina);
		carregarRelatorio(novaPagina, itensPorPagina, ordenarPor, ordem);
	}

	// Mudança de itens por página
	function mudarLimite(novoLimite) {
		const limiteNum = Number(novoLimite);
		setItensPorPagina(limiteNum);
		setPaginaAtual(1);
		carregarRelatorio(1, limiteNum, ordenarPor, ordem);
	}

	// Exportação em PDF
	async function exportarRelatorioPDF() {
		if (exportandoPdf) return;
		setExportandoPdf(true);
		const toastId = toast.loading("Gerando PDF do relatório de atendimentos...");

		try {
			const params = new URLSearchParams();
			if (dataInicio) params.set("dataInicio", dataInicio);
			if (dataFim) params.set("dataFim", dataFim);
			if (idPaciente) params.set("idPaciente", idPaciente);
			if (idTratamento) params.set("idTratamento", idTratamento);
			if (status) params.set("status", status);
			params.set("ordenarPor", ordenarPor);
			params.set("ordem", ordem);

			// Enviar nomes legíveis dos filtros para o cabeçalho do documento
			const pacObj = pacientes.find((p) => String(p.pac_id || p.id) === String(idPaciente));
			if (pacObj) params.set("nomePaciente", pacObj.pac_nome || pacObj.nome);

			const tratObj = tratamentos.find(
				(t) => String(t.tra_id || t.id) === String(idTratamento)
			);
			if (tratObj) params.set("nomeTratamento", tratObj.tra_nome || tratObj.nome);

			if (status) params.set("nomeStatus", status);

			const respostaArquivo = await apiClient.getBlob(
				`/relatorios/atendimentos/pdf?${params.toString()}`
			);

			if (!respostaArquivo?.blob) {
				throw new Error("Não foi possível obter o arquivo PDF.");
			}

			const blob = respostaArquivo.blob;
			const matchNome = respostaArquivo.contentDisposition?.match(
				/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i
			);
			const nomeArquivo =
				matchNome?.[1] ||
				`relatorio-atendimentos-${new Date().toISOString().slice(0, 10)}.pdf`;

			const urlBlob = window.URL.createObjectURL(blob);
			const link = document.createElement("a");
			link.href = urlBlob;
			link.download = decodeURIComponent(nomeArquivo);
			document.body.appendChild(link);
			link.click();
			link.remove();
			window.URL.revokeObjectURL(urlBlob);

			toast.success("Relatório em PDF gerado com sucesso!", { id: toastId });
		} catch (error) {
			console.error("Erro na exportação de PDF", error);
			toast.error("Erro ao gerar PDF do relatório.", { id: toastId });
		} finally {
			setExportandoPdf(false);
		}
	}

	// Filtragem dos pacientes no dropdown caso haja muitos
	const pacientesFiltradosDropdown = useMemo(() => {
		if (!buscaPacienteInput.trim()) return pacientes;
		const termo = buscaPacienteInput.trim().toLowerCase();
		return pacientes.filter((p) =>
			String(p.pac_nome || p.nome || "")
				.toLowerCase()
				.includes(termo)
		);
	}, [pacientes, buscaPacienteInput]);

	// Atendimentos filtrados localmente por termo de busca rápida
	const atendimentosExibidos = useMemo(() => {
		if (!termoBuscaTabela.trim()) return atendimentos;
		const termo = termoBuscaTabela.trim().toLowerCase();
		return atendimentos.filter((item) => {
			const pac = String(item.paciente?.nome || "").toLowerCase();
			const trat = String(item.tratamento?.nome || "").toLowerCase();
			const prof = String(item.profissional?.nome || "").toLowerCase();
			const obs = String(item.ate_observacoes || "").toLowerCase();
			const idStr = String(item.ate_id || "");
			return (
				pac.includes(termo) ||
				trat.includes(termo) ||
				prof.includes(termo) ||
				obs.includes(termo) ||
				idStr.includes(termo)
			);
		});
	}, [atendimentos, termoBuscaTabela]);

	const temFiltroAtivo = Boolean(dataInicio || dataFim || idPaciente || idTratamento || status);

	const classeCampo =
		"w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20";

	return (
		<main className="mx-auto w-full max-w-[1500px] px-4 py-6 text-[#514743] sm:px-6 sm:py-8 lg:px-10 lg:py-10">
			<Toaster position="top-right" reverseOrder={false} />

			{/* ========================================================
			    CABEÇALHO DA PÁGINA
			======================================================== */}
			<header className="flex flex-col gap-4 border-b border-[#eadbd7] pb-6 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<div className="flex items-center gap-2">
						<span className="inline-flex items-center gap-1 rounded-md bg-[#f3e1de] px-2.5 py-1 text-xs font-semibold text-[#8b5f5b]">
							<History size={13} /> Relatórios Clínicos
						</span>
					</div>
					<h1 className="mt-2 text-2xl font-bold tracking-tight text-[#514743] sm:text-3xl">
						Relatório de Atendimentos
					</h1>
					<p className="mt-1 text-xs text-[#8b7b76] sm:text-sm">
						Consulte atendimentos realizados, acompanhe os indicadores de status,
						analise o gráfico de conclusões e exporte relatórios consolidados em PDF.
					</p>
				</div>

				<div className="flex flex-wrap items-center gap-2">
					<button
						type="button"
						onClick={exportarRelatorioPDF}
						disabled={exportandoPdf || carregando || (indicadores?.total ?? 0) === 0}
						className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#8b5f5b] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#754e4a] focus:ring-2 focus:ring-[#b9827d]/40 disabled:cursor-not-allowed disabled:opacity-50"
						title="Exportar todos os registros filtrados em PDF"
					>
						<Download size={16} className={exportandoPdf ? "animate-bounce" : ""} />
						<span>{exportandoPdf ? "Gerando PDF..." : "Exportar PDF"}</span>
					</button>
				</div>
			</header>

			{/* ========================================================
			    ÁREA DE FILTROS
			======================================================== */}
			<section
				className="mt-6 rounded-xl border border-[#eadbd7] bg-white p-5 shadow-xs"
				aria-label="Filtros do relatório de atendimentos"
			>
				<div className="mb-4 flex items-center justify-between border-b border-[#eadbd7] pb-3">
					<div className="flex items-center gap-2 text-sm font-semibold text-[#514743]">
						<Filter size={16} className="text-[#b9827d]" />
						<span>Filtros de Atendimentos</span>
					</div>
					{temFiltroAtivo && (
						<button
							type="button"
							onClick={lidarComLimparFiltros}
							className="inline-flex items-center gap-1 text-xs font-semibold text-[#8b5f5b] transition hover:text-[#754e4a] hover:underline"
						>
							<RotateCcw size={12} /> Limpar todos os filtros
						</button>
					)}
				</div>

				<form onSubmit={lidarComAplicarFiltros} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
					{/* Data Inicial */}
					<div>
						<label
							htmlFor="filtro-data-inicio"
							className="block text-xs font-semibold uppercase tracking-wider text-[#8b7b76]"
						>
							Data Inicial
						</label>
						<input
							id="filtro-data-inicio"
							type="date"
							value={dataInicio}
							max={dataFim || undefined}
							onChange={(e) => {
								const val = e.target.value;
								setDataInicio(val);
								if (dataFim && val && val > dataFim) {
									setDataFim(val);
								}
							}}
							className={`mt-1.5 ${classeCampo}`}
						/>
					</div>

					{/* Data Final */}
					<div>
						<label
							htmlFor="filtro-data-fim"
							className="block text-xs font-semibold uppercase tracking-wider text-[#8b7b76]"
						>
							Data Final
						</label>
						<input
							id="filtro-data-fim"
							type="date"
							value={dataFim}
							min={dataInicio || undefined}
							onChange={(e) => setDataFim(e.target.value)}
							className={`mt-1.5 ${classeCampo}`}
						/>
					</div>

					{/* Paciente */}
					<div>
						<label
							htmlFor="filtro-paciente"
							className="block text-xs font-semibold uppercase tracking-wider text-[#8b7b76]"
						>
							Paciente
						</label>
						<select
							id="filtro-paciente"
							value={idPaciente}
							onChange={(e) => setIdPaciente(e.target.value)}
							className={`mt-1.5 ${classeCampo}`}
						>
							<option value="">Todos os pacientes</option>
							{pacientesFiltradosDropdown.map((p) => (
								<option key={p.pac_id || p.id} value={p.pac_id || p.id}>
									{p.pac_nome || p.nome}
								</option>
							))}
						</select>
					</div>

					{/* Tratamento */}
					<div>
						<label
							htmlFor="filtro-tratamento"
							className="block text-xs font-semibold uppercase tracking-wider text-[#8b7b76]"
						>
							Tratamento
						</label>
						<select
							id="filtro-tratamento"
							value={idTratamento}
							onChange={(e) => setIdTratamento(e.target.value)}
							className={`mt-1.5 ${classeCampo}`}
						>
							<option value="">Todos os tratamentos</option>
							{tratamentos.map((t) => (
								<option key={t.tra_id || t.id} value={t.tra_id || t.id}>
									{t.tra_nome || t.nome}
								</option>
							))}
						</select>
					</div>

					{/* Status */}
					<div>
						<label
							htmlFor="filtro-status"
							className="block text-xs font-semibold uppercase tracking-wider text-[#8b7b76]"
						>
							Status
						</label>
						<select
							id="filtro-status"
							value={status}
							onChange={(e) => setStatus(e.target.value)}
							className={`mt-1.5 ${classeCampo}`}
						>
							{STATUS_OPCOES.map((opt) => (
								<option key={opt.valor} value={opt.valor}>
									{opt.rotulo}
								</option>
							))}
						</select>
					</div>

					{/* Linha de Ações */}
					<div className="flex flex-wrap items-center gap-2 pt-1 sm:col-span-2 lg:col-span-5">
						<button
							type="submit"
							disabled={carregando}
							className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#a66f6b] focus:ring-2 focus:ring-[#b9827d]/40 disabled:cursor-wait disabled:opacity-60"
						>
							<Search size={15} />
							<span>{carregando ? "Filtrando..." : "Aplicar filtros"}</span>
						</button>

						{temFiltroAtivo && (
							<button
								type="button"
								onClick={lidarComLimparFiltros}
								className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-[#eadbd7] bg-white px-4 py-2 text-sm font-medium text-[#514743] transition hover:bg-[#fff5f4]"
							>
								<X size={15} />
								<span>Limpar filtros</span>
							</button>
						)}

						{/* Resumo rápido do filtro ativo */}
						<div className="ml-auto flex items-center gap-2 text-xs text-[#8b7b76]">
							{carregando ? (
								<span className="inline-flex items-center gap-1 text-[#8b5f5b]">
									<RefreshCw size={12} className="animate-spin" /> Atualizando registros...
								</span>
							) : (
								<span>
									<strong>{paginacaoBackend.totalRegistros}</strong> atendimentos no conjunto filtrado
								</span>
							)}
						</div>
					</div>
				</form>
			</section>

			{/* Mensagem de Erro com botão de retry */}
			{erro && (
				<div
					className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
					role="alert"
				>
					<div className="flex items-center gap-2">
						<AlertCircle size={18} className="text-red-600" />
						<span>{erro}</span>
					</div>
					<button
						type="button"
						onClick={() => carregarRelatorio()}
						className="inline-flex items-center gap-1.5 font-semibold text-red-800 underline hover:text-red-900"
					>
						<RefreshCw size={14} /> Tentar novamente
					</button>
				</div>
			)}

			{/* ========================================================
			    INDICADORES (4 STATUS)
			======================================================== */}
			<section
				className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
				aria-label="Indicadores de atendimentos por status"
			>
				<IndicadorCard
					titulo="Concluídos"
					valor={indicadores?.concluidos ?? "—"}
					descricao="Atendimentos realizados com sucesso"
					Icone={CheckCircle2}
					corDestaque={{
						fundoIcone: "bg-[#edf6ef]",
						textoIcone: "text-[#2d6a4f]",
						textoValor: "text-[#2d6a4f]",
					}}
				/>
				<IndicadorCard
					titulo="Em andamento"
					valor={indicadores?.emAndamento ?? "—"}
					descricao="Atendimentos iniciados e em execução"
					Icone={Activity}
					corDestaque={{
						fundoIcone: "bg-[#edf4fc]",
						textoIcone: "text-[#1d4ed8]",
						textoValor: "text-[#1d4ed8]",
					}}
				/>
				<IndicadorCard
					titulo="Não iniciados"
					valor={indicadores?.naoIniciados ?? "—"}
					descricao="Atendimentos pendentes de início"
					Icone={Clock3}
					corDestaque={{
						fundoIcone: "bg-[#fff5df]",
						textoIcone: "text-[#b45309]",
						textoValor: "text-[#b45309]",
					}}
				/>
				<IndicadorCard
					titulo="Cancelados"
					valor={indicadores?.cancelados ?? "—"}
					descricao="Atendimentos desmarcados ou cancelados"
					Icone={XCircle}
					corDestaque={{
						fundoIcone: "bg-[#fef2f2]",
						textoIcone: "text-[#b91c1c]",
						textoValor: "text-[#b91c1c]",
					}}
				/>
			</section>

			{/* ========================================================
			    GRÁFICO DE CONCLUÍDOS POR PERÍODO
			======================================================== */}
			<section
				className="mt-6 rounded-xl border border-[#eadbd7] bg-white p-5 shadow-xs"
				aria-label="Gráfico de atendimentos concluídos por período"
			>
				<div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#eadbd7] pb-3">
					<div>
						<h2 className="text-base font-bold text-[#514743]">
							Evolução de Atendimentos Concluídos
						</h2>
						<p className="text-xs text-[#8b7b76]">
							Distribuição cronológica dos atendimentos finalizados de acordo com os filtros aplicados
						</p>
					</div>
					<div className="flex items-center gap-2">
						<span className="flex items-center gap-1.5 text-xs text-[#8b7b76]">
							<span className="h-3 w-3 rounded-xs bg-[#b9827d]" /> Concluídos
						</span>
					</div>
				</div>

				<GraficoConcluidos dados={grafico} />
			</section>

			{/* ========================================================
			    TABELA DETALHADA DE ATENDIMENTOS
			======================================================== */}
			<section
				className="mt-6 overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-xs"
				aria-label="Tabela detalhada de atendimentos"
			>
				{/* Topo da Tabela: Título + Busca Rápida + Itens por Página */}
				<div className="flex flex-col gap-3 border-b border-[#eadbd7] bg-[#fffaf9] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
					<div>
						<h2 className="text-base font-bold text-[#514743]">
							Listagem Detalhada
						</h2>
						<p className="mt-0.5 text-xs text-[#8b7b76]">
							Exibindo página {paginacaoBackend.paginaAtual} de{" "}
							{paginacaoBackend.totalPaginas} ({paginacaoBackend.totalRegistros} atendimentos no total)
						</p>
					</div>

					<div className="flex flex-wrap items-center gap-3">
						{/* Busca Rápida na Página */}
						<div className="relative">
							<Search
								size={14}
								className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8b7b76]"
							/>
							<input
								type="search"
								placeholder="Filtrar na listagem..."
								value={termoBuscaTabela}
								onChange={(e) => setTermoBuscaTabela(e.target.value)}
								className="h-9 w-44 rounded-lg border border-[#eadbd7] bg-white pl-8 pr-3 text-xs text-[#514743] outline-none transition placeholder:text-[#a89a95] focus:border-[#b9827d] focus:ring-1 focus:ring-[#b9827d]/20 sm:w-56"
							/>
						</div>

						{/* Seletor de Registros por Página */}
						<div className="flex items-center gap-1.5 text-xs text-[#8b7b76]">
							<span>Exibir:</span>
							<select
								value={itensPorPagina}
								onChange={(e) => mudarLimite(e.target.value)}
								className="h-9 rounded-lg border border-[#eadbd7] bg-white px-2.5 text-xs text-[#514743] outline-none transition focus:border-[#b9827d]"
							>
								<option value="5">5 por página</option>
								<option value="10">10 por página</option>
								<option value="20">20 por página</option>
								<option value="50">50 por página</option>
							</select>
						</div>
					</div>
				</div>

				{/* Conteúdo da Tabela */}
				<div className="overflow-x-auto">
					<table className="min-w-full divide-y divide-[#eadbd7] text-left text-sm">
						<thead className="bg-[#fcf0ee]">
							<tr className="text-[11px] font-semibold uppercase tracking-wider text-[#514743]">
								{/* ID */}
								<th
									scope="col"
									onClick={() => alternarOrdenacao("id")}
									className="cursor-pointer select-none px-4 py-3 hover:bg-[#f8e5e2]"
								>
									<div className="flex items-center gap-1.5">
										<span>ID</span>
										{ordenarPor === "id" ? (
											ordem === "asc" ? (
												<ArrowUp size={13} className="text-[#8b5f5b]" />
											) : (
												<ArrowDown size={13} className="text-[#8b5f5b]" />
											)
										) : (
											<ArrowUpDown size={12} className="text-[#8b7b76]/60" />
										)}
									</div>
								</th>

								{/* Data e Horário */}
								<th
									scope="col"
									onClick={() => alternarOrdenacao("data")}
									className="cursor-pointer select-none px-4 py-3 hover:bg-[#f8e5e2]"
								>
									<div className="flex items-center gap-1.5">
										<span>Data e Horário</span>
										{ordenarPor === "data" ? (
											ordem === "asc" ? (
												<ArrowUp size={13} className="text-[#8b5f5b]" />
											) : (
												<ArrowDown size={13} className="text-[#8b5f5b]" />
											)
										) : (
											<ArrowUpDown size={12} className="text-[#8b7b76]/60" />
										)}
									</div>
								</th>

								{/* Paciente */}
								<th
									scope="col"
									onClick={() => alternarOrdenacao("paciente")}
									className="cursor-pointer select-none px-4 py-3 hover:bg-[#f8e5e2]"
								>
									<div className="flex items-center gap-1.5">
										<span>Paciente</span>
										{ordenarPor === "paciente" ? (
											ordem === "asc" ? (
												<ArrowUp size={13} className="text-[#8b5f5b]" />
											) : (
												<ArrowDown size={13} className="text-[#8b5f5b]" />
											)
										) : (
											<ArrowUpDown size={12} className="text-[#8b7b76]/60" />
										)}
									</div>
								</th>

								{/* Tratamento */}
								<th
									scope="col"
									onClick={() => alternarOrdenacao("tratamento")}
									className="cursor-pointer select-none px-4 py-3 hover:bg-[#f8e5e2]"
								>
									<div className="flex items-center gap-1.5">
										<span>Tratamento</span>
										{ordenarPor === "tratamento" ? (
											ordem === "asc" ? (
												<ArrowUp size={13} className="text-[#8b5f5b]" />
											) : (
												<ArrowDown size={13} className="text-[#8b5f5b]" />
											)
										) : (
											<ArrowUpDown size={12} className="text-[#8b7b76]/60" />
										)}
									</div>
								</th>

								{/* Profissional */}
								<th scope="col" className="px-4 py-3">
									<span>Profissional</span>
								</th>

								{/* Tipo */}
								<th scope="col" className="px-4 py-3">
									<span>Tipo</span>
								</th>

								{/* Status */}
								<th
									scope="col"
									onClick={() => alternarOrdenacao("status")}
									className="cursor-pointer select-none px-4 py-3 hover:bg-[#f8e5e2]"
								>
									<div className="flex items-center gap-1.5">
										<span>Status</span>
										{ordenarPor === "status" ? (
											ordem === "asc" ? (
												<ArrowUp size={13} className="text-[#8b5f5b]" />
											) : (
												<ArrowDown size={13} className="text-[#8b5f5b]" />
											)
										) : (
											<ArrowUpDown size={12} className="text-[#8b7b76]/60" />
										)}
									</div>
								</th>
							</tr>
						</thead>

						<tbody className="divide-y divide-[#eadbd7] bg-white">
							{carregando ? (
								<tr>
									<td colSpan={7} className="px-4 py-16 text-center text-sm text-[#8b7b76]">
										<div className="inline-flex flex-col items-center gap-2">
											<RefreshCw size={24} className="animate-spin text-[#b9827d]" />
											<span>Carregando dados dos atendimentos...</span>
										</div>
									</td>
								</tr>
							) : atendimentosExibidos.length === 0 ? (
								<tr>
									<td colSpan={7} className="px-4 py-16 text-center text-sm text-[#8b7b76]">
										<div className="inline-flex max-w-sm flex-col items-center gap-2">
											<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fcf0ee] text-[#b9827d]">
												<Info size={24} />
											</div>
											<span className="font-semibold text-[#514743]">
												Nenhum atendimento encontrado
											</span>
											<p className="text-xs text-[#8b7b76]">
												{temFiltroAtivo
													? "Não encontramos atendimentos para a combinação de filtros selecionada. Ajuste as datas ou os critérios e tente novamente."
													: "Nenhum atendimento foi cadastrado ainda no sistema."}
											</p>
											{temFiltroAtivo && (
												<button
													type="button"
													onClick={lidarComLimparFiltros}
													className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#8b5f5b] underline hover:text-[#754e4a]"
												>
													<RotateCcw size={12} /> Limpar filtros e exibir todos
												</button>
											)}
										</div>
									</td>
								</tr>
							) : (
								atendimentosExibidos.map((item) => {
									const badge = obterBadgeStatus(
										item.status_apresentado || item.ate_status
									);
									const IconeStatus = badge.Icone;

									return (
										<tr
											key={item.ate_id}
											className="transition hover:bg-[#fffafa]"
										>
											{/* ID */}
											<td className="whitespace-nowrap px-4 py-3.5 text-xs font-semibold text-[#8b7b76]">
												#{item.ate_id}
											</td>

											{/* Data e Horário */}
											<td className="whitespace-nowrap px-4 py-3.5">
												<div className="font-medium text-[#514743]">
													{formatarDataBR(item.ate_data)}
												</div>
												<div className="text-xs text-[#8b7b76]">
													{item.ate_horarioInicio ? item.ate_horarioInicio : "—"}
													{item.ate_horarioFim ? ` até ${item.ate_horarioFim}` : ""}
												</div>
												<div className="text-xs text-[#8b7b76]">
													Agendado: {formatarDataBR(item.agendamento?.data)} às {item.agendamento?.hora?.slice(0, 5) || "08:00"}
												</div>
											</td>

											{/* Paciente */}
											<td className="px-4 py-3.5">
												<div className="font-medium text-[#514743]">
													{item.paciente?.nome || "—"}
												</div>
												{item.paciente?.telefone && (
													<div className="text-xs text-[#8b7b76]">
														{item.paciente.telefone}
													</div>
												)}
											</td>

											{/* Tratamento */}
											<td className="px-4 py-3.5">
												<div className="text-sm font-medium text-[#514743]">
													{item.tratamento?.nome || "—"}
												</div>
												{item.tratamento?.quantidadeSessoes && (
													<div className="text-xs text-[#8b7b76]">
														{item.tratamento.quantidadeSessoes} sessões contratadas
													</div>
												)}
											</td>

											{/* Profissional */}
											<td className="px-4 py-3.5 text-xs text-[#514743]">
												{item.profissional?.nome || "Não atribuído"}
											</td>

											{/* Tipo */}
											<td className="whitespace-nowrap px-4 py-3.5 text-xs">
												<span className="rounded-md bg-[#f4ebe8] px-2 py-0.5 font-medium text-[#514743]">
													{item.ate_tipo || "Consulta"}
												</span>
											</td>

											{/* Status */}
											<td className="whitespace-nowrap px-4 py-3.5">
												<span
													className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${badge.classe}`}
												>
													<IconeStatus size={12} />
													{badge.rotulo}
												</span>
											</td>
										</tr>
									);
								})
							)}
						</tbody>
					</table>
				</div>

				{/* Rodapé da Tabela: Paginação */}
				{!carregando && paginacaoBackend.totalPaginas > 1 && (
					<div className="flex flex-col items-center justify-between gap-3 border-t border-[#eadbd7] bg-[#fffaf9] px-5 py-3 sm:flex-row">
						<span className="text-xs text-[#8b7b76]">
							Página <strong>{paginacaoBackend.paginaAtual}</strong> de{" "}
							<strong>{paginacaoBackend.totalPaginas}</strong> · Total de{" "}
							<strong>{paginacaoBackend.totalRegistros}</strong> registros
						</span>

						<div className="flex items-center gap-1">
							<button
								type="button"
								onClick={() => mudarPagina(paginacaoBackend.paginaAtual - 1)}
								disabled={paginacaoBackend.paginaAtual <= 1}
								className="rounded-lg border border-[#eadbd7] bg-white px-3 py-1.5 text-xs font-medium text-[#514743] transition hover:bg-[#fff5f4] disabled:cursor-not-allowed disabled:opacity-40"
							>
								Anterior
							</button>

							{/* Botões de páginas numeradas */}
							{Array.from({ length: paginacaoBackend.totalPaginas }, (_, i) => i + 1)
								.filter((p) => {
									// Mostrar primeira, última e páginas próximas à atual
									return (
										p === 1 ||
										p === paginacaoBackend.totalPaginas ||
										Math.abs(p - paginacaoBackend.paginaAtual) <= 1
									);
								})
								.map((p, idx, arrayVisivel) => {
									const elementoAnterior = arrayVisivel[idx - 1];
									const temGap = elementoAnterior && p - elementoAnterior > 1;

									return (
										<div key={p} className="flex items-center">
											{temGap && (
												<span className="px-1 text-xs text-[#8b7b76]">…</span>
											)}
											<button
												type="button"
												onClick={() => mudarPagina(p)}
												className={`h-8 w-8 rounded-lg text-xs font-semibold transition ${
													p === paginacaoBackend.paginaAtual
														? "bg-[#8b5f5b] text-white"
														: "border border-[#eadbd7] bg-white text-[#514743] hover:bg-[#fff5f4]"
												}`}
											>
												{p}
											</button>
										</div>
									);
								})}

							<button
								type="button"
								onClick={() => mudarPagina(paginacaoBackend.paginaAtual + 1)}
								disabled={paginacaoBackend.paginaAtual >= paginacaoBackend.totalPaginas}
								className="rounded-lg border border-[#eadbd7] bg-white px-3 py-1.5 text-xs font-medium text-[#514743] transition hover:bg-[#fff5f4] disabled:cursor-not-allowed disabled:opacity-40"
							>
								Próxima
							</button>
						</div>
					</div>
				)}
			</section>
		</main>
	);
}
