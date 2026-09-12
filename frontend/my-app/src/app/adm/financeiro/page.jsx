"use client"

import { useEffect, useState } from "react"
import { apiClient } from "../../../../utils/apiClient";
import { DollarSign, Pencil, SquarePlus, Trash2 } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import Link from "next/link";

export default function financeiroPage() {
    const [receitas, setReceitas] = useState([]);

    useEffect(() => {
        getReceitas();
    }, [])

    async function getReceitas() {
        try {
            const response = await apiClient.get("/receita-financeira");
            if (response) {
                setReceitas(response);
            }
        } catch (error) {
            console.log("Erro ao Buscar Receitas Financeiras", error);
        }
    }

    async function deletarReceita(id) {
        try {
            const response = await apiClient.delete(`/receita-financeira/${id}`);
            if (response?.msg) {
                await getReceitas();
                toast.success(response.msg);
            }
        } catch (error) {
            console.log("Erro ao deletar receita", error);
        }
    }

    return (
        <div className="w-full">
            <Toaster position="top-right" reverseOrder={false} />
            <div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">

                <div className="bg-[#fefae0] px-5 py-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <h1 className="mt-1 text-lg font-semibold text-[#514743]">Gerenciar Financeiro</h1>
                        <Link href="/adm/financeiro/cadastrar" className="flex items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b]">
                            <SquarePlus size={19} /> Lançar Receita
                        </Link>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    {!receitas.length ? (
                        <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b89555]">
                                <DollarSign size={24} strokeWidth={1.8} />
                            </div>
                            <h2 className="mt-4 text-sm font-semibold text-[#514743]">Nenhuma receita lançada</h2>
                        </div>
                    ) : (
                        <table className="min-w-full divide-y divide-[#eadbd7]">
                            <thead className="bg-[#fefae0]">
                                <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-[#514743]">
                                    <th className="px-5 py-3.5">Data</th>
                                    <th className="px-5 py-3.5">Valor</th>
                                    <th className="px-5 py-3.5">Pagamento</th>
                                    <th className="px-5 py-3.5">Atendimento ID</th>
                                    <th className="px-5 py-3.5 text-center">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#eadbd7]">
                                {receitas.map((obj) => (
                                    <tr className="bg-white text-sm transition-colors hover:bg-[#fcf0ee]" key={obj.rece_id}>
                                        <td className="px-5 py-4 text-[#8b7b76]">
                                            {new Date(obj.rece_data).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                                        </td>
                                        <td className="px-5 py-4 font-semibold text-[#8b5f5b]">
                                            R$ {Number(obj.rece_valor).toFixed(2)}
                                        </td>
                                        <td className="px-5 py-4 text-[#8b7b76]">{obj.rece_pagamento}</td>
                                        <td className="px-5 py-4 text-[#8b7b76]">#{obj.ate_id}</td>
                                        <td className="px-5 py-4">
                                            <div className="flex justify-center gap-3">
                                                <Link href={`/adm/financeiro/alterar/${obj.rece_id}`} className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#d8a6a1] hover:bg-[#fcf0ee]">
                                                    <Pencil size={17} />
                                                </Link>
                                                <button type="button" onClick={() => deletarReceita(obj.rece_id)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#e5b8b0] hover:bg-[#fcf0ee] hover:text-[#b05f58]">
                                                    <Trash2 size={17} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}