"use client";

import { use, useEffect, useState } from "react";
import { apiClient } from "../../../../../../utils/apiClient";
import FormTratamento from "../../../../components/formTratamento/FormTratamento";

export default function TratamentoAlterarPage({ params }) {
	const [tratamento, setTratamento] = useState(null);
	const { id } = use(params);

	useEffect(() => {
		async function carregarTratamento() {
			try {
				const response = await apiClient.get(`/tratamento/${id}`);
				if (response) {
					const tratamentos = Array.isArray(response) ? response : [response];
					const tratamentoBase = tratamentos[0];

					setTratamento({
						...tratamentoBase,
						pac_id: tratamentoBase?.tra_id?.pac_id,
						servicos: tratamentos.map((item) => ({
							...item.serv_id,
							traServ_id: item.traServ_id,
						})),
					});
				}
			} catch (error) {
				console.log("Erro ao buscar tratamento", error);
			}
		}

		carregarTratamento();
	}, [id]);

	return tratamento ? (
		<FormTratamento tratamento={tratamento} />
	) : (
		<div className="flex h-[50vh] w-full items-center justify-center">
			<p className="text-sm font-semibold text-[#514743]">Carregando tratamento...</p>
		</div>
	);
}
