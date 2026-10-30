"use client";

import Link from "next/link";
import { ArrowLeft, ClipboardCheck, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Toaster, toast } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";

function formatarData(data) {
	if (!data) return "Data não informada";
	const dataStr = String(data).slice(0, 10);
	const partes = dataStr.split("-");
	if (partes.length === 3) {
		return `${partes[2]}/${partes[1]}/${partes[0]}`;
	}
	return dataStr;
}

export default function FormReceitaMedica({ receitaId = null }) {
	const router = useRouter();
	const searchParams = useSearchParams();
	const atendimentoParam = searchParams ? searchParams.get("atendimentoId") : null;
	const origemAtendimento = Boolean(atendimentoParam);

	const modoEdicao = Boolean(receitaId);
	const [medicamentos, setMedicamentos] = useState([]);
	const [pacientes, setPacientes] = useState([]);
	const [medicamentosSelecionados, setMedicamentosSelecionados] = useState([]);
	const [atendimentoId, setAtendimentoId] = useState(atendimentoParam || "");
	const [pacienteId, setPacienteId] = useState("");
	const [atendimentosConcluidos, setAtendimentosConcluidos] = useState([]);
	const [carregandoAtendimentos, setCarregandoAtendimentos] = useState(false);
	const [quantidade, setQuantidade] = useState("");
	const [dosagens, setDosagens] = useState({});
	const [observacoes, setObservacoes] = useState({});
	const [temposConsumo, setTemposConsumo] = useState({});
	const [carregandoMedicamentos, setCarregandoMedicamentos] = useState(true);
	const [carregandoPacientes, setCarregandoPacientes] = useState(true);
	const [enviando, setEnviando] = useState(false);
	const [concentracoes, setConcentracoes] = useState([]);

	// Busca atendimentos concluídos sempre que o paciente for selecionado
	useEffect(() => {
		if (!pacienteId) {
			setAtendimentosConcluidos([]);
			if (!modoEdicao && !origemAtendimento) {
				setAtendimentoId("");
			}
			return;
		}

		let cancelado = false;
		async function carregarAtendimentosDoPaciente() {
			setCarregandoAtendimentos(true);
			try {
				const resposta = await apiClient.get(
					`/atendimento?pacienteId=${pacienteId}&status=Concluido`
				);
				if (cancelado) return;
				const lista = Array.isArray(resposta) ? resposta : [];

				// Filtro estrito client-side: garante que APENAS atendimentos do paciente selecionado sejam aceitos
				const pertencemAoPaciente = lista.filter((item) => {
					const idPac =
						item.tra_id?.pac_id?.pac_id ??
						item.pac_id?.pac_id ??
						item.pac_id ??
						item.tra_id?.pac_id;
					return String(idPac) === String(pacienteId);
				});

				// Filtra também para garantir que estejam concluídos
				const apenasConcluidos = pertencemAoPaciente.filter((item) => {
					const status = String(item.ate_status || "").trim().toLowerCase();
					return status === "concluido" || status === "concluído";
				});

				setAtendimentosConcluidos(apenasConcluidos);

				// Se o atendimento selecionado não pertence à lista carregada e não estamos no modo de edição
				if (!modoEdicao && !origemAtendimento) {
					const pertence = apenasConcluidos.some(
						(item) => String(item.ate_id) === String(atendimentoId)
					);
					if (!pertence) {
						// Se houver apenas 1 atendimento concluído sem receita, pré-seleciona para agilizar
						const disponiveis = apenasConcluidos.filter(
							(item) => !item.possui_receita || String(item.reme_id) === String(receitaId)
						);
						if (disponiveis.length === 1) {
							setAtendimentoId(String(disponiveis[0].ate_id));
						} else {
							setAtendimentoId("");
						}
					}
				}
			} catch (error) {
				console.error("Erro ao carregar atendimentos concluídos do paciente", error);
				if (!cancelado) setAtendimentosConcluidos([]);
			} finally {
				if (!cancelado) setCarregandoAtendimentos(false);
			}
		}

		carregarAtendimentosDoPaciente();

		return () => {
			cancelado = true;
		};
	}, [pacienteId, modoEdicao, origemAtendimento, receitaId]);

	useEffect(() => {
		async function carregarDados() {
			try {
				const requisicoes = [apiClient.get("/medicamento"), apiClient.get("/paciente")];
				if (modoEdicao) {
					requisicoes.push(
						apiClient.get(`/receita-medica/consultarReceitaCompleta/${receitaId}`),
					);
					requisicoes.push(apiClient.get("/receita-medica/consultarReceitas"));
				} else if (atendimentoParam) {
					requisicoes.push(apiClient.get(`/atendimento/${atendimentoParam}`));
				}

				const [medicamentosResponse, pacientesResponse, terceiroResponse, receitasResponse] =
					await Promise.all(requisicoes);
				setMedicamentos(Array.isArray(medicamentosResponse) ? medicamentosResponse : []);
				setPacientes(Array.isArray(pacientesResponse) ? pacientesResponse : []);

				if (modoEdicao && terceiroResponse) {
					const dadosReceita = terceiroResponse.receita ?? terceiroResponse;
					const receitaListada = (
						Array.isArray(receitasResponse) ? receitasResponse : []
					).find((receita) => String(receita.reme_id) === String(receitaId));
					const pacienteIdReceita =
						(typeof dadosReceita?.pac_id === "object"
							? dadosReceita.pac_id?.pac_id
							: dadosReceita?.pac_id) || receitaListada?.pac_id?.pac_id;

					setAtendimentoId(String(dadosReceita?.ate_id ?? ""));
					setPacienteId(String(pacienteIdReceita ?? ""));
				} else if (!modoEdicao && atendimentoParam) {
					setAtendimentoId(String(atendimentoParam));
					// Se o atendimento retornou dados com paciente, pre-seleciona o paciente
					if (terceiroResponse) {
						const ate = Array.isArray(terceiroResponse?.atendimento)
							? terceiroResponse.atendimento[0]
							: (terceiroResponse?.atendimento ?? terceiroResponse);
						const pacId = ate?.tra_id?.pac_id?.pac_id || ate?.pac_id?.pac_id || ate?.pac_id;
						if (pacId) {
							setPacienteId(String(pacId));
						}
					}
				}
			} catch (error) {
				console.log("Erro ao buscar medicamentos e pacientes", error);
				setMedicamentos([]);
				setPacientes([]);
			} finally {
				setCarregandoMedicamentos(false);
				setCarregandoPacientes(false);
			}
		}

		carregarDados();
	}, [modoEdicao, receitaId, atendimentoParam]);

	function alternarMedicamento(id) {
		setMedicamentosSelecionados((atuais) => {
			if (atuais.includes(id)) {
				setDosagens((valoresAtuais) => {
					const novosValores = { ...valoresAtuais };
					delete novosValores[id];
					return novosValores;
				});
				setObservacoes((valoresAtuais) => {
					const novosValores = { ...valoresAtuais };
					delete novosValores[id];
					return novosValores;
				});
				setTemposConsumo((valoresAtuais) => {
					const novosValores = { ...valoresAtuais };
					delete novosValores[id];
					return novosValores;
				});
				return atuais.filter((medicamentoId) => medicamentoId !== id);
			}

			return [...atuais, id];
		});
	}

	function alterarDosagem(id, valor) {
		setDosagens((valoresAtuais) => ({
			...valoresAtuais,
			[id]: valor,
		}));
	}

	function alterarObservacao(id, valor) {
		setObservacoes((valoresAtuais) => ({
			...valoresAtuais,
			[id]: valor,
		}));
	}

	function alterarTempoConsumo(id, valor) {
		setTemposConsumo((valoresAtuais) => ({
			...valoresAtuais,
			[id]: valor,
		}));
	}

	function separarMedicamentosPorUso() {
		return {
			interno: medicamentos.filter(
				(medicamento) => medicamento.med_tipo?.toLowerCase() === "interno",
			),
			externo: medicamentos.filter(
				(medicamento) => medicamento.med_tipo?.toLowerCase() === "externo",
			),
		};
	}

	function renderizarMedicamentos(lista) {
		if (!lista.length) {
			return <p className="text-sm text-[#8b7b76]">Nenhum medicamento nesta categoria.</p>;
		}

		return lista.map((medicamento) => {
			const selecionado = medicamentosSelecionados.includes(medicamento.med_id);

			return (
				<label
					key={medicamento.med_id}
					className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#eadbd7] bg-white p-3 transition hover:border-[#d8a6a1] hover:bg-[#fcf0ee]"
				>
					<input
						type="checkbox"
						checked={selecionado}
						onChange={() => alternarMedicamento(medicamento.med_id)}
						className="mt-1 h-4 w-4 shrink-0 accent-[#b9827d]"
					/>
					<div className="min-w-0 flex-1">
						<div className="flex items-start justify-between gap-3">
							<div className="min-w-0 flex-1">
								<span className="block text-sm font-semibold text-[#514743]">
									{medicamento.med_principioAtivo}
									{medicamento.med_unidadeDeMedida && (
										<span className="text-[#8b7b76]">
											{" "}
											- {medicamento.med_unidadeDeMedida}
										</span>
									)}
								</span>
								<span className="mt-0.5 block text-xs text-[#8b7b76]">
									{medicamento.med_principioAtivo}
								</span>
							</div>
							<div className="flex shrink-0 flex-col items-end gap-1 text-sm font-semibold text-[#514743]">
								<span className="justify-center text-[11px] font-medium text-[#8b7b76]">
									Quantidade por uso
								</span>
								<div className="flex items-center gap-1">
									<input
										aria-label={`Quantidade por uso ${medicamento.med_principioAtivo}`}
										type="number"
										min="0"
										step="any"
										value={dosagens[medicamento.med_id] || ""}
										onChange={(event) =>
											alterarDosagem(medicamento.med_id, event.target.value)
										}
										onClick={(event) => event.stopPropagation()}
										placeholder="0"
										className="w-20 rounded-md border border-[#eadbd7] bg-[#fcf0ee] px-2 py-1.5 text-right text-sm font-normal text-[#514743] outline-none focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20"
									/>
									<span className="text-xs text-[#514743]">
										{medicamento.med_unidadeDeMedida
											?.replace(/\s*\d+(?:[.,]\d+)?\s*/g, "")
											.trim() || "unidade"}
									</span>
								</div>
							</div>
						</div>

						{selecionado && (
							<div className="mt-3 w-full">
								<div className="w-full  border border-[#eadbd7] bg-[#fffaf9] p-2.5 shadow-sm">
									<label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8b7b76]">
										Tempo de consumo
									</label>
									<input
										aria-label={`Tempo de consumo de ${medicamento.med_principioAtivo}`}
										type="text"
										required
										value={temposConsumo[medicamento.med_id] || ""}
										onChange={(event) =>
											alterarTempoConsumo(medicamento.med_id, event.target.value)
										}
										onClick={(event) => event.stopPropagation()}
										placeholder="Ex.: por 7 dias"
										className="mb-3 w-full rounded-md border border-[#eadbd7] bg-white px-2.5 py-2 text-sm font-normal text-[#514743] outline-none placeholder:text-[#b49da1] focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20"
									/>
									<label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8b7b76]">
										Orientação de uso
									</label>
									<textarea
										aria-label={`Observação de ${medicamento.med_principioAtivo}`}
										required
										value={observacoes[medicamento.med_id] || ""}
										onChange={(event) =>
											alterarObservacao(medicamento.med_id, event.target.value)
										}
										onClick={(event) => event.stopPropagation()}
										placeholder="Descreva como o paciente deve administrar o consumo"
										rows="3"
										className="min-h-[76px] w-full resize-none rounded-md border border-[#eadbd7] bg-white px-2.5 py-2 text-sm font-normal text-[#514743] outline-none placeholder:text-[#b49da1] focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20"
									/>
								</div>
							</div>
						)}
					</div>
				</label>
			);
		});
	}

	async function salvarReceita(event) {
		event.preventDefault();
		const medicamentosIds = medicamentosSelecionados.map((medicamentoId) =>
			Number(medicamentoId),
		);
		const dosagensInformadas = medicamentosSelecionados.map((medicamentoId) =>
			Number(dosagens[medicamentoId]),
		);
		const temposConsumoInformados = medicamentosSelecionados.map(
			(medicamentoId) => temposConsumo[medicamentoId]?.trim() || "",
		);
		const orientacoesInformadas = medicamentosSelecionados.map(
			(medicamentoId) => observacoes[medicamentoId]?.trim() || "",
		);

		const dados = {
			ate_id: Number(atendimentoId),
			pac_id: Number(pacienteId),
			itreme_dosagem: dosagensInformadas,
			itreme_observacao: orientacoesInformadas,
			itreme_tempoConsumo: temposConsumoInformados,
			med_id: medicamentosIds,
		};
		if (modoEdicao) {
			dados.id = Number(receitaId);
			dados.reme_id = Number(receitaId);
		}

		if (
			!Number.isInteger(dados.ate_id) ||
			dados.ate_id <= 0 ||
			!Number.isInteger(dados.pac_id) ||
			dados.pac_id <= 0 ||
			!dados.med_id.length ||
			dados.med_id.some((medicamentoId) => !Number.isInteger(medicamentoId)) ||
			dados.itreme_dosagem.length !== dados.med_id.length ||
			dados.itreme_dosagem.some((dosagem) => !Number.isFinite(dosagem) || dosagem <= 0) ||
			dados.itreme_tempoConsumo.length !== dados.med_id.length ||
			dados.itreme_tempoConsumo.some((tempoConsumo) => !tempoConsumo) ||
			dados.itreme_observacao.length !== dados.med_id.length ||
			dados.itreme_observacao.some((observacao) => !observacao)
		) {
			toast.error(
				"Por favor, preencha todos os campos obrigatórios da receita médica (atendimento, paciente, medicamentos, dosagem, tempo de consumo e orientação).",
			);
			return;
		}

		if (!modoEdicao && !origemAtendimento) {
			const atendimentoValido = atendimentosConcluidos.find(
				(a) => String(a.ate_id) === String(dados.ate_id)
			);
			if (!atendimentoValido) {
				toast.error("O atendimento selecionado não é válido para este paciente.");
				return;
			}
			if (atendimentoValido.possui_receita && String(atendimentoValido.reme_id) !== String(receitaId)) {
				toast.error("Já existe uma receita médica vinculada a este atendimento.");
				return;
			}
		}

		setEnviando(true);
		try {
			const response = modoEdicao
				? await apiClient.put("/receita-medica", dados)
				: await apiClient.post("/receita-medica", dados);
			if (response) {
				toast.success(
					response.msg ||
						(modoEdicao
							? "Receita médica atualizada com sucesso!"
							: "Receita médica cadastrada com sucesso!"),
				);
				if (modoEdicao) {
					router.push(`/adm/receitas-medicas/${receitaId}`);
				} else {
					router.push("/adm/receitas-medicas");
				}
			}
		} catch (error) {
			console.log("Erro ao cadastrar receita médica", error);
		} finally {
			setEnviando(false);
		}
	}

	return (
		<div className="h-full w-full p-4 sm:p-6">
			<Toaster position="top-right" reverseOrder={false} />
			<div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<div className="flex flex-col gap-4 bg-[#fefae0] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
					<Link
						href={modoEdicao ? `/adm/receitas-medicas/${receitaId}` : "/adm/receitas-medicas"}
						aria-label="Voltar para receitas médicas"
						className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#d8a6a1] text-[#514743] transition hover:bg-white/40 hover:text-[#b89555] focus:outline-none focus:ring-2 focus:ring-[#c9a45c]"
					>
						<ArrowLeft size={20} />
					</Link>
					<div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
						<div>
							<h1 className="text-xl font-semibold text-[#514743]">
								{modoEdicao ? "Alterar itens" : "Cadastrar receita médica"}
							</h1>
						</div>
						<button
							type="submit"
							form="form-receita-medica"
							disabled={enviando}
							className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 text-sm font-semibold text-white transition hover:bg-[#a66f6b] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
						>
							<Save size={18} />
							{enviando
								? modoEdicao
									? "Salvando..."
									: "Cadastrando..."
								: modoEdicao
									? "Salvar alterações"
									: "Cadastrar receita"}
						</button>
					</div>
				</div>

				<form
					id="form-receita-medica"
					onSubmit={salvarReceita}
					className="flex flex-1 flex-col gap-6 p-5 sm:p-8"
				>
					<div className="grid grid-cols-1 gap-5 md:grid-cols-2">
						<div className="flex flex-col gap-2">
							<label htmlFor="paciente-id" className="text-sm font-semibold text-[#514743]">
								Paciente <span className="text-red-500">*</span>
							</label>
							<select
								id="paciente-id"
								value={pacienteId}
								onChange={(event) => setPacienteId(event.target.value)}
								disabled={modoEdicao || carregandoPacientes}
								className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] shadow-sm outline-none transition focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20 disabled:cursor-not-allowed disabled:opacity-60"
							>
								<option value="">
									{carregandoPacientes
										? "Carregando pacientes..."
										: "Selecione o paciente"}
								</option>
								{pacientes.map((paciente) => (
									<option key={paciente.pac_id} value={paciente.pac_id}>
										{paciente.pac_nome}
									</option>
								))}
							</select>
							<span className="text-xs text-[#8b7b76]">
								Selecione o paciente para carregar os atendimentos concluídos.
							</span>
						</div>

						{!origemAtendimento ? (
							<div className="flex flex-col gap-2">
								<label
									htmlFor="atendimento-id"
									className="text-sm font-semibold text-[#514743]"
								>
									Atendimento Concluído <span className="text-red-500">*</span>
								</label>
								<select
									id="atendimento-id"
									value={atendimentoId}
									onChange={(event) => setAtendimentoId(event.target.value)}
									disabled={modoEdicao || !pacienteId || carregandoAtendimentos}
									className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] shadow-sm outline-none transition focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20 disabled:cursor-not-allowed disabled:opacity-60"
								>
									<option value="">
										{!pacienteId
											? "Selecione primeiro o paciente"
											: carregandoAtendimentos
											? "Carregando atendimentos concluídos..."
											: atendimentosConcluidos.length === 0
											? "Nenhum atendimento concluído encontrado"
											: "Selecione o atendimento concluído"}
									</option>
									{atendimentosConcluidos.map((ate) => {
										const jaPossuiReceita =
											ate.possui_receita &&
											String(ate.reme_id) !== String(receitaId);
										const dataFormatada = formatarData(ate.ate_data);
										const tratamentoNome =
											ate.tra_id?.tra_nome || "Tratamento";
										const profissionalNome =
											ate.age_id?.profissional_nome || "";

										return (
											<option
												key={ate.ate_id}
												value={ate.ate_id}
												disabled={jaPossuiReceita}
											>
												#{ate.ate_id} · {dataFormatada} às {ate.age_id?.age_hora?.slice(0, 5) || "08:00"} · {tratamentoNome}
												{profissionalNome ? ` (Profissional: ${profissionalNome})` : ""}
												{jaPossuiReceita ? " — [Receita já emitida]" : ""}
											</option>
										);
									})}
								</select>

								{/* Mensagem explicativa ou de status */}
								{!pacienteId ? (
									<span className="text-xs text-[#8b7b76]">
										Aguardando seleção do paciente.
									</span>
								) : carregandoAtendimentos ? (
									<span className="text-xs text-[#b9827d]">
										Buscando atendimentos concluídos do paciente...
									</span>
								) : atendimentosConcluidos.length === 0 ? (
									<span className="text-xs font-medium text-amber-700">
										Este paciente não possui atendimentos concluídos para vinculação.
									</span>
								) : (
									<span className="text-xs text-[#8b7b76]">
										{
											atendimentosConcluidos.filter(
												(a) =>
													!a.possui_receita ||
													String(a.reme_id) === String(receitaId)
											).length
										}{" "}
										atendimento(s) concluído(s) disponível(is).
									</span>
								)}
							</div>
						) : (
							<div className="flex flex-col justify-center rounded-lg border border-[#c9d9ed] bg-[#edf4fc] px-4 py-3 text-sm text-[#45698d]">
								<span className="text-[11px] font-semibold uppercase tracking-wider text-[#45698d]/80">
									Atendimento Vinculado
								</span>
								<span className="font-semibold text-[#45698d]">
									Atendimento #{atendimentoId}
								</span>
							</div>
						)}
					</div>

					<div className="flex flex-col gap-3">
						<div className="flex items-center justify-between gap-3">
							<label className="text-sm font-semibold text-[#514743]">Medicamentos</label>
							<span className="text-xs font-medium text-[#8b7b76]">
								{medicamentosSelecionados.length} selecionado(s)
							</span>
						</div>
						{carregandoMedicamentos ? (
							<div className="rounded-lg border border-[#eadbd7] bg-[#fff8f7] p-4 text-sm text-[#8b7b76]">
								Carregando medicamentos...
							</div>
						) : !medicamentos.length ? (
							<div className="rounded-lg border border-[#eadbd7] bg-[#fff8f7] p-4 text-sm text-[#8b7b76]">
								Nenhum medicamento cadastrado.
							</div>
						) : (
							<div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
								{Object.entries(separarMedicamentosPorUso()).map(([tipoUso, lista]) => (
									<section
										key={tipoUso}
										className="overflow-hidden rounded-lg border border-[#eadbd7] bg-[#fff8f7]"
									>
										<div className="border-b border-[#eadbd7] bg-[#fcefed] px-4 py-3">
											<h2 className="text-sm font-semibold text-[#514743]">
												{tipoUso === "interno" ? "Uso interno" : "Uso externo"}
											</h2>
											<p className="mt-1 text-xs text-[#8b7b76]">
												Selecione os medicamentos de{" "}
												{tipoUso === "interno" ? "uso interno" : "uso externo"}.
											</p>
										</div>
										<div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-1">
											{renderizarMedicamentos(lista)}
										</div>
									</section>
								))}
							</div>
						)}
					</div>
				</form>
			</div>
		</div>
	);
}
