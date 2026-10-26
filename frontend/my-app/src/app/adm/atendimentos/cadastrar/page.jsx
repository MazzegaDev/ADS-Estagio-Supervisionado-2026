import { Suspense } from "react";
import FormAtendimento from "../../../components/formAtendimento/FormAtendimento";

export default function CadastrarAtendimentoPage() {
	return (
		<Suspense fallback={<div className="p-6 text-sm text-[#8b7b76]">Carregando formulário de atendimento...</div>}>
			<FormAtendimento />
		</Suspense>
	);
}
