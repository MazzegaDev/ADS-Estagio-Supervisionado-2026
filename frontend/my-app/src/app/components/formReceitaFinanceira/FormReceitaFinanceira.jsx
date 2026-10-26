"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { apiClient } from "../../../../utils/apiClient";
import toast, { Toaster } from "react-hot-toast";
import { ArrowLeft, PencilOff, Save } from "lucide-react";
import Link from "next/link";

function obterDataAtualLocal() {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
}

export default function FormReceitaFinanceira({ receita }) {
    const [alterar, setAlterar] = useState(false);
    const router = useRouter();
    const searchParams = useSearchParams();
    const atendimentoParam = searchParams ? searchParams.get("atendimentoId") : null;
    const origemAtendimento = Boolean(atendimentoParam);
    const [atendimentoOrigemId, setAtendimentoOrigemId] = useState(atendimentoParam || "");

    const dataRef = useRef(null);
    const valorRef = useRef(null);
    const pagamentoRef = useRef(null);
    const atendimentoIdRef = useRef(null);

    useEffect(() => {
        if (receita) {
            // Edição de registro existente: preserva a data original da receita
            const dataFormatada = receita.rece_data ? receita.rece_data.split("T")[0] : "";
            if (dataRef.current) dataRef.current.value = dataFormatada;
            if (valorRef.current) valorRef.current.value = receita.rece_valor;
            if (pagamentoRef.current) pagamentoRef.current.value = receita.rece_pagamento;
            if (atendimentoIdRef.current) atendimentoIdRef.current.value = receita.ate_id;
            setAtendimentoOrigemId(String(receita.ate_id || ""));
            setAlterar(true);
        } else {
            // Novo cadastro: inicializa a data com a data atual local
            if (dataRef.current && !dataRef.current.value) {
                dataRef.current.value = obterDataAtualLocal();
            }
            if (atendimentoParam) {
                setAtendimentoOrigemId(String(atendimentoParam));
                if (atendimentoIdRef.current) {
                    atendimentoIdRef.current.value = atendimentoParam;
                }
            }
        }
    }, [receita, atendimentoParam]);

    function obterDados() {
        const idAtendimento = origemAtendimento
            ? Number(atendimentoOrigemId || atendimentoParam)
            : Number(atendimentoIdRef.current?.value || atendimentoOrigemId || 0);

        return {
            rece_data: dataRef.current?.value || obterDataAtualLocal(),
            rece_valor: valorRef.current ? Number(valorRef.current.value) : 0,
            rece_pagamento: pagamentoRef.current ? pagamentoRef.current.value.trim() : "",
            ate_id: idAtendimento,
        };
    }

    function validarDados(dados) {
        if (!dados.rece_data) {
            toast.error("Por favor, informe a data da receita financeira.");
            return false;
        }
        if (!dados.rece_valor || dados.rece_valor <= 0 || Number.isNaN(dados.rece_valor)) {
            toast.error("Por favor, informe um valor financeiro válido e maior que zero.");
            return false;
        }
        if (!dados.rece_pagamento) {
            toast.error("Por favor, selecione a forma de pagamento.");
            return false;
        }
        if (!dados.ate_id || dados.ate_id <= 0 || !Number.isInteger(dados.ate_id)) {
            toast.error("Por favor, vincule um atendimento válido à receita financeira.");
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
                toast.success(response.msg || "Receita financeira registrada com sucesso!");
                router.replace("/adm/financeiro");
            }
        } catch (error) {
            console.log("Erro ao cadastrar receita financeira", error);
        }
    }

    async function alterarReceita(event) {
        event.preventDefault();
        const dados = { rece_id: receita.rece_id, ...obterDados() };
        if (!validarDados(dados)) return;

        try {
            const response = await apiClient.put("/receita-financeira", dados);
            if (response) {
                toast.success(response.msg || "Receita financeira atualizada com sucesso!");
                router.replace("/adm/financeiro");
            }
        } catch (error) {
            console.log("Erro ao alterar receita financeira", error);
        }
    }

    return (
        <div className="h-full w-full p-4 sm:p-6">
            <Toaster position="top-right" reverseOrder={false} />
            <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
                <div className="flex flex-col gap-4 bg-[#fefae0] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
                    <Link
                        href="/adm/financeiro"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#d8a6a1] text-[#514743] transition hover:bg-white/40 hover:text-[#b89555] focus:outline-none focus:ring-2 focus:ring-[#c9a45c]"
                    >
                        <ArrowLeft size={20} />
                    </Link>
                    <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <h1 className="mt-1 text-xl font-semibold text-[#514743]">
                            {alterar ? "Alterar Receita Financeira" : "Lançar Receita Financeira"}
                        </h1>
                        <button
                            type="submit"
                            form="form-receita"
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] sm:w-auto"
                        >
                            {alterar ? (
                                <>
                                    <PencilOff size={18} /> Salvar alterações
                                </>
                            ) : (
                                <>
                                    <Save size={18} /> Cadastrar receita
                                </>
                            )}
                        </button>
                    </div>
                </div>

                <div className="flex flex-1 flex-col">
                    <form
                        id="form-receita"
                        className="flex flex-1 flex-col p-5 sm:p-8"
                        onSubmit={alterar ? alterarReceita : cadastrarReceita}
                    >
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-semibold text-[#514743]">Data</label>
                                <input
                                    type="date"
                                    ref={dataRef}
                                    defaultValue={!receita ? obterDataAtualLocal() : undefined}
                                    className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:bg-white"
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-semibold text-[#514743]">Valor (R$)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    ref={valorRef}
                                    placeholder="0.00"
                                    className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:bg-white"
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-semibold text-[#514743]">Forma de Pagamento</label>
                                <select
                                    ref={pagamentoRef}
                                    className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:bg-white"
                                >
                                    <option value="">Selecione...</option>
                                    <option value="PIX">PIX</option>
                                    <option value="Cartão de Crédito">Cartão de Crédito</option>
                                    <option value="Cartão de Débito">Cartão de Débito</option>
                                    <option value="Dinheiro">Dinheiro</option>
                                </select>
                            </div>

                            {!origemAtendimento ? (
                                <div className="flex flex-col gap-2">
                                    <label htmlFor="atendimento-id" className="text-sm font-semibold text-[#514743]">
                                        ID do atendimento
                                    </label>
                                    <input
                                        id="atendimento-id"
                                        type="number"
                                        min="1"
                                        step="1"
                                        ref={atendimentoIdRef}
                                        placeholder="Digite o ID do atendimento"
                                        className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:bg-white"
                                    />
                                </div>
                            ) : (
                                <div className="flex flex-col justify-center rounded-lg border border-[#c9d9ed] bg-[#edf4fc] px-4 py-3 text-sm text-[#45698d]">
                                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#45698d]/80">
                                        Atendimento Vinculado
                                    </span>
                                    <span className="font-semibold text-[#45698d]">
                                        Atendimento #{atendimentoOrigemId || atendimentoParam}
                                    </span>
                                </div>
                            )}
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}