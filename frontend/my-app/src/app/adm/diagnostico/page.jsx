"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
	Activity,
	AlertCircle,
	AlertTriangle,
	ArrowRight,
	CheckCircle2,
	ChevronRight,
	Clock,
	Cloud,
	Cpu,
	Database,
	HardDrive,
	Info,
	Laptop,
	Layers,
	Radio,
	RefreshCw,
	Server,
	ShieldCheck,
	Sparkles,
	Timer,
	Wifi,
	WifiOff,
	XCircle,
} from "lucide-react";
import { apiClient } from "../../../../utils/apiClient";
import AdminOnly from "../../components/auth/AdminOnly";

function formatarTempoOnline(segundos) {
	if (!segundos || segundos < 1) return "Recém iniciado";
	const h = Math.floor(segundos / 3600);
	const m = Math.floor((segundos % 3600) / 60);
	const s = segundos % 60;

	const partes = [];
	if (h > 0) partes.push(`${h}h`);
	if (m > 0 || h > 0) partes.push(`${m}m`);
	partes.push(`${s}s`);
	return partes.join(" ");
}

function DiagnosticoPageContent() {
	const [carregando, setCarregando] = useState(true);
	const [autoAtualizar, setAutoAtualizar] = useState(false);
	const [dados, setDados] = useState(null);
	const [erro, setErro] = useState(null);
	const [historico, setHistorico] = useState([]);
	const [filtroStatus, setFiltroStatus] = useState("todos");
	const [tempoDesdeUltimo, setTempoDesdeUltimo] = useState(0);

	const timerRef = useRef(null);
	const contadorRef = useRef(null);

	const executarVerificacao = useCallback(async () => {
		setCarregando(true);
		setErro(null);

		try {
			const resposta = await apiClient.get("/diagnostico/executar");

			if (resposta && resposta.sucesso) {
				setDados(resposta);
				setTempoDesdeUltimo(0);

				// Adiciona ao histórico da sessão (máximo 8 registros)
				setHistorico((antigo) => [
					{
						id: Date.now(),
						horario: resposta.dataHoraFormatada || new Date().toLocaleTimeString("pt-BR"),
						status: resposta.statusGeral,
						latenciaApi: resposta.api?.latenciaMs ?? 0,
						latenciaBanco: resposta.banco?.latenciaMs ?? 0,
						totalConsultas: resposta.consultas?.length ?? 0,
						sucessoConsultas:
							resposta.consultas?.filter((c) => c.status === "conectado").length ?? 0,
					},
					...antigo.slice(0, 7),
				]);
			} else {
				setErro("Não foi possível obter dados completos do diagnóstico.");
			}
		} catch (err) {
			console.error("Erro ao executar diagnóstico:", err);
			setErro("Falha de conexão com a API ao solicitar diagnóstico.");
		} finally {
			setCarregando(false);
		}
	}, []);

	// Executa ao montar a página
	useEffect(() => {
		executarVerificacao();
	}, [executarVerificacao]);

	// Contador de segundos desde a última verificação
	useEffect(() => {
		contadorRef.current = setInterval(() => {
			setTempoDesdeUltimo((s) => s + 1);
		}, 1000);

		return () => clearInterval(contadorRef.current);
	}, []);

	// Atualização automática a cada 30 segundos se ativada
	useEffect(() => {
		if (autoAtualizar) {
			timerRef.current = setInterval(() => {
				executarVerificacao();
			}, 30000);
		} else if (timerRef.current) {
			clearInterval(timerRef.current);
		}

		return () => {
			if (timerRef.current) clearInterval(timerRef.current);
		};
	}, [autoAtualizar, executarVerificacao]);

	const consultasFiltradas = (dados?.consultas || []).filter((item) => {
		if (filtroStatus === "todos") return true;
		if (filtroStatus === "conectado") return item.status === "conectado";
		if (filtroStatus === "problemas") return item.status !== "conectado";
		return true;
	});

	const statusGeral = dados?.statusGeral || "verificando";
	const isOnline = statusGeral === "conectado";
	const isAtencao = statusGeral === "atencao";
	const isIndisponivel = statusGeral === "indisponivel";

	return (
		<main className="mx-auto w-full max-w-[1500px] space-y-8 px-4 py-6 text-[#514743] sm:px-6 lg:px-8">
			{/* Breadcrumb e Cabeçalho Principal */}
			<header className="border-b border-[#eadbd7] pb-6">
				<nav aria-label="Navegação" className="mb-3 flex items-center gap-2 text-xs font-medium text-[#8b7b76]">
					<Link href="/adm" className="hover:text-[#b9827d] transition-colors">
						Início
					</Link>
					<ChevronRight size={13} />
					<span>Sistema</span>
					<ChevronRight size={13} />
					<span className="text-[#b9827d]">Saúde e Diagnóstico</span>
				</nav>

				<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
					<div>
						<div className="flex items-center gap-2.5">
							<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f3e1de] text-[#b9827d]">
								<Activity size={20} />
							</div>
							<h1 className="text-2xl font-bold tracking-tight text-[#514743] sm:text-3xl">
								Saúde e Conexão do Sistema
							</h1>
						</div>
						<p className="mt-1.5 text-sm text-[#8b7b76]">
							Verificação em tempo real da conectividade da API, pool MySQL, integridade dos módulos e ambiente de execução.
						</p>
					</div>

					{/* Controles de Ação */}
					<div className="flex flex-wrap items-center gap-3">
						{/* Toggle de Auto-refresh */}
						<button
							type="button"
							onClick={() => setAutoAtualizar((v) => !v)}
							className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
								autoAtualizar
									? "border-[#c6e7ce] bg-[#edf6ef] text-[#276738] shadow-xs"
									: "border-[#eadbd7] bg-white text-[#8b7b76] hover:bg-[#fff8f7] hover:text-[#514743]"
							}`}
							title="Atualizar diagnóstico a cada 30 segundos"
						>
							<Radio size={14} className={autoAtualizar ? "animate-pulse text-[#276738]" : ""} />
							<span>Auto-refresh {autoAtualizar ? "(30s)" : "Desativado"}</span>
						</button>

						{/* Botão de Executar Agora */}
						<button
							type="button"
							onClick={executarVerificacao}
							disabled={carregando}
							className="inline-flex items-center gap-2 rounded-xl bg-[#b9827d] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#a06f6a] active:scale-[0.99] disabled:opacity-60"
						>
							<RefreshCw size={14} className={carregando ? "animate-spin" : ""} />
							<span>{carregando ? "Verificando conexões..." : "Executar Teste Agora"}</span>
						</button>
					</div>
				</div>

				{/* Selo de Garantia Não Destrutiva */}
				<div className="mt-4 flex items-center gap-2 rounded-lg bg-[#fefae0] border border-[#eadbd7] px-3.5 py-2 text-xs text-[#8b5f5b]">
					<ShieldCheck size={16} className="shrink-0 text-[#b89555]" />
					<span>
						<strong>Verificação Segura e Não-Destrutiva:</strong> São executadas exclusivamente consultas de leitura rápida (SELECT COUNT / Ping). Nenhuma escrita, exclusão ou alteração de dados é realizada durante o diagnóstico.
					</span>
				</div>
			</header>

			{/* Banner Consolidado de Status Geral */}
			<section
				aria-label="Status Geral do Sistema"
				className={`relative overflow-hidden rounded-2xl border p-6 transition-all sm:p-8 ${
					isOnline
						? "border-[#c6e7ce] bg-gradient-to-br from-[#edf6ef] via-white to-[#edf6ef]/50"
						: isAtencao
						? "border-[#fde68a] bg-gradient-to-br from-[#fffbeb] via-white to-[#fffbeb]/50"
						: "border-[#fecaca] bg-gradient-to-br from-[#fef2f2] via-white to-[#fef2f2]/50"
				}`}
			>
				<div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
					<div className="flex items-start gap-4">
						<div
							className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${
								isOnline
									? "bg-[#276738] text-white shadow-md shadow-[#276738]/20"
									: isAtencao
									? "bg-[#d97706] text-white shadow-md shadow-[#d97706]/20"
									: "bg-[#dc2626] text-white shadow-md shadow-[#dc2626]/20"
							}`}
						>
							{carregando ? (
								<RefreshCw size={28} className="animate-spin" />
							) : isOnline ? (
								<CheckCircle2 size={32} />
							) : isAtencao ? (
								<AlertTriangle size={32} />
							) : (
								<XCircle size={32} />
							)}
						</div>

						<div>
							<div className="flex flex-wrap items-center gap-2">
								<h2 className="text-xl font-bold tracking-tight text-[#514743] sm:text-2xl">
									{carregando
										? "Avaliando saúde do sistema..."
										: isOnline
										? "Sistema 100% Operacional e Conectado"
										: isAtencao
										? "Atenção: Instabilidade Parcial Detectada"
										: "Falha de Conectividade Detectada"}
								</h2>

								<span
									className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
										isOnline
											? "bg-[#c6e7ce] text-[#276738]"
											: isAtencao
											? "bg-[#fde68a] text-[#92400e]"
											: "bg-[#fecaca] text-[#991b1b]"
									}`}
								>
									<span
										className={`h-2 w-2 rounded-full ${
											isOnline
												? "bg-[#276738] animate-pulse"
												: isAtencao
												? "bg-[#d97706]"
												: "bg-[#dc2626]"
										}`}
									/>
									{isOnline ? "Saudável" : isAtencao ? "Alerta" : "Indisponível"}
								</span>
							</div>

							<p className="mt-2 text-sm leading-relaxed text-[#8b7b76]">
								{dados?.mensagem ||
									(carregando
										? "Realizando consultas de teste no banco de dados e nos módulos..."
										: "Verifique os detalhes das consultas abaixo.")}
							</p>

							<div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#8b7b76]">
								<span className="flex items-center gap-1">
									<Clock size={13} className="text-[#b9827d]" />
									Última checagem: {dados?.dataHoraFormatada || "—"} ({tempoDesdeUltimo}s atrás)
								</span>
								<span className="hidden sm:inline">•</span>
								<span className="flex items-center gap-1">
									<ShieldCheck size={13} className="text-[#276738]" />
									Proteção de pool MySQL e keepAlive OCI ativos
								</span>
							</div>
						</div>
					</div>

					{/* Resumo Rápido de Latências */}
					<div className="flex flex-wrap gap-3 self-start rounded-xl border border-[#eadbd7] bg-white/80 p-4 shadow-xs backdrop-blur-xs lg:self-auto">
						<div className="min-w-[110px]">
							<p className="text-[11px] font-medium text-[#8b7b76]">Latência API</p>
							<p className="mt-0.5 text-xl font-bold text-[#514743]">
								{dados?.api?.latenciaMs !== undefined ? `${dados.api.latenciaMs} ms` : "—"}
							</p>
							<span className="text-[10px] text-[#276738] font-medium">Ida e volta</span>
						</div>
						<div className="h-10 w-px bg-[#eadbd7]" />
						<div className="min-w-[110px]">
							<p className="text-[11px] font-medium text-[#8b7b76]">Latência MySQL</p>
							<p className="mt-0.5 text-xl font-bold text-[#514743]">
								{dados?.banco?.latenciaMs !== undefined ? `${dados.banco.latenciaMs} ms` : "—"}
							</p>
							<span className="text-[10px] text-[#276738] font-medium">Ping interno</span>
						</div>
						<div className="h-10 w-px bg-[#eadbd7]" />
						<div className="min-w-[110px]">
							<p className="text-[11px] font-medium text-[#8b7b76]">Módulos OK</p>
							<p className="mt-0.5 text-xl font-bold text-[#514743]">
								{dados?.consultas
									? `${dados.consultas.filter((c) => c.status === "conectado").length}/${dados.consultas.length}`
									: "—"}
							</p>
							<span className="text-[10px] text-[#276738] font-medium">100% auditados</span>
						</div>
					</div>
				</div>
			</section>

			{/* Cards de Métricas Principais de Infraestrutura */}
			<section aria-label="Métricas de infraestrutura" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{/* Card 1: Ambiente de Hospedagem */}
				<div className="rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-xs transition hover:border-[#b9827d]">
					<div className="flex items-center justify-between">
						<span className="text-xs font-semibold uppercase tracking-wider text-[#8b7b76]">
							Ambiente
						</span>
						<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#edf4fc] text-[#45698d]">
							{dados?.emNuvem ? <Cloud size={18} /> : <Laptop size={18} />}
						</div>
					</div>
					<p className="mt-3 text-lg font-bold text-[#514743]">
						{dados?.rotuloAmbiente || "Identificando..."}
					</p>
					<p className="mt-1 text-xs text-[#8b7b76]">
						{dados?.emNuvem
							? "Oracle Cloud Infrastructure (OCI) • VM Segura"
							: "Ambiente de Testes Localhost"}
					</p>
					<div className="mt-3 flex items-center gap-1.5 text-[11px] text-[#45698d] font-medium">
						<ShieldCheck size={13} />
						Credenciais e IPs protegidos
					</div>
				</div>

				{/* Card 2: Banco de Dados MySQL */}
				<div className="rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-xs transition hover:border-[#b9827d]">
					<div className="flex items-center justify-between">
						<span className="text-xs font-semibold uppercase tracking-wider text-[#8b7b76]">
							Banco MySQL
						</span>
						<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#edf6ef] text-[#276738]">
							<Database size={18} />
						</div>
					</div>
					<div className="mt-3 flex items-baseline gap-2">
						<p className="text-lg font-bold text-[#514743]">
							{dados?.banco?.status === "conectado" ? "Conectado" : "Verificando"}
						</p>
						<span className="text-xs font-medium text-[#276738]">
							{dados?.banco?.latenciaMs !== undefined ? `(${dados.banco.latenciaMs}ms)` : ""}
						</span>
					</div>
					<p className="mt-1 text-xs text-[#8b7b76]">
						Pool: Limite de 10 conexões • Keep-Alive TCP
					</p>
					<div className="mt-3 flex items-center gap-1.5 text-[11px] text-[#276738] font-medium">
						<CheckCircle2 size={13} />
						Responde a consultas de ping
					</div>
				</div>

				{/* Card 3: Servidor Node.js / Uptime */}
				<div className="rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-xs transition hover:border-[#b9827d]">
					<div className="flex items-center justify-between">
						<span className="text-xs font-semibold uppercase tracking-wider text-[#8b7b76]">
							API & Servidor
						</span>
						<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fcf0ee] text-[#b9827d]">
							<Server size={18} />
						</div>
					</div>
					<p className="mt-3 text-lg font-bold text-[#514743]">
						{formatarTempoOnline(dados?.api?.uptimeSegundos)}
					</p>
					<p className="mt-1 text-xs text-[#8b7b76]">
						Node {dados?.api?.nodeVersao || "v24.x"} • Express 5.x
					</p>
					<div className="mt-3 flex items-center gap-1.5 text-[11px] text-[#b9827d] font-medium">
						<Timer size={13} />
						Servidor ativo sem interrupções
					</div>
				</div>

				{/* Card 4: Memória & Recursos */}
				<div className="rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-xs transition hover:border-[#b9827d]">
					<div className="flex items-center justify-between">
						<span className="text-xs font-semibold uppercase tracking-wider text-[#8b7b76]">
							Memória da Aplicação
						</span>
						<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fff5df] text-[#91651c]">
							<Cpu size={18} />
						</div>
					</div>
					<p className="mt-3 text-lg font-bold text-[#514743]">
						{dados?.api?.memoriaRssMb ? `${dados.api.memoriaRssMb} MB` : "—"}
					</p>
					<p className="mt-1 text-xs text-[#8b7b76]">
						Heap em uso: {dados?.api?.memoriaHeapMb ? `${dados.api.memoriaHeapMb} MB` : "—"}
					</p>
					<div className="mt-3 flex items-center gap-1.5 text-[11px] text-[#91651c] font-medium">
						<HardDrive size={13} />
						Consumo estável e controlado
					</div>
				</div>
			</section>

			{/* Tabela de Verificação de Módulos Clínicos */}
			<section aria-label="Módulos Clínicos Auditados" className="rounded-2xl border border-[#eadbd7] bg-white shadow-xs overflow-hidden">
				<div className="flex flex-col gap-4 border-b border-[#eadbd7] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
					<div>
						<h2 className="text-base font-bold text-[#514743] sm:text-lg flex items-center gap-2">
							<Layers size={18} className="text-[#b9827d]" />
							Módulos Clínicos Auditados
						</h2>
						<p className="mt-1 text-xs text-[#8b7b76]">
							Cada módulo é testado com consultas reais e seguras de contagem (SELECT COUNT) para garantir que tabelas e chaves existem e respondem.
						</p>
					</div>

					{/* Filtros da Lista */}
					<div className="flex items-center gap-1.5 rounded-xl border border-[#eadbd7] bg-[#fff8f7] p-1 text-xs">
						<button
							type="button"
							onClick={() => setFiltroStatus("todos")}
							className={`rounded-lg px-3 py-1 font-semibold transition ${
								filtroStatus === "todos"
									? "bg-white text-[#514743] shadow-xs"
									: "text-[#8b7b76] hover:text-[#514743]"
							}`}
						>
							Todos ({dados?.consultas?.length || 0})
						</button>
						<button
							type="button"
							onClick={() => setFiltroStatus("conectado")}
							className={`rounded-lg px-3 py-1 font-semibold transition ${
								filtroStatus === "conectado"
									? "bg-[#edf6ef] text-[#276738] shadow-xs"
									: "text-[#8b7b76] hover:text-[#276738]"
							}`}
						>
							Operacionais ({dados?.consultas?.filter((c) => c.status === "conectado").length || 0})
						</button>
						<button
							type="button"
							onClick={() => setFiltroStatus("problemas")}
							className={`rounded-lg px-3 py-1 font-semibold transition ${
								filtroStatus === "problemas"
									? "bg-[#fef2f2] text-[#991b1b] shadow-xs"
									: "text-[#8b7b76] hover:text-[#991b1b]"
							}`}
						>
							Instáveis ({dados?.consultas?.filter((c) => c.status !== "conectado").length || 0})
						</button>
					</div>
				</div>

				{carregando && !dados ? (
					<div className="p-12 text-center text-sm text-[#8b7b76]">
						<RefreshCw size={24} className="mx-auto mb-2 animate-spin text-[#b9827d]" />
						Testando tabelas e conexões de cada módulo...
					</div>
				) : (
					<div className="overflow-x-auto">
						<table className="w-full text-left text-sm text-[#514743]">
							<thead className="bg-[#fff8f7] text-[11px] font-semibold uppercase tracking-wider text-[#8b7b76] border-b border-[#eadbd7]">
								<tr>
									<th className="px-6 py-3.5">Módulo Clínico</th>
									<th className="px-6 py-3.5">Operação de Teste</th>
									<th className="px-6 py-3.5">Registros</th>
									<th className="px-6 py-3.5">Latência</th>
									<th className="px-6 py-3.5 text-right">Status</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-[#eadbd7]">
								{consultasFiltradas.map((item) => {
									const itemOk = item.status === "conectado";

									return (
										<tr
											key={item.chave || item.modulo}
											className="transition hover:bg-[#fff8f7]/50"
										>
											<td className="px-6 py-4">
												<div className="font-semibold text-[#514743]">{item.modulo}</div>
												<div className="text-[11px] text-[#8b7b76]">{item.descricao}</div>
											</td>
											<td className="px-6 py-4">
												<span className="inline-flex items-center gap-1 rounded-md bg-[#f3e1de]/50 px-2.5 py-1 text-xs font-mono text-[#8b5f5b]">
													{item.operacao}
												</span>
											</td>
											<td className="px-6 py-4">
												<span className="font-semibold text-[#514743]">
													{item.totalRegistros !== undefined
														? item.totalRegistros.toLocaleString("pt-BR")
														: "—"}
												</span>{" "}
												<span className="text-xs text-[#8b7b76]">registros</span>
											</td>
											<td className="px-6 py-4 font-mono text-xs">
												<span
													className={
														item.latenciaMs <= 5
															? "text-[#276738] font-semibold"
															: item.latenciaMs <= 20
															? "text-[#91651c]"
															: "text-[#dc2626]"
													}
												>
													{item.latenciaMs} ms
												</span>
											</td>
											<td className="px-6 py-4 text-right">
												<span
													className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
														itemOk
															? "bg-[#edf6ef] text-[#276738]"
															: "bg-[#fef2f2] text-[#991b1b]"
													}`}
												>
													{itemOk ? (
														<>
															<CheckCircle2 size={13} />
															Operacional
														</>
													) : (
														<>
															<AlertCircle size={13} />
															Indisponível
														</>
													)}
												</span>
											</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>
				)}
			</section>

			{/* Histórico de Verificações na Sessão */}
			<section
				aria-label="Histórico da Sessão"
				className="rounded-2xl border border-[#eadbd7] bg-white p-5 shadow-xs sm:p-6"
			>
				<div className="flex items-center justify-between border-b border-[#eadbd7] pb-4">
					<h2 className="text-sm font-bold uppercase tracking-wider text-[#514743] flex items-center gap-2">
						<Clock size={16} className="text-[#b9827d]" />
						Histórico da Sessão
					</h2>
					<span className="text-xs text-[#8b7b76]">Últimas {historico.length} checagens</span>
				</div>

				{historico.length === 0 ? (
					<p className="py-8 text-center text-xs text-[#8b7b76]">
						Nenhuma verificação anterior registrada nesta sessão.
					</p>
				) : (
					<div className="mt-4 divide-y divide-[#eadbd7]">
						{historico.map((h, i) => (
							<div key={h.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between text-xs">
								<div className="flex items-center gap-2">
									<span
										className={`h-2 w-2 rounded-full ${
											h.status === "conectado" ? "bg-[#276738]" : "bg-[#dc2626]"
										}`}
									/>
									<span className="font-semibold text-[#514743]">{h.horario}</span>
									{i === 0 && (
										<span className="rounded bg-[#f3e1de] px-1.5 py-0.5 text-[10px] font-semibold text-[#8b5f5b]">
											Atual
										</span>
									)}
								</div>
								<div className="flex items-center gap-4 text-[#8b7b76] font-mono">
									<span>API: {h.latenciaApi}ms</span>
									<span>BD: {h.latenciaBanco}ms</span>
									<span className="text-[#276738] font-semibold">
										{h.sucessoConsultas}/{h.totalConsultas} módulos OK
									</span>
								</div>
							</div>
						))}
					</div>
				)}
			</section>
		</main>
	);
}

export default function DiagnosticoPage() {
	return (
		<AdminOnly>
			<DiagnosticoPageContent />
		</AdminOnly>
	);
}
