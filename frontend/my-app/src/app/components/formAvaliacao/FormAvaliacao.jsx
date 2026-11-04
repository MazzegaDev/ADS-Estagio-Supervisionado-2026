"use client";

import Link from "next/link";
import { ArrowLeft, Save, PencilOff, CalendarDays, CheckCircle2 } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast, Toaster } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";

export default function FormAvaliacao({ avaliacao }) {
    const [alterar, setAlterar] = useState(false);
    const [agendamentos, setAgendamentos] = useState([]);
    const router = useRouter();
    const searchParams = useSearchParams();
    const agendamentoIdParam = searchParams ? searchParams.get("agendamentoId") : null;
    const origemAgendamento = Boolean(agendamentoIdParam);

    const agendamentoRef = useRef(null);
    const dataRef = useRef(null);
    const queixaRef = useRef(null);
    const resultadoRef = useRef(null);

    const hoje = new Date().toISOString().split('T')[0];

    useEffect(() => {
        carregarAgendamentos();
    }, []);

    useEffect(() => {
        if (avaliacao && agendamentos.length > 0) {
            if (agendamentoRef.current) agendamentoRef.current.value = avaliacao.ava_id_agendamento;
            if (queixaRef.current) queixaRef.current.value = avaliacao.ava_queixa || "";
            if (resultadoRef.current) resultadoRef.current.value = avaliacao.ava_resultado || "";

            if (avaliacao.ava_dataAvaliacao && dataRef.current) {
                dataRef.current.value = avaliacao.ava_dataAvaliacao.split('T')[0];
            }

            setAlterar(true);
        } else if (!alterar && agendamentos.length > 0 && agendamentoIdParam) {
            const agendamentoOrigem = agendamentos.find(
                (a) => String(a.age_id ?? a.id) === String(agendamentoIdParam)
            );
            if (agendamentoRef.current) {
                agendamentoRef.current.value = agendamentoIdParam;
            }
            if (agendamentoOrigem?.age_data && dataRef.current) {
                dataRef.current.value = agendamentoOrigem.age_data.split('T')[0];
            } else if (dataRef.current) {
                dataRef.current.value = hoje;
            }
        } else if (!alterar && dataRef.current) {
            dataRef.current.value = hoje;
        }
    }, [avaliacao, agendamentos, alterar, hoje, agendamentoIdParam]);

    async function carregarAgendamentos() {
        try {
            const [resAgendamentos, resAvaliacoes] = await Promise.all([
                apiClient.get("/agendamento"),
                apiClient.get("/avaliacao")
            ]);

            if (!Array.isArray(resAgendamentos) || !Array.isArray(resAvaliacoes)) {
                toast.error("Erro ao carregar os agendamentos disponíveis.");
                return;
            }

            const agendamentosAvaliados = new Set(
                resAvaliacoes.map((item) => String(item.ava_id_agendamento))
            );
            const agendamentoAtualId = avaliacao?.ava_id_agendamento;
            setAgendamentos(
                resAgendamentos.filter((agendamento) => {
                    const id = String(agendamento.age_id ?? agendamento.id);
                    return !agendamentosAvaliados.has(id) || id === String(agendamentoAtualId);
                })
            );
        } catch (error) {
            toast.error("Erro ao carregar os agendamentos.");
            console.log(error);
        }
    }

    function formatarDataParaVisor(dataISO) {
        if (!dataISO) return "";
        const data = new Date(dataISO);
        data.setMinutes(data.getMinutes() + data.getTimezoneOffset());
        return data.toLocaleDateString("pt-BR");
    }

    function obterDados() {
        return {
            ava_id_agendamento: parseInt(agendamentoRef.current.value),
            ava_dataAvaliacao: dataRef.current.value,
            ava_queixa: queixaRef.current.value.trim(),
            ava_resultado: resultadoRef.current.value.trim()
        };
    }

    function validarDados(dados) {
        if (!dados.ava_id_agendamento || isNaN(dados.ava_id_agendamento)) {
            toast.error("Selecione um agendamento válido.");
            return false;
        }
        if (!dados.ava_dataAvaliacao) {
            toast.error("A data da avaliação é obrigatória.");
            return false;
        }
        if (!dados.ava_queixa || !dados.ava_resultado) {
            toast.error("Preencha a queixa e o resultado clínico.");
            return false;
        }
        return true;
    }

    async function salvarAvaliacao(event) {
        event.preventDefault();
        const dados = obterDados();
        if (!validarDados(dados)) return;

        try {
            if (alterar) {
                dados.ava_id = avaliacao.ava_id;
                await apiClient.put("/avaliacao", dados);
                toast.success("Avaliação atualizada!");
            } else {
                await apiClient.post("/avaliacao", dados);
                toast.success("Avaliação registrada com sucesso!");
            }
            router.push(origemAgendamento ? "/adm/agendamentos" : "/adm/avaliacao");
        } catch (error) {
            // se retornar 409 ja tem uma avaliação
            const msgErro = error.response?.data?.msg || "Erro ao salvar a avaliação.";
            toast.error(msgErro);
            console.log("Erro ao salvar avaliação", error);
        }
    }

    const agendamentoOrigem = origemAgendamento
        ? agendamentos.find((a) => String(a.age_id ?? a.id) === String(agendamentoIdParam))
        : null;

    return (
        <div className="h-full w-full p-4 sm:p-6">
            <Toaster position="top-right" />
            <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">

                <div className="flex flex-col gap-4 bg-[#f3e1de] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
                    <Link
                        href={origemAgendamento ? "/adm/agendamentos" : "/adm/avaliacao"}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#d8a6a1] text-[#514743] transition hover:bg-white/40 hover:text-[#b89555]"
                    >
                        <ArrowLeft size={20} />
                    </Link>
                    <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <h1 className="mt-1 text-xl font-semibold text-[#514743]">
                            {alterar ? "Alterar Avaliação Clínica" : "Nova Avaliação Clínica"}
                        </h1>
                        <button type="submit" form="form-avaliacao" className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b] sm:w-auto">
                            {alterar ? <><PencilOff size={18} /> Atualizar Registro</> : <><Save size={18} /> Salvar Avaliação</>}
                        </button>
                    </div>
                </div>

                <div className="flex flex-1 flex-col">
                    <form id="form-avaliacao" className="flex flex-1 flex-col p-5 sm:p-8" onSubmit={salvarAvaliacao}>
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-semibold text-[#514743]">Vincular ao Agendamento *</label>
                                {origemAgendamento && agendamentoOrigem ? (
                                    <div className="flex flex-col gap-1.5 rounded-lg border border-[#b9827d]/40 bg-[#fcf0ee] p-3 text-sm text-[#514743]">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-semibold text-[#514743]">
                                                Agendamento #{agendamentoOrigem.age_id} · {agendamentoOrigem.paciente_nome}
                                            </span>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-[#f3d6d2] px-2 py-0.5 text-[10px] font-semibold text-[#8b5f5b]">
                                                <CheckCircle2 size={11} /> Origem
                                            </span>
                                        </div>
                                        <p className="text-xs text-[#8b7b76]">
                                            Data: {formatarDataParaVisor(agendamentoOrigem.age_data)} às {agendamentoOrigem.age_hora?.slice(0, 5) || "08:00"} {agendamentoOrigem.profissional_nome ? `· Profissional: ${agendamentoOrigem.profissional_nome}` : ""}
                                        </p>
                                        <input type="hidden" ref={agendamentoRef} value={agendamentoOrigem.age_id} />
                                    </div>
                                ) : (
                                    <select ref={agendamentoRef} defaultValue={agendamentoIdParam || ""} className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]">
                                        <option value="" disabled>Selecione um agendamento...</option>
                                        {agendamentos.map(a => (
                                            <option key={a.age_id ?? a.id} value={a.age_id ?? a.id}>
                                                #{a.age_id ?? a.id} · {formatarDataParaVisor(a.age_data)} às {a.age_hora?.slice(0, 5) || "08:00"} · {a.paciente_nome}
                                                {a.profissional_nome ? ` · ${a.profissional_nome}` : ""}
                                                {a.age_tipo_agendamento ? ` · ${a.age_tipo_agendamento}` : ""}
                                            </option>
                                        ))}
                                    </select>
                                )}
                                <span className="text-xs text-[#8b7b76]">
                                    {origemAgendamento ? "Vínculo fixado com o agendamento de origem." : "Apenas um registro por agendamento."}
                                </span>
                            </div>

                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-semibold text-[#514743]">Data da Avaliação *</label>
                                <input type="date" ref={dataRef} className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]" />
                            </div>

                            <div className="flex flex-col gap-2 md:col-span-2">
                                <label className="text-sm font-semibold text-[#514743]">Queixa Principal do Paciente *</label>
                                <textarea ref={queixaRef} rows="3" placeholder="Descreva o motivo da visita e os incômodos relatados..." className="w-full resize-none rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]"></textarea>
                            </div>

                            <div className="flex flex-col gap-2 md:col-span-2">
                                <label className="text-sm font-semibold text-[#514743]">Resultado / Diagnóstico Clínico *</label>
                                <textarea ref={resultadoRef} rows="4" placeholder="Parecer profissional, análise da pele/corpo e direcionamento para tratamento..." className="w-full resize-none rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]"></textarea>
                            </div>

                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}