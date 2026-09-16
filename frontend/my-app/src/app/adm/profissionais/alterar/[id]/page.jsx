"use client";

import { use, useEffect, useState } from "react";
import { apiClient } from "../../../../../../utils/apiClient";
import FormProfissional from "../../../../components/formProfissional/FormProfissional";

export default function ProfissionalAlterarPage({ params }) {
	const [profissional, setProfissional] = useState(null);
	const { id } = use(params);

	useEffect(() => {
		async function carregarProfissional() {
			try {
				const response = await apiClient.get(`/profissional/${id}`);
				if (response) setProfissional(response);
			} catch (error) {
				console.log("Erro ao buscar profissional", error);
			}
		}

		carregarProfissional();
	}, [id]);

	return profissional ? (
		<FormProfissional profissional={profissional} />
	) : (
		<p className="text-black">Carregando...</p>
	);
}