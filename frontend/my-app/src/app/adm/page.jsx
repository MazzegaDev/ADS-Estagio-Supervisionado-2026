"use client";

import { useCallback, useEffect, useState } from "react";
import {
	BarChart3,
	RefreshCw,
	Scissors,
	TrendingDown,
	TrendingUp,
} from "lucide-react";
import { apiClient } from "../../../utils/apiClient";

function RankingCard({ title, description, services, icon: Icon, maximum }) {
	return (
		<section className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
			<div className="flex items-start gap-3 border-b border-[#eadbd7] bg-[#fefae0] px-5 py-4">
				<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#fff8f7] text-[#b9827d]">
					<Icon size={20} />
				</div>
				<div>
					<h2 className="font-semibold text-[#514743]">{title}</h2>
					<p className="mt-1 text-xs text-[#8b7b76]">{description}</p>
				</div>
			</div>

			{services.length ? (
				<ol className="divide-y divide-[#f2e8e5] px-5">
					{services.map((service, index) => {
						const count = Number(service.total_selecoes) || 0;
						const width = maximum ? (count / maximum) * 100 : 0;

						return (
							<li
								key={service.serv_id}
								className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 py-4"
							>
								<span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#fcf0ee] text-xs font-semibold text-[#8b5f5b]">
									{index + 1}
								</span>
								<div className="min-w-0">
									<p className="truncate text-sm font-medium text-[#514743]">
										{service.serv_nome}
									</p>
									<div
										className="mt-2 h-2 overflow-hidden rounded-full bg-[#f3e1de]"
										role="meter"
										aria-label={`Seleções de ${service.serv_nome}`}
										aria-valuemin={0}
										aria-valuemax={maximum}
										aria-valuenow={count}
									>
										<div
											className="h-full rounded-full bg-[#b9827d] transition-all"
											style={{ width: `${width}%` }}
										/>
									</div>
								</div>
								<span className="whitespace-nowrap text-right text-sm font-semibold text-[#8b5f5b]">
									{count} {count === 1 ? "seleção" : "seleções"}
								</span>
							</li>
						);
					})}
				</ol>
			) : (
				<p className="px-5 py-8 text-center text-sm text-[#8b7b76]">
					Nenhum serviço cadastrado para exibir.
				</p>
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
			const response = await apiClient.get("/servico/relatorio");
			if (!Array.isArray(response)) {
				setErro(true);
				return;
			}

			setServicos(response);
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

	const rankingMaisSelecionados = [...servicos]
		.sort((a, b) => Number(b.total_selecoes) - Number(a.total_selecoes))
		.slice(0, 5);
	const rankingMenosSelecionados = [...servicos]
		.sort((a, b) => Number(a.total_selecoes) - Number(b.total_selecoes))
		.slice(0, 5);
	const totalSelecoes = servicos.reduce(
		(total, servico) => total + (Number(servico.total_selecoes) || 0),
		0,
	);
	const mediaSelecoes =
		servicos.length > 0 ? (totalSelecoes / servicos.length).toFixed(1) : "0";
	const servicoMaisProcurado = rankingMaisSelecionados[0];
	const maiorNumeroSelecoes = servicoMaisProcurado
		? Number(servicoMaisProcurado.total_selecoes) || 0
		: 0;
	const maximoRanking = Math.max(
		0,
		...servicos.map((servico) => Number(servico.total_selecoes) || 0),
	);

	return (
		<div className="w-full space-y-6">
			<div>
				<p className="text-sm font-medium text-[#b89555]">Visão geral</p>
				<h1 className="mt-1 text-2xl font-semibold text-[#514743]">
					Relatório de serviços
				</h1>
				<p className="mt-2 max-w-2xl text-sm text-[#8b7b76]">
					Acompanhe a procura pelos serviços com base nos vínculos registrados
					em agendamentos e tratamentos.
				</p>
			</div>

			{erro ? (
				<div className="rounded-xl border border-[#eadbd7] bg-white px-5 py-10 text-center shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
					<p className="text-sm text-[#8b5f5b]">
						Não foi possível carregar o relatório de serviços.
					</p>
					<button
						type="button"
						onClick={carregarRelatorio}
						className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#b9827d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b]"
					>
						<RefreshCw size={16} />
						Tentar novamente
					</button>
				</div>
			) : carregando ? (
				<div className="rounded-xl border border-[#eadbd7] bg-white px-5 py-12 text-center text-sm text-[#8b7b76]">
					Carregando relatório...
				</div>
			) : (
				<>
					<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
						<article className="rounded-xl border border-[#eadbd7] bg-white p-5 shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
							<div className="flex items-center justify-between">
								<p className="text-sm text-[#8b7b76]">Serviços cadastrados</p>
								<Scissors size={19} className="text-[#b89555]" />
							</div>
							<p className="mt-3 text-3xl font-semibold text-[#514743]">
								{servicos.length}
							</p>
						</article>
						<article className="rounded-xl border border-[#eadbd7] bg-white p-5 shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
							<div className="flex items-center justify-between">
								<p className="text-sm text-[#8b7b76]">Seleções registradas</p>
								<BarChart3 size={19} className="text-[#b89555]" />
							</div>
							<p className="mt-3 text-3xl font-semibold text-[#514743]">
								{totalSelecoes}
							</p>
						</article>
						<article className="rounded-xl border border-[#eadbd7] bg-white p-5 shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
							<div className="flex items-center justify-between">
								<p className="text-sm text-[#8b7b76]">Média por serviço</p>
								<BarChart3 size={19} className="text-[#b89555]" />
							</div>
							<p className="mt-3 text-3xl font-semibold text-[#514743]">
								{mediaSelecoes}
							</p>
						</article>
						<article className="rounded-xl border border-[#eadbd7] bg-white p-5 shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
							<div className="flex items-center justify-between">
								<p className="text-sm text-[#8b7b76]">Mais selecionado</p>
								<TrendingUp size={19} className="text-[#b89555]" />
							</div>
							<p className="mt-3 truncate text-lg font-semibold text-[#514743]">
								{servicoMaisProcurado?.serv_nome || "—"}
							</p>
							<p className="mt-1 text-xs text-[#8b7b76]">
								{maiorNumeroSelecoes}{" "}
								{maiorNumeroSelecoes === 1 ? "seleção" : "seleções"}
							</p>
						</article>
					</div>

					{servicos.length === 0 ? (
						<div className="rounded-xl border border-[#eadbd7] bg-white px-5 py-12 text-center shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
							<Scissors size={28} className="mx-auto text-[#b89555]" />
							<h2 className="mt-3 font-semibold text-[#514743]">
								Nenhum serviço cadastrado
							</h2>
							<p className="mt-1 text-sm text-[#8b7b76]">
								Quando houver serviços no catálogo, o relatório aparecerá aqui.
							</p>
						</div>
					) : (
						<div className="grid gap-5 xl:grid-cols-2">
							<RankingCard
								title="Serviços mais selecionados"
								description="Os serviços com mais vínculos em agendamentos e tratamentos."
								services={rankingMaisSelecionados}
								icon={TrendingUp}
								maximum={maximoRanking}
							/>
							<RankingCard
								title="Serviços menos selecionados"
								description="Inclui serviços sem vínculos registrados."
								services={rankingMenosSelecionados}
								icon={TrendingDown}
								maximum={maximoRanking}
							/>
						</div>
					)}
				</>
			)}
		</div>
	);
}
