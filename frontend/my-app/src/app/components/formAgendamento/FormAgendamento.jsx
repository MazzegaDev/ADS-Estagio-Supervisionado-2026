"use client";

import Link from "next/link";
import { ArrowLeft, Save, PencilOff, Sparkles, PlusCircle, CheckCircle2, AlertCircle, Info, X, Calendar, User, Stethoscope } from "lucide-react";
import { useRef, useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast, Toaster } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";
import FormTratamento from "../formTratamento/FormTratamento";

export default function FormAgendamento({ agendamento, modalMode = false, onClose, onSaved }) {
    const [alterar, setAlterar] = useState(false);
    const router = useRouter();
    const formId = modalMode ? "form-agendamento-remarcacao" : "form-agendamento";

    const [pacientes, setPacientes] = useState([]);
    const [profissionais, setProfissionais] = useState([]);
    const [servicos, setServicos] = useState([]);

    // Estados de Tratamento
    const [pacienteIdSelecionado, setPacienteIdSelecionado] = useState("");
    const [tratamentosDoPaciente, setTratamentosDoPaciente] = useState([]);
    const [carregandoTratamentos, setCarregandoTratamentos] = useState(false);
    const [tratamentoSelecionadoId, setTratamentoSelecionadoId] = useState("");
    const [detalhesTratamento, setDetalhesTratamento] = useState(null);
    const [carregandoDetalhes, setCarregandoDetalhes] = useState(false);
    const [modalNovoTratamentoAberto, setModalNovoTratamentoAberto] = useState(false);

    // Serviços selecionados (herdado do tratamento ou avulso)
    const [servicosSelecionados, setServicosSelecionados] = useState([]);
    const [mostrarServicosAvulsos, setMostrarServicosAvulsos] = useState(false);
    const [tipoAgendamento, setTipoAgendamento] = useState("Execução de Serviço");

    const pacienteRef = useRef(null);
    const profissionalRef = useRef(null);
    const dataRef = useRef(null);
    const horaRef = useRef(null);
    const observacoesRef = useRef(null);
    const statusRef = useRef(null);

    const hoje = new Date().toISOString().split("T")[0];

    useEffect(() => {
        carregarDependencias();
    }, []);

    async function carregarDependencias() {
        try {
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

    // Carregar tratamentos de um paciente específico
    const buscarTratamentosDoPaciente = useCallback(async (pacId) => {
        if (!pacId) {
            setTratamentosDoPaciente([]);
            return [];
        }
        setCarregandoTratamentos(true);
        try {
            const res = await apiClient.get(`/tratamento?pacienteId=${encodeURIComponent(pacId)}`);
            const lista = Array.isArray(res) ? res : [];
            setTratamentosDoPaciente(lista);
            return lista;
        } catch (error) {
            console.error("Erro ao carregar tratamentos do paciente", error);
            toast.error("Não foi possível carregar os tratamentos do paciente.");
            return [];
        } finally {
            setCarregandoTratamentos(false);
        }
    }, []);

    // Carregar detalhes completos (com serviços) do tratamento selecionado
    const selecionarTratamento = useCallback(async (traId) => {
        if (!traId) {
            setTratamentoSelecionadoId("");
            setDetalhesTratamento(null);
            setServicosSelecionados([]);
            return;
        }

        setTratamentoSelecionadoId(String(traId));
        setCarregandoDetalhes(true);

        try {
            const res = await apiClient.get(`/tratamento/${traId}`);
            if (res && res.tratamento) {
                setDetalhesTratamento(res);
                const idsServicos = (res.itens || []).map((item) =>
                    item.serv_id?.serv_id ? item.serv_id.serv_id : item.serv_id
                );
                setServicosSelecionados(idsServicos);
                setMostrarServicosAvulsos(false);
            }
        } catch (error) {
            console.error("Erro ao carregar detalhes do tratamento", error);
            toast.error("Não foi possível carregar os serviços do tratamento.");
        } finally {
            setCarregandoDetalhes(false);
        }
    }, []);

    // Preenchimento em caso de edição
    useEffect(() => {
        if (agendamento && pacientes.length > 0 && profissionais.length > 0) {
            if (pacienteRef.current && agendamento.age_id_paciente) {
                pacienteRef.current.value = agendamento.age_id_paciente;
            }
            setPacienteIdSelecionado(agendamento.age_id_paciente ? String(agendamento.age_id_paciente) : "");

            if (profissionalRef.current) profissionalRef.current.value = agendamento.age_id_profissional;
            if (observacoesRef.current) observacoesRef.current.value = agendamento.age_observacao || "";

            if (statusRef.current) statusRef.current.value = agendamento.age_status || "Agendado";
            const tipo = agendamento.age_tipo_agendamento || "Execução de Serviço";
            setTipoAgendamento(tipo);

            if (agendamento.age_data && dataRef.current) {
                dataRef.current.value = agendamento.age_data.split("T")[0];
            }
            if (horaRef.current) {
                horaRef.current.value = agendamento.age_hora?.slice(0, 5) || "08:00";
            }

            // Buscar tratamentos do paciente e vincular se existir
            buscarTratamentosDoPaciente(agendamento.age_id_paciente).then(() => {
                if (agendamento.age_id_tratamento) {
                    selecionarTratamento(agendamento.age_id_tratamento);
                } else if (agendamento.age_servicos && agendamento.age_servicos.length > 0) {
                    setServicosSelecionados(agendamento.age_servicos);
                    setMostrarServicosAvulsos(true);
                }
            });

            setAlterar(true);
        }
    }, [agendamento, pacientes, profissionais, buscarTratamentosDoPaciente, selecionarTratamento]);

    // Manipular alteração de paciente
    function handlePacienteChange(event) {
        const novoId = event.target.value;
        setPacienteIdSelecionado(novoId);
        setTratamentoSelecionadoId("");
        setDetalhesTratamento(null);
        setServicosSelecionados([]);
        setMostrarServicosAvulsos(false);

        if (novoId) {
            buscarTratamentosDoPaciente(novoId);
        } else {
            setTratamentosDoPaciente([]);
        }
    }

    // Callback quando um novo tratamento é criado com sucesso pelo modal
    async function handleNovoTratamentoCriado(novoTratamentoId) {
        setModalNovoTratamentoAberto(false);
        toast.success("Tratamento criado e vinculado ao agendamento!");

        if (pacienteIdSelecionado) {
            await buscarTratamentosDoPaciente(pacienteIdSelecionado);
            if (novoTratamentoId) {
                await selecionarTratamento(novoTratamentoId);
            }
        }
    }

    // Alternar seleção manual de serviço avulso
    function handleServicoAvulsoToggle(id) {
        setServicosSelecionados((prev) =>
            prev.includes(id) ? prev.filter((sId) => sId !== id) : [...prev, id]
        );
    }

    function obterDados() {
        return {
            age_id_paciente: parseInt(pacienteRef.current.value, 10),
            age_id_profissional: parseInt(profissionalRef.current.value),
            age_data: dataRef.current.value,
            age_hora: horaRef.current.value,
            age_observacao: observacoesRef.current.value.trim(),
            age_tipo_agendamento: tipoAgendamento,
            age_status: statusRef.current ? statusRef.current.value : "Agendado",
            age_id_tratamento: tratamentoSelecionadoId ? parseInt(tratamentoSelecionadoId) : null,
            age_servicos: servicosSelecionados
        };
    }

    function validarDados(dados) {
        if (
            !dados.age_id_paciente
            || !dados.age_id_profissional
            || !dados.age_data
            || !dados.age_hora
        ) {
            toast.error("Paciente, Profissional, Data e Horário são obrigatórios.");
            return false;
        }

        if (dados.age_tipo_agendamento === "Execução de Serviço") {
            if (!dados.age_id_tratamento && dados.age_servicos.length === 0) {
                toast.error("Vincule um plano de tratamento ou selecione ao menos um serviço para a execução.");
                return false;
            }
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
                await apiClient.put("/agendamento", dados, { throwHttpErrors: true });
                toast.success("Agendamento atualizado com sucesso!");
            } else {
                await apiClient.post("/agendamento", dados, { throwHttpErrors: true });
                toast.success("Agendamento cadastrado com sucesso!");
            }
            if (onSaved) {
                await onSaved();
            } else {
                router.push("/adm/agendamentos");
            }
        } catch (error) {
            console.log("Erro ao salvar agendamento", error);
            toast.error(error?.response?.data?.msg || error?.message || "Não foi possível salvar o agendamento.");
        }
    }

    return (
        <div className={modalMode ? "fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3 sm:p-6" : "h-full w-full p-4 sm:p-6"}>
            {!modalMode && <Toaster position="top-right" />}

            <div className={`flex w-full flex-col overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)] ${modalMode ? "relative z-10 max-h-[95vh] max-w-5xl" : "h-full"}`}>

                {/* Cabeçalho */}
                <div className="flex flex-col gap-4 bg-[#fefae0] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
                    {modalMode ? (
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Fechar edição"
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#d8a6a1] text-[#514743] transition hover:bg-white/40 hover:text-[#b89555]"
                        >
                            <X size={20} />
                        </button>
                    ) : (
                        <Link
                            href="/adm/agendamentos"
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#d8a6a1] text-[#514743] transition hover:bg-white/40 hover:text-[#b89555]"
                        >
                            <ArrowLeft size={20} />
                        </Link>
                    )}
                    <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h1 className="mt-1 text-xl font-semibold text-[#514743]">
                                {alterar ? "Alterar Agendamento" : "Novo Agendamento"}
                            </h1>
                            <p className="text-xs text-[#8b7b76]">
                                Agende consultas ou sessões vinculando os planos de tratamento do paciente.
                            </p>
                        </div>
                        <button
                            type="submit"
                            form={formId}
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b] sm:w-auto"
                        >
                            {alterar ? (
                                <><PencilOff size={18} /> Salvar Alterações</>
                            ) : (
                                <><Save size={18} /> Concluir Agendamento</>
                            )}
                        </button>
                    </div>
                </div>

                {/* Formulário Principal */}
                <div className="flex flex-1 flex-col overflow-y-auto">
                    <form id={formId} className="flex flex-1 flex-col p-5 sm:p-8" onSubmit={salvarAgendamento}>
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">

                            {/* Paciente */}
                            <div className="flex flex-col gap-2 lg:col-span-1">
                                <label className="flex items-center gap-1.5 text-sm font-semibold text-[#514743]">
                                    <User size={16} className="text-[#b9827d]" /> Paciente *
                                </label>
                                <select
                                    ref={pacienteRef}
                                    defaultValue=""
                                    onChange={handlePacienteChange}
                                    required
                                    className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d]"
                                >
                                    <option value="" disabled>Selecione um paciente...</option>
                                    {pacientes.map((p) => (
                                        <option key={p.pac_id || p.id} value={p.pac_id || p.id}>
                                            {p.pac_nome || p.nome}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Profissional */}
                            <div className="flex flex-col gap-2 lg:col-span-1">
                                <label className="flex items-center gap-1.5 text-sm font-semibold text-[#514743]">
                                    <Stethoscope size={16} className="text-[#b9827d]" /> Profissional *
                                </label>
                                <select
                                    ref={profissionalRef}
                                    defaultValue=""
                                    className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d]"
                                >
                                    <option value="" disabled>Selecione um profissional...</option>
                                    {profissionais.map((p) => (
                                        <option key={p.pro_id || p.prf_id || p.id} value={p.pro_id || p.prf_id || p.id}>
                                            {p.pro_nome || p.prf_nome || p.nome}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Data do Agendamento */}
                            <div className="flex flex-col gap-2 lg:col-span-1">
                                <label className="flex items-center gap-1.5 text-sm font-semibold text-[#514743]">
                                    <Calendar size={16} className="text-[#b9827d]" /> Data do Agendamento *
                                </label>
                                <input
                                    type="date"
                                    ref={dataRef}
                                    min={!alterar ? hoje : undefined}
                                    className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d]"
                                    required
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="flex items-center gap-1.5 text-sm font-semibold text-[#514743]">
                                    <Calendar size={16} className="text-[#b9827d]" /> Horário *
                                </label>
                                <input
                                    type="time"
                                    ref={horaRef}
                                    className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d]"
                                    required
                                />
                            </div>

                            {/* Objetivo do Agendamento */}
                            <div className="flex flex-col gap-2 lg:col-span-1">
                                <label className="text-sm font-semibold text-[#514743]">Objetivo do Agendamento *</label>
                                <select
                                    value={tipoAgendamento}
                                    onChange={(e) => setTipoAgendamento(e.target.value)}
                                    className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d]"
                                >
                                    <option value="Execução de Serviço">Execução de Serviço (Tratamento)</option>
                                    <option value="Avaliação Clínica">Avaliação Clínica</option>
                                </select>
                            </div>

                            {/* Status (Modo de Alteração) */}
                            {alterar && (
                                <div className="flex flex-col gap-2 lg:col-span-1">
                                    <label className="text-sm font-semibold text-[#514743]">Status do Agendamento</label>
                                    <select
                                        ref={statusRef}
                                        className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d]"
                                    >
                                        <option value="Agendado">Agendado</option>
                                        <option value="Cancelado">Cancelado</option>
                                        <option value="Finalizado">Finalizado</option>
                                        <option value="Faltou">Faltou</option>
                                    </select>
                                </div>
                            )}

                            {/* SEÇÃO PRINCIPAL: TRATAMENTO VINCULADO */}
                            <div className="flex flex-col gap-3 md:col-span-2 lg:col-span-3 rounded-xl border border-[#eadbd7] bg-[#fffbf9] p-5 shadow-xs">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#eadbd7] pb-3">
                                    <div className="flex items-center gap-2">
                                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f3e1de] text-[#b9827d]">
                                            <Sparkles size={18} />
                                        </div>
                                        <div>
                                            <h2 className="text-sm font-bold text-[#514743]">
                                                Plano de Tratamento
                                            </h2>
                                            <p className="text-xs text-[#8b7b76]">
                                                Vincule o plano de tratamento do paciente para herdar os procedimentos e valores sem retrabalho.
                                            </p>
                                        </div>
                                    </div>

                                    {/* Botão de Criação de Novo Tratamento */}
                                    <button
                                        type="button"
                                        disabled={!pacienteIdSelecionado}
                                        onClick={() => setModalNovoTratamentoAberto(true)}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#d8a6a1] bg-white px-3.5 py-2 text-xs font-semibold text-[#8b5f5b] shadow-xs transition hover:bg-[#fcf0ee] hover:text-[#514743] disabled:cursor-not-allowed disabled:opacity-40"
                                        title={!pacienteIdSelecionado ? "Selecione um paciente para criar um tratamento" : "Criar novo plano de tratamento para este paciente"}
                                    >
                                        <PlusCircle size={15} className="text-[#b9827d]" />
                                        Novo Tratamento
                                    </button>
                                </div>

                                {/* Caso o objetivo seja Avaliação Clínica */}
                                {tipoAgendamento === "Avaliação Clínica" && (
                                    <div className="flex items-start gap-2.5 rounded-lg border border-[#eed6a5] bg-[#fffaf0] p-3 text-xs text-[#825c1d]">
                                        <Info size={16} className="shrink-0 mt-0.5 text-[#b89555]" />
                                        <div>
                                            <strong>Avaliação Clínica:</strong> O objetivo deste agendamento é diagnosticar o paciente e avaliar as necessidades clínicas. O vínculo com um tratamento é <em>opcional</em> e poderá ser formalizado após a definição do diagnóstico.
                                        </div>
                                    </div>
                                )}

                                {/* Se nenhum paciente foi selecionado */}
                                {!pacienteIdSelecionado ? (
                                    <div className="rounded-lg border border-dashed border-[#eadbd7] bg-white/60 p-4 text-center text-xs text-[#8b7b76]">
                                        Selecione um <strong>Paciente</strong> no campo acima para visualizar os tratamentos disponíveis ou criar um novo plano.
                                    </div>
                                ) : carregandoTratamentos ? (
                                    <div className="flex items-center justify-center p-4 text-xs text-[#8b7b76]">
                                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#b9827d] border-t-transparent mr-2" />
                                        Carregando planos de tratamento do paciente...
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-3">
                                        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                                            <div className="flex-1">
                                                <select
                                                    value={tratamentoSelecionadoId}
                                                    onChange={(e) => selecionarTratamento(e.target.value)}
                                                    className="w-full rounded-lg border border-[#eadbd7] bg-white px-4 py-2.5 text-sm text-[#514743] outline-none transition focus:border-[#b9827d]"
                                                >
                                                    <option value="">
                                                        {tratamentosDoPaciente.length > 0
                                                            ? "Selecione um tratamento do paciente..."
                                                            : "Nenhum tratamento cadastrado para este paciente"}
                                                    </option>
                                                    {tratamentosDoPaciente.map((t) => (
                                                        <option key={t.tra_id} value={t.tra_id}>
                                                            {t.tra_nome} · ({t.tra_quantidadeSessoes} sessões - R$ {Number(t.tra_valorTotal).toFixed(2).replace(".", ",")})
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            {tratamentoSelecionadoId && (
                                                <button
                                                    type="button"
                                                    onClick={() => selecionarTratamento("")}
                                                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-xs font-semibold text-[#8b5f5b] hover:bg-[#fcf0ee]"
                                                >
                                                    <X size={14} /> Desvincular
                                                </button>
                                            )}
                                        </div>

                                        {/* Alerta se o paciente não possui tratamentos */}
                                        {tratamentosDoPaciente.length === 0 && (
                                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-lg border border-[#eadbd7] bg-[#fcf0ee] p-3 text-xs text-[#514743]">
                                                <div className="flex items-center gap-2">
                                                    <AlertCircle size={16} className="text-[#b9827d]" />
                                                    <span>Este paciente ainda não possui nenhum tratamento cadastrado.</span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => setModalNovoTratamentoAberto(true)}
                                                    className="inline-flex items-center gap-1 font-semibold text-[#b9827d] hover:underline"
                                                >
                                                    Cadastrar plano agora &rarr;
                                                </button>
                                            </div>
                                        )}

                                        {/* Card Detalhado do Tratamento Selecionado */}
                                        {carregandoDetalhes ? (
                                            <div className="flex items-center justify-center p-6 text-xs text-[#8b7b76]">
                                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#b9827d] border-t-transparent mr-2" />
                                                Carregando serviços e valores do tratamento...
                                            </div>
                                        ) : detalhesTratamento ? (
                                            <div className="rounded-xl border border-[#d8a6a1]/60 bg-white p-4 shadow-xs">
                                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#eadbd7] pb-3">
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <h3 className="text-sm font-bold text-[#514743]">
                                                                {detalhesTratamento.tratamento.tra_nome}
                                                            </h3>
                                                            <span className="inline-flex items-center rounded-full bg-[#f3e1de] px-2.5 py-0.5 text-[11px] font-semibold text-[#8b5f5b]">
                                                                {detalhesTratamento.tratamento.tra_quantidadeSessoes} sessões planejadas
                                                            </span>
                                                        </div>
                                                        <p className="mt-1 text-xs text-[#8b7b76]">
                                                            Tratamento clínico com procedimentos integrados
                                                        </p>
                                                    </div>
                                                    <div className="text-right">
                                                        <span className="text-[11px] text-[#8b7b76] block">Valor Total do Plano</span>
                                                        <span className="text-base font-bold text-[#b9827d]">
                                                            R$ {Number(detalhesTratamento.tratamento.tra_valorTotal).toFixed(2).replace(".", ",")}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Lista dos Serviços Inclusos */}
                                                <div className="mt-3">
                                                    <label className="text-xs font-semibold text-[#514743] block mb-2">
                                                        Serviços e Valores Inclusos no Agendamento:
                                                    </label>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                                                        {(detalhesTratamento.itens || []).map((item, idx) => (
                                                            <div
                                                                key={item.traServ_id || idx}
                                                                className="flex items-center justify-between rounded-lg border border-[#eadbd7] bg-[#fcf0ee]/60 px-3 py-2 text-xs"
                                                            >
                                                                <div className="flex items-center gap-2">
                                                                    <CheckCircle2 size={14} className="text-[#b9827d]" />
                                                                    <span className="font-medium text-[#514743]">
                                                                        {item.serv_id?.serv_nome || item.serv_nome || "Serviço"}
                                                                    </span>
                                                                </div>
                                                                <span className="font-semibold text-[#8b5f5b]">
                                                                    R$ {Number(item.traServ_valorUnitario ?? item.serv_id?.serv_valor ?? 0).toFixed(2).replace(".", ",")}
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="mt-3 flex items-center gap-1.5 text-[11px] text-[#8b7b76] bg-[#fefae0]/80 p-2 rounded-md">
                                                    <Info size={13} className="text-[#b89555] shrink-0" />
                                                    <span>Os serviços e valores foram importados automaticamente do plano de tratamento vinculado.</span>
                                                </div>
                                            </div>
                                        ) : null}

                                        {/* Alternativa: Selecionar Serviços Avulsos se não houver tratamento */}
                                        {!tratamentoSelecionadoId && (
                                            <div className="pt-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setMostrarServicosAvulsos(!mostrarServicosAvulsos)}
                                                    className="text-xs font-semibold text-[#b9827d] hover:underline flex items-center gap-1"
                                                >
                                                    {mostrarServicosAvulsos ? "Ocultar seleção de serviços avulsos" : "Ou selecione serviços avulsos (sem vincular tratamento)"} &rarr;
                                                </button>

                                                {mostrarServicosAvulsos && (
                                                    <div className="mt-3 rounded-lg border border-[#eadbd7] bg-white p-4">
                                                        <label className="text-xs font-semibold text-[#514743] block mb-2">
                                                            Serviços Avulsos Disponíveis:
                                                        </label>
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                                            {servicos.map((servico) => (
                                                                <label
                                                                    key={servico.serv_id}
                                                                    className="flex items-center gap-2 p-2 rounded-lg border border-[#eadbd7] bg-[#fcf0ee]/40 cursor-pointer text-xs text-[#514743] hover:bg-[#fcf0ee]"
                                                                >
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={servicosSelecionados.includes(servico.serv_id)}
                                                                        onChange={() => handleServicoAvulsoToggle(servico.serv_id)}
                                                                        className="h-4 w-4 rounded border-[#eadbd7] text-[#b9827d] focus:ring-[#d8a6a1]"
                                                                    />
                                                                    <span className="flex-1 font-medium">{servico.serv_nome}</span>
                                                                    <span className="text-[#8b7b76]">R$ {Number(servico.serv_valor).toFixed(2).replace(".", ",")}</span>
                                                                </label>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Observações */}
                            <div className="flex flex-col gap-2 md:col-span-2 lg:col-span-3">
                                <label className="text-sm font-semibold text-[#514743]">Observações</label>
                                <textarea
                                    ref={observacoesRef}
                                    rows="3"
                                    placeholder="Detalhes clínicos adicionais do agendamento..."
                                    className="w-full resize-none rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d]"
                                />
                            </div>

                        </div>
                    </form>
                </div>
            </div>

            {/* MODAL PARA CRIAÇÃO DE NOVO TRATAMENTO */}
            {modalNovoTratamentoAberto && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
                        onClick={() => setModalNovoTratamentoAberto(false)}
                    />
                    <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-[0_25px_50px_rgba(81,71,67,0.25)] border border-[#eadbd7] z-10 animate-in fade-in zoom-in-95 duration-150">
                        <FormTratamento
                            modalMode={true}
                            pacienteIdInicial={pacienteIdSelecionado}
                            travarPaciente={true}
                            onSucesso={handleNovoTratamentoCriado}
                            onCancelar={() => setModalNovoTratamentoAberto(false)}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}