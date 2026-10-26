"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { apiClient } from "../../../../utils/apiClient";
import toast, { Toaster } from "react-hot-toast";
import { Pencil, Trash2, ClipboardList, Stethoscope, Search, Filter, X } from "lucide-react";
import ModalConfirmacao from "../../components/modal/ModalConfirmacao";

export default function AvaliacoesPage() {
    const [avaliacoes, setAvaliacoes] = useState([]);
    const [buscaPaciente, setBuscaPaciente] = useState("");
    const [dataInicio, setDataInicio] = useState("");
    const [dataFim, setDataFim] = useState("");
    const [carregando, setCarregando] = useState(true);
    const [avaliacaoParaExcluir, setAvaliacaoParaExcluir] = useState(null);
    const [excluindo, setExcluindo] = useState(false);
    const requisicaoAtual = useRef(0);

    useEffect(() => {
        const timeout = setTimeout(() => {
            getAvaliacoes();
        }, 250);

        return () => clearTimeout(timeout);
    }, [buscaPaciente, dataInicio, dataFim]);

    async function getAvaliacoes() {
        const requisicao = ++requisicaoAtual.current;
        setCarregando(true);
        try {
            const params = new URLSearchParams();
            if (buscaPaciente.trim()) params.set("paciente", buscaPaciente.trim());
            if (dataInicio) params.set("dataInicio", dataInicio);
            if (dataFim) params.set("dataFim", dataFim);

            const query = params.toString();
            const response = await apiClient.get(`/avaliacao${query ? `?${query}` : ""}`);
            if (requisicao === requisicaoAtual.current && response) {
                setAvaliacoes(response);
            }
        } catch (error) {
            console.log("Erro ao buscar avaliações", error);
        } finally {
            if (requisicao === requisicaoAtual.current) setCarregando(false);
        }
    }

    async function confirmarExclusaoAvaliacao() {
        if (!avaliacaoParaExcluir) return;
        setExcluindo(true);
        try {
            const response = await apiClient.delete(`/avaliacao/${avaliacaoParaExcluir.ava_id}`);
            if (response?.msg) {
                await getAvaliacoes();
                toast.success(response.msg);
            }
            setAvaliacaoParaExcluir(null);
        } catch (error) {
            console.log("Erro ao deletar avaliação", error);
        } finally {
            setExcluindo(false);
        }
    }

    function formatarData(dataISO) {
        if (!dataISO) return "-";
        const data = new Date(dataISO);
        data.setMinutes(data.getMinutes() + data.getTimezoneOffset());
        return data.toLocaleDateString("pt-BR");
    }

                const temFiltroAtivo = Boolean(buscaPaciente || dataInicio || dataFim);

                function limparFiltros() {
                    setBuscaPaciente("");
                    setDataInicio("");
                    setDataFim("");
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

                            <div className="border-b border-[#eadbd7] bg-white p-5">
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
                                    <div className="lg:col-span-2">
                                        <label htmlFor="busca-paciente" className="mb-1.5 block text-xs font-semibold text-[#514743]">
                                            Paciente
                                        </label>
                                        <div className="relative flex items-center">
                                            <Search size={16} className="absolute left-3 text-[#b89555]" />
                                            <input
                                                id="busca-paciente"
                                                type="search"
                                                value={buscaPaciente}
                                                onChange={(event) => setBuscaPaciente(event.target.value)}
                                                placeholder="Buscar pelo nome do paciente..."
                                                className="h-10 w-full rounded-lg border border-[#eadbd7] bg-white py-2 pl-9 pr-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label htmlFor="data-inicio" className="mb-1.5 block text-xs font-semibold text-[#514743]">
                                            Data inicial
                                        </label>
                                        <input
                                            id="data-inicio"
                                            type="date"
                                            value={dataInicio}
                                            onChange={(event) => setDataInicio(event.target.value)}
                                            className="h-10 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="data-fim" className="mb-1.5 block text-xs font-semibold text-[#514743]">
                                            Data final
                                        </label>
                                        <input
                                            id="data-fim"
                                            type="date"
                                            value={dataFim}
                                            onChange={(event) => setDataFim(event.target.value)}
                                            className="h-10 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
                                        />
                                    </div>
                                </div>

                                {temFiltroAtivo && (
                                    <div className="mt-3 flex items-center justify-between border-t border-[#eadbd7]/60 pt-3">
                                        <span className="text-xs text-[#8b7b76]">
                                            Exibindo <strong>{avaliacoes.length}</strong> avaliação(ões)
                                        </span>
                                        <button
                                            type="button"
                                            onClick={limparFiltros}
                                            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#eadbd7] bg-white px-3 text-xs font-medium text-[#514743] transition hover:border-[#d8a6a1] hover:bg-[#fcf0ee] hover:text-[#8b5f5b]"
                                        >
                                            <X size={14} />
                                            Limpar filtros
                                        </button>
                                    </div>
                                )}
                            </div>

                <div className="overflow-x-auto">
                    {carregando ? (
                        <div className="px-5 py-14 text-center text-sm text-[#8b7b76]">
                            Carregando avaliações...
                        </div>
                    ) : !avaliacoes.length ? (
                        <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b89555]">
                                <ClipboardList size={24} strokeWidth={1.8} />
                            </div>
                            <h2 className="mt-4 text-sm font-semibold text-[#514743]">
                                {buscaPaciente || dataInicio || dataFim
                                    ? "Nenhuma avaliação encontrada para os filtros informados"
                                    : "Nenhuma avaliação registrada"}
                            </h2>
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
                                                <Link href={`/adm/avaliacao/alterar/${obj.ava_id}`} title="Alterar avaliação" className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#d8a6a1] hover:bg-[#fcf0ee]">
                                                    <Pencil size={17} />
                                                </Link>
                                                <button type="button" title="Excluir avaliação" onClick={() => setAvaliacaoParaExcluir(obj)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#e5b8b0] hover:bg-[#fcf0ee] hover:text-[#b05f58]">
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

            <ModalConfirmacao
                aberto={Boolean(avaliacaoParaExcluir)}
                titulo="Excluir Avaliação Clínica"
                descricao={
                    avaliacaoParaExcluir
                        ? `Tem certeza que deseja excluir a avaliação clínica do paciente ${avaliacaoParaExcluir.paciente_nome || ""}? Esta ação não pode ser desfeita.`
                        : ""
                }
                textoConfirmar="Excluir Avaliação"
                textoCancelar="Cancelar"
                carregando={excluindo}
                onConfirmar={confirmarExclusaoAvaliacao}
                onCancelar={() => setAvaliacaoParaExcluir(null)}
            />
        </div>
    );
}