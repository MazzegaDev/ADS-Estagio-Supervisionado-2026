"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
	Activity,
	ArrowRight,
	CalendarDays,
	CalendarPlus,
	ChevronDown,
	DollarSign,
	RefreshCw,
	Sparkles,
	UserPlus,
} from "lucide-react";
import { apiClient } from "../../../utils/apiClient";

function formatarSelecoes(valor) {
	const quantidade = Number(valor) || 0;
	return `${quantidade} ${quantidade === 1 ? "seleção" : "seleções"}`;
}

function Indicador({ titulo, valor, detalhe, destaque = false }) {
	return (
		<div className="min-w-0 px-6 py-5 first:pl-0 last:pr-0 sm:px-8">
			<p className="text-xs font-medium tracking-wide text-[#8b7b76]">{titulo}</p>
			<p
				className={`mt-3 truncate font-sans font-semibold leading-tight text-[#514743] ${
					destaque ? "text-lg sm:text-xl" : "text-3xl"
				}`}
			>
				{valor}
			</p>
			{detalhe && <p className="mt-1.5 text-xs text-[#8b7b76]">{detalhe}</p>}
		</div>
	);
}

function Ranking({ titulo, descricao, servicos, maximo }) {
	const [mostrarTodos, setMostrarTodos] = useState(false);
	const lista = mostrarTodos ? servicos : servicos.slice(0, 5);

	return (
		<section className="min-w-0">
			<div className="mb-5 flex items-start justify-between gap-4">
				<div>
					<h2 className="text-lg font-semibold text-[#514743] sm:text-xl">{titulo}</h2>
					<p className="mt-2 max-w-md text-sm leading-6 text-[#8b7b76]">{descricao}</p>
				</div>
				{servicos.length > 5 && (
					<button
						type="button"
						onClick={() => setMostrarTodos((estado) => !estado)}
						className="mt-1 shrink-0 text-sm font-medium text-[#8b5f5b] underline decoration-[#d8a6a1] underline-offset-4 transition hover:text-[#514743] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b9827d]"
					>
						{mostrarTodos ? "Mostrar menos" : "Ver todos"}{" "}
						<span aria-hidden="true">{mostrarTodos ? "↑" : "→"}</span>
					</button>
				)}
			</div>

			{servicos.length === 0 ? (
				<p className="border-y border-[#eadbd7] py-8 text-sm text-[#8b7b76]">
					Nenhum serviço cadastrado para exibir.
				</p>
			) : (
				<ol className="border-t border-[#eadbd7]">
					{lista.map((servico, indice) => {
						const quantidade = Number(servico.total_selecoes) || 0;
						const largura = maximo > 0 ? (quantidade / maximo) * 100 : 0;

						return (
							<li
								key={servico.serv_id}
								className="grid grid-cols-[1.75rem_minmax(0,1fr)_auto] items-center gap-x-3 border-b border-[#eadbd7] py-4 sm:grid-cols-[2rem_minmax(0,1fr)_auto] sm:gap-x-4"
							>
								<span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#eadbd7] text-sm font-medium text-[#8b5f5b]">
									{indice + 1}
								</span>
								<div className="min-w-0">
									<p className="truncate text-sm font-medium text-[#514743] sm:text-[15px]">
										{servico.serv_nome}
									</p>
									<div
										className="mt-2.5 h-[3px] overflow-hidden rounded-full bg-[#f3e1de]"
										role="meter"
										aria-label={`Seleções de ${servico.serv_nome}`}
										aria-valuemin={0}
										aria-valuemax={maximo}
										aria-valuenow={quantidade}
									>
										<div
											className="h-full rounded-full bg-[#b9827d]"
											style={{ width: `${largura}%` }}
										/>
									</div>
								</div>
								<span className="whitespace-nowrap text-right text-xs text-[#8b7b76] sm:text-sm">
									{formatarSelecoes(quantidade)}
								</span>
							</li>
						);
					})}
				</ol>
			)}
		</section>
	);
}

export default function AdmPage() {
	const [servicos, setServicos] = useState([]);
	const [carregando, setCarregando] = useState(true);
	const [erro, setErro] = useState(false);

	const carregarRelatorio = useCallback(async () => {
		setCarregando(true);
		setErro(false);

		try {
			const resposta = await apiClient.get("/servico/relatorio");
			if (!Array.isArray(resposta)) {
				setErro(true);
				return;
			}
			setServicos(resposta);
		} catch (error) {
			console.error("Erro ao carregar relatório de serviços", error);
			setErro(true);
		} finally {
			setCarregando(false);
		}
	}, []);

	useEffect(() => {
		carregarRelatorio();
	}, [carregarRelatorio]);

	const maisSelecionados = [...servicos].sort(
		(a, b) => Number(b.total_selecoes) - Number(a.total_selecoes),
	);
	const menosSelecionados = [...servicos].sort(
		(a, b) => Number(a.total_selecoes) - Number(b.total_selecoes),
	);
	const totalSelecoes = servicos.reduce(
		(total, servico) => total + (Number(servico.total_selecoes) || 0),
		0,
	);
	const mediaSelecoes =
		servicos.length > 0 ? (totalSelecoes / servicos.length).toFixed(1) : "0.0";
	const maisProcurado = maisSelecionados[0];
	const maximo = Math.max(
		0,
		...servicos.map((servico) => Number(servico.total_selecoes) || 0),
	);
	const indicadoresDisponiveis = !carregando && !erro;

	return (
		<main className="mx-auto w-full max-w-[1500px] px-5 py-8 text-[#514743] sm:px-8 sm:py-10 lg:px-12 lg:py-12">
			{/* Cabeçalho de Boas-Vindas */}
			<header
				data-tour="inicio"
				className="flex flex-col gap-6 border-b border-[#eadbd7] pb-8 sm:flex-row sm:items-center sm:justify-between sm:pb-8"
			>
				<div>
					<p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8b5f5b]">
						Painel de Controle
					</p>
					<h1 className="mt-2 text-2xl font-bold leading-tight text-[#514743] sm:text-3xl">
						Visão Geral da Clínica
					</h1>
					<p className="mt-1 text-sm text-[#8b7b76]">
						Acesse atalhos rápidos operacionais e acompanhe o desempenho dos serviços da clínica.
					</p>
				</div>

				<button
					type="button"
					onClick={carregarRelatorio}
					title="Atualizar dados"
					className="inline-flex items-center gap-2 self-start rounded-lg border border-[#eadbd7] bg-white px-3.5 py-2 text-xs font-semibold text-[#514743] shadow-xs transition hover:bg-[#fcf0ee] hover:text-[#8b5f5b] sm:self-auto"
				>
					<RefreshCw size={14} className={carregando ? "animate-spin" : ""} />
					<span>Atualizar</span>
				</button>
			</header>

			{/* Ações Rápidas Operacionais */}
			<section
				data-tour="acoes-rapidas"
				className="py-6 border-b border-[#eadbd7]"
				aria-label="Ações rápidas"
			>
				<h2 className="text-xs font-semibold uppercase tracking-wider text-[#8b7b76] mb-3">
					Ações Rápidas do Dia a Dia
				</h2>
				<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
					<Link
						href="/adm/agendamentos/cadastrar"
						className="flex items-center gap-3 rounded-xl border border-[#eadbd7] bg-white p-3.5 shadow-xs transition hover:border-[#b9827d] hover:bg-[#fcf0ee] group"
					>
						<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#f3e1de] text-[#b9827d] group-hover:bg-[#b9827d] group-hover:text-white transition-colors">
							<CalendarPlus size={20} />
						</div>
						<div className="min-w-0">
							<p className="text-sm font-semibold text-[#514743] truncate">Novo Agendamento</p>
							<p className="text-[11px] text-[#8b7b76] truncate">Marcar consulta</p>
						</div>
					</Link>

					<Link
						href="/adm/pacientes/cadastrar"
						className="flex items-center gap-3 rounded-xl border border-[#eadbd7] bg-white p-3.5 shadow-xs transition hover:border-[#b9827d] hover:bg-[#fcf0ee] group"
					>
						<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#edf6ef] text-[#4d7657] group-hover:bg-[#4d7657] group-hover:text-white transition-colors">
							<UserPlus size={20} />
						</div>
						<div className="min-w-0">
							<p className="text-sm font-semibold text-[#514743] truncate">Novo Paciente</p>
							<p className="text-[11px] text-[#8b7b76] truncate">Cadastrar ficha</p>
						</div>
					</Link>

					<Link
						href="/adm/atendimentos/cadastrar"
						className="flex items-center gap-3 rounded-xl border border-[#eadbd7] bg-white p-3.5 shadow-xs transition hover:border-[#b9827d] hover:bg-[#fcf0ee] group"
					>
						<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#edf4fc] text-[#45698d] group-hover:bg-[#45698d] group-hover:text-white transition-colors">
							<Activity size={20} />
						</div>
						<div className="min-w-0">
							<p className="text-sm font-semibold text-[#514743] truncate">Iniciar Atendimento</p>
							<p className="text-[11px] text-[#8b7b76] truncate">Registrar sessão</p>
						</div>
					</Link>

					<Link
						href="/adm/financeiro/cadastrar"
						className="flex items-center gap-3 rounded-xl border border-[#eadbd7] bg-white p-3.5 shadow-xs transition hover:border-[#b9827d] hover:bg-[#fcf0ee] group"
					>
						<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#fff5df] text-[#91651c] group-hover:bg-[#91651c] group-hover:text-white transition-colors">
							<DollarSign size={20} />
						</div>
						<div className="min-w-0">
							<p className="text-sm font-semibold text-[#514743] truncate">Lançar Receita</p>
							<p className="text-[11px] text-[#8b7b76] truncate">Entrada de caixa</p>
						</div>
					</Link>
				</div>
			</section>

			{/* Status e Saúde da Conexão do Sistema */}
			<section className="py-4 border-b border-[#eadbd7]" aria-label="Status da infraestrutura">
				<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-[#eadbd7] bg-white p-4 shadow-xs">
					<div className="flex items-center gap-3">
						<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf6ef] text-[#276738]">
							<Activity size={20} />
						</div>
						<div>
							<div className="flex items-center gap-2">
								<p className="text-sm font-semibold text-[#514743]">
									Status dos Serviços e Conectividade
								</p>
								<span className="inline-flex items-center gap-1 rounded-full bg-[#edf6ef] px-2 py-0.5 text-[11px] font-semibold text-[#276738]">
									<span className="h-1.5 w-1.5 rounded-full bg-[#276738] animate-pulse" />
									Sistema Saudável
								</span>
							</div>
							<p className="text-xs text-[#8b7b76]">
								Pool MySQL operacional com keepAlive ativo para estabilidade em nuvem e localhost.
							</p>
						</div>
					</div>

					<Link
						href="/adm/diagnostico"
						className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-[#eadbd7] bg-[#fff8f7] px-3.5 py-2 text-xs font-semibold text-[#514743] transition hover:bg-[#f3e1de] hover:text-[#b9827d]"
					>
						<span>Ver Diagnóstico Detalhado</span>
						<ArrowRight size={13} />
					</Link>
				</div>
			</section>

			<section
				data-tour="indicadores"
				className="grid grid-cols-2 py-4 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4"
				aria-label="Indicadores de serviços"
			>
				<Indicador
					titulo="Serviços cadastrados"
					valor={indicadoresDisponiveis ? servicos.length : "—"}
				/>
				<Indicador
					titulo="Seleções registradas"
					valor={indicadoresDisponiveis ? totalSelecoes : "—"}
				/>
				<Indicador
					titulo="Média por serviço"
					valor={indicadoresDisponiveis ? mediaSelecoes : "—"}
				/>
				<Indicador
					titulo="Mais escolhido"
					valor={indicadoresDisponiveis ? maisProcurado?.serv_nome || "—" : "—"}
					detalhe={
						indicadoresDisponiveis && maisProcurado
							? formatarSelecoes(maisProcurado.total_selecoes)
							: ""
					}
					destaque
				/>
			</section>

			<div className="border-t border-[#eadbd7]" />

			{carregando ? (
				<p className="py-14 text-center text-sm text-[#8b7b76]" role="status">
					Carregando relatório...
				</p>
			) : erro ? (
				<div className="border-y border-[#eadbd7] py-9 text-center">
					<p className="text-sm text-[#8b5f5b]">
						Não foi possível carregar o relatório de serviços.
					</p>
					<button
						type="button"
						onClick={carregarRelatorio}
						className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-[#8b5f5b] underline decoration-[#d8a6a1] underline-offset-4 hover:text-[#514743]"
					>
						<RefreshCw size={14} />
						Tentar novamente
					</button>
				</div>
			) : (
				<div className="grid gap-10 pt-9 md:grid-cols-2 md:gap-0 md:pt-10">
					<div className="md:pr-9 lg:pr-14">
						<Ranking
							titulo="Serviços mais selecionados"
							descricao="Os serviços com mais vínculos em agendamentos e tratamentos."
							servicos={maisSelecionados}
							maximo={maximo}
						/>
					</div>
					<div className="border-t border-[#eadbd7] pt-9 md:border-l md:border-t-0 md:pl-9 md:pt-0 lg:pl-14">
						<Ranking
							titulo="Serviços menos selecionados"
							descricao="Inclui serviços sem vínculos registrados."
							servicos={menosSelecionados}
							maximo={maximo}
						/>
					</div>
				</div>
			)}
		</main>
	);
}
