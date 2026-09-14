"use client";

import { use, useEffect, useState } from "react";
import { apiClient } from "../../../../../../utils/apiClient";
import FormMedicamento from "../../../../components/formMedicamento/FormMedicamento";

export default function MedicamentoAlterarPage({ params }) {
	const [medicamento, setMedicamento] = useState(null);
	const { id } = use(params);

	useEffect(() => {
		async function carregarMedicamento() {
			try {
				const response = await apiClient.get(`/medicamento/${id}`);
				if (response) setMedicamento(response);
			} catch (error) {
				console.log("Erro ao buscar medicamento", error);
			}
		}

		carregarMedicamento();
	}, [id]);

	return medicamento ? (
		<FormMedicamento medicamento={medicamento} />
	) : (
		<p className="text-black">Carregando...</p>
	);
}
