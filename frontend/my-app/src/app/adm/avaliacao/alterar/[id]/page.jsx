"use client";

import { useEffect, useState, use } from "react";
import FormAvaliacao from "../../../../components/formAvaliacao/FormAvaliacao";
import { apiClient } from "../../../../../../utils/apiClient";

export default function AlterarAvaliacaoPage({ params }) {
    const resolvedParams = use(params);
    const [avaliacao, setAvaliacao] = useState(null);

    useEffect(() => {
        async function getDados() {
            try {
                const response = await apiClient.get(`/avaliacao/${resolvedParams.id}`);
                if (response) setAvaliacao(response);
            } catch (error) {
                console.log("Erro ao buscar dados da avaliação", error);
            }
        }
        getDados();
    }, [resolvedParams.id]);

    return avaliacao ? (
        <FormAvaliacao avaliacao={avaliacao} />
    ) : (
        <div className="flex h-full items-center justify-center p-10 text-[#8b7b76]">
            <p>Carregando dados da avaliação clínica...</p>
        </div>
    );
}