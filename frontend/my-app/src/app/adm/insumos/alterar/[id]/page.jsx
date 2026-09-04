"use client";

import { use, useState, useEffect } from "react";
import { apiClient } from "../../../../../../utils/apiClient.js";
import FormInsumo from "../../../../components/formInsumo/FormInsumo.jsx";

export default function insumoAlterarPage({ params }) {
	const [insumo, setInsumo] = useState(null);
	//Pegar id
	const { id } = use(params);

	//Carregar
	useEffect(() => {
		getInsumo();
	}, []);

	//buscar insumo
	async function getInsumo() {
		try {
			const response = await apiClient.get(`/insumo/${id}`);
			if (response) {
				setInsumo(response);
			}
		} catch (error) {
			console.log("Erro ao buscar insumo", error);
		}
	}

	return (
		<div>
			{insumo == null ? (
				<p className="text-black">Carregando...</p>
			) : (
				<FormInsumo insumo={insumo}></FormInsumo>
			)}
		</div>
	);
}
