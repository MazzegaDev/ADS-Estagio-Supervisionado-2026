"use client";

import { use, useEffect, useState } from "react";
import { apiClient } from "../../../../../utils/apiClient";
import { ArrowLeft, Activity } from "lucide-react";
import Link from "next/link";
import { Toaster } from "react-hot-toast";

export default function TratamentoDetalhesPage({ params }) {
	const [tratamento, setTratamento] = useState(null);
	const { id } = use(params);

	useEffect(() => {
		async function carregarTratamento() {
			try {
				const response = await apiClient.get(`/tratamento/${id}`);

				if (response) {
					const tratamentoBase = Array.isArray(response) ? response[0] : response;
					const servicos = Array.isArray(response)
						? response.map((item) => ({
								servico: item.serv_id,
								valorUnitario: item.traServ_valorUnitario,
							}))
						: Array.isArray(response.servicos)
							? response.servicos.map((item) => ({
									servico: item.serv_id || item,
									valorUnitario: item.traServ_valorUnitario,
								}))
							: response.serv_id
								? [
										{
											servico: response.serv_id,
											valorUnitario: response.traServ_valorUnitario,
										},
									]
								: [];

					setTratamento({ ...tratamentoBase, servicos });
				}
			} catch (error) {
				console.log("Erro ao buscar tratamento", error);
			}
		}

		carregarTratamento();
	}, [id]);

	if (!tratamento) {
		return (
			<div className="flex h-[50vh] w-full items-center justify-center">
				{" "}
				<p className="text-sm font-semibold text-[#514743]">
					Carregando detalhes do tratamento...{" "}
				</p>{" "}
			</div>
		);
	}

	const servicos = tratamento.servicos || [];

	const paciente = tratamento.tra_id?.pac_id;

	return (
		<div className="h-full w-full p-4 sm:p-6">
			{" "}
			<Toaster position="top-right" reverseOrder={false} />
			<div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				{/* Cabeçalho */}
				<div className="flex flex-col gap-4 bg-[#fefae0] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
					<Link
						href="/adm/tratamentos"
						className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#d8a6a1] text-[#514743] transition hover:bg-white/40 hover:text-[#b89555] focus:outline-none focus:ring-2 focus:ring-[#c9a45c]"
					>
						<ArrowLeft size={20} />
					</Link>

					<div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
						<h1 className="mt-1 flex items-center gap-2 text-xl font-semibold text-[#514743]">
							<Activity size={22} className="text-[#b89555]" />
							Detalhes do Tratamento
						</h1>
					</div>
				</div>

				{/* Conteúdo */}
				<div className="flex flex-1 flex-col p-5 sm:p-8">
					<div className="grid grid-cols-1 gap-8 md:grid-cols-2">
						{/* Informações do tratamento */}
						<div className="flex flex-col gap-5 rounded-xl border border-[#eadbd7] bg-[#fcf0ee] p-5">
							<h2 className="text-lg font-bold text-[#b9827d]">Informações do Pacote</h2>

							<div className="flex flex-col">
								<span className="text-xs font-semibold uppercase tracking-wider text-[#8b7b76]">
									Nome do Tratamento
								</span>

								<span className="text-[15px] font-medium text-[#514743]">
									{tratamento.tra_id?.tra_nome || "-"}
								</span>
							</div>

							<div className="flex flex-col">
								<span className="text-xs font-semibold uppercase tracking-wider text-[#8b7b76]">
									Quantidade de Sessões
								</span>

								<span className="text-[15px] font-medium text-[#514743]">
									{tratamento.tra_id?.tra_quantidadeSessoes ?? "-"}
								</span>
							</div>

							<div className="flex flex-col">
								<span className="text-xs font-semibold uppercase tracking-wider text-[#8b7b76]">
									Valor Total
								</span>

								<span className="text-[15px] font-medium text-[#514743]">
									{tratamento.tra_id?.tra_valorTotal != null
										? `R$ ${Number(tratamento.tra_id.tra_valorTotal)
												.toFixed(2)
												.replace(".", ",")}`
										: "-"}
								</span>
							</div>
						</div>

						{/* Paciente */}
						<div className="flex flex-col gap-5 rounded-xl border border-[#eadbd7] bg-[#fcf0ee] p-5">
							<h2 className="text-lg font-bold text-[#b9827d]">Paciente</h2>

							<div className="flex flex-col">
								<span className="text-xs font-semibold uppercase tracking-wider text-[#8b7b76]">
									Nome
								</span>

								<span className="text-[15px] font-medium text-[#514743]">
									{paciente?.pac_nome || "-"}
								</span>
							</div>

							<div className="flex flex-col">
								<span className="text-xs font-semibold uppercase tracking-wider text-[#8b7b76]">
									CPF
								</span>

								<span className="text-[15px] font-medium text-[#514743]">
									{paciente?.pac_cpf || "-"}
								</span>
							</div>
						</div>

						{/* Serviço */}
						<div className="flex flex-col gap-4 rounded-xl border border-[#eadbd7] bg-[#fcf0ee] p-5 md:col-span-2">
							<h2 className="text-lg font-bold text-[#b9827d]">Serviço Incluso</h2>

							{servicos.length > 0 ? (
								<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
									{servicos.map(({ servico, valorUnitario }, index) => (
										<div
											key={servico.serv_id || index}
											className="flex flex-col gap-2 rounded-lg border border-[#eadbd7] bg-white p-4"
										>
											<span className="text-sm font-semibold text-[#514743]">
												{servico.serv_nome || "-"}
											</span>

											<span className="text-xs text-[#8b7b76]">
												Valor do Serviço:{" "}
												{servico.serv_valor != null
													? `R$ ${Number(servico.serv_valor)
															.toFixed(2)
															.replace(".", ",")}`
													: "-"}
											</span>


										</div>
									))}
								</div>
							) : (
								<p className="text-sm italic text-[#8b7b76]">
									Nenhum serviço registrado neste tratamento.
								</p>
							)}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
