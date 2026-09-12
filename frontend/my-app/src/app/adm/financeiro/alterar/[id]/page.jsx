"use client";

import { use, useEffect, useState } from "react";
import FormReceitaFinanceira from "../../../../components/formReceitaFinanceira/FormReceitaFinanceira";
import { apiClient } from "../../../../../../utils/apiClient";

export default function AlterarReceitaFinanceiraPage({ params }) {
    const [receita, setReceita] = useState(null);
    const { id } = use(params);

    useEffect(() => {
        async function getReceita() {
            try {
                const response = await apiClient.get(`/receita-financeira/${id}`);
                if (response) setReceita(response);
            } catch (error) {
                console.log("Erro ao buscar receita financeira", error);
            }
        }

        getReceita();
    }, [id]);

    return receita ? <FormReceitaFinanceira receita={receita} /> : <p className="p-5">Carregando...</p>;
}