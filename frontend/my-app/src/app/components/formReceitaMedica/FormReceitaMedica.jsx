"use client";

import Link from "next/link";
import { ArrowLeft, ClipboardCheck, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Toaster, toast } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";

export default function FormReceitaMedica() {
	const router = useRouter();
	const [medicamentos, setMedicamentos] = useState([]);
	const [pacientes, setPacientes] = useState([]);
	const [medicamentosSelecionados, setMedicamentosSelecionados] = useState([]);
	const [atendimentoId, setAtendimentoId] = useState("");
	const [pacienteId, setPacienteId] = useState("");
	const [quantidade, setQuantidade] = useState("");
	const [dosagens, setDosagens] = useState({});
	const [observacoes, setObservacoes] = useState({});
	const [carregandoMedicamentos, setCarregandoMedicamentos] = useState(true);
	const [carregandoPacientes, setCarregandoPacientes] = useState(true);
	const [enviando, setEnviando] = useState(false);

	useEffect(() => {
		async function carregarDados() {
			try {
				const [medicamentosResponse, pacientesResponse] = await Promise.all([
					apiClient.get("/medicamento"),
					apiClient.get("/paciente"),
				]);
				setMedicamentos(Array.isArray(medicamentosResponse) ? medicamentosResponse : []);
				setPacientes(Array.isArray(pacientesResponse) ? pacientesResponse : []);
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
	}, []);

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

		return lista.map((medicamento) => (
			<label
				key={medicamento.med_id}
				className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#eadbd7] bg-white p-3 transition hover:border-[#d8a6a1] hover:bg-[#fcf0ee]"
			>
				<input
					type="checkbox"
					checked={medicamentosSelecionados.includes(medicamento.med_id)}
					onChange={() => alternarMedicamento(medicamento.med_id)}
					className="mt-0.5 h-4 w-4 accent-[#b9827d]"
				/>
				<span className="min-w-0 flex-1">
					<span className="block text-sm font-semibold text-[#514743]">
						{medicamento.med_nome}
					</span>
					<span className="mt-0.5 block text-xs text-[#8b7b76]">
						{medicamento.med_principioAtivo}
					</span>
					{medicamentosSelecionados.includes(medicamento.med_id) && (
						<textarea
							aria-label={`Observação de ${medicamento.med_nome}`}
							value={observacoes[medicamento.med_id] || ""}
							onChange={(event) => alterarObservacao(medicamento.med_id, event.target.value)}
							onClick={(event) => event.stopPropagation()}
							placeholder="Observação (opcional)"
							rows="2"
							className="mt-3 w-full resize-y rounded-md border border-[#eadbd7] bg-[#fcf0ee] px-2 py-1.5 text-sm font-normal text-[#514743] outline-none placeholder:text-[#b49da1] focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20"
						/>
					)}
				</span>
				<span className="flex shrink-0 flex-col items-end gap-1 text-sm font-semibold text-[#514743]">
					<span className="text-[11px] font-medium text-[#8b7b76] justify-center">
						Dosagem
					</span>
					<span className="flex items-center gap-1">
						<input
							aria-label={`Dosagem de ${medicamento.med_nome}`}
							type="number"
							min="0"
							step="any"
							value={dosagens[medicamento.med_id] || ""}
							onChange={(event) => alterarDosagem(medicamento.med_id, event.target.value)}
							onClick={(event) => event.stopPropagation()}
							placeholder="0"
							className="w-20 rounded-md border border-[#eadbd7] bg-[#fcf0ee] px-2 py-1.5 text-right text-sm font-normal text-[#514743] outline-none focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20"
						/>
						<span>{medicamento.med_unidadeDeMedida}</span>
					</span>
				</span>
			</label>
		));
	}

	async function cadastrarReceita(event) {
		event.preventDefault();
		const medicamentosIds = medicamentosSelecionados.map((medicamentoId) =>
			Number(medicamentoId),
		);
		const dosagensInformadas = medicamentosSelecionados.map((medicamentoId) =>
			Number(dosagens[medicamentoId]),
		);

		const dados = {
			ate_id: Number(atendimentoId),
			pac_id: Number(pacienteId),
			itreme_dosagem: dosagensInformadas,
			itreme_observacao: medicamentosSelecionados.map(
				(medicamentoId) => observacoes[medicamentoId]?.trim() || null,
			),
			med_id: medicamentosIds,
		};

		if (
			!Number.isInteger(dados.ate_id) ||
			dados.ate_id <= 0 ||
			!Number.isInteger(dados.pac_id) ||
			dados.pac_id <= 0 ||
			!dados.med_id.length ||
			dados.med_id.some((medicamentoId) => !Number.isInteger(medicamentoId)) ||
			dados.itreme_dosagem.length !== dados.med_id.length ||
			dados.itreme_dosagem.some((dosagem) => !Number.isFinite(dosagem) || dosagem <= 0)
		) {
			toast.error("Informe um atendimento, paciente, medicamento e dosagem válidos.");
			return;
		}

		setEnviando(true);
		try {
			const response = await apiClient.post("/receita-medica", dados);
			if (response) {
				toast.success(response.msg || "Receita médica cadastrada!");
				setAtendimentoId("");
				setQuantidade("");
				setDosagens({});
				setObservacoes({});
				setMedicamentosSelecionados([]);
				setPacienteId("");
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
						href="/adm/receitas-medicas"
						aria-label="Voltar para receitas médicas"
						className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#d8a6a1] text-[#514743] transition hover:bg-white/40 hover:text-[#b89555] focus:outline-none focus:ring-2 focus:ring-[#c9a45c]"
					>
						<ArrowLeft size={20} />
					</Link>
					<div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
						<div>
							<h1 className="text-xl font-semibold text-[#514743]">
								Cadastrar receita médica
							</h1>
							<p className="mt-1 text-sm text-[#8b7b76]">
								Registre a prescrição e os medicamentos indicados.
							</p>
						</div>
						<button
							type="submit"
							form="form-receita-medica"
							disabled={enviando}
							className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 text-sm font-semibold text-white transition hover:bg-[#a66f6b] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
						>
							<Save size={18} />
							{enviando ? "Cadastrando..." : "Cadastrar receita"}
						</button>
					</div>
				</div>

				<form
					id="form-receita-medica"
					onSubmit={cadastrarReceita}
					className="flex flex-1 flex-col gap-6 p-5 sm:p-8"
				>
					<div className="grid grid-cols-1 gap-5 md:grid-cols-3">
						<div className="flex flex-col gap-2">
							<label
								htmlFor="atendimento-id"
								className="text-sm font-semibold text-[#514743]"
							>
								ID do atendimento
							</label>
							<input
								id="atendimento-id"
								type="number"
								min="1"
								step="1"
								value={atendimentoId}
								onChange={(event) => setAtendimentoId(event.target.value)}
								placeholder="Digite o ID do atendimento"
								className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] shadow-sm outline-none transition placeholder:text-[#b49da1] focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20"
							/>
						</div>
						<div className="flex flex-col gap-2">
							<label htmlFor="paciente-id" className="text-sm font-semibold text-[#514743]">
								Paciente
							</label>
							<select
								id="paciente-id"
								value={pacienteId}
								onChange={(event) => setPacienteId(event.target.value)}
								disabled={carregandoPacientes}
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
						</div>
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
