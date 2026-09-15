"use client"

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react"
import { apiClient } from "../../../../utils/apiClient";
import toast, { Toaster } from "react-hot-toast";
import { ArrowLeft, PencilOff, Save } from "lucide-react";
import Link from "next/link";

export default function FormReceitaFinanceira({ receita }) {
    const [alterar, setAlterar] = useState(false);
    const router = useRouter();

    const dataRef = useRef(null);
    const valorRef = useRef(null);
    const pagamentoRef = useRef(null);
    const atendimentoIdRef = useRef(null);

    useEffect(() => {
        if (receita) {
            //mudando a formataçao da data para y-m-a
            const dataFormatada = receita.rece_data ? receita.rece_data.split('T')[0] : '';
            dataRef.current.value = dataFormatada;
            valorRef.current.value = receita.rece_valor;
            pagamentoRef.current.value = receita.rece_pagamento;
            atendimentoIdRef.current.value = receita.ate_id;
            setAlterar(true);
        }
    }, [receita]);

    function obterDados() {
        return {
            rece_data: dataRef.current.value,
            rece_valor: Number(valorRef.current.value),
            rece_pagamento: pagamentoRef.current.value.trim(),
            ate_id: Number(atendimentoIdRef.current.value),
        };
    }
    function validarDados(dados) {
        if (!dados.rece_data || dados.rece_valor <= 0 || !dados.rece_pagamento || !dados.ate_id) {
            toast.error("Preencha todos os campos corretamente e vincule um atendimento.");
            return false;
        }
        return true;
    }
    async function cadastrarReceita(event) {
        event.preventDefault();
        const dados = obterDados();
        if (!validarDados(dados)) return;

        try {
            const response = await apiClient.post("/receita-financeira", dados);
            if (response) {
                toast.success(response.msg || "receita Cadastrada!");
                router.replace("/adm/financeiro");
                event.target.reset();
            }
        } catch (error) {
            console.log("Erro ao cadastrar receita", error);
        }
    }
    async function alterarReceita(event) {
        event.preventDefault();
        const dados = { rece_id: receita.rece_id, ...obterDados() };
        if (!validarDados(dados)) return;

        try {
            const response = await apiClient.put("/receita-financeira", dados);
            if (response) {
                router.replace("/adm/financeiro");
                toast.success(response.msg || "Receita Atualizada!");
            }
        } catch (error) {
            console.log("Erro ao alterar Receita!", error);
        }
    }

    return (
        <div className="h-full w-full p-4 sm:p-6">
            <Toaster position="top-right" reverseOrder={false} />
            <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">

                <div className="flex flex-col gap-4 bg-[#fefae0] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
                    <Link href="/adm/financeiro" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#d8a6a1] text-[#514743] transition hover:bg-white/40 hover:text-[#b89555] focus:outline-none focus:ring-2 focus:ring-[#c9a45c]">
                        <ArrowLeft size={20} />
                    </Link>
                    <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <h1 className="mt-1 text-xl font-semibold text-[#514743]">
                            {alterar ? "Alterar Receita" : "Lançar Receita"}
                        </h1>
                        <button type="submit" form="form-receita" className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] sm:w-auto">
                            {alterar ? <><PencilOff size={18} /> Alterar</> : <><Save size={18} /> Cadastrar</>}
                        </button>
                    </div>
                </div>

                <div className="flex flex-1 flex-col">
                    <form id="form-receita" className="flex flex-1 flex-col p-5 sm:p-8" onSubmit={alterar ? alterarReceita : cadastrarReceita}>
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-semibold text-[#514743]">Data</label>
                                <input type="date" ref={dataRef} className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]" />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-semibold text-[#514743]">Valor (R$)</label>
                                <input type="number" step="0.01" min="0.01" ref={valorRef} placeholder="0.00" className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]" />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-semibold text-[#514743]">Forma de Pagamento</label>
                                <select ref={pagamentoRef} className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]">
                                    <option value="">Selecione...</option>
                                    <option value="PIX">PIX</option>
                                    <option value="Cartão de Crédito">Cartão de Crédito</option>
                                    <option value="Cartão de Débito">Cartão de Débito</option>
                                    <option value="Dinheiro">Dinheiro</option>
                                </select>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label htmlFor="atendimento-id" className="text-sm font-semibold text-[#514743]">ID do atendimento</label>
                                <input id="atendimento-id" type="number" min="1" step="1" ref={atendimentoIdRef} placeholder="Digite o ID do atendimento" className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]" />
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}