"use client";

import { Suspense } from "react";
import FormAvaliacao from "../../../components/formAvaliacao/FormAvaliacao";

export default function CadastrarAvaliacaoPage() {
	return (
		<Suspense fallback={<div className="p-6 text-sm text-[#8b7b76]">Carregando formulário de avaliação...</div>}>
			<FormAvaliacao />
		</Suspense>
	);
}