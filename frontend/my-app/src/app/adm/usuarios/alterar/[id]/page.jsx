"use client";
import { use, useEffect, useState } from "react";
import FormUsuario from "../../../../components/formUsuario/FormUsuario";
import { apiClient } from "../../../../../../utils/apiClient";

export default function AlterarUsuarioPage({ params }) {
    const [usuario, setUsuario] = useState(null);
    const { id } = use(params);

    useEffect(() => {
        async function getDados() {
            try {
                const response = await apiClient.get(`/usuario/${id}`);
                if (response) setUsuario(response);
            } catch (error) {
                console.log(error);
            }
        }
        getDados();
    }, [id]);

    return usuario ? <FormUsuario usuario={usuario} /> : <p className="p-5">Carregando...</p>;
}