"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2, ClipboardPlus, LoaderCircle, Pencil, Save } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";

function dataLocalAtual() {
	const agora = new Date();
	const ano = agora.getFullYear();
	const mes = String(agora.getMonth() + 1).padStart(2, "0");
	const dia = String(agora.getDate()).padStart(2, "0");
	return `${ano}-${mes}-${dia}`;
}

function formatarData(data) {
	if (!data) return "Data não informada";

	const parteData = String(data).match(/^(\d{4})-(\d{2})-(\d{2})/);
	if (!parteData) return String(data);

	return new Date(
		Number(parteData[1]),
		Number(parteData[2]) - 1,
		Number(parteData[3]),
	).toLocaleDateString("pt-BR");
}

const classeCampo =
	"w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20";

function obterId(valor, chave) {
	return valor && typeof valor === "object" ? valor[chave] : valor;
}

function formatarDataInput(data) {
	if (!data) return "";
	const dataString = String(data);
	const dataSomente = dataString.match(/^(\d{4}-\d{2}-\d{2})/);
	return dataSomente ? dataSomente[1] : "";
}

export default function FormAtendimento({ atendimento = null }) {
	const router = useRouter();
	const searchParams = useSearchParams();
	const agendamentoIdParam = searchParams ? searchParams.get("agendamentoId") : null;
	const origemAgendamento = Boolean(agendamentoIdParam);

	const editando = Boolean(atendimento);
	const [agendamentos, setAgendamentos] = useState([]);
	const [atendimentosExistentes, setAtendimentosExistentes] = useState([]);
	const [tratamentos, setTratamentos] = useState([]);
	const [agendamentoId, setAgendamentoId] = useState("");
	const [tratamentoId, setTratamentoId] = useState("");
	const [avaliacaoId, setAvaliacaoId] = useState("");
	const [avaliacoesDoPaciente, setAvaliacoesDoPaciente] = useState([]);
	const [carregandoAvaliacoes, setCarregandoAvaliacoes] = useState(false);
	const [erroAvaliacoes, setErroAvaliacoes] = useState(false);

	const [data, setData] = useState(dataLocalAtual);
	const [tipo, setTipo] = useState("");
	const [observacao, setObservacao] = useState("");
	const [carregandoOpcoes, setCarregandoOpcoes] = useState(true);
	const [salvando, setSalvando] = useState(false);
	const [erroOpcoes, setErroOpcoes] = useState(false);

	useEffect(() => {
		async function carregarOpcoes() {
			try {
				const [agendamentosResponse, tratamentosResponse, atendimentosResponse] = await Promise.all([
					apiClient.get("/agendamento"),
					apiClient.get("/tratamento"),
					apiClient.get("/atendimento"),
				]);

				if (
					!Array.isArray(agendamentosResponse)
					|| !Array.isArray(tratamentosResponse)
					|| !Array.isArray(atendimentosResponse)
				) {
					throw new Error("As opções de agendamento, tratamento ou atendimento não foram carregadas.");
				}

				setAgendamentos(agendamentosResponse);
				setTratamentos(tratamentosResponse);
				setAtendimentosExistentes(atendimentosResponse);

				if (atendimento) {
					setAgendamentoId(
						String(obterId(atendimento.age_id, "age_id") || ""),
					);
					setTratamentoId(
						String(obterId(atendimento.tra_id, "tra_id") || ""),
					);
					const idAva = obterId(atendimento.ava_id, "ava_id") || atendimento.id_avaliacao;
					if (idAva) {
						setAvaliacaoId(String(idAva));
					}
					setData(formatarDataInput(atendimento.ate_data));
					setTipo(atendimento.ate_tipo || "");
					setObservacao(
						atendimento.ate_observacoes || atendimento.ate_observacao || "",
					);
				} else if (agendamentoIdParam) {
					setAgendamentoId(String(agendamentoIdParam));
					const agendamentoOrigem = agendamentosResponse.find(
						(a) => String(a.age_id ?? a.id) === String(agendamentoIdParam)
					);
					if (agendamentoOrigem?.age_data) {
						setData(formatarDataInput(agendamentoOrigem.age_data));
					}
					if (agendamentoOrigem?.age_id_tratamento) {
						setTratamentoId(String(agendamentoOrigem.age_id_tratamento));
					}
				}
			} catch (error) {
				console.error("Erro ao carregar opções do atendimento", error);
				setErroOpcoes(true);
				toast.error("Não foi possível carregar agendamentos e tratamentos.");
			} finally {
				setCarregandoOpcoes(false);
			}
		}

		carregarOpcoes();
	}, [atendimento, agendamentoIdParam]);

	const agendamentoSelecionado = agendamentos.find(
		(agendamento) => String(agendamento.age_id ?? agendamento.id) === agendamentoId,
	);
	const agendamentoJaTemAtendimento =
		!editando &&
		agendamentosExistentes.some((item) =>
			String(item.age_id?.age_id ?? item.age_id) === agendamentoId,
		);
	const atendimentosDoAgendamento = agendamentosExistentes.filter(
		(item) => String(item.age_id?.age_id ?? item.age_id) === agendamentoId,
	);
	const consultaConcluida = atendimentosDoAgendamento.some(
		(item) => item.ate_tipo === "Consulta" && item.ate_status === "Concluido",
	);
	const retornoExistente = atendimentosDoAgendamento.some(
		(item) => item.ate_tipo === "Retorno",
	);
	const retornoPermitido = consultaConcluida && !retornoExistente;
	const atendimentoBloqueado =
		!editando &&
		(tipo === "Retorno"
			? !retornoPermitido
			: agendamentoJaTemAtendimento);
	const agendamentosDisponiveis = agendamentos.filter((agendamento) => {
		const id = String(agendamento.age_id ?? agendamento.id);
		if (editando || id === String(agendamentoIdParam || "")) return true;

		const atendimentos = atendimentosExistentes.filter(
			(item) => String(item.age_id?.age_id ?? item.age_id) === id,
		);
		return atendimentos.length === 0 || (
			atendimentos.some(
				(item) => item.ate_tipo === "Consulta" && item.ate_status === "Concluido",
			) &&
			!atendimentos.some(
				(item) => item.ate_tipo === "Retorno",
			)
		);
	});

	// Identificar o paciente do atendimento
	const pacienteId =
		agendamentoSelecionado?.age_id_paciente ??
		agendamentoSelecionado?.pac_id?.pac_id ??
		agendamentoSelecionado?.pac_id ??
		(atendimento?.tra_id?.pac_id?.pac_id ?? atendimento?.tra_id?.pac_id);

	// Carregar avaliações do paciente selecionado
	useEffect(() => {
		if (!pacienteId) {
			setAvaliacoesDoPaciente([]);
			setAvaliacaoId("");
			return;
		}

		let cancelado = false;
		async function buscarAvaliacoes() {
			setCarregandoAvaliacoes(true);
			setErroAvaliacoes(false);
			try {
				const res = await apiClient.get(`/avaliacao?pacienteId=${encodeURIComponent(pacienteId)}`);
				if (cancelado) return;
				const lista = Array.isArray(res) ? res : [];
				setAvaliacoesDoPaciente(lista);

				setAvaliacaoId((idAtual) => {
					if (idAtual && lista.some((av) => String(av.ava_id ?? av.id) === String(idAtual))) {
						return idAtual;
					}
					if (!editando && lista.length === 1) {
						return String(lista[0].ava_id ?? lista[0].id);
					}
					return "";
				});
			} catch (error) {
				if (cancelado) return;
				console.error("Erro ao carregar avaliações do paciente", error);
				setErroAvaliacoes(true);
				toast.error("Não foi possível carregar as avaliações. Tente novamente.");
			} finally {
				if (!cancelado) setCarregandoAvaliacoes(false);
			}
		}

		buscarAvaliacoes();
		return () => {
			cancelado = true;
		};
	}, [pacienteId, editando]);

	const tratamentosDisponiveis = useMemo(() => {
		if (pacienteId == null) return tratamentos;

		const tratamentosDoPaciente = tratamentos.filter((tratamento) => {
			const pacienteTratamento =
				tratamento.pac_id?.pac_id ?? tratamento.pac_id ?? tratamento.id_paciente;
			return (
				pacienteTratamento != null &&
				String(pacienteTratamento) === String(pacienteId)
			);
		});

		return tratamentosDoPaciente;
	}, [pacienteId, tratamentos]);

	useEffect(() => {
		if (
			tratamentoId &&
			!tratamentosDisponiveis.some(
				(tratamento) => String(tratamento.tra_id ?? tratamento.id) === tratamentoId,
			)
		) {
			setTratamentoId("");
		}
	}, [tratamentoId, tratamentosDisponiveis]);

	useEffect(() => {
		if (!editando && agendamentoSelecionado?.age_id_tratamento) {
			setTratamentoId(String(agendamentoSelecionado.age_id_tratamento));
		}
	}, [agendamentoSelecionado, editando]);

	function validarDados() {
		if (!agendamentoId || !tratamentoId || !data || !tipo) {
			toast.error("Preencha a data, o tipo, o agendamento e o tratamento.");
			return false;
		}

		if (!avaliacaoId) {
			if (avaliacoesDoPaciente.length === 0) {
				toast.error("Crie uma avaliação para este paciente antes de iniciar o atendimento.");
			} else {
				toast.error("Selecione uma avaliação clínica para o atendimento.");
			}
			return false;
		}

		const avaliacaoPertenceAoPaciente = avaliacoesDoPaciente.some(
			(item) => String(item.ava_id ?? item.id) === String(avaliacaoId),
		);
		if (!avaliacaoPertenceAoPaciente) {
			toast.error("A avaliação selecionada não pertence ao paciente informado.");
			return false;
		}

		const agendamento = agendamentos.find(
			(item) => String(item.age_id ?? item.id) === agendamentoId,
		);
		const tratamento = tratamentos.find(
			(item) => String(item.tra_id ?? item.id) === tratamentoId,
		);
		const pacienteAgendamento =
			agendamento?.age_id_paciente ?? agendamento?.pac_id?.pac_id ?? agendamento?.pac_id;
		const pacienteTratamento =
			tratamento?.pac_id?.pac_id ?? tratamento?.pac_id ?? tratamento?.id_paciente;

		if (
			pacienteAgendamento != null &&
			pacienteTratamento != null &&
			String(pacienteAgendamento) !== String(pacienteTratamento)
		) {
			toast.error("O paciente do agendamento deve ser o mesmo do tratamento.");
			return false;
		}

		return true;
	}

	async function salvarAtendimento(event) {
		event.preventDefault();
		if (!validarDados()) return;

		setSalvando(true);
		try {
			const dados = {
				ate_data: data,
				ate_tipo: tipo,
				ate_observacao: observacao.trim(),
				age_id: Number(agendamentoId),
				tra_id: Number(tratamentoId),
				ava_id: Number(avaliacaoId),
			};
			const response = editando
				? await apiClient.put("/atendimento", {
						...dados,
						ate_id: atendimento.ate_id,
					})
				: await apiClient.post("/atendimento", dados);

			if (!response) return;
			if (!response?.msg) {
				toast.error(
					`Não foi possível ${editando ? "atualizar" : "cadastrar"} o atendimento.`,
				);
				return;
			}

			toast.success(response.msg);
			router.replace("/adm/atendimentos");
		} catch (error) {
			console.error(
				`Erro ao ${editando ? "atualizar" : "cadastrar"} atendimento`,
				error,
			);
			const msgErro =
				error?.response?.data?.msg ||
				`Não foi possível ${editando ? "atualizar" : "cadastrar"} o atendimento.`;
			toast.error(msgErro);
		} finally {
			setSalvando(false);
		}
	}

	return (
		<div className="w-full">
			<Toaster position="top-right" reverseOrder={false} />
			<div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<div className="flex flex-col gap-4 bg-[#fefae0] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
					<Link
						href={origemAgendamento ? "/adm/agendamentos" : "/adm/atendimentos"}
						aria-label={origemAgendamento ? "Voltar para agendamentos" : "Voltar para atendimentos"}
						className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#d8a6a1] text-[#514743] transition hover:bg-white/40 hover:text-[#b89555] focus:outline-none focus:ring-2 focus:ring-[#c9a45c]"
					>
						<ArrowLeft size={20} />
					</Link>
					<div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
						<h1 className="text-xl font-semibold text-[#514743]">
							{editando ? "Alterar atendimento" : "Cadastrar atendimento"}
						</h1>
						<button
							type="submit"
							form="form-atendimento"
							disabled={salvando || carregandoOpcoes || erroOpcoes || carregandoAvaliacoes || atendimentoBloqueado || (Boolean(pacienteId) && avaliacoesDoPaciente.length === 0)}
							className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
						>
							{salvando ? (
								<LoaderCircle size={18} className="animate-spin" />
							) : editando ? (
								<Pencil size={18} />
							) : (
								<Save size={18} />
							)}
							{salvando
								? editando
									? "Salvando alterações..."
									: "Cadastrando..."
								: editando
									? "Salvar alterações"
									: "Cadastrar"}
						</button>
					</div>
				</div>

				<form
					id="form-atendimento"
					className="grid grid-cols-1 gap-5 p-5 sm:p-8 md:grid-cols-2"
					onSubmit={salvarAtendimento}
				>
					{carregandoOpcoes ? (
						<p className="text-sm text-[#8b7b76] md:col-span-2">
							Carregando agendamentos e tratamentos...
						</p>
					) : erroOpcoes ? (
						<div className="flex flex-col gap-3 md:col-span-2">
							<p className="text-sm text-[#8b5f5b]">
								Não foi possível carregar as opções necessárias para cadastrar o atendimento.
							</p>
							<button
								type="button"
								onClick={() => window.location.reload()}
								className="w-fit rounded-lg border border-[#d8a6a1] px-4 py-2 text-sm font-semibold text-[#8b5f5b] transition hover:bg-[#fcf0ee]"
							>
								Tentar novamente
							</button>
						</div>
					) : (
						<>
							<div className="flex flex-col gap-2">
								<label htmlFor="atendimento-data" className="text-sm font-semibold text-[#514743]">
									Data do atendimento *
								</label>
								<input
									id="atendimento-data"
									type="date"
									required
									value={data}
									onChange={(event) => setData(event.target.value)}
									className={classeCampo}
								/>
							</div>

							<div className="flex flex-col gap-2">
								<label htmlFor="atendimento-tipo" className="text-sm font-semibold text-[#514743]">
									Tipo do atendimento *
								</label>
								<select
									id="atendimento-tipo"
									required
									value={tipo}
									onChange={(event) => setTipo(event.target.value)}
									className={classeCampo}
								>
									<option value="" disabled>
										Selecione o tipo...
									</option>
									<option value="Consulta">Consulta</option>
									<option value="Retorno">Retorno</option>
								</select>
							</div>

							<div className="flex flex-col gap-2">
								<label htmlFor="atendimento-agendamento" className="text-sm font-semibold text-[#514743]">
									{origemAgendamento ? "Agendamento de Origem *" : "Agendamento *"}
								</label>
								{origemAgendamento && agendamentoSelecionado ? (
									<div className="flex flex-col gap-1.5 rounded-lg border border-[#b9827d]/40 bg-[#fcf0ee] p-3 text-sm text-[#514743]">
										<div className="flex items-center justify-between gap-2">
											<span className="font-semibold text-[#514743]">
												#{agendamentoSelecionado.age_id ?? agendamentoSelecionado.id} · {agendamentoSelecionado.paciente_nome || agendamentoSelecionado.pac_nome}
											</span>
											<span className="inline-flex items-center gap-1 rounded-full bg-[#f3d6d2] px-2 py-0.5 text-[10px] font-semibold text-[#8b5f5b]">
												<CheckCircle2 size={11} /> Origem
											</span>
										</div>
										<p className="text-xs text-[#8b7b76]">
											Data: {formatarData(agendamentoSelecionado.age_data ?? agendamentoSelecionado.data)} às {agendamentoSelecionado.age_hora?.slice(0, 5) || "08:00"} {agendamentoSelecionado.profissional_nome ? `· Profissional: ${agendamentoSelecionado.profissional_nome}` : ""}
										</p>
										<input type="hidden" value={agendamentoId} />
									</div>
								) : (
									<select
										id="atendimento-agendamento"
										required
										value={agendamentoId}
										onChange={(event) => setAgendamentoId(event.target.value)}
										className={classeCampo}
									>
										<option value="" disabled>
											Selecione um agendamento...
										</option>
										{agendamentosDisponiveis.map((agendamento) => {
											const id = agendamento.age_id ?? agendamento.id;
											const paciente =
												agendamento.paciente_nome ||
												agendamento.pac_nome ||
												"Paciente não informado";
											const profissional =
												agendamento.profissional_nome ||
												agendamento.pro_nome ||
												"Profissional não informado";
											const status = agendamento.age_status || agendamento.status;

											return (
												<option key={id} value={id}>
													{`#${id} · ${formatarData(agendamento.age_data ?? agendamento.data)} às ${agendamento.age_hora?.slice(0, 5) || "08:00"} · ${paciente} · ${profissional}${status ? ` · ${status}` : ""}`}
												</option>
											);
										})}
									</select>
								)}
								{!editando && agendamentoId && tipo === "Retorno" && !consultaConcluida && (
									<p className="text-xs text-[#8b5f5b]">
										Para cadastrar um retorno, este agendamento precisa ter uma consulta concluída.
									</p>
								)}
								{!editando && agendamentoId && tipo === "Retorno" && consultaConcluida && retornoExistente && (
									<p className="text-xs text-[#8b5f5b]">
										Este agendamento já possui um retorno cadastrado.
									</p>
								)}
								{!editando && tipo !== "Retorno" && agendamentoJaTemAtendimento && (
									<p className="text-xs text-[#8b5f5b]">
										Este agendamento já possui um atendimento cadastrado.
									</p>
								)}
								{!agendamentosDisponiveis.length && !agendamentoJaTemAtendimento && (
									<p className="text-xs text-[#8b5f5b]">
										Nenhum agendamento disponível para cadastrar atendimento.
									</p>
								)}
							</div>

							<div className="flex flex-col gap-2">
								<label htmlFor="atendimento-avaliacao" className="text-sm font-semibold text-[#514743]">
									Avaliação Clínica *
								</label>
								{carregandoAvaliacoes ? (
									<div className="flex items-center gap-2 rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#8b7b76]">
										<LoaderCircle size={16} className="animate-spin text-[#b9827d]" />
										<span>Consultando avaliações do paciente...</span>
									</div>
								) : erroAvaliacoes ? (
									<div className="flex flex-col gap-2 rounded-lg border border-[#eed6a5] bg-[#fff5df] p-3 text-xs text-[#91651c]">
										<p>Não foi possível carregar as avaliações do paciente.</p>
										<button
											type="button"
											onClick={() => {
												if (pacienteId) {
													setCarregandoAvaliacoes(true);
													apiClient
														.get(`/avaliacao?pacienteId=${encodeURIComponent(pacienteId)}`)
														.then((res) => {
															setAvaliacoesDoPaciente(Array.isArray(res) ? res : []);
															setErroAvaliacoes(false);
														})
														.catch(() => setErroAvaliacoes(true))
														.finally(() => setCarregandoAvaliacoes(false));
												}
											}}
											className="w-fit font-semibold text-[#b9827d] hover:underline"
										>
											Tentar novamente
										</button>
									</div>
								) : !pacienteId ? (
									<select disabled className={`${classeCampo} cursor-not-allowed opacity-60`}>
										<option>Selecione um agendamento para carregar as avaliações...</option>
									</select>
								) : avaliacoesDoPaciente.length === 0 ? (
									<div className="flex flex-col gap-2 rounded-lg border border-[#eed6a5] bg-[#fff5df] p-3 text-xs text-[#91651c]">
										<div className="flex items-center gap-1.5 font-semibold text-[#8b5f5b]">
											<AlertCircle size={15} className="shrink-0 text-[#b9827d]" />
											<span>Não há avaliações cadastradas para este paciente.</span>
										</div>
										<p className="text-[#6f615d]">
											Crie uma avaliação para este paciente antes de iniciar o atendimento.
										</p>
										{agendamentoId && (
											<Link
												href={`/adm/avaliacao/cadastrar?agendamentoId=${agendamentoId}`}
												className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-lg bg-[#b9827d] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#a66f6b]"
											>
												<ClipboardPlus size={14} />
												Criar avaliação para este paciente &rarr;
											</Link>
										)}
									</div>
								) : (
									<>
										<select
											id="atendimento-avaliacao"
											required
											value={avaliacaoId}
											onChange={(event) => setAvaliacaoId(event.target.value)}
											className={classeCampo}
										>
											<option value="" disabled>
												Selecione a avaliação clínica...
											</option>
											{avaliacoesDoPaciente.map((ava) => {
												const id = ava.ava_id ?? ava.id;
												const queixa = ava.ava_queixa
													? ` · Queixa: ${ava.ava_queixa.length > 40 ? ava.ava_queixa.slice(0, 40) + "..." : ava.ava_queixa}`
													: "";
												return (
													<option key={id} value={id}>
														{`#${id} · ${formatarData(ava.ava_dataAvaliacao || ava.dataAvaliacao)}${queixa}`}
													</option>
												);
											})}
										</select>
										<span className="text-xs text-[#8b7b76]">
											Exibindo apenas avaliações deste paciente ({avaliacoesDoPaciente.length} disponível{avaliacoesDoPaciente.length > 1 ? "is" : ""}).
										</span>
									</>
								)}
							</div>

							<div className="flex flex-col gap-2">
								<label htmlFor="atendimento-tratamento" className="text-sm font-semibold text-[#514743]">
									Tratamento *
								</label>
								<select
									id="atendimento-tratamento"
									required
									value={tratamentoId}
									onChange={(event) => setTratamentoId(event.target.value)}
									className={classeCampo}
								>
									<option value="" disabled>
										Selecione um tratamento...
									</option>
									{tratamentosDisponiveis.map((tratamento) => {
										const id = tratamento.tra_id ?? tratamento.id;
										const paciente =
											tratamento.pac_id?.pac_nome ||
											tratamento.pac_nome ||
											"Paciente não informado";

										return (
											<option key={id} value={id}>
												{`#${id} · ${tratamento.tra_nome || tratamento.nome || "Tratamento sem nome"} · ${paciente}`}
											</option>
										);
									})}
								</select>
								{!tratamentos.length && (
									<p className="text-xs text-[#8b5f5b]">
										Nenhum tratamento cadastrado.
									</p>
								)}
								{tratamentoId === "" &&
									agendamentoSelecionado &&
									agendamentos.length > 0 &&
									tratamentos.length > 0 &&
									tratamentosDisponiveis.length === 0 && (
										<p className="text-xs text-[#8b5f5b]">
											Nenhum tratamento encontrado para o paciente deste agendamento.
										</p>
									)}
							</div>

							<div className="flex flex-col gap-2 md:col-span-2">
								<label
									htmlFor="atendimento-observacao"
									className="text-sm font-semibold text-[#514743]"
								>
									Observações
								</label>
								<textarea
									id="atendimento-observacao"
									value={observacao}
									onChange={(event) => setObservacao(event.target.value)}
									rows={4}
									maxLength={300}
									placeholder="Adicione observações sobre o atendimento"
									className={`${classeCampo} resize-y`}
								/>
								<span className="text-right text-xs text-[#8b7b76]">
									{observacao.length}/300
								</span>
							</div>
						</>
					)}
				</form>
			</div>
		</div>
	);
}
