"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { apiClient } from "../../../../utils/apiClient";
import { toast, Toaster } from "react-hot-toast";
import { ArrowLeft, PencilOff, Save, X } from "lucide-react";
import Link from "next/link";

export default function FormTratamento({ 
	tratamento, 
	modalMode = false, 
	pacienteIdInicial = null, 
	travarPaciente = false,
	onSucesso = null, 
	onCancelar = null 
}) {
	const [alterar, setAlterar] = useState(false);
	const [pacientes, setPacientes] = useState([]);
	const [servicos, setServicos] = useState([]);

	const [servicosSelecionados, setServicosSelecionados] = useState([]);
	const [traServSelecionados, setTraServSelecionados] = useState([]);

	const router = useRouter();

	const nomeRef = useRef(null);
	const qtdSessoesRef = useRef(null);
	const pacienteRef = useRef(null);

	useEffect(() => {
		buscarPacientes();
		buscarServicos();
	}, []);

	useEffect(() => {
		if (pacientes.length > 0 && pacienteIdInicial && !tratamento) {
			if (pacienteRef.current) {
				pacienteRef.current.value = pacienteIdInicial;
			}
		}
	}, [pacientes, pacienteIdInicial, tratamento]);

	useEffect(() => {
		if (tratamento && pacientes.length > 0 && servicos.length > 0) {
			nomeRef.current.value = tratamento.tra_nome || tratamento.nome || "";
			qtdSessoesRef.current.value =
				tratamento.tra_quantidadeSessoes ?? tratamento.quantidadeSessoes ?? "";

			const pacienteId =
				tratamento.pac_id?.pac_id ?? tratamento.pac_id ?? tratamento.id_paciente;
			if (pacienteId != null) {
				pacienteRef.current.value = pacienteId;
			}

			// In case the backend returns an array of services for this treatment or we need to extract from multiple rows
			if (tratamento.servicos && Array.isArray(tratamento.servicos)) {
				setServicosSelecionados(tratamento.servicos.map((s) => s.serv_id || s.id));
				setTraServSelecionados(tratamento.servicos.map((s) => s.traServ_id));
			} else if (tratamento.serv_id?.serv_id) {
				setServicosSelecionados([tratamento.serv_id.serv_id]);
				setTraServSelecionados([tratamento.traServ_id]);
			}

			setAlterar(true);
		}
	}, [tratamento, pacientes, servicos]);

	async function buscarPacientes() {
		try {
			const response = await apiClient.get("/paciente");
			if (response) {
				setPacientes(response);
			}
		} catch (error) {
			console.log("Erro ao buscar Pacientes", error);
		}
	}

	async function buscarServicos() {
		try {
			const response = await apiClient.get("/servico");
			if (response) {
				setServicos(response);
			}
		} catch (error) {
			console.log("Erro ao buscar Serviços", error);
		}
	}

	function handleServicoToggle(id) {
		setServicosSelecionados((prev) =>
			prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
		);

		const servicoVinculado = tratamento?.servicos?.find((servico) => servico.serv_id === id);
		const traServId = servicoVinculado?.traServ_id;
		if (traServId) {
			setTraServSelecionados((prev) =>
				prev.includes(traServId)
					? prev.filter((vinculoId) => vinculoId !== traServId)
					: [...prev, traServId],
			);
		}
	}

	function obterDados() {
		return {
			tra_nome: nomeRef.current.value.trim(),
			tra_quantidadeSessoes: Number(qtdSessoesRef.current.value),
			pac_id: Number(pacienteRef.current.value),
			serv_id: servicosSelecionados,
			traServ_id: traServSelecionados,
		};
	}

	function validarDados(dados) {
		if (!dados.tra_nome || !dados.tra_quantidadeSessoes || !dados.pac_id) {
			toast.error("Preencha todos os campos do tratamento.");
			return false;
		}

		if (dados.tra_quantidadeSessoes <= 0) {
			toast.error("A quantidade de sessões deve ser pelo menos 1.");
			return false;
		}

		if (dados.serv_id.length === 0) {
			toast.error("Selecione pelo menos um serviço.");
			return false;
		}

		return true;
	}

	async function cadastrarTratamento(event) {
		event.preventDefault();
		const dados = obterDados();
		if (!validarDados(dados)) return;

		try {
			const response = await apiClient.post("/tratamento", dados);
			if (response) {
				toast.success(response.msg || "Tratamento Cadastrado!");
				const novoId = response.tra_id || response.id;
				if (onSucesso) {
					onSucesso(novoId, dados);
				} else {
					router.replace("/adm/tratamentos");
				}
			}
		} catch (error) {
			console.log("Erro ao Cadastrar", error);
		}
	}

	async function alterarTratamento(event) {
		event.preventDefault();
		const dados = { tra_id: tratamento.tra_id ?? tratamento.id, ...obterDados() };
		if (!validarDados(dados)) return;

		try {
			const response = await apiClient.put("/tratamento", dados);
			if (response) {
				toast.success(response.msg || "Tratamento Atualizado!");
				if (onSucesso) {
					onSucesso(tratamento.tra_id ?? tratamento.id, dados);
				} else {
					router.replace("/adm/tratamentos");
				}
			}
		} catch (error) {
			console.log("Erro ao Alterar", error);
		}
	}

	return (
		<div className={modalMode ? "w-full" : "h-full w-full p-4 sm:p-6"}>
			{!modalMode && <Toaster position="top-right" reverseOrder={false} />}
			<div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<div className="flex flex-col gap-4 bg-[#fefae0] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
					{modalMode ? (
						<button
							type="button"
							onClick={onCancelar}
							className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#d8a6a1] text-[#514743] transition hover:bg-white/40 hover:text-[#b9827d]"
							title="Fechar"
						>
							<X size={20} />
						</button>
					) : (
						<Link
							href="/adm/tratamentos"
							className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#d8a6a1] text-[#514743] transition hover:bg-white/40 hover:text-[#b89555] focus:outline-none focus:ring-2 focus:ring-[#c9a45c]"
						>
							<ArrowLeft size={20} />
						</Link>
					)}
					<div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
						<div>
							<h1 className="mt-1 text-xl font-semibold text-[#514743]">
								{alterar ? "Alterar tratamento" : "Cadastrar tratamento"}
							</h1>
							{modalMode && (
								<p className="text-xs text-[#8b7b76]">
									Crie um novo plano de tratamento para vincular ao agendamento.
								</p>
							)}
						</div>
						<div className="flex items-center gap-2">
							{modalMode && (
								<button
									type="button"
									onClick={onCancelar}
									className="rounded-lg border border-[#eadbd7] bg-white px-4 py-2.5 text-sm font-semibold text-[#514743] transition hover:bg-[#fcf0ee]"
								>
									Cancelar
								</button>
							)}
							<button
								type="submit"
								form="form-tratamento"
								className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] sm:w-auto"
							>
								{alterar ? (
									<>
										<PencilOff size={18} /> Alterar
									</>
								) : (
									<>
										<Save size={18} /> Cadastrar
									</>
								)}
							</button>
						</div>
					</div>
				</div>

				<div className="flex flex-1 flex-col overflow-y-auto max-h-[75vh]">
					<form
						id="form-tratamento"
						className="flex flex-1 flex-col p-5 sm:p-8"
						onSubmit={alterar ? alterarTratamento : cadastrarTratamento}
					>
						<div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-2">
							<div className="flex flex-col gap-2">
								<label className="text-sm font-semibold text-[#514743]">
									Nome do Pacote
								</label>
								<input
									type="text"
									ref={nomeRef}
									placeholder="Ex: Pacote de Fisioterapia 10 sessões"
									className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]"
								/>
							</div>

							<div className="flex flex-col gap-2">
								<label className="text-sm font-semibold text-[#514743]">
									Quantidade de Sessões
								</label>
								<input
									type="number"
									min="1"
									ref={qtdSessoesRef}
									placeholder="Ex: 10"
									className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]"
								/>
							</div>

							<div className="flex flex-col gap-2 md:col-span-2">
								<div className="flex items-center justify-between">
									<label className="text-sm font-semibold text-[#514743]">Paciente</label>
									{travarPaciente && (
										<span className="text-xs text-[#8b7b76] italic">Paciente fixado pelo agendamento</span>
									)}
								</div>
								<select
									ref={pacienteRef}
									disabled={travarPaciente}
									className={`w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d] ${
										travarPaciente ? "opacity-80 cursor-not-allowed bg-[#f5e9e6]" : ""
									}`}
								>
									<option value="">Selecione um paciente...</option>
									{pacientes.map((pac) => (
										<option key={pac.pac_id} value={pac.pac_id}>
											{pac.pac_nome} - {pac.pac_cpf}
										</option>
									))}
								</select>
							</div>

							<div className="flex flex-col gap-2 md:col-span-2">
								<label className="text-sm font-semibold text-[#514743]">
									Serviços Inclusos
								</label>
								<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
									{servicos.map((serv) => (
										<label
											key={serv.serv_id}
											className="flex items-center gap-3 p-3 rounded-lg border border-[#eadbd7] bg-white cursor-pointer hover:bg-[#fcf0ee] transition-colors"
										>
											<input
												type="checkbox"
												checked={servicosSelecionados.includes(serv.serv_id)}
												onChange={() => handleServicoToggle(serv.serv_id)}
												className="h-4 w-4 accent-[#b9827d]"
											/>
											<div className="flex flex-col">
												<span className="text-sm font-semibold text-[#514743]">
													{serv.serv_nome}
												</span>
												<span className="text-xs text-[#8b7b76]">
													R$ {Number(serv.serv_valor).toFixed(2).replace(".", ",")}
												</span>
											</div>
										</label>
									))}
									{servicos.length === 0 && (
										<span className="text-sm text-[#8b7b76] italic">
											Nenhum serviço cadastrado.
										</span>
									)}
								</div>
							</div>
						</div>
					</form>
				</div>
			</div>
		</div>
	);
}
