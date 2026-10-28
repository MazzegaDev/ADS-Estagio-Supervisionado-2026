"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiClient } from "../../../../utils/apiClient";
import toast, { Toaster } from "react-hot-toast";
import { Activity, Filter, Pencil, Search, Trash2, UserPlus, Users, X } from "lucide-react";
import ModalConfirmacao from "../../components/modal/ModalConfirmacao";

export default function PacientesPage() {
    const [pacientes, setPacientes] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [buscaNome, setBuscaNome] = useState("");
    const [buscaCpf, setBuscaCpf] = useState("");
    const [pacienteParaExcluir, setPacienteParaExcluir] = useState(null);
    const [excluindo, setExcluindo] = useState(false);

    useEffect(() => {
        getPacientes();
    }, []);

    async function getPacientes() {
        setCarregando(true);
        try {
            const response = await apiClient.get("/paciente");
            if (response && Array.isArray(response)) {
                setPacientes(response);
            } else if (response) {
                setPacientes(response);
            }
        } catch (error) {
            console.log("Erro ao buscar pacientes", error);
        } finally {
            setCarregando(false);
        }
    }

    async function confirmarExclusaoPaciente() {
        if (!pacienteParaExcluir) return;
        setExcluindo(true);

        try {
            const response = await apiClient.delete(`/paciente/${pacienteParaExcluir.pac_id}`);
            if (response?.msg) {
                await getPacientes();
                toast.success(response.msg || "Paciente excluído com sucesso!");
            }
            setPacienteParaExcluir(null);
        } catch (error) {
            console.log("Erro ao deletar paciente", error);
        } finally {
            setExcluindo(false);
        }
    }

    const pacientesFiltrados = pacientes.filter((paciente) => {
        const nomeMatch = !buscaNome.trim() ||
            String(paciente.pac_nome || "").toLowerCase().includes(buscaNome.trim().toLowerCase());

        const cpfApenasDigitos = String(paciente.pac_cpf || "").replace(/\D/g, "");
        const buscaCpfApenasDigitos = buscaCpf.trim().replace(/\D/g, "");
        const cpfMatch = !buscaCpf.trim() ||
            cpfApenasDigitos.includes(buscaCpfApenasDigitos) ||
            String(paciente.pac_cpf || "").includes(buscaCpf.trim());

        return nomeMatch && cpfMatch;
    });

    const temFiltroAtivo = Boolean(buscaNome || buscaCpf);

    function limparFiltros() {
        setBuscaNome("");
        setBuscaCpf("");
    }

    return (
        <div className="w-full">
            <Toaster position="top-right" reverseOrder={false} />
            <div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">

                <div className="bg-[#f3e1de] px-5 py-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <h1 className="mt-1 text-lg font-semibold text-[#514743]">Gerenciar Pacientes</h1>
                        <Link href="/adm/pacientes/cadastrar" className="flex items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b]">
                            <UserPlus size={19} /> Cadastrar Paciente
                        </Link>
                    </div>
                </div>

                {/* Filtros */}
                <div className="border-b border-[#eadbd7] bg-white px-5 py-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:items-end">
                        <div>
                            <label htmlFor="filtro-nome-paciente" className="mb-1.5 block text-xs font-semibold text-[#514743]">
                                Nome do Paciente
                            </label>
                            <div className="relative">
                                <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8b7b76]" />
                                <input
                                    id="filtro-nome-paciente"
                                    type="search"
                                    value={buscaNome}
                                    onChange={(e) => setBuscaNome(e.target.value)}
                                    placeholder="Buscar pelo nome..."
                                    className="h-10 w-full rounded-lg border border-[#eadbd7] bg-white pl-9 pr-3 text-sm text-[#514743] outline-none transition placeholder:text-[#a89a95] focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="filtro-cpf-paciente" className="mb-1.5 block text-xs font-semibold text-[#514743]">
                                CPF
                            </label>
                            <div className="relative">
                                <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8b7b76]" />
                                <input
                                    id="filtro-cpf-paciente"
                                    type="search"
                                    value={buscaCpf}
                                    onChange={(e) => setBuscaCpf(e.target.value)}
                                    placeholder="Buscar por CPF (números ou formatado)..."
                                    className="h-10 w-full rounded-lg border border-[#eadbd7] bg-white pl-9 pr-3 text-sm text-[#514743] outline-none transition placeholder:text-[#a89a95] focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
                                />
                            </div>
                        </div>

                        {temFiltroAtivo && (
                            <div className="flex items-end">
                                <button
                                    type="button"
                                    onClick={limparFiltros}
                                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-[#eadbd7] bg-white px-3 text-sm font-medium text-[#514743] transition hover:border-[#d8a6a1] hover:bg-[#fcf0ee] hover:text-[#8b5f5b]"
                                >
                                    <X size={16} />
                                    Limpar filtros
                                </button>
                            </div>
                        )}
                    </div>

                    {temFiltroAtivo && (
                        <div className="mt-3 text-xs text-[#8b7b76]">
                            Exibindo <strong>{pacientesFiltrados.length}</strong> de <strong>{pacientes.length}</strong> pacientes
                        </div>
                    )}
                </div>

                <div className="overflow-x-auto">
                    {carregando ? (
                        <div className="px-5 py-14 text-center text-sm text-[#8b7b76]">
                            Carregando pacientes...
                        </div>
                    ) : !pacientes.length ? (
                        <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b89555]">
                                <Users size={24} strokeWidth={1.8} />
                            </div>
                            <h2 className="mt-4 text-sm font-semibold text-[#514743]">Nenhum paciente cadastrado</h2>
                        </div>
                    ) : !pacientesFiltrados.length ? (
                        <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fcf0ee] text-[#8b7b76]">
                                <Filter size={22} strokeWidth={1.8} />
                            </div>
                            <h2 className="mt-4 text-sm font-semibold text-[#514743]">
                                Nenhum paciente corresponde aos filtros
                            </h2>
                            <p className="mt-1 text-sm text-[#8b7b76]">
                                Tente alterar os termos ou limpar os filtros.
                            </p>
                        </div>
                    ) : (
                        <table className="min-w-full divide-y divide-[#eadbd7]">
                            <thead className="bg-[#fcefed]">
                                <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-[#514743]">
                                    <th className="px-5 py-3.5">ID</th>
                                    <th className="px-5 py-3.5">Nome do Paciente</th>
                                    <th className="px-5 py-3.5">CPF</th>
                                    <th className="px-5 py-3.5">Telefone</th>
                                    <th className="px-5 py-3.5 text-center">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#eadbd7]">
                                {pacientesFiltrados.map((obj) => (
                                    <tr className="bg-white text-sm transition-colors hover:bg-[#fcf0ee]" key={obj.pac_id}>
                                        <td className="px-5 py-4 text-[#8b7b76]">#{obj.pac_id}</td>
                                        <td className="px-5 py-4 font-semibold text-[#514743]">{obj.pac_nome}</td>
                                        <td className="px-5 py-4 text-[#8b7b76]">
                                            {obj.pac_cpf?.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")}
                                        </td>
                                        <td className="px-5 py-4 text-[#8b7b76]">{obj.pac_telefone || "-"}</td>
                                        <td className="px-5 py-4">
                                            <div className="flex justify-center gap-3">
                                                <Link href={`/adm/pacientes/evolucao/${obj.pac_id}`} title="Ver evolução clínica do paciente" aria-label={`Ver evolução clínica de ${obj.pac_nome}`} className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#d8a6a1] hover:bg-[#fcf0ee]">
                                                    <Activity size={17} />
                                                </Link>
                                                <Link href={`/adm/pacientes/alterar/${obj.pac_id}`} title="Alterar dados do paciente" className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#d8a6a1] hover:bg-[#fcf0ee]">
                                                    <Pencil size={17} />
                                                </Link>
                                                <button type="button" title="Excluir paciente" onClick={() => setPacienteParaExcluir(obj)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#e5b8b0] hover:bg-[#fcf0ee] hover:text-[#b05f58]">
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
                aberto={Boolean(pacienteParaExcluir)}
                titulo="Excluir Paciente"
                descricao={
                    pacienteParaExcluir
                        ? `Tem certeza que deseja excluir o paciente ${pacienteParaExcluir.pac_nome}? Esta ação removerá o registro do sistema.`
                        : ""
                }
                textoConfirmar="Excluir Paciente"
                textoCancelar="Cancelar"
                carregando={excluindo}
                onConfirmar={confirmarExclusaoPaciente}
                onCancelar={() => setPacienteParaExcluir(null)}
            />
        </div>
    );
}