"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiClient } from "../../../../utils/apiClient"
import toast, { Toaster } from "react-hot-toast";
import { Pencil, Trash2, CalendarPlus, CalendarDays, Filter, X } from "lucide-react";

export default function AgendamentosPage() {
    const [agendamentos, setAgendamentos] = useState([]);
    const [statusFiltro, setStatusFiltro] = useState("");

    const agendamentosFiltrados = !statusFiltro
        ? agendamentos
        : agendamentos.filter((agendamento) => agendamento.age_status === statusFiltro);

    useEffect(() => {
        getAgendamentos();
    }, []);

    async function getAgendamentos() {
        try {
            const response = await apiClient.get("/agendamento");
            if (response) setAgendamentos(response);
        } catch (error) {
            console.log("Erro ao buscar agendamentos", error);
        }
    }

    async function deletarAgendamento(id) {
        if (!window.confirm("Tem certeza que deseja cancelar/excluir o agendamento?")) return;
        try {
            const response = await apiClient.delete(`/agendamento/${id}`);
            if (response?.msg) {
                await getAgendamentos();
                toast.success(response.msg);
            }
        } catch (error) {
            console.log("Erro ao deletar agendamento", error);
        }
    }

    //para corrigir aqui os horarios 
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
                        <h1 className="mt-1 text-lg font-semibold text-[#514743]">Gerenciar Agendamentos</h1>
                        <Link href="/adm/agendamentos/cadastrar" className="flex items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b]">
                            <CalendarPlus size={19} /> Novo Agendamento
                        </Link>
                    </div>
                </div>

                <div className="border-b border-[#eadbd7] bg-white px-5 py-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                            <Filter size={18} className="text-[#b89555]" />
                            <select
                                aria-label="Filtrar agendamentos por status"
                                value={statusFiltro}
                                onChange={(event) => setStatusFiltro(event.target.value)}
                                className="rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm text-[#514743] shadow-sm outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
                            >
                                <option value="">Selecione um filtro</option>
                                <option value="Agendado">Agendado</option>
                                <option value="Cancelado">Cancelado</option>
                                <option value="Finalizado">Finalizado</option>
                            </select>
                        </div>
                        {statusFiltro && (
                            <button
                                type="button"
                                onClick={() => setStatusFiltro("")}
                                className="flex items-center justify-center gap-2 rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm font-medium text-[#514743] shadow-sm transition hover:border-[#d8a6a1] hover:bg-[#fcf0ee] hover:text-[#8b5f5b]"
                            >
                                <X size={16} />
                                Limpar filtro
                            </button>
                        )}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    {!agendamentosFiltrados.length ? (
                        <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b89555]">
                                <CalendarDays size={24} strokeWidth={1.8} />
                            </div>
                            <h2 className="mt-4 text-sm font-semibold text-[#514743]">
                                {agendamentos.length
                                    ? "Nenhum agendamento encontrado para este status"
                                    : "Nenhum agendamento encontrado"}
                            </h2>
                        </div>
                    ) : (
                        <table className="min-w-full divide-y divide-[#eadbd7]">
                            <thead className="bg-[#fcefed]">
                                <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-[#514743]">
                                    <th className="px-5 py-3.5">Data</th>
                                    <th className="px-5 py-3.5">Paciente</th>
                                    <th className="px-5 py-3.5">Profissional</th>
                                    <th className="px-5 py-3.5">Status</th>
                                    <th className="px-5 py-3.5 text-center">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#eadbd7]">
                                {agendamentosFiltrados.map((obj) => (
                                    <tr className="bg-white text-sm transition-colors hover:bg-[#fcf0ee]" key={obj.age_id}>
                                        <td className="px-5 py-4 font-semibold text-[#514743]">{formatarData(obj.age_data)}</td>
                                        <td className="px-5 py-4 text-[#8b7b76]">{obj.paciente_nome}</td>
                                        <td className="px-5 py-4 text-[#8b7b76]">{obj.profissional_nome}</td>
                                        <td className="px-5 py-4">
                                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${obj.age_status === 'Agendado' ? 'bg-blue-100 text-blue-700' :
                                                    obj.age_status === 'Cancelado' ? 'bg-red-100 text-red-700' :
                                                        'bg-green-100 text-green-700'
                                                }`}>
                                                {obj.age_status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex justify-center gap-3">
                                                <Link href={`/adm/agendamentos/alterar/${obj.age_id}`} className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#d8a6a1] hover:bg-[#fcf0ee]">
                                                    <Pencil size={17} />
                                                </Link>
                                                <button type="button" onClick={() => deletarAgendamento(obj.age_id)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#e5b8b0] hover:bg-[#fcf0ee] hover:text-[#b05f58]">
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