"use client";

import { useEffect, useState } from "react";
import {
	CalendarDays,
	ChevronLeft,
	ChevronRight,
	CreditCard,
	DollarSign,
	Download,
	RefreshCw,
	SlidersHorizontal,
	Users,
	Wallet,
} from "lucide-react";
import { apiClient } from "../../../../../utils/apiClient";

const vazio = {
	indicadores: {},
	comparacao: null,
	grafico: [],
	graficoAnterior: [],
	porTratamento: [],
	porPaciente: [],
	porFormaPagamento: [],
	movimentacoes: [],
	paginacao: {},
	limitacoes: {},
};

const filtrosVazios = {
	dataInicio: "",
	dataFim: "",
	mes: "",
	ano: "",
	formaPagamento: "",
	idPaciente: "",
	idTratamento: "",
	idServico: "",
	idAtendimento: "",
	compararCom: "periodo-anterior",
};

function formatarMoeda(valor) {
	if (valor === null || valor === undefined || valor === "") return "Não disponível";
	return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function dataLocal(data) {
	const ano = data.getFullYear();
	const mes = String(data.getMonth() + 1).padStart(2, "0");
	const dia = String(data.getDate()).padStart(2, "0");
	return `${ano}-${mes}-${dia}`;
}

function formatarData(data) {
	if (!data) return "-";
	const partes = String(data).slice(0, 10).split("-");
	return partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : String(data);
}

function gerarQuery(filtros, pagina = 1, ordenacao = { ordenarPor: "data", ordem: "desc" }) {
	const parametros = new URLSearchParams();
	for (const chave of ["dataInicio", "dataFim", "formaPagamento", "idPaciente", "idTratamento", "idServico", "idAtendimento", "compararCom"]) {
		if (filtros[chave]) parametros.set(chave, filtros[chave]);
	}
	parametros.set("pagina", String(pagina));
	parametros.set("limite", "10");
	parametros.set("ordenarPor", ordenacao.ordenarPor);
	parametros.set("ordem", ordenacao.ordem);
	return parametros.toString();
}

export default function RelatorioFinanceiroPage() {
	const [resultado, setResultado] = useState(vazio);
	const [opcoes, setOpcoes] = useState({ formasPagamento: [], pacientes: [], tratamentos: [], servicos: [], atendimentos: [] });
	const [filtros, setFiltros] = useState(filtrosVazios);
	const [filtrosAtivos, setFiltrosAtivos] = useState(filtrosVazios);
	const [ordenacao, setOrdenacao] = useState({ ordenarPor: "data", ordem: "desc" });
	const [carregando, setCarregando] = useState(false);
	const [erro, setErro] = useState("");

	async function carregarOpcoes() {
		try {
			const resposta = await apiClient.get("/relatorios/financeiro/opcoes", { throwHttpErrors: true });
			if (resposta) setOpcoes(resposta);
		} catch (error) {
			console.error("Erro ao carregar filtros do relatório financeiro", error);
			setErro("Não foi possível carregar as opções dos filtros financeiros.");
		}
	}

	async function carregarRelatorio(criterios = filtrosAtivos, pagina = 1, ordenar = ordenacao) {
		setCarregando(true);
		setErro("");
		try {
			const query = gerarQuery(criterios, pagina, ordenar);
			const resposta = await apiClient.get(`/relatorios/financeiro?${query}`, { throwHttpErrors: true });
			if (!resposta) throw new Error("O servidor não retornou o relatório financeiro.");
			setResultado({ ...vazio, ...resposta });
		} catch (error) {
			console.error("Erro ao carregar relatório financeiro", error);
			setErro(error.message || "Não foi possível carregar o relatório financeiro.");
		} finally {
			setCarregando(false);
		}
	}

	async function aplicarFiltros(novosFiltros, pagina = 1) {
		setFiltros(novosFiltros);
		setFiltrosAtivos(novosFiltros);
		await carregarRelatorio(novosFiltros, pagina);
	}

	function obterIntervaloAtalho(atalho) {
		const hoje = new Date();
		const primeiroDiaMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
		const ultimoDiaMesAnterior = new Date(hoje.getFullYear(), hoje.getMonth(), 0);
		const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
		let fim = hoje;

		switch (atalho) {
			case "mes-anterior":
				inicio.setFullYear(ultimoDiaMesAnterior.getFullYear(), ultimoDiaMesAnterior.getMonth(), 1);
				fim = ultimoDiaMesAnterior;
				break;
			case "3-meses":
				inicio.setMonth(inicio.getMonth() - 2);
				break;
			case "6-meses":
				inicio.setMonth(inicio.getMonth() - 5);
				break;
			case "12-meses":
				inicio.setMonth(inicio.getMonth() - 11);
				break;
			case "ano-atual":
				inicio.setMonth(0, 1);
				break;
			case "ano-anterior":
				inicio.setFullYear(hoje.getFullYear() - 1, 0, 1);
				fim = new Date(hoje.getFullYear() - 1, 11, 31);
				break;
			case "todo":
				return { ...filtros, dataInicio: "", dataFim: "", mes: "", ano: "" };
			default:
				break;
		}

		if (atalho === "mes-atual") {
			return {
				...filtros,
				dataInicio: dataLocal(primeiroDiaMes),
				dataFim: dataLocal(hoje),
				mes: `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}`,
				ano: String(hoje.getFullYear()),
			};
		}

		return {
			...filtros,
			dataInicio: dataLocal(inicio),
			dataFim: dataLocal(fim),
			mes: "",
			ano: "",
			compararCom: ["ano-atual", "ano-anterior"].includes(atalho) ? "ano-anterior" : filtros.compararCom,
		};
	}

	function alterarMes(valor) {
		if (!valor) {
			setFiltros({ ...filtros, mes: "", dataInicio: "", dataFim: "" });
			return;
		}
		const [ano, mes] = valor.split("-").map(Number);
		const fim = new Date(ano, mes, 0);
		setFiltros({
			...filtros,
			mes: valor,
			ano: String(ano),
			dataInicio: `${ano}-${String(mes).padStart(2, "0")}-01`,
			dataFim: dataLocal(fim),
		});
	}

	function alterarAno(valor) {
		if (!valor) {
			setFiltros({ ...filtros, ano: "", mes: "", dataInicio: "", dataFim: "" });
			return;
		}
		setFiltros({
			...filtros,
			ano: valor,
			mes: "",
			dataInicio: `${valor}-01-01`,
			dataFim: Number(valor) === new Date().getFullYear() ? dataLocal(new Date()) : `${valor}-12-31`,
		});
	}

	function atualizarData(chave, valor) {
		setFiltros({ ...filtros, [chave]: valor, mes: "", ano: "" });
	}

	async function exportarRelatorioPDF() {
		try {
			const query = gerarQuery(filtrosAtivos, 1, ordenacao);
			const resposta = await apiClient.getBlob(`/relatorios/financeiro/pdf?${query}`);
			if (!resposta?.blob) throw new Error("Não foi possível gerar o PDF.");
			const url = window.URL.createObjectURL(resposta.blob);
			const link = document.createElement("a");
			link.href = url;
			link.download = `relatorio-financeiro-${dataLocal(new Date())}.pdf`;
			link.click();
			window.URL.revokeObjectURL(url);
		} catch (error) {
			console.error("Erro ao exportar relatório financeiro", error);
			setErro(error.message || "Não foi possível exportar o relatório financeiro.");
		}
	}

	function alterarOrdenacao(campo) {
		const novaOrdenacao = {
			ordenarPor: campo,
			ordem: ordenacao.ordenarPor === campo && ordenacao.ordem === "asc" ? "desc" : "asc",
		};
		setOrdenacao(novaOrdenacao);
		carregarRelatorio(filtrosAtivos, 1, novaOrdenacao);
	}

	useEffect(() => {
		carregarOpcoes();
		carregarRelatorio(filtrosVazios, 1, { ordenarPor: "data", ordem: "desc" });
	}, []);

	const indicadores = resultado.indicadores || {};
	const comparacao = resultado.comparacao;
	const maximoMensal = Math.max(0, ...resultado.grafico.map((item) => Number(item.receitas || 0)));
	const maximoMensalAnterior = Math.max(0, ...resultado.graficoAnterior.map((item) => Number(item.receitas || 0)));
	const maiorMes = resultado.grafico.length
		? resultado.grafico.reduce((maior, atual) => Number(atual.receitas) > Number(maior.receitas) ? atual : maior)
		: null;
	const menorMes = resultado.grafico.length
		? resultado.grafico.reduce((menor, atual) => Number(atual.receitas) < Number(menor.receitas) ? atual : menor)
		: null;
	const paginaAtual = resultado.paginacao?.paginaAtual || 1;
	const totalPaginas = resultado.paginacao?.totalPaginas || 1;

	function obterNomeOpcao(tipo, id) {
		const listas = {
			paciente: opcoes.pacientes,
			tratamento: opcoes.tratamentos,
			servico: opcoes.servicos,
		};
		return listas[tipo]?.find((item) => String(item.id) === String(id))?.nome || id;
	}

	function obterNomeAtendimento(id) {
		const atendimento = opcoes.atendimentos.find((item) => String(item.id) === String(id));
		if (!atendimento) return id;
		return `#${atendimento.id} · ${formatarData(atendimento.data)} · ${atendimento.paciente || "Paciente não informado"}`;
	}

	const camposAtivos = [
		["Período", filtrosAtivos.dataInicio || filtrosAtivos.dataFim
			? `${formatarData(filtrosAtivos.dataInicio)} a ${formatarData(filtrosAtivos.dataFim)}`
			: null],
		["Pagamento", filtrosAtivos.formaPagamento],
		["Paciente", filtrosAtivos.idPaciente ? obterNomeOpcao("paciente", filtrosAtivos.idPaciente) : ""],
		["Tratamento", filtrosAtivos.idTratamento ? obterNomeOpcao("tratamento", filtrosAtivos.idTratamento) : ""],
		["Serviço", filtrosAtivos.idServico ? obterNomeOpcao("servico", filtrosAtivos.idServico) : ""],
		["Atendimento", filtrosAtivos.idAtendimento ? obterNomeAtendimento(filtrosAtivos.idAtendimento) : ""],
	].filter(([, valor]) => valor);

	return (
		<div className="space-y-5 p-4 md:p-6">
			<div className="flex flex-col gap-3 rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-sm md:flex-row md:items-end md:justify-between">
				<div>
					<p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8b7b76]">Relatórios</p>
					<h1 className="mt-1 text-2xl font-bold text-[#514743]">Inteligência Financeira</h1>
					<p className="mt-1 text-sm text-[#8b7b76]">Receitas registradas e relacionadas a atendimentos</p>
				</div>
				<div className="flex flex-wrap items-center gap-2">
					<button
						type="button"
						onClick={() => carregarRelatorio()}
						disabled={carregando}
						className="inline-flex items-center gap-2 rounded-lg border border-[#eadbd7] bg-[#fffaf9] px-3 py-2 text-sm font-medium text-[#514743] disabled:opacity-60"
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
						Exportar PDF completo
					</button>
				</div>
			</div>

			{erro && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{erro}</div>}

			<section className="rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-sm">
				<div className="mb-4 flex items-center gap-2">
					<SlidersHorizontal size={18} className="text-[#b9827d]" />
					<h2 className="text-lg font-semibold text-[#514743]">Filtros</h2>
				</div>
				<div className="mb-4 flex flex-wrap gap-2">
					{[
						["Este mês", "mes-atual"],
						["Mês anterior", "mes-anterior"],
						["3 meses", "3-meses"],
						["6 meses", "6-meses"],
						["12 meses", "12-meses"],
						["Este ano", "ano-atual"],
						["Ano anterior", "ano-anterior"],
						["Todo período", "todo"],
					].map(([rotulo, atalho]) => (
						<button
							key={atalho}
							type="button"
							onClick={() => aplicarFiltros(obterIntervaloAtalho(atalho))}
							className="rounded-full border border-[#eadbd7] bg-[#fffaf9] px-3 py-1.5 text-xs font-medium text-[#514743] hover:bg-[#f8eeeb]"
						>
							{rotulo}
						</button>
					))}
				</div>
				<form
					onSubmit={(event) => {
						event.preventDefault();
						aplicarFiltros(filtros);
					}}
					className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
				>
					<label className="text-xs font-medium text-[#71645f]">
						Mês
						<input type="month" value={filtros.mes} onChange={(event) => alterarMes(event.target.value)} className="mt-1 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm" />
					</label>
					<label className="text-xs font-medium text-[#71645f]">
						Ano
						<input type="number" min="2000" max="2100" value={filtros.ano} onChange={(event) => alterarAno(event.target.value)} placeholder="Todos" className="mt-1 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm" />
					</label>
					<label className="text-xs font-medium text-[#71645f]">
						Data inicial
						<input type="date" value={filtros.dataInicio} onChange={(event) => atualizarData("dataInicio", event.target.value)} className="mt-1 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm" />
					</label>
					<label className="text-xs font-medium text-[#71645f]">
						Data final
						<input type="date" value={filtros.dataFim} onChange={(event) => atualizarData("dataFim", event.target.value)} className="mt-1 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm" />
					</label>
					<label className="text-xs font-medium text-[#71645f]">
						Forma de pagamento
						<select value={filtros.formaPagamento} onChange={(event) => setFiltros({ ...filtros, formaPagamento: event.target.value })} className="mt-1 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm">
							<option value="">Todas</option>
							{opcoes.formasPagamento.map((forma) => <option key={forma} value={forma}>{forma}</option>)}
						</select>
					</label>
					<label className="text-xs font-medium text-[#71645f]">
						Paciente
						<select value={filtros.idPaciente} onChange={(event) => setFiltros({ ...filtros, idPaciente: event.target.value })} className="mt-1 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm">
							<option value="">Todos</option>
							{opcoes.pacientes.map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
						</select>
					</label>
					<label className="text-xs font-medium text-[#71645f]">
						Tratamento
						<select value={filtros.idTratamento} onChange={(event) => setFiltros({ ...filtros, idTratamento: event.target.value })} className="mt-1 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm">
							<option value="">Todos</option>
							{opcoes.tratamentos.map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
						</select>
					</label>
					<label className="text-xs font-medium text-[#71645f]">
						Serviço no atendimento
						<select value={filtros.idServico} onChange={(event) => setFiltros({ ...filtros, idServico: event.target.value })} className="mt-1 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm">
							<option value="">Todos</option>
							{opcoes.servicos.map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
						</select>
					</label>
					<label className="text-xs font-medium text-[#71645f]">
						Atendimento
						<select value={filtros.idAtendimento} onChange={(event) => setFiltros({ ...filtros, idAtendimento: event.target.value })} className="mt-1 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm">
							<option value="">Todos</option>
							{opcoes.atendimentos.map((item) => (
								<option key={item.id} value={item.id}>
									#{item.id} · {formatarData(item.data)} · {item.paciente || "Paciente não informado"}
								</option>
							))}
						</select>
					</label>
					<label className="text-xs font-medium text-[#71645f]">
						Comparar com
						<select value={filtros.compararCom} onChange={(event) => setFiltros({ ...filtros, compararCom: event.target.value })} className="mt-1 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm">
							<option value="periodo-anterior">Período anterior equivalente</option>
							<option value="ano-anterior">Mesmo período do ano anterior</option>
						</select>
					</label>
					<div className="flex items-end gap-2 sm:col-span-2 lg:col-span-4">
						<button type="submit" disabled={carregando} className="rounded-lg bg-[#b9827d] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">Aplicar filtros</button>
						<button type="button" onClick={() => aplicarFiltros({ ...filtrosVazios })} className="rounded-lg border border-[#eadbd7] px-4 py-2 text-sm font-medium text-[#514743]">Limpar</button>
					</div>
				</form>
				<div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#f1e7e4] pt-3">
					<span className="text-xs font-semibold text-[#71645f]">Filtros ativos:</span>
					{camposAtivos.length
						? camposAtivos.map(([rotulo, valor]) => <span key={rotulo} className="rounded-full bg-[#f8eeeb] px-3 py-1 text-xs text-[#6d514d]">{rotulo}: {valor}</span>)
						: <span className="text-xs text-[#8b7b76]">Todo o período e todas as opções</span>}
				</div>
			</section>

			<section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
				{[
					{ label: "Receitas registradas", value: formatarMoeda(indicadores.totalReceitas), detalhe: `${indicadores.total ?? 0} movimentações`, icon: DollarSign, cor: "text-[#4d7657]", fundo: "bg-[#edf6ef]" },
					{ label: "Atendimentos relacionados", value: indicadores.totalAtendimentos ?? 0, detalhe: "Com receita cadastrada", icon: CalendarDays, cor: "text-[#45698d]", fundo: "bg-[#edf4fc]" },
					{ label: "Pacientes relacionados", value: indicadores.totalPacientes ?? 0, detalhe: "Com receita cadastrada", icon: Users, cor: "text-[#b9827d]", fundo: "bg-[#f3e1de]" },
					{ label: "Ticket médio por atendimento", value: formatarMoeda(indicadores.ticketMedioAtendimento), detalhe: "Receitas registradas / atendimentos distintos", icon: Wallet, cor: "text-[#91651c]", fundo: "bg-[#fff5df]" },
					{ label: "Ticket médio por paciente", value: formatarMoeda(indicadores.ticketMedioPaciente), detalhe: "Receitas registradas / pacientes distintos", icon: Users, cor: "text-[#6b628f]", fundo: "bg-[#f0eff8]" },
				].map((card) => (
					<div key={card.label} className="rounded-2xl border border-[#eadbd7] bg-white p-4 shadow-sm">
						<div className="flex items-center justify-between">
							<span className="text-xs font-semibold uppercase tracking-wider text-[#8b7b76]">{card.label}</span>
							<div className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.fundo} ${card.cor}`}><card.icon size={18} /></div>
						</div>
						<p className={`mt-3 text-xl font-bold ${card.cor}`}>{card.value}</p>
						<p className="mt-1 text-xs text-[#8b7b76]">{card.detalhe}</p>
					</div>
				))}
			</section>

			{comparacao && (
				<section className="rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-sm">
					<div className="flex flex-wrap items-start justify-between gap-3">
						<div>
							<h2 className="text-lg font-semibold text-[#514743]">Comparação de receitas</h2>
							<p className="mt-1 text-xs text-[#8b7b76]">Período anterior: {formatarData(comparacao.periodo.dataInicio)} a {formatarData(comparacao.periodo.dataFim)}</p>
						</div>
						<div className="text-right">
							<p className={`text-xl font-bold ${comparacao.receitas.variacaoAbsoluta >= 0 ? "text-[#4d7657]" : "text-red-700"}`}>
								{comparacao.receitas.variacaoAbsoluta >= 0 ? "+" : ""}{formatarMoeda(comparacao.receitas.variacaoAbsoluta)}
							</p>
							<p className="text-xs text-[#8b7b76]">
								{comparacao.receitas.variacaoPercentual === null
									? "Percentual indisponível: sem receita anterior para referência"
									: `${comparacao.receitas.variacaoPercentual > 0 ? "+" : ""}${comparacao.receitas.variacaoPercentual}%`}
							</p>
						</div>
					</div>
					<div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
						<p>Período atual: <strong>{formatarMoeda(comparacao.receitas.valorAtual)}</strong></p>
						<p>Período de referência: <strong>{formatarMoeda(comparacao.receitas.valorAnterior)}</strong></p>
					</div>
					{!comparacao.receitas.comparacaoDisponivel && <p className="mt-2 text-xs text-[#8b7b76]">O período anterior não tem registros; a variação percentual não é calculada.</p>}
				</section>
			)}

			<section className="rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-sm">
				<div className="mb-4 flex flex-wrap items-end justify-between gap-2">
					<div>
						<h2 className="text-lg font-semibold text-[#514743]">Evolução mensal de receitas registradas</h2>
						<p className="text-xs text-[#8b7b76]">Valores agrupados pela data registrada na receita</p>
					</div>
					{resultado.grafico.length > 0 && (
						<div className="text-right text-xs text-[#8b7b76]">
							<p>Maior mês: {maiorMes?.rotulo} · {formatarMoeda(maiorMes?.receitas)}</p>
							<p>Menor mês: {menorMes?.rotulo} · {formatarMoeda(menorMes?.receitas)}</p>
						</div>
					)}
				</div>
				{resultado.grafico.length ? (
					<div className="overflow-x-auto pb-2">
						<div className="flex h-56 min-w-max items-end gap-3 border-b border-[#eadbd7] px-2">
							{resultado.grafico.map((item) => {
								const altura = maximoMensal > 0 ? Math.max(4, (Number(item.receitas) / maximoMensal) * 145) : 4;
								return (
									<div key={item.periodo} title={`${item.rotulo}: ${formatarMoeda(item.receitas)}`} className="flex h-full w-24 flex-col items-center justify-end gap-1">
										<span className="text-[10px] text-[#71645f]">{formatarMoeda(item.receitas)}</span>
										<div className="w-12 rounded-t-md bg-[#b9827d]" style={{ height: `${altura}px` }} />
										<span className="pb-2 text-[10px] text-[#8b7b76]">{item.rotulo}</span>
									</div>
								);
							})}
						</div>
					</div>
				) : <p className="py-8 text-center text-sm text-[#8b7b76]">{carregando ? "Carregando..." : "Nenhuma receita registrada no período."}</p>}
				{resultado.graficoAnterior.length > 0 && (
					<div className="mt-6 border-t border-[#f1e7e4] pt-4">
						<h3 className="mb-3 text-sm font-semibold text-[#514743]">Período de comparação ({formatarData(comparacao?.periodo?.dataInicio)} a {formatarData(comparacao?.periodo?.dataFim)})</h3>
						<div className="overflow-x-auto pb-2">
							<div className="flex min-w-max gap-3">
								{resultado.graficoAnterior.map((item) => (
									<div key={item.periodo} title={`${item.rotulo}: ${formatarMoeda(item.receitas)}`} className="w-24 rounded-lg bg-[#fffaf9] p-2 text-center">
										<div className="flex h-24 items-end justify-center">
											<div className="w-12 rounded-t-md bg-[#d8b8b2]" style={{ height: `${maximoMensalAnterior > 0 ? Math.max(4, (Number(item.receitas) / maximoMensalAnterior) * 88) : 4}px` }} />
										</div>
										<p className="mt-1 truncate text-[10px] text-[#8b7b76]">{item.rotulo}</p>
										<p className="truncate text-[10px] text-[#514743]">{formatarMoeda(item.receitas)}</p>
									</div>
								))}
							</div>
						</div>
					</div>
				)}
			</section>

			<div className="grid gap-5 xl:grid-cols-2">
				<section className="rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-sm">
					<h2 className="text-lg font-semibold text-[#514743]">Receitas associadas a tratamentos</h2>
					<p className="mb-4 mt-1 text-xs text-[#8b7b76]">Soma das receitas vinculadas aos atendimentos de cada tratamento</p>
					<div className="max-h-[28rem] space-y-3 overflow-y-auto">
						{resultado.porTratamento.length ? resultado.porTratamento.map((item) => (
							<div key={item.id} className="rounded-lg bg-[#fffaf9] p-3">
								<div className="flex flex-wrap justify-between gap-2 text-sm">
									<strong className="text-[#514743]">{item.nome}</strong>
									<span className="font-semibold text-[#4d7657]">{formatarMoeda(item.totalReceitas)}</span>
								</div>
								<p className="mt-1 text-xs text-[#8b7b76]">{item.totalAtendimentos} atendimentos · {item.totalPacientes} pacientes · ticket por atendimento {formatarMoeda(item.ticketMedioAtendimento)}</p>
							</div>
						)) : <p className="text-sm text-[#8b7b76]">Nenhum dado disponível.</p>}
					</div>
					<p className="mt-3 border-t border-[#f1e7e4] pt-3 text-xs text-[#8b7b76]">O valor total cadastrado do tratamento não é somado; entram somente as receitas associadas aos atendimentos.</p>
				</section>

				<section className="rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-sm">
					<h2 className="text-lg font-semibold text-[#514743]">Receitas por forma de pagamento</h2>
					<p className="mb-4 mt-1 text-xs text-[#8b7b76]">Distribuição dos valores registrados em cada forma</p>
					<div className="space-y-3">
						{resultado.porFormaPagamento.length ? resultado.porFormaPagamento.map((item) => (
							<div key={item.formaPagamento}>
								<div className="mb-1 flex justify-between gap-2 text-sm">
									<span className="inline-flex items-center gap-2 text-[#514743]"><CreditCard size={15} />{item.formaPagamento}</span>
									<span className="font-medium text-[#514743]">{formatarMoeda(item.totalReceitas)} · {item.participacao}%</span>
								</div>
								<div className="h-2 overflow-hidden rounded-full bg-[#f4e6e2]">
									<div className="h-full rounded-full bg-[#b9827d]" style={{ width: `${Math.min(100, item.participacao)}%` }} />
								</div>
								<p className="mt-1 text-xs text-[#8b7b76]">{item.totalMovimentacoes} movimentações</p>
							</div>
						)) : <p className="text-sm text-[#8b7b76]">Nenhum dado disponível.</p>}
					</div>
				</section>
			</div>

			<section className="rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-sm">
				<h2 className="text-lg font-semibold text-[#514743]">Pacientes com maior receita registrada</h2>
				<p className="mb-4 mt-1 text-xs text-[#8b7b76]">Apenas informações necessárias para análise financeira; sem documentos ou contatos</p>
				<div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
					{resultado.porPaciente.map((item) => (
						<div key={item.id} className="rounded-lg border border-[#f1e7e4] p-3">
							<p className="truncate text-sm font-semibold text-[#514743]">{item.nome}</p>
							<p className="mt-1 text-sm text-[#4d7657]">{formatarMoeda(item.totalReceitas)}</p>
							<p className="mt-1 text-xs text-[#8b7b76]">{item.totalAtendimentos} atendimentos · ticket médio {formatarMoeda(item.ticketMedioAtendimento)}</p>
						</div>
					))}
					{!resultado.porPaciente.length && <p className="text-sm text-[#8b7b76]">Nenhum dado disponível.</p>}
				</div>
			</section>

			<section className="rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-sm">
				<div className="mb-4 flex flex-wrap items-center justify-between gap-3">
					<div>
						<h2 className="text-lg font-semibold text-[#514743]">Movimentações financeiras</h2>
						<p className="text-xs text-[#8b7b76]">{resultado.paginacao?.totalRegistros ?? 0} receitas registradas correspondem aos filtros</p>
					</div>
					<span className="rounded-full bg-[#f8eeeb] px-3 py-1 text-xs text-[#6d514d]">Despesas e vencimentos não disponíveis</span>
				</div>
				<div className="overflow-x-auto">
					<table className="min-w-full text-left text-sm">
						<thead className="bg-[#fffaf9] text-[#514743]">
							<tr>
								{[
									["id", "ID"],
									["data", "Data"],
									["paciente", "Paciente"],
									["tratamento", "Tratamento"],
									["formaPagamento", "Forma de pagamento"],
									["valor", "Valor registrado"],
								].map(([campo, titulo]) => (
									<th key={campo} className="whitespace-nowrap px-3 py-3">
										<button type="button" onClick={() => alterarOrdenacao(campo)} className="inline-flex items-center gap-1 font-semibold hover:text-[#b9827d]">
											{titulo}<span aria-hidden="true">↕</span>
										</button>
									</th>
								))}
								<th className="whitespace-nowrap px-3 py-3">Atendimento</th>
								<th className="whitespace-nowrap px-3 py-3">Registro</th>
							</tr>
						</thead>
						<tbody>
							{resultado.movimentacoes.length ? resultado.movimentacoes.map((item) => (
								<tr key={item.mov_id} className="border-t border-[#eadbd7]">
									<td className="px-3 py-3">{item.mov_id}</td>
									<td className="whitespace-nowrap px-3 py-3">{formatarData(item.data)}</td>
									<td className="px-3 py-3">{item.paciente?.nome || "-"}</td>
									<td className="px-3 py-3">{item.tratamento?.nome || "-"}</td>
									<td className="px-3 py-3">{item.formaPagamento || "-"}</td>
									<td className="whitespace-nowrap px-3 py-3 font-medium">{formatarMoeda(item.valor)}</td>
									<td className="px-3 py-3">{item.atendimento?.id || "-"}</td>
									<td className="px-3 py-3"><span className="rounded-full bg-[#edf6ef] px-2 py-1 text-xs text-[#4d7657]">Cadastrada</span></td>
								</tr>
							)) : (
								<tr><td colSpan={8} className="px-3 py-8 text-center text-[#8b7b76]">{carregando ? "Carregando..." : "Nenhuma receita encontrada."}</td></tr>
							)}
						</tbody>
					</table>
				</div>
				<div className="mt-4 flex items-center justify-between border-t border-[#f1e7e4] pt-3">
					<p className="text-xs text-[#8b7b76]">Página {paginaAtual} de {totalPaginas}</p>
					<div className="flex gap-2">
						<button type="button" disabled={paginaAtual <= 1 || carregando} onClick={() => carregarRelatorio(filtrosAtivos, paginaAtual - 1)} className="rounded-lg border border-[#eadbd7] p-2 text-[#514743] disabled:opacity-40" aria-label="Página anterior"><ChevronLeft size={17} /></button>
						<button type="button" disabled={paginaAtual >= totalPaginas || carregando} onClick={() => carregarRelatorio(filtrosAtivos, paginaAtual + 1)} className="rounded-lg border border-[#eadbd7] p-2 text-[#514743] disabled:opacity-40" aria-label="Próxima página"><ChevronRight size={17} /></button>
					</div>
				</div>
			</section>

			<section className="rounded-xl border border-[#eadbd7] bg-[#fffaf9] px-4 py-3 text-xs leading-relaxed text-[#71645f]">
				<p><strong>Limitações dos dados:</strong> não é possível calcular despesas, resultado financeiro, lucro, valores pendentes/atrasados ou confirmação de recebimento porque esses campos não existem no modelo atual.</p>
				<p className="mt-1"><strong>Serviços:</strong> o filtro inclui receitas de atendimentos que possuem o serviço selecionado, mas o valor não pode ser atribuído individualmente a cada serviço sem rateio arbitrário.</p>
			</section>
		</div>
	);
}
