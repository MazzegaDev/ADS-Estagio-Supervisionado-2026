"use client";

import { use } from "react";
import FormReceitaMedica from "../../../../components/formReceitaMedica/FormReceitaMedica";

export default function AlterarReceitaMedicaPage({ params }) {
	const { id } = use(params);

	return <FormReceitaMedica receitaId={id} />;
}
