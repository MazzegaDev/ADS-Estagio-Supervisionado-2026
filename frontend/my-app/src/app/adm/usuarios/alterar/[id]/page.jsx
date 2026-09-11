"use client";

import { use, useEffect, useState } from "react";
import { apiClient } from "../../../../../../utils/apiClient";
import FormUsuario from "../../../../components/formUsuario/FormUsuario";

export default function UsuarioAlterarPage({ params }) {
	const [usuario, setUsuario] = useState(null);
	const { id } = use(params);

	useEffect(() => {
		getUsuario();
	}, [id]);

	async function getUsuario() {
		try {
			const response = await apiClient.get(`/usuario/${id}`);
			if (response) {
				setUsuario(response);
			}
		} catch (error) {
			console.log("Erro ao buscar usuário", error);
		}
	}

	return (
		<div>
			{usuario == null ? (
				<p className="text-black">Carregando...</p>
			) : (
				<FormUsuario usuario={usuario} />
			)}
		</div>
	);
}
