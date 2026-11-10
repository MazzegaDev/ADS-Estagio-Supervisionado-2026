"use client";

import { useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
	Activity,
	ChevronLeft,
	ChevronRight,
	Clock3,
	Download,
	History,
	RefreshCw,
	Search,
	ShieldAlert,
	Users,
	X,
} from "lucide-react";
import appContexto from "../../context/appContext";
import { apiClient } from "../../../../utils/apiClient";

const filtrosVazios = {
	dataInicio: "",
	dataFim: "",
	idUsuario: "",
	acao: "",
	modulo: "",
	busca: "",
};

function formatarDataHora(valor) {
	if (!valor) return "—";
	if (valor instanceof Date) return valor.toLocaleString("pt-BR");

	const correspondencia = String(valor).match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}:\d{2}(?::\d{2})?))?/);
	if (!correspondencia) return String(valor);
	const [, ano, mes, dia, horario] = correspondencia;
	return `${dia}/${mes}/${ano}${horario ? ` ${horario}` : ""}`;
}

function criarQuery(filtros, pagina = 1, ordem = "desc") {
	const parametros = new URLSearchParams();
	for (const [chave, valor] of Object.entries(filtros)) {
		if (valor) parametros.set(chave, valor);
	}
	parametros.set("pagina", String(pagina));
	parametros.set("limite", "25");
	parametros.set("ordem", ordem);
	return parametros.toString();
}

function formatarIndicador(valor) {
	return Number(valor || 0).toLocaleString("pt-BR");
}

function CartaoIndicador({ titulo, valor, detalhe, icone: Icone, cor }) {
	return (
		<div className="rounded-2xl border border-[#eadbd7] bg-white p-4 shadow-sm">
			<div className="flex items-start justify-between gap-3">
				<div>
					<p className="text-xs font-semibold uppercase tracking-wide text-[#8b7b76]">{titulo}</p>
					<p className="mt-2 text-2xl font-bold text-[#514743]">{formatarIndicador(valor)}</p>
					<p className="mt-1 text-xs text-[#8b7b76]">{detalhe}</p>
				</div>
				<div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${cor}`}>
					<Icone size={19} />
				</div>
			</div>
		</div>
	);
}

export default function LogsPage() {
	const { user } = useContext(appContexto);
	const router = useRouter();
	const perfilUsuario = user?.usu_perfil || user?.usu_id?.usu_perfil;
	const usuarioAdmin = perfilUsuario?.toUpperCase() === "ADM";
	const [filtros, setFiltros] = useState(filtrosVazios);
	const [filtrosAtivos, setFiltrosAtivos] = useState(filtrosVazios);
	const [opcoes, setOpcoes] = useState({ usuarios: [], acoes: [], modulos: [] });
	const [registros, setRegistros] = useState([]);
	const [indicadores, setIndicadores] = useState({});
	const [paginacao, setPaginacao] = useState({ paginaAtual: 1, totalRegistros: 0, totalPaginas: 1 });
	const [ordem, setOrdem] = useState("desc");
	const [carregando, setCarregando] = useState(false);
	const [exportando, setExportando] = useState(false);
	const [erro, setErro] = useState("");
	const [registroSelecionado, setRegistroSelecionado] = useState(null);
	const [carregandoDetalhe, setCarregandoDetalhe] = useState(false);

	async function carregarOpcoes() {
		try {
			const resposta = await apiClient.get("/logs/opcoes", { throwHttpErrors: true });
			if (resposta) setOpcoes(resposta);
		} catch (error) {
			console.error("Erro ao carregar opções dos logs", error);
			setErro(error.message || "Não foi possível carregar as opções dos filtros.");
		}
	}

	async function carregarLogs(criterios = filtrosAtivos, pagina = 1, ordenar = ordem) {
		setCarregando(true);
		setErro("");
		try {
			const resposta = await apiClient.get(
				`/logs?${criarQuery(criterios, pagina, ordenar)}`,
				{ throwHttpErrors: true },
			);
			if (!resposta) throw new Error("O servidor não retornou os logs.");
			setRegistros(resposta.registros || []);
			setIndicadores(resposta.indicadores || {});
			setPaginacao(resposta.paginacao || { paginaAtual: 1, totalRegistros: 0, totalPaginas: 1 });
		} catch (error) {
			console.error("Erro ao consultar logs do sistema", error);
			setErro(error.message || "Não foi possível carregar os logs. Tente novamente.");
		} finally {
			setCarregando(false);
		}
	}

	useEffect(() => {
		if (!usuarioAdmin) {
			router.replace("/");
			return;
		}
		carregarOpcoes();
		carregarLogs(filtrosVazios, 1, "desc");
	}, [usuarioAdmin]);

	async function abrirDetalhes(id) {
		setCarregandoDetalhe(true);
		setRegistroSelecionado(null);
		try {
			const resposta = await apiClient.get(`/logs/${id}`, { throwHttpErrors: true });
			if (!resposta) throw new Error("Não foi possível carregar os detalhes do log.");
			setRegistroSelecionado(resposta);
		} catch (error) {
			console.error("Erro ao carregar detalhes do log", error);
			setErro(error.message || "Não foi possível carregar os detalhes do log.");
		} finally {
			setCarregandoDetalhe(false);
		}
	}

	async function exportarCsv() {
		setExportando(true);
		setErro("");
		try {
			const query = new URLSearchParams();
			for (const [chave, valor] of Object.entries(filtrosAtivos)) {
				if (valor) query.set(chave, valor);
			}
			const resposta = await apiClient.getBlob(`/logs/exportar?${query.toString()}`);
			if (!resposta?.blob) throw new Error("Não foi possível exportar os logs.");
			const url = window.URL.createObjectURL(resposta.blob);
			const link = document.createElement("a");
			link.href = url;
			link.download = "logs-do-sistema.csv";
			link.click();
			window.URL.revokeObjectURL(url);
		} catch (error) {
			console.error("Erro ao exportar logs", error);
			setErro(error.message || "Não foi possível exportar os logs.");
		} finally {
			setExportando(false);
		}
	}

	function aplicarFiltros(event) {
		event.preventDefault();
		setFiltrosAtivos({ ...filtros });
		carregarLogs(filtros, 1, ordem);
	}

	function limparFiltros() {
		setFiltros({ ...filtrosVazios });
		setFiltrosAtivos({ ...filtrosVazios });
		carregarLogs(filtrosVazios, 1, ordem);
	}

	function alterarOrdem() {
		const novaOrdem = ordem === "desc" ? "asc" : "desc";
		setOrdem(novaOrdem);
		carregarLogs(filtrosAtivos, 1, novaOrdem);
	}

	if (!usuarioAdmin) {
		return (
			<div className="rounded-2xl border border-[#eadbd7] bg-white p-8 text-center text-sm text-[#71645f]">
				Verificando permissões de acesso...
			</div>
		);
	}

	const cards = [
		{ titulo: "Registros encontrados", valor: indicadores.total, detalhe: "Logs com os filtros atuais", icone: History, cor: "bg-[#f3e1de] text-[#9b625c]" },
		{ titulo: "Ações diferentes", valor: indicadores.totalAcoes, detalhe: "Tipos de ação registrados", icone: Activity, cor: "bg-[#edf6ef] text-[#4d7657]" },
		{ titulo: "Módulos envolvidos", valor: indicadores.totalModulos, detalhe: "Módulos distintos no resultado", icone: Activity, cor: "bg-[#edf4fc] text-[#45698d]" },
		{ titulo: "Usuários envolvidos", valor: indicadores.totalUsuarios, detalhe: "Responsáveis identificados", icone: Users, cor: "bg-[#f0eff8] text-[#6b628f]" },
	];
	const paginaAtual = paginacao.paginaAtual || 1;
	const totalPaginas = paginacao.totalPaginas || 1;

	return (
		<div className="space-y-5">
			<section className="flex flex-col gap-4 rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-sm md:flex-row md:items-center md:justify-between">
				<div>
					<p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8b7b76]">Sistema</p>
					<h1 className="mt-1 text-2xl font-bold text-[#514743]">Logs do Sistema</h1>
					<p className="mt-1 text-sm text-[#8b7b76]">Histórico de atividades e eventos registrados no sistema.</p>
					<p className="mt-2 text-sm font-medium text-[#71645f]">
						{formatarIndicador(paginacao.totalRegistros)} registro(s) encontrado(s)
					</p>
				</div>
				<div className="flex flex-wrap gap-2">
					<button
						type="button"
						onClick={() => carregarLogs()}
						disabled={carregando}
						className="inline-flex items-center gap-2 rounded-lg border border-[#eadbd7] bg-[#fffaf9] px-3 py-2 text-sm font-medium text-[#514743] disabled:opacity-60"
					>
						<RefreshCw size={16} className={carregando ? "animate-spin" : ""} />
						Atualizar
					</button>
					<button
						type="button"
						onClick={exportarCsv}
						disabled={exportando || !paginacao.totalRegistros}
						className="inline-flex items-center gap-2 rounded-lg bg-[#b9827d] px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
					>
						<Download size={16} />
						{exportando ? "Exportando..." : "Exportar CSV"}
					</button>
				</div>
			</section>

			{erro && (
				<div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
					{erro}
				</div>
			)}

			<section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
				{cards.map((card) => <CartaoIndicador key={card.titulo} {...card} />)}
			</section>

			<section className="rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-sm">
				<form onSubmit={aplicarFiltros} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
					<label className="text-xs font-medium text-[#71645f]">
						Data inicial
						<input
							type="date"
							value={filtros.dataInicio}
							onChange={(event) => setFiltros({ ...filtros, dataInicio: event.target.value })}
							className="mt-1 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm"
						/>
					</label>
					<label className="text-xs font-medium text-[#71645f]">
						Data final
						<input
							type="date"
							value={filtros.dataFim}
							onChange={(event) => setFiltros({ ...filtros, dataFim: event.target.value })}
							className="mt-1 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm"
						/>
					</label>
					<label className="text-xs font-medium text-[#71645f]">
						Usuário
						<select
							value={filtros.idUsuario}
							onChange={(event) => setFiltros({ ...filtros, idUsuario: event.target.value })}
							className="mt-1 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm"
						>
							<option value="">Todos</option>
							{opcoes.usuarios.map((usuario) => (
								<option key={usuario.id} value={usuario.id}>{usuario.email}</option>
							))}
						</select>
					</label>
					<label className="text-xs font-medium text-[#71645f]">
						Ação
						<select
							value={filtros.acao}
							onChange={(event) => setFiltros({ ...filtros, acao: event.target.value })}
							className="mt-1 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm"
						>
							<option value="">Todas</option>
							{opcoes.acoes.map((acao) => <option key={acao} value={acao}>{acao}</option>)}
						</select>
					</label>
					<label className="text-xs font-medium text-[#71645f]">
						Módulo
						<select
							value={filtros.modulo}
							onChange={(event) => setFiltros({ ...filtros, modulo: event.target.value })}
							className="mt-1 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm"
						>
							<option value="">Todos</option>
							{opcoes.modulos.map((modulo) => <option key={modulo} value={modulo}>{modulo}</option>)}
						</select>
					</label>
					<label className="text-xs font-medium text-[#71645f] sm:col-span-2">
						Pesquisar
						<div className="mt-1 flex rounded-lg border border-[#eadbd7] bg-white px-3">
							<Search size={17} className="my-auto shrink-0 text-[#9b8c87]" />
							<input
								type="search"
								maxLength={100}
								value={filtros.busca}
								onChange={(event) => setFiltros({ ...filtros, busca: event.target.value })}
								placeholder="Ação, módulo, descrição, usuário ou ID..."
								className="w-full border-0 bg-transparent px-2 py-2 text-sm outline-none"
							/>
						</div>
					</label>
					<div className="flex items-end gap-2 sm:col-span-2 lg:col-span-4">
						<button type="submit" disabled={carregando} className="rounded-lg bg-[#b9827d] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
							Aplicar filtros
						</button>
						<button type="button" onClick={limparFiltros} className="rounded-lg border border-[#eadbd7] px-4 py-2 text-sm font-medium text-[#514743]">
							Limpar filtros
						</button>
					</div>
				</form>
			</section>

			<section className="overflow-hidden rounded-2xl border border-[#eadbd7] bg-white shadow-sm">
				<div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f1e7e4] px-5 py-4">
					<div>
						<h2 className="font-semibold text-[#514743]">Atividades registradas</h2>
						<p className="mt-1 text-xs text-[#8b7b76]">Os registros mais recentes são exibidos primeiro. O banco não classifica logs por nível de severidade ou resultado.</p>
					</div>
					<button type="button" onClick={alterarOrdem} className="inline-flex items-center gap-2 rounded-lg border border-[#eadbd7] px-3 py-2 text-xs font-medium text-[#514743]">
						<Clock3 size={15} />
						Data {ordem === "desc" ? "mais recente primeiro" : "mais antiga primeiro"}
					</button>
				</div>
				{carregando ? (
					<div className="flex min-h-48 items-center justify-center gap-2 text-sm text-[#8b7b76]" role="status">
						<RefreshCw size={17} className="animate-spin" />
						Carregando registros...
					</div>
				) : registros.length === 0 ? (
					<div className="flex min-h-48 flex-col items-center justify-center px-6 text-center">
						<ShieldAlert size={30} className="text-[#b9827d]" />
						<p className="mt-3 font-semibold text-[#514743]">Nenhum log encontrado</p>
						<p className="mt-1 text-sm text-[#8b7b76]">Tente ajustar os filtros ou limpar a pesquisa.</p>
					</div>
				) : (
					<>
						<div className="overflow-x-auto">
							<table className="w-full min-w-[900px] text-left text-sm">
								<thead className="bg-[#fffaf9] text-xs uppercase tracking-wide text-[#8b7b76]">
									<tr>
										<th className="px-4 py-3">Data e horário</th>
										<th className="px-4 py-3">Usuário</th>
										<th className="px-4 py-3">Ação</th>
										<th className="px-4 py-3">Módulo</th>
										<th className="px-4 py-3">Descrição</th>
										<th className="px-4 py-3">Registro</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-[#f1e7e4]">
									{registros.map((registro) => (
										<tr key={registro.id} className="transition hover:bg-[#fffaf9]">
											<td className="whitespace-nowrap px-4 py-3 text-[#71645f]">{formatarDataHora(registro.data)}</td>
											<td className="px-4 py-3 text-[#514743]">{registro.usuarioEmail || "Sem usuário associado"}</td>
											<td className="px-4 py-3">
												<span className="rounded-full bg-[#f3e1de] px-2.5 py-1 text-xs font-semibold text-[#80524e]">{registro.acao}</span>
											</td>
											<td className="px-4 py-3 text-[#514743]">{registro.modulo}</td>
											<td className="max-w-[320px] truncate px-4 py-3 text-[#71645f]" title={registro.descricao || ""}>{registro.descricao || "—"}</td>
											<td className="whitespace-nowrap px-4 py-3">
												<button
													type="button"
													onClick={() => abrirDetalhes(registro.id)}
													className="font-semibold text-[#9b625c] underline-offset-2 hover:underline"
												>
													{registro.registroId ?? "Detalhes"}
												</button>
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
						<div className="flex flex-col gap-3 border-t border-[#f1e7e4] px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
							<p className="text-xs text-[#8b7b76]">
								Página {paginaAtual} de {totalPaginas} · {formatarIndicador(paginacao.totalRegistros)} registros
							</p>
							<div className="flex items-center gap-2">
								<button
									type="button"
									onClick={() => carregarLogs(filtrosAtivos, paginaAtual - 1)}
									disabled={carregando || paginaAtual <= 1}
									aria-label="Página anterior"
									className="rounded-lg border border-[#eadbd7] p-2 text-[#514743] disabled:opacity-40"
								>
									<ChevronLeft size={17} />
								</button>
								<button
									type="button"
									onClick={() => carregarLogs(filtrosAtivos, paginaAtual + 1)}
									disabled={carregando || paginaAtual >= totalPaginas}
									aria-label="Próxima página"
									className="rounded-lg border border-[#eadbd7] p-2 text-[#514743] disabled:opacity-40"
								>
									<ChevronRight size={17} />
								</button>
							</div>
						</div>
					</>
				)}
			</section>

			{(registroSelecionado || carregandoDetalhe) && (
				<div
					className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4"
					onMouseDown={(event) => {
						if (event.target === event.currentTarget) setRegistroSelecionado(null);
					}}
				>
					<section role="dialog" aria-modal="true" aria-labelledby="detalhe-log-titulo" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
						<div className="flex items-start justify-between border-b border-[#f1e7e4] p-5">
							<div>
								<p className="text-xs font-semibold uppercase tracking-wide text-[#8b7b76]">Registro #{registroSelecionado?.id || "..."}</p>
								<h2 id="detalhe-log-titulo" className="mt-1 text-xl font-bold text-[#514743]">Detalhes do log</h2>
							</div>
							<button type="button" onClick={() => setRegistroSelecionado(null)} aria-label="Fechar detalhes" className="rounded-lg p-2 text-[#71645f] hover:bg-[#fff4f1]">
								<X size={19} />
							</button>
						</div>
						{carregandoDetalhe ? (
							<div className="flex min-h-40 items-center justify-center gap-2 text-sm text-[#8b7b76]">
								<RefreshCw size={17} className="animate-spin" />
								Carregando detalhes...
							</div>
						) : (
							<dl className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
								{[
									["Data e horário", formatarDataHora(registroSelecionado.data)],
									["Usuário responsável", registroSelecionado.usuarioEmail || "Sem usuário associado"],
									["Perfil", registroSelecionado.usuarioPerfil || "—"],
									["Ação", registroSelecionado.acao],
									["Módulo", registroSelecionado.modulo],
									["ID do registro relacionado", registroSelecionado.registroId ?? "—"],
									["ID do usuário", registroSelecionado.usuarioId ?? "—"],
								].map(([rotulo, valor]) => (
									<div key={rotulo} className="rounded-xl bg-[#fffaf9] p-3">
										<dt className="text-xs font-semibold uppercase tracking-wide text-[#8b7b76]">{rotulo}</dt>
										<dd className="mt-1 break-words text-sm text-[#514743]">{valor}</dd>
									</div>
								))}
								<div className="rounded-xl bg-[#fffaf9] p-3 sm:col-span-2">
									<dt className="text-xs font-semibold uppercase tracking-wide text-[#8b7b76]">Descrição</dt>
									<dd className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-[#514743]">{registroSelecionado.descricao || "Sem descrição."}</dd>
								</div>
							</dl>
						)}
					</section>
				</div>
			)}
		</div>
	);
}
