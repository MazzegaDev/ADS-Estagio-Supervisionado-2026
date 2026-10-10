"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiClient } from "../../../../utils/apiClient";
import toast, { Toaster } from "react-hot-toast";
import { Pencil, Trash2, ClipboardList, Stethoscope } from "lucide-react";

export default function AvaliacoesPage() {
    const [avaliacoes, setAvaliacoes] = useState([]);

    useEffect(() => {
        getAvaliacoes();
    }, []);

    async function getAvaliacoes() {
        try {
            const response = await apiClient.get("/avaliacao");
            if (response) setAvaliacoes(response);
        } catch (error) {
            console.log("Erro ao buscar avaliações", error);
        }
    }

    async function deletarAvaliacao(id) {
        if (!window.confirm("Atenção: Tem certeza que deseja excluir esta avaliação clínica?")) return;
        try {
            const response = await apiClient.delete(`/avaliacao/${id}`);
            if (response?.msg) {
                await getAvaliacoes();
                toast.success(response.msg);
            }
        } catch (error) {
            console.log("Erro ao deletar avaliação", error);
        }
    }

    function formatarData(dataISO) {
        if (!dataISO) return "-";
        const data = new Date(dataISO);
        data.setMinutes(data.getMinutes() + data.getTimezoneOffset());
        return data.toLocaleDateString("pt-BR");
    }

    return (
        <div className="w-full">
            <Toaster position="top-right" />
            <div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">

                <div className="bg-[#f3e1de] px-5 py-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <h1 className="mt-1 text-lg font-semibold text-[#514743]">Análises e Avaliações Clínicas</h1>
                        <Link href="/adm/avaliacao/cadastrar" className="flex items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b]">
                            <Stethoscope size={19} /> Registrar Avaliação
                        </Link>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    {!avaliacoes.length ? (
                        <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b89555]">
                                <ClipboardList size={24} strokeWidth={1.8} />
                            </div>
                            <h2 className="mt-4 text-sm font-semibold text-[#514743]">Nenhuma avaliação registrada</h2>
                        </div>
                    ) : (
                        <table className="min-w-full divide-y divide-[#eadbd7]">
                            <thead className="bg-[#fcefed]">
                                <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-[#514743]">
                                    <th className="px-5 py-3.5">Data</th>
                                    <th className="px-5 py-3.5">Paciente</th>
                                    <th className="px-5 py-3.5">Queixa Principal</th>
                                    <th className="px-5 py-3.5 text-center">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#eadbd7]">
                                {avaliacoes.map((obj) => (
                                    <tr className="bg-white text-sm transition-colors hover:bg-[#fcf0ee]" key={obj.ava_id}>
                                        <td className="px-5 py-4 font-semibold text-[#514743]">{formatarData(obj.ava_dataAvaliacao)}</td>
                                        <td className="px-5 py-4 font-medium text-[#8b7b76]">{obj.paciente_nome || "Paciente Indefinido"}</td>
                                        <td className="px-5 py-4 text-[#8b7b76]">
                                            {obj.ava_queixa?.length > 40 ? obj.ava_queixa.substring(0, 40) + "..." : obj.ava_queixa}
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex justify-center gap-3">
                                                <Link href={`/adm/avaliacao/alterar/${obj.ava_id}`} className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#d8a6a1] hover:bg-[#fcf0ee]">
                                                    <Pencil size={17} />
                                                </Link>
                                                <button type="button" onClick={() => deletarAvaliacao(obj.ava_id)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#e5b8b0] hover:bg-[#fcf0ee] hover:text-[#b05f58]">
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