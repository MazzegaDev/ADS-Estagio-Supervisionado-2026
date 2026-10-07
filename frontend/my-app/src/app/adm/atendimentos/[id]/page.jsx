"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { Activity, AlertCircle, ArrowLeft, CalendarDays, Clock3, Stethoscope, UserRound } from "lucide-react";
import { apiClient } from "../../../../../utils/apiClient";

function formatarData(data) {
	if (!data) return "Não informada";

	const dataString = String(data);
	const dataSomente = dataString.match(/^(\d{4})-(\d{2})-(\d{2})/);
	const dataFormatada = dataSomente
		? new Date(Number(dataSomente[1]), Number(dataSomente[2]) - 1, Number(dataSomente[3]))
		: new Date(data);

	if (Number.isNaN(dataFormatada.getTime())) return dataString;
	return dataFormatada.toLocaleDateString("pt-BR");
}

function formatarMoeda(valor) {
	if (valor === null || valor === undefined || valor === "") return "Não informado";
	return `R$ ${Number(valor).toFixed(2).replace(".", ",")}`;
}

function exibirValor(valor) {
	return valor === null || valor === undefined || valor === "" ? "Não informado" : valor;
}

function obterId(valor, chave) {
	return valor && typeof valor === "object" ? valor[chave] : valor;
}

function CampoDetalhe({ rotulo, valor }) {
	return (
		<div>
			<p className="text-xs font-semibold uppercase tracking-wider text-[#8b7b76]">
				{rotulo}
			</p>
			<p className="mt-1 break-words text-sm text-[#514743]">{exibirValor(valor)}</p>
		</div>
	);
}

export default function AtendimentoDetalhesPage({ params }) {
	const { id } = use(params);
	const [dados, setDados] = useState(null);
	const [carregando, setCarregando] = useState(true);
	const [erro, setErro] = useState(false);

	useEffect(() => {
		async function carregarDetalhes() {
			try {
				const [response, agendamentosResponse, pacientesResponse] = await Promise.all([
					apiClient.get(`/atendimento/${id}`),
					apiClient.get("/agendamento"),
					apiClient.get("/paciente"),
				]);

				const atendimentos = Array.isArray(response?.atendimento)
					? response.atendimento
					: [response?.atendimento].filter(Boolean);
				const atendimento = atendimentos.find(
					(item) => String(item.ate_id) === String(id),
				);

				if (!atendimento || !response?.tratamentoDoAtendimento) {
					setErro(true);
					return;
				}

				const agendamentos = Array.isArray(agendamentosResponse)
					? agendamentosResponse
					: [];
				const pacientes = Array.isArray(pacientesResponse) ? pacientesResponse : [];
				const agendamentoId = obterId(atendimento.age_id, "age_id");
				const pacienteId = obterId(atendimento.tra_id?.pac_id, "pac_id");

				setDados({
					atendimento,
					tratamento: response.tratamentoDoAtendimento,
					agendamento:
						agendamentos.find(
							(item) => String(item.age_id) === String(agendamentoId),
						) || atendimento.age_id,
					paciente:
						pacientes.find((item) => String(item.pac_id) === String(pacienteId)) ||
						atendimento.tra_id?.pac_id,
				});
			} catch (error) {
				console.error(`Erro ao carregar detalhes do atendimento ${id}`, error);
				setErro(true);
			} finally {
				setCarregando(false);
			}
		}

		carregarDetalhes();
	}, [id]);

	if (carregando) {
		return (
			<p className="py-10 text-center text-sm text-[#8b7b76]">
				Carregando detalhes do atendimento...
			</p>
		);
	}

	if (erro || !dados) {
		return (
			<div className="rounded-xl border border-[#eadbd7] bg-white px-5 py-12 text-center shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<AlertCircle className="mx-auto text-[#b9827d]" size={32} strokeWidth={1.8} />
				<h1 className="mt-4 text-lg font-semibold text-[#514743]">
					Atendimento não encontrado
				</h1>
				<Link
					href="/adm/atendimentos"
					className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#b9827d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b]"
				>
					<ArrowLeft size={17} />
					Voltar para atendimentos
				</Link>
			</div>
		);
	}

	const { atendimento, agendamento, paciente, tratamento } = dados;
	const servicos = Array.isArray(tratamento.servicos) ? tratamento.servicos : [];

	return (
		<div className="w-full">
			<div className="mb-5">
				<Link
					href="/adm/atendimentos"
					className="inline-flex items-center gap-2 text-sm font-semibold text-[#8b5f5b] transition hover:text-[#514743]"
				>
					<ArrowLeft size={18} />
					Voltar para atendimentos
				</Link>
			</div>

			<div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<div className="bg-[#f3e1de] px-5 py-5 sm:px-8">
					<h1 className="flex items-center gap-2 text-2xl font-semibold text-[#514743]">
						<Activity size={23} className="text-[#b89555]" />
						Detalhes do atendimento
					</h1>
				</div>

				<div className="space-y-5 px-5 py-6 sm:px-8 sm:py-8">
					<div className="grid gap-5 md:grid-cols-3">
						<section className="space-y-4 rounded-xl border border-[#eadbd7] bg-[#fffaf8] p-4">
							<h2 className="flex items-center gap-2 font-semibold text-[#b9827d]">
								<Clock3 size={18} />
								Atendimento
							</h2>
							<div className="grid gap-4 sm:grid-cols-2">
								<CampoDetalhe rotulo="ID" valor={atendimento.ate_id} />
								<CampoDetalhe rotulo="Tipo" valor={atendimento.ate_tipo} />
								<CampoDetalhe
									rotulo="Data"
									valor={formatarData(atendimento.ate_data || agendamento?.age_data)}
								/>
								<CampoDetalhe
									rotulo="Horário de início"
									valor={atendimento.ate_horarioInicio}
								/>
								<CampoDetalhe
									rotulo="Horário de término"
									valor={atendimento.ate_horarioFim}
								/>
								<CampoDetalhe
									rotulo="Observações"
									valor={
										atendimento.ate_observacoes ||
										atendimento.ate_observacao ||
										agendamento?.age_observacao
									}
								/>
								<CampoDetalhe
									rotulo="Situação do agendamento"
									valor={
										atendimento.age_id?.age_status ||
										agendamento?.age_status ||
										atendimento.ate_status
									}
								/>
								<CampoDetalhe
									rotulo="Profissional responsável"
									valor={
										agendamento?.profissional_nome ||
										atendimento.profissional_nome ||
										atendimento.age_id?.profissional_nome
									}
								/>
							</div>
						</section>

						<section className="space-y-4 rounded-xl border border-[#eadbd7] bg-[#fffaf8] p-4">
							<h2 className="flex items-center gap-2 font-semibold text-[#b9827d]">
								<UserRound size={18} />
								Paciente
							</h2>
							<div className="grid gap-4 sm:grid-cols-2">
								<CampoDetalhe rotulo="ID" valor={paciente?.pac_id} />
								<CampoDetalhe rotulo="Nome" valor={paciente?.pac_nome} />
								<CampoDetalhe rotulo="CPF" valor={paciente?.pac_cpf} />
								<CampoDetalhe
									rotulo="Data de nascimento"
									valor={formatarData(paciente?.pac_dataNascimento)}
								/>
								<CampoDetalhe rotulo="Telefone" valor={paciente?.pac_telefone} />
								<CampoDetalhe rotulo="Observações" valor={paciente?.pac_observacoes} />
							</div>
						</section>

						<section className="space-y-4 rounded-xl border border-[#eadbd7] bg-[#fffaf8] p-4">
							<h2 className="flex items-center gap-2 font-semibold text-[#b9827d]">
								<CalendarDays size={18} />
								Agendamento
							</h2>
							<div className="grid gap-4 sm:grid-cols-2">
								<CampoDetalhe
									rotulo="ID"
									valor={agendamento?.age_id || obterId(atendimento.age_id, "age_id")}
								/>
								<CampoDetalhe
									rotulo="Data"
									valor={formatarData(
										agendamento?.age_data || atendimento.age_id?.age_data,
									)}
								/>
								<CampoDetalhe
									rotulo="Situação"
									valor={agendamento?.age_status || atendimento.age_id?.age_status}
								/>
								<CampoDetalhe
									rotulo="Observações"
									valor={agendamento?.age_observacao || atendimento.age_id?.age_observacao}
								/>
							</div>
						</section>
					</div>

					<section className="space-y-4 rounded-xl border border-[#eadbd7] bg-[#fffaf8] p-4">
						<h2 className="flex items-center gap-2 font-semibold text-[#b9827d]">
							<Stethoscope size={18} />
							Tratamento realizado
						</h2>
						<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
							<CampoDetalhe rotulo="ID do tratamento" valor={tratamento.tra_id} />
							<CampoDetalhe rotulo="Tratamento" valor={tratamento.tra_nome} />
							<CampoDetalhe
								rotulo="Quantidade de sessões"
								valor={tratamento.tra_quantidadeSessoes}
							/>
							<CampoDetalhe
								rotulo="Valor total"
								valor={formatarMoeda(tratamento.tra_valorTotal)}
							/>
						</div>

						<div>
							<h3 className="mb-3 text-sm font-semibold text-[#514743]">
								Itens e procedimentos vinculados
							</h3>
							{servicos.length ? (
								<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
									{servicos.map((servico, index) => (
										<div
											key={servico.ser_id ?? index}
											className="rounded-lg border border-[#eadbd7] bg-white p-4"
										>
											<p className="font-medium text-[#514743]">
												{exibirValor(servico.ser_nome)}
											</p>
											<p className="mt-2 text-xs text-[#8b7b76]">
												Duração: {exibirValor(servico.ser_duracao)}
											</p>
											<p className="mt-1 text-xs text-[#8b7b76]">
												Valor: {formatarMoeda(servico.ser_valorUnitario)}
											</p>
										</div>
									))}
								</div>
							) : (
								<p className="text-sm text-[#8b7b76]">
									Nenhum procedimento vinculado ao tratamento.
								</p>
							)}
						</div>
					</section>
				</div>
			</div>
		</div>
	);
}
