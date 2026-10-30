"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import {
	Activity,
	AlertCircle,
	ArrowLeft,
	CalendarDays,
	CheckCircle2,
	Clock3,
	LoaderCircle,
	Play,
	RefreshCw,
	Stethoscope,
	UserRound,
	ClipboardCheck,
	DollarSign,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { apiClient } from "../../../../../utils/apiClient";

const STATUS_ATENDIMENTO = {
	"nao iniciado": {
		label: "Não iniciado",
		badgeClass: "border-[#eed6a5] bg-[#fff5df] text-[#91651c]",
		icon: Clock3,
		acao: "Iniciar atendimento",
		acaoSucesso: "Atendimento iniciado com sucesso.",
		acaoClass: "bg-[#b9827d] hover:bg-[#a66f6b]",
		AcaoIcone: Play,
	},
	iniciado: {
		label: "Iniciado",
		badgeClass: "border-[#c9d9ed] bg-[#edf4fc] text-[#45698d]",
		icon: Activity,
		acao: "Concluir atendimento",
		acaoSucesso: "Atendimento concluído com sucesso.",
		acaoClass: "bg-[#668b70] hover:bg-[#55785f]",
		AcaoIcone: CheckCircle2,
	},
	concluido: {
		label: "Concluído",
		badgeClass: "border-[#c9dfce] bg-[#edf6ef] text-[#4d7657]",
		icon: CheckCircle2,
	},
};

function normalizarStatus(status) {
	return String(status || "")
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.trim()
		.toLowerCase();
}

function obterApresentacaoStatus(status) {
	const statusNormalizado = normalizarStatus(status);
	return (
		STATUS_ATENDIMENTO[statusNormalizado] || {
			label: status || "Não informado",
			badgeClass: "border-[#eadbd7] bg-[#f8f3f1] text-[#6f615d]",
			icon: AlertCircle,
		}
	);
}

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

function formatarHorario(valor) {
	if (!valor) return "Não informado";
	const valorStr = String(valor).trim();
	if (/^\d{2}:\d{2}(:\d{2})?$/.test(valorStr)) {
		return valorStr.slice(0, 5);
	}
	const data = new Date(valor);
	if (Number.isNaN(data.getTime())) return valorStr;
	return data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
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
	const [alterandoStatus, setAlterandoStatus] = useState(false);
	const [statusDesatualizado, setStatusDesatualizado] = useState(false);
	const [sincronizandoStatus, setSincronizandoStatus] = useState(false);
	const [statusAnterior, setStatusAnterior] = useState("");
	const [mensagemSucessoPendente, setMensagemSucessoPendente] = useState("");

	async function buscarAtendimentoAtualizado() {
		const response = await apiClient.get(`/atendimento/${id}`);
		if (!response) return null;

		const atendimentos = Array.isArray(response.atendimento)
			? response.atendimento
			: [response.atendimento].filter(Boolean);
		return (
			atendimentos.find((item) => String(item.ate_id) === String(id)) || null
		);
	}

	function confirmarStatus(atendimentoAtualizado, statusOriginal, mensagemSucesso) {
		setDados((dadosAtuais) =>
			dadosAtuais
				? { ...dadosAtuais, atendimento: atendimentoAtualizado }
				: dadosAtuais,
		);

		if (
			normalizarStatus(atendimentoAtualizado.ate_status) ===
			normalizarStatus(statusOriginal)
		) {
			setStatusDesatualizado(true);
			setStatusAnterior(statusOriginal);
			setMensagemSucessoPendente(mensagemSucesso);
			toast.error("Não foi possível confirmar a atualização do status. Tente sincronizar novamente.");
			return false;
		}

		setStatusDesatualizado(false);
		setStatusAnterior("");
		setMensagemSucessoPendente("");
		toast.success(mensagemSucesso);
		return true;
	}

	async function alterarStatus(acao) {
		const statusOriginal = dados.atendimento.ate_status;
		setAlterandoStatus(true);

		let alteracaoConfirmada = false;
		try {
			const response = await apiClient.patch(`/atendimento/${id}`);
			if (!response) return;
			alteracaoConfirmada = true;

			const atendimentoAtualizado = await buscarAtendimentoAtualizado();
			if (!atendimentoAtualizado) {
				setStatusDesatualizado(true);
				setStatusAnterior(statusOriginal);
				setMensagemSucessoPendente(acao.acaoSucesso);
				toast.error(
					"Status alterado, mas não foi possível atualizar os dados exibidos. Tente sincronizar novamente.",
				);
				return;
			}

			confirmarStatus(atendimentoAtualizado, statusOriginal, acao.acaoSucesso);
		} catch (error) {
			console.error(`Erro ao alterar o status do atendimento ${id}`, error);
			if (alteracaoConfirmada) {
				setStatusDesatualizado(true);
				setStatusAnterior(statusOriginal);
				setMensagemSucessoPendente(acao.acaoSucesso);
				toast.error(
					"Status alterado, mas não foi possível atualizar os dados exibidos. Tente sincronizar novamente.",
				);
			} else {
				toast.error("Não foi possível alterar o status do atendimento.");
			}
		} finally {
			setAlterandoStatus(false);
		}
	}

	async function sincronizarStatus() {
		setSincronizandoStatus(true);
		try {
			const atendimentoAtualizado = await buscarAtendimentoAtualizado();
			if (!atendimentoAtualizado) return;
			confirmarStatus(
				atendimentoAtualizado,
				statusAnterior,
				mensagemSucessoPendente,
			);
		} catch (error) {
			console.error(`Erro ao sincronizar o status do atendimento ${id}`, error);
			toast.error("Não foi possível atualizar o status exibido.");
		} finally {
			setSincronizandoStatus(false);
		}
	}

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
	const apresentacaoStatus = obterApresentacaoStatus(atendimento.ate_status);
	const StatusIcone = apresentacaoStatus.icon;

	return (
		<div className="w-full">
			<Toaster position="top-right" reverseOrder={false} />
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
				<div className="flex flex-col gap-4 bg-[#f3e1de] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
					<h1 className="flex items-center gap-2 text-2xl font-semibold text-[#514743]">
						<Activity size={23} className="text-[#b89555]" />
						Detalhes do atendimento #{atendimento.ate_id}
					</h1>
					<div className="flex flex-wrap items-center gap-2.5">
						<Link
							href={`/adm/receitas-medicas/cadastrar?atendimentoId=${atendimento.ate_id}`}
							className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1]"
						>
							<ClipboardCheck size={18} />
							Lançar receita médica
						</Link>
						<Link
							href={`/adm/financeiro/cadastrar?atendimentoId=${atendimento.ate_id}`}
							className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#b9827d] bg-white px-4 text-sm font-semibold text-[#8b5f5b] transition hover:bg-[#fcf0ee] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1]"
						>
							<DollarSign size={18} />
							Lançar receita financeira
						</Link>
					</div>
				</div>

				<div className="space-y-5 px-5 py-6 sm:px-8 sm:py-8">
					<div className="grid gap-5 md:grid-cols-3">
						<section className="space-y-4 rounded-xl border border-[#eadbd7] bg-[#fffaf8] p-4">
							<h2 className="flex items-center gap-2 font-semibold text-[#b9827d]">
								<Clock3 size={18} />
								Atendimento
							</h2>
							<div className="flex flex-col gap-3 border-b border-[#eadbd7] pb-4 sm:flex-row sm:items-center sm:justify-between">
								<div>
									<p className="text-xs font-semibold uppercase tracking-wider text-[#8b7b76]">
										Status do atendimento
									</p>
									<span
										className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${apresentacaoStatus.badgeClass}`}
									>
										<StatusIcone size={14} />
										{apresentacaoStatus.label}
									</span>
								</div>
								{statusDesatualizado ? (
									<button
										type="button"
										onClick={sincronizarStatus}
										disabled={sincronizandoStatus}
										className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#b9827d] px-4 text-sm font-semibold text-[#8b5f5b] transition hover:bg-[#fcf0ee] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
									>
										<RefreshCw
											size={16}
											className={sincronizandoStatus ? "animate-spin" : ""}
										/>
										{sincronizandoStatus ? "Atualizando status..." : "Tentar atualizar status"}
									</button>
								) : apresentacaoStatus.acao ? (
									<button
										type="button"
										onClick={() => alterarStatus(apresentacaoStatus)}
										disabled={alterandoStatus}
										className={`inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold text-white transition focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto ${apresentacaoStatus.acaoClass}`}
									>
										{alterandoStatus ? (
											<LoaderCircle size={17} className="animate-spin" />
										) : (
											<apresentacaoStatus.AcaoIcone size={17} />
										)}
										{alterandoStatus
											? "Atualizando status..."
											: apresentacaoStatus.acao}
									</button>
								) : null}
							</div>
							<div className="grid gap-4 sm:grid-cols-2">
								<CampoDetalhe rotulo="ID" valor={atendimento.ate_id} />
								<CampoDetalhe rotulo="Tipo" valor={atendimento.ate_tipo} />
								<CampoDetalhe
									rotulo="Data"
									valor={formatarData(atendimento.ate_data || agendamento?.age_data)}
								/>
								<CampoDetalhe
									rotulo="Horário de início"
									valor={formatarHorario(atendimento.ate_horarioInicio)}
								/>
								<CampoDetalhe
									rotulo="Horário de término"
									valor={formatarHorario(atendimento.ate_horarioFim)}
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
									valor={atendimento.age_id?.age_status || agendamento?.age_status}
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
									rotulo="Horário do agendamento"
									valor={formatarHorario(agendamento?.age_hora || atendimento.age_id?.age_hora)}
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

					{atendimento.ava_id && (
						<section className="space-y-4 rounded-xl border border-[#eadbd7] bg-[#fffaf8] p-4">
							<h2 className="flex items-center gap-2 font-semibold text-[#b9827d]">
								<ClipboardCheck size={18} />
								Avaliação Clínica Vinculada
							</h2>
							<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
								<CampoDetalhe rotulo="ID da Avaliação" valor={`#${atendimento.ava_id.ava_id}`} />
								<CampoDetalhe
									rotulo="Data da Avaliação"
									valor={formatarData(atendimento.ava_id.ava_dataAvaliacao)}
								/>
								<CampoDetalhe rotulo="Queixa Principal" valor={atendimento.ava_id.ava_queixa} />
								<CampoDetalhe
									rotulo="Diagnóstico / Parecer"
									valor={atendimento.ava_id.ava_resultado}
								/>
							</div>
						</section>
					)}
				</div>
			</div>
		</div>
	);
}
