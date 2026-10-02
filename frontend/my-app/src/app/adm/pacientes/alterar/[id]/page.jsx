"use client";

import { useEffect, useState, use } from "react";
import FormPaciente from "../../../../components/formPaciente/FormPaciente";
import { apiClient } from "../../../../../../utils/apiClient";

export default function AlterarPacientePage({ params }) {
    const parametros = use(params); 
    const [paciente, setPaciente] = useState(null);

    useEffect(() => {
        async function getDados() {
            try {
                const response = await apiClient.get(`/paciente/${parametros.id}`);
                if (response) setPaciente(response);
            } catch (error) {
                console.log("Erro ao buscar dados do paciente", error);
            }
        }
        getDados();
    }, [parametros.id]);

    return paciente ? (
        <FormPaciente paciente={paciente} />
    ) : (
        <div className="flex h-full items-center justify-center p-10 text-[#8b7b76]">
            <p>Carregando dados do paciente...</p>
        </div>
    );
}