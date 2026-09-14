"use client";

import Link from "next/link";
import { ArrowLeft, ClipboardCheck, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { Toaster, toast } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";

export default function FormReceitaMedica() {
	const [medicamentos, setMedicamentos] = useState([]);
	const [medicamentosSelecionados, setMedicamentosSelecionados] = useState([]);
	const [observacoes, setObservacoes] = useState("");
	const [atendimentoId, setAtendimentoId] = useState("");
	const [quantidade, setQuantidade] = useState("");
	const [dosagem, setDosagem] = useState("");
	const [carregandoMedicamentos, setCarregandoMedicamentos] = useState(true);
	const [enviando, setEnviando] = useState(false);

	useEffect(() => {
		async function carregarMedicamentos() {
			try {
				const response = await apiClient.get("/medicamento");
				setMedicamentos(Array.isArray(response) ? response : []);
			} catch (error) {
				console.log("Erro ao buscar medicamentos", error);
				setMedicamentos([]);
			} finally {
				setCarregandoMedicamentos(false);
			}
		}

		carregarMedicamentos();
	}, []);

	function alternarMedicamento(id) {
		setMedicamentosSelecionados((atuais) =>
			atuais.includes(id)
				? atuais.filter((medicamentoId) => medicamentoId !== id)
				: [...atuais, id],
		);
	}

	function separarMedicamentosPorUso() {
		return {
			interno: medicamentos.filter(
				(medicamento) => !medicamento.med_modoDeUso?.toLowerCase().includes("extern"),
			),
			externo: medicamentos.filter((medicamento) =>
				medicamento.med_modoDeUso?.toLowerCase().includes("extern"),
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
				<span className="min-w-0">
					<span className="block text-sm font-semibold text-[#514743]">
						{medicamento.med_nome}
					</span>
					<span className="mt-0.5 block text-xs text-[#8b7b76]">
						{medicamento.med_principioAtivo}
					</span>
				</span>
			</label>
		));
	}

	async function cadastrarReceita(event) {
		event.preventDefault();

		const dados = {
			reme_observacoes: observacoes.trim(),
			ate_id: Number(atendimentoId),
			itreme_quantidade: Number(quantidade),
			itreme_dosagem: dosagem.trim(),
			med_id: medicamentosSelecionados,
		};

		if (
			!dados.reme_observacoes ||
			!dados.ate_id ||
			dados.itreme_quantidade <= 0 ||
			!dados.itreme_dosagem ||
			!dados.med_id.length
		) {
			toast.error("Preencha todos os campos e selecione pelo menos um medicamento.");
			return;
		}

		setEnviando(true);
		try {
			const response = await apiClient.post("/receita-medica", dados);
			if (response) {
				toast.success(response.msg || "Receita médica cadastrada!");
				setObservacoes("");
				setAtendimentoId("");
				setQuantidade("");
				setDosagem("");
				setMedicamentosSelecionados([]);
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
							<label htmlFor="quantidade" className="text-sm font-semibold text-[#514743]">
								Quantidade por medicamento
							</label>
							<input
								id="quantidade"
								type="number"
								min="1"
								step="1"
								value={quantidade}
								onChange={(event) => setQuantidade(event.target.value)}
								placeholder="Ex.:  caixa ou unidades"
								className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] shadow-sm outline-none transition placeholder:text-[#b49da1] focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20"
							/>
						</div>
						<div className="flex flex-col gap-2">
							<label htmlFor="dosagem" className="text-sm font-semibold text-[#514743]">
								Dosagem
							</label>
							<input
								id="dosagem"
								type="text"
								value={dosagem}
								onChange={(event) => setDosagem(event.target.value)}
								placeholder="Ex.: 1 comprimido a cada 8h"
								className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] shadow-sm outline-none transition placeholder:text-[#b49da1] focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20"
							/>
						</div>
					</div>

					<div className="flex flex-col gap-2">
						<label htmlFor="observacoes" className="text-sm font-semibold text-[#514743]">
							Observações da receita
						</label>
						<textarea
							id="observacoes"
							rows="4"
							value={observacoes}
							onChange={(event) => setObservacoes(event.target.value)}
							placeholder="Inclua orientações importantes para o paciente"
							className="w-full resize-y rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] shadow-sm outline-none transition placeholder:text-[#b49da1] focus:border-[#b9827d] focus:bg-white focus:ring-2 focus:ring-[#b9827d]/20"
						/>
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
