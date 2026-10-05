"use client";

import { useEffect, useState, use } from "react";
import FormAgendamento from "../../../../components/formAgendamento/FormAgendamento";
import { apiClient } from "../../../../../../utils/apiClient";

export default function AlterarAgendamentoPage({ params }) {
    const resolvedParams = use(params);
    const [agendamento, setAgendamento] = useState(null);

    useEffect(() => {
        async function getDados() {
            try {
                const response = await apiClient.get(`/agendamento/${resolvedParams.id}`);
                if (response) setAgendamento(response);
            } catch (error) {
                console.log("Erro ao buscar dados do agendamento", error);
            }
        }
        getDados();
    }, [resolvedParams.id]);

    return agendamento ? (
        <FormAgendamento agendamento={agendamento} />
    ) : (
        <div className="flex h-full items-center justify-center p-10 text-[#8b7b76]">
            <p>Carregando dados do agendamento...</p>
        </div>
    );
}