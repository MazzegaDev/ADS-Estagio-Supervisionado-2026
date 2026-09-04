"use client";

import { use, useEffect, useState } from "react";
import { apiClient } from "../../../../../../utils/apiClient";
import FormServico from "../../../../components/formServico/FormServico";

export default function ServicoAlterarPage({ params }) {
	const [servico, setServico] = useState(null);
	const { id } = use(params);

	useEffect(() => {
		getServico();
	}, [id]);

	async function getServico() {
		try {
			const response = await apiClient.get(`/servico/${id}`);
			if (response) setServico(response);
		} catch (error) {
			console.log("Erro ao buscar serviço", error);
		}
	}

	return (
		<div>
			{servico == null ? (
				<p className="text-black">Carregando...</p>
			) : (
				<FormServico servico={servico} />
			)}
		</div>
	);
}
