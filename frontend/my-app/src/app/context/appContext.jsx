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
				<html>
					<body>
						<h1>Carregando...</h1>
					</body>
				</html>
			) : (
				children
			)}
		</appContexto.Provider>
	);
};

//Exporta nosso contexto
export default appContexto;
