import { Suspense } from "react";
import FormReceitaMedica from "../../../components/formReceitaMedica/FormReceitaMedica";

export default function ReceitaMedicaCadastroPage() {
	return (
		<Suspense fallback={<div className="p-6 text-sm text-[#8b7b76]">Carregando formulário...</div>}>
			<FormReceitaMedica />
		</Suspense>
	);
}
