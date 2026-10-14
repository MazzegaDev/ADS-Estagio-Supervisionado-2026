"use client";

import Link from "next/link";
import { ArrowLeft, Save, PencilOff } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast, Toaster } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";

export default function FormAgendamento({ agendamento }) {
    const [alterar, setAlterar] = useState(false);
    const router = useRouter();

    const [pacientes, setPacientes] = useState([]);
    const [profissionais, setProfissionais] = useState([]);
    const [servicos, setServicos] = useState([]);
    const [servicosSelecionados, setServicosSelecionados] = useState([]);

    const pacienteRef = useRef(null);
    const profissionalRef = useRef(null);
    const dataRef = useRef(null);
    const observacoesRef = useRef(null);
    const statusRef = useRef(null);
    const tipoAgendamentoRef = useRef(null); // Novo Ref para a demanda do professor

    const hoje = new Date().toISOString().split('T')[0]; // n permite datas passadas

    useEffect(() => {
        carregarDependencias();
    }, []);

    useEffect(() => {
        if (agendamento && pacientes.length > 0 && profissionais.length > 0) {
            pacienteRef.current.value = agendamento.age_id_paciente;
            profissionalRef.current.value = agendamento.age_id_profissional;
            observacoesRef.current.value = agendamento.age_observacao || "";

            if (statusRef.current) statusRef.current.value = agendamento.age_status || "Agendado";
            if (tipoAgendamentoRef.current) tipoAgendamentoRef.current.value = agendamento.age_tipo_agendamento || "Execução de Serviço";

            if (agendamento.age_data) {
                dataRef.current.value = agendamento.age_data.split('T')[0];
            }

            if (agendamento.age_servicos) {
                setServicosSelecionados(agendamento.age_servicos);
            }

            setAlterar(true);
        }
    }, [agendamento, pacientes, profissionais]);

    async function carregarDependencias() {
        try {
            // aqui lee pega o dado das 3 rotas para preencher o form
            const [resPacientes, resProfissionais, resServicos] = await Promise.all([
                apiClient.get("/paciente"),
                apiClient.get("/profissional"),
                apiClient.get("/servico")
            ]);

            if (resPacientes) setPacientes(resPacientes);
            if (resProfissionais) setProfissionais(resProfissionais);
            if (resServicos) setServicos(resServicos);
        } catch (error) {
            toast.error("Erro ao carregar os dados para o formulário.");
            console.log(error);
        }
    }

    function ServicosSelect(id) {
        setServicosSelecionados(prev =>
            prev.includes(id) ? prev.filter(servicoId => servicoId !== id) : [...prev, id]
        );
    }

    function obterDados() {
        return {
            age_id_paciente: parseInt(pacienteRef.current.value),
            age_id_profissional: parseInt(profissionalRef.current.value),
            age_data: dataRef.current.value,
            age_observacao: observacoesRef.current.value.trim(),
            age_tipo_agendamento: tipoAgendamentoRef.current.value,
            age_status: statusRef.current ? statusRef.current.value : "Agendado",
            age_servicos: servicosSelecionados
        };
    }

    function validarDados(dados) {
        if (!dados.age_id_paciente || !dados.age_id_profissional || !dados.age_data) {
            toast.error("Paciente, Profissional e Data são obrigatórios.");
            return false;
        }
        if (dados.age_servicos.length === 0) {
            toast.error("Selecione ao menos um serviço para o agendamento.");
            return false;
        }
        if (dados.age_data < hoje && !alterar) {
            toast.error("Não é possível realizar novos agendamentos em datas passadas.");
            return false;
        }
        return true;
    }

    async function salvarAgendamento(event) {
        event.preventDefault();
        const dados = obterDados();
        if (!validarDados(dados)) return;

        try {
            if (alterar) {
                dados.age_id = agendamento.age_id;
                await apiClient.put("/agendamento", dados);
                toast.success("Agendamento atualizado!");
            } else {
                await apiClient.post("/agendamento", dados);
                toast.success("Agendamento realizado!");
            }
            router.push("/adm/agendamentos");
        } catch (error) {
            console.log("Erro ao salvar agendamento", error);
        }
    }

    return (
        <div className="h-full w-full p-4 sm:p-6">
            <Toaster position="top-right" />
            <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">

                <div className="flex flex-col gap-4 bg-[#fefae0] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
                    <Link href="/adm/agendamentos" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#d8a6a1] text-[#514743] transition hover:bg-white/40 hover:text-[#b89555]">
                        <ArrowLeft size={20} />
                    </Link>
                    <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <h1 className="mt-1 text-xl font-semibold text-[#514743]">
                            {alterar ? "Alterar Agendamento" : "Novo Agendamento"}
                        </h1>
                        <button type="submit" form="form-agendamento" className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b] sm:w-auto">
                            {alterar ? <><PencilOff size={18} /> Alterar</> : <><Save size={18} /> Cadastrar</>}
                        </button>
                    </div>
                </div>

                <div className="flex flex-1 flex-col">
                    <form id="form-agendamento" className="flex flex-1 flex-col p-5 sm:p-8" onSubmit={salvarAgendamento}>
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">

                            <div className="flex flex-col gap-2 lg:col-span-1">
                                <label className="text-sm font-semibold text-[#514743]">Paciente *</label>
                                <select ref={pacienteRef} defaultValue="" className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]">
                                    <option value="" disabled>Selecione um paciente...</option>
                                    {pacientes.map(p => <option key={p.pac_id || p.id} value={p.pac_id || p.id}>{p.pac_nome || p.nome}</option>)}
                                </select>
                            </div>

                            <div className="flex flex-col gap-2 lg:col-span-1">
                                <label className="text-sm font-semibold text-[#514743]">Profissional *</label>
                                <select ref={profissionalRef} defaultValue="" className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]">
                                    <option value="" disabled>Selecione um profissional...</option>
                                    {profissionais.map(p => (
                                        <option key={p.pro_id || p.prf_id || p.id} value={p.pro_id || p.prf_id || p.id}>
                                            {p.pro_nome || p.prf_nome || p.nome}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex flex-col gap-2 lg:col-span-1">
                                <label className="text-sm font-semibold text-[#514743]">Data do Agendamento *</label>
                                <input type="date" ref={dataRef} min={!alterar ? hoje : undefined} className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]" />
                            </div>

                            <div className="flex flex-col gap-2 lg:col-span-1">
                                <label className="text-sm font-semibold text-[#514743]">Objetivo do Agendamento *</label>
                                <select ref={tipoAgendamentoRef} defaultValue="Execução de Serviço" className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]">
                                    <option value="Execução de Serviço">Execução de Serviço</option>
                                    <option value="Avaliação Clínica">Avaliação Clínica</option>
                                </select>
                            </div>

                            <div className="flex flex-col gap-3 md:col-span-2 lg:col-span-2">
                                <label className="text-sm font-semibold text-[#514743]">Serviços (Selecione um ou mais) *</label>
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-lg border border-[#eadbd7] p-4">
                                    {servicos.length === 0 ? (
                                        <p className="text-xs text-[#8b7b76]">Carregando serviços...</p>
                                    ) : (
                                        servicos.map(servico => (
                                            <label key={servico.serv_id} className="flex items-center gap-2 cursor-pointer text-sm text-[#514743]">
                                                <input
                                                    type="checkbox"
                                                    checked={servicosSelecionados.includes(servico.serv_id)}
                                                    onChange={() => ServicosSelect(servico.serv_id)}
                                                    className="h-4 w-4 rounded border-[#eadbd7] text-[#b9827d] focus:ring-[#d8a6a1]"
                                                />
                                                {servico.serv_nome}
                                            </label>
                                        ))
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-col gap-2 md:col-span-2 lg:col-span-3">
                                <label className="text-sm font-semibold text-[#514743]">Observações</label>
                                <textarea ref={observacoesRef} rows="3" placeholder="Detalhes adicionais do agendamento..." className="w-full resize-none rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]"></textarea>
                            </div>

                            {alterar && (
                                <div className="flex flex-col gap-2 lg:col-span-1">
                                    <label className="text-sm font-semibold text-[#514743]">Status do Agendamento</label>
                                    <select ref={statusRef} className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]">
                                        <option value="Agendado">Agendado</option>
                                        <option value="Cancelado">Cancelado</option>
                                        <option value="Finalizado">Finalizado</option>
                                        <option value="Faltou">Faltou</option>
                                    </select>
                                </div>
                            )}

                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}