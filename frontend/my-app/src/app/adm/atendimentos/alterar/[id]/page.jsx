"use client";

import { Suspense, use, useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { apiClient } from "../../../../../../utils/apiClient";
import FormAtendimento from "../../../../components/formAtendimento/FormAtendimento";

export default function AlterarAtendimentoPage({ params }) {
	const { id } = use(params);
	const [atendimento, setAtendimento] = useState(null);
	const [carregando, setCarregando] = useState(true);
	const [erro, setErro] = useState(false);

	useEffect(() => {
		async function carregarAtendimento() {
			try {
				const response = await apiClient.get(`/atendimento/${id}`);
				const atendimentos = Array.isArray(response?.atendimento)
					? response.atendimento
					: [response?.atendimento].filter(Boolean);
				const atendimentoEncontrado = atendimentos.find(
					(item) => String(item.ate_id) === String(id),
				);

				if (!atendimentoEncontrado) {
					setErro(true);
					return;
				}

				setAtendimento(atendimentoEncontrado);
			} catch (error) {
				console.error(`Erro ao carregar atendimento ${id} para edição`, error);
				setErro(true);
				toast.error("Não foi possível carregar os dados do atendimento.");
			} finally {
				setCarregando(false);
			}
		}

		carregarAtendimento();
	}, [id]);

	if (carregando) {
		return (
			<p className="py-10 text-center text-sm text-[#8b7b76]">
				Carregando atendimento...
			</p>
		);
	}

	if (erro || !atendimento) {
		return (
			<div className="rounded-xl border border-[#eadbd7] bg-white px-5 py-12 text-center shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<Toaster position="top-right" reverseOrder={false} />
				<AlertCircle className="mx-auto text-[#b9827d]" size={32} strokeWidth={1.8} />
				<h1 className="mt-4 text-lg font-semibold text-[#514743]">
					Atendimento não encontrado
				</h1>
			</div>
		);
	}

	return (
		<Suspense fallback={<p className="py-10 text-center text-sm text-[#8b7b76]">Carregando formulário...</p>}>
			<FormAtendimento atendimento={atendimento} />
		</Suspense>
	);
}
