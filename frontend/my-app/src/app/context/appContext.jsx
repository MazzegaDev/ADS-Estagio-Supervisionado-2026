"use client";

import { apiClient } from "../../../utils/apiClient.js";
import { createContext, useEffect, useState } from "react";

const appContexto = createContext();

export function ehAdministrador(user) {
	const perfil = user?.usu_perfil || user?.usu_id?.usu_perfil;
	return typeof perfil === "string" && perfil.trim().toUpperCase() === "ADM";
}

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

	async function logout() {
		try {
			await apiClient.post("/auth/logout");
		} catch (error) {
			console.error("Erro ao encerrar sessão:", error);
		} finally {
			setUser(null);
			if (typeof window !== "undefined") {
				window.location.href = "/";
			}
		}
	}

	//retorna o contexto
	return (
		<appContexto.Provider value={{ user, setUser, logout }}>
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
