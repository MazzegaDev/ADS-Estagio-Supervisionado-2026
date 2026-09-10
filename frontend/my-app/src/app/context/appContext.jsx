"use client";

import { apiClient } from "../../../utils/apiClient.js";
import { createContext, useEffect, useState } from "react";

const appContexto = createContext();

export const ContextProvider = ({ children }) => {
	const [user, setUser] = useState(null);
	const [loading, setLoading] = useState(true);

	//Recupera o contexto do usuairo
	useEffect(() => {
		recuperarContext();
	}, []);

	async function recuperarContext() {
		const response = await apiClient.get("/auth/");
		if (response) {
			setUser(response);
		}
		setLoading(false);
	}

	//retorna o contexto
	return (
		<appContexto.Provider value={{ user, setUser }}>
			{loading ? (
				<div className="flex min-h-screen items-center justify-center">
					<h1>Carregando...</h1>
				</div>
			) : (
				children
			)}
		</appContexto.Provider>
	);
};

//Exporta nosso contexto
export default appContexto;
