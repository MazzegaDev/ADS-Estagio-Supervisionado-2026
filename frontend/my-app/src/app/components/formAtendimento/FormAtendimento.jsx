"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, LoaderCircle, Pencil, Save } from "lucide-react";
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
	const editando = Boolean(atendimento);
	const [agendamentos, setAgendamentos] = useState([]);
	const [tratamentos, setTratamentos] = useState([]);
	const [agendamentoId, setAgendamentoId] = useState("");
	const [tratamentoId, setTratamentoId] = useState("");
	const [data, setData] = useState(dataLocalAtual);
	const [tipo, setTipo] = useState("");
	const [observacao, setObservacao] = useState("");
	const [carregandoOpcoes, setCarregandoOpcoes] = useState(true);
	const [salvando, setSalvando] = useState(false);
	const [erroOpcoes, setErroOpcoes] = useState(false);

	useEffect(() => {
		async function carregarOpcoes() {
			try {
				const [agendamentosResponse, tratamentosResponse] = await Promise.all([
					apiClient.get("/agendamento"),
					apiClient.get("/tratamento"),
				]);

				if (!Array.isArray(agendamentosResponse) || !Array.isArray(tratamentosResponse)) {
					throw new Error("As opções de agendamento ou tratamento não foram carregadas.");
				}

				setAgendamentos(agendamentosResponse);
				setTratamentos(tratamentosResponse);
				if (atendimento) {
					setAgendamentoId(
						String(obterId(atendimento.age_id, "age_id") || ""),
					);
					setTratamentoId(
						String(obterId(atendimento.tra_id, "tra_id") || ""),
					);
					setData(formatarDataInput(atendimento.ate_data));
					setTipo(atendimento.ate_tipo || "");
					setObservacao(
						atendimento.ate_observacoes || atendimento.ate_observacao || "",
					);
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
	}, [atendimento]);

	const agendamentoSelecionado = agendamentos.find(
		(agendamento) => String(agendamento.age_id ?? agendamento.id) === agendamentoId,
	);

	const tratamentosDisponiveis = useMemo(() => {
		const pacienteAgendamento =
			agendamentoSelecionado?.age_id_paciente ??
			agendamentoSelecionado?.pac_id?.pac_id ??
			agendamentoSelecionado?.pac_id;

		if (pacienteAgendamento == null) return tratamentos;

		const tratamentosDoPaciente = tratamentos.filter((tratamento) => {
			const pacienteTratamento =
				tratamento.pac_id?.pac_id ?? tratamento.pac_id ?? tratamento.id_paciente;
			return (
				pacienteTratamento != null &&
				String(pacienteTratamento) === String(pacienteAgendamento)
			);
		});

		return tratamentosDoPaciente;
	}, [agendamentoSelecionado, tratamentos]);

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

	function validarDados() {
		if (!agendamentoId || !tratamentoId || !data || !tipo) {
			toast.error("Preencha a data, o tipo, o agendamento e o tratamento.");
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
			toast.error(
				`Não foi possível ${editando ? "atualizar" : "cadastrar"} o atendimento.`,
			);
		} finally {
			setSalvando(false);
		}
	}

	return (
		<div className="w-full">
			<Toaster position="top-right" reverseOrder={false} />
			<div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<div className="flex flex-col gap-4 bg-[#f3e1de] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
					<Link
						href="/adm/atendimentos"
						aria-label="Voltar para atendimentos"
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
							disabled={salvando || carregandoOpcoes || erroOpcoes}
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
									Agendamento *
								</label>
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
									{agendamentos.map((agendamento) => {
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
												{`#${id} · ${formatarData(agendamento.age_data ?? agendamento.data)} · ${paciente} · ${profissional}${status ? ` · ${status}` : ""}`}
											</option>
										);
									})}
								</select>
								{!agendamentos.length && (
									<p className="text-xs text-[#8b5f5b]">
										Nenhum agendamento cadastrado.
									</p>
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
