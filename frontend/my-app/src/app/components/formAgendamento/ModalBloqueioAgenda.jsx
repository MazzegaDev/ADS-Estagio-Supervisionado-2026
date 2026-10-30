"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CalendarDays, Clock3, LockKeyhole, Save, UserRound, X } from "lucide-react";
import { toast } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";
import FormAgendamento from "./FormAgendamento";

function dataHoje() {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
}

export default function ModalBloqueioAgenda({ onClose, onSaved }) {
    const [profissionais, setProfissionais] = useState([]);
    const [idProfissional, setIdProfissional] = useState("");
    const [data, setData] = useState("");
    const [hora, setHora] = useState("08:00");
    const [diaInteiro, setDiaInteiro] = useState(true);
    const [motivo, setMotivo] = useState("");
    const [conflitos, setConflitos] = useState([]);
    const [carregandoProfissionais, setCarregandoProfissionais] = useState(true);
    const [carregandoConflitos, setCarregandoConflitos] = useState(false);
    const [erroConflitos, setErroConflitos] = useState("");
    const [salvando, setSalvando] = useState(false);
    const [agendamentoEmEdicao, setAgendamentoEmEdicao] = useState(null);
    const [atualizacaoConflitos, setAtualizacaoConflitos] = useState(0);

    useEffect(() => {
        let requisicaoAtiva = true;

        apiClient.get("/profissional", { throwHttpErrors: true })
            .then((resposta) => {
                if (requisicaoAtiva) setProfissionais(Array.isArray(resposta) ? resposta : []);
            })
            .catch((error) => {
                console.error("Erro ao carregar profissionais para bloqueio", error);
                if (requisicaoAtiva) {
                    toast.error(error?.response?.data?.msg || "Não foi possível carregar os profissionais.");
                }
            })
            .finally(() => {
                if (requisicaoAtiva) setCarregandoProfissionais(false);
            });

        return () => {
            requisicaoAtiva = false;
        };
    }, []);

    useEffect(() => {
        if (!idProfissional || !data) {
            setConflitos([]);
            setErroConflitos("");
            setCarregandoConflitos(false);
            return undefined;
        }

        let requisicaoAtiva = true;
        const parametros = new URLSearchParams({
            id_profissional: idProfissional,
            data,
        });

        setCarregandoConflitos(true);
        setErroConflitos("");
        apiClient.get(`/agendamento/conflitos-dia?${parametros.toString()}`, { throwHttpErrors: true })
            .then((resposta) => {
                if (requisicaoAtiva) setConflitos(Array.isArray(resposta) ? resposta : []);
            })
            .catch((error) => {
                console.error("Erro ao consultar agendamentos do dia", error);
                if (requisicaoAtiva) {
                    setConflitos([]);
                    setErroConflitos(
                        error?.response?.data?.msg
                        || "Não foi possível verificar os agendamentos desta data."
                    );
                }
            })
            .finally(() => {
                if (requisicaoAtiva) setCarregandoConflitos(false);
            });

        return () => {
            requisicaoAtiva = false;
        };
    }, [idProfissional, data, atualizacaoConflitos]);

    async function abrirEdicaoAgendamento(id) {
        try {
            const resposta = await apiClient.get(`/agendamento/${id}`, { throwHttpErrors: true });
            setAgendamentoEmEdicao(resposta);
        } catch (error) {
            console.error("Erro ao carregar agendamento para remarcação", error);
            toast.error(error?.response?.data?.msg || "Não foi possível abrir o agendamento para remarcação.");
        }
    }

    async function salvarBloqueio(event) {
        event.preventDefault();

        if (!idProfissional || !data || (!diaInteiro && !hora)) {
            toast.error("Selecione profissional, data e horário do bloqueio.");
            return;
        }
        if (!diaInteiro && hora === "00:00") {
            toast.error("00:00 é reservado para bloqueio de dia inteiro. Selecione outro horário.");
            return;
        }
        if (diaInteiro && (carregandoConflitos || erroConflitos || conflitos.length > 0)) {
            toast.error(
                conflitos.length > 0
                    ? "Remarque ou cancele os atendimentos do dia antes de bloquear a agenda."
                    : "Aguarde a verificação dos agendamentos antes de bloquear o dia."
            );
            return;
        }

        setSalvando(true);
        try {
            await apiClient.post("/agendamento", {
                age_id_paciente: null,
                age_id_profissional: Number(idProfissional),
                age_data: data,
                age_hora: diaInteiro ? "00:00" : hora,
                age_observacao: motivo.trim(),
                age_tipo_agendamento: "Bloqueio Administrativo",
                age_status: "Agendado",
                age_id_tratamento: null,
                age_servicos: [],
            }, { throwHttpErrors: true });

            toast.success("Bloqueio administrativo criado com sucesso.");
            await onSaved();
        } catch (error) {
            console.error("Erro ao salvar bloqueio administrativo", error);
            toast.error(error?.response?.data?.msg || "Não foi possível salvar o bloqueio.");
        } finally {
            setSalvando(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6">
            <button
                type="button"
                aria-label="Fechar bloqueio de agenda"
                onClick={onClose}
                className="absolute inset-0 cursor-default"
            />
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-bloqueio-titulo"
                className="relative z-10 flex max-h-[95vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-2xl"
            >
                <header className="flex items-start justify-between gap-4 bg-[#fff4ed] px-5 py-4 sm:px-6">
                    <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-orange-700">
                            <LockKeyhole size={20} />
                        </div>
                        <div>
                            <h2 id="modal-bloqueio-titulo" className="text-lg font-semibold text-[#514743]">
                                Bloquear agenda
                            </h2>
                            <p className="mt-1 text-sm text-[#8b7b76]">
                                Escolha o profissional e o período que ficará indisponível.
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Fechar"
                        className="rounded-lg p-2 text-[#8b7b76] hover:bg-white hover:text-[#514743]"
                    >
                        <X size={20} />
                    </button>
                </header>

                <form onSubmit={salvarBloqueio} className="flex min-h-0 flex-col">
                    <div className="overflow-y-auto p-5 sm:p-6">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="flex flex-col gap-2 text-sm font-semibold text-[#514743]">
                                Profissional *
                                <select
                                    value={idProfissional}
                                    onChange={(event) => setIdProfissional(event.target.value)}
                                    disabled={carregandoProfissionais}
                                    required
                                    className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-3 py-2.5 font-normal outline-none focus:border-[#b9827d]"
                                >
                                    <option value="">
                                        {carregandoProfissionais ? "Carregando..." : "Selecione um profissional..."}
                                    </option>
                                    {profissionais.map((profissional) => {
                                        const id = profissional.pro_id || profissional.prf_id || profissional.id;
                                        return (
                                            <option key={id} value={id}>
                                                {profissional.pro_nome || profissional.prf_nome || profissional.nome}
                                            </option>
                                        );
                                    })}
                                </select>
                            </label>

                            <label className="flex flex-col gap-2 text-sm font-semibold text-[#514743]">
                                Data *
                                <span className="relative">
                                    <CalendarDays size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#b9827d]" />
                                    <input
                                        type="date"
                                        value={data}
                                        min={dataHoje()}
                                        onChange={(event) => setData(event.target.value)}
                                        required
                                        className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] py-2.5 pl-9 pr-3 font-normal outline-none focus:border-[#b9827d]"
                                    />
                                </span>
                            </label>

                            <label className="flex items-center gap-2 text-sm font-semibold text-[#514743] sm:col-span-2">
                                <input
                                    type="checkbox"
                                    checked={diaInteiro}
                                    onChange={(event) => setDiaInteiro(event.target.checked)}
                                    className="h-4 w-4 rounded border-[#eadbd7] text-[#b9827d] focus:ring-[#d8a6a1]"
                                />
                                Bloquear o dia inteiro
                            </label>

                            {!diaInteiro && (
                                <label className="flex flex-col gap-2 text-sm font-semibold text-[#514743] sm:col-span-2">
                                    Horário *
                                    <span className="relative">
                                        <Clock3 size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#b9827d]" />
                                        <input
                                            type="time"
                                            value={hora}
                                            onChange={(event) => setHora(event.target.value)}
                                            required
                                            className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] py-2.5 pl-9 pr-3 font-normal outline-none focus:border-[#b9827d]"
                                        />
                                    </span>
                                </label>
                            )}

                            <label className="flex flex-col gap-2 text-sm font-semibold text-[#514743] sm:col-span-2">
                                Motivo do bloqueio
                                <textarea
                                    rows={3}
                                    value={motivo}
                                    onChange={(event) => setMotivo(event.target.value)}
                                    maxLength={555}
                                    placeholder="Ex.: profissional estará em viagem."
                                    className="w-full resize-y rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-3 py-2.5 font-normal outline-none focus:border-[#b9827d]"
                                />
                            </label>
                        </div>

                        {data && idProfissional && (
                            <section className="mt-5 rounded-lg border border-yellow-400 bg-yellow-50 p-4 text-sm text-yellow-900" aria-live="polite">
                                <div className="flex items-start gap-2">
                                    <AlertTriangle size={18} className="mt-0.5 shrink-0 text-yellow-700" />
                                    <div className="min-w-0 flex-1">
                                        {carregandoConflitos ? (
                                            <p>Verificando os agendamentos desta data...</p>
                                        ) : erroConflitos ? (
                                            <p role="alert">{erroConflitos}</p>
                                        ) : conflitos.length > 0 ? (
                                            <>
                                                <p className="font-semibold">
                                                    Atenção: este profissional já possui {conflitos.length} pacientes agendados neste dia.
                                                </p>
                                                {diaInteiro && (
                                                    <p className="mt-1 text-xs">
                                                        Remarque ou cancele os atendimentos abaixo para liberar o bloqueio do dia inteiro.
                                                    </p>
                                                )}
                                                <ul className="mt-2 divide-y divide-yellow-200">
                                                    {conflitos.map((agendamento) => (
                                                        <li key={agendamento.age_id} className="flex flex-col gap-2 py-2 sm:flex-row sm:items-center sm:justify-between">
                                                            <span className="flex items-center gap-2">
                                                                <UserRound size={15} className="shrink-0" />
                                                                {agendamento.paciente_nome || "Paciente"} · {String(agendamento.age_hora || "").slice(0, 5)}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() => abrirEdicaoAgendamento(agendamento.age_id)}
                                                                className="self-start font-semibold underline hover:text-yellow-950 sm:self-auto"
                                                            >
                                                                Remarcar
                                                            </button>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </>
                                        ) : (
                                            <p>Nenhum paciente agendado para este profissional nesta data.</p>
                                        )}
                                    </div>
                                </div>
                            </section>
                        )}
                    </div>

                    <footer className="flex flex-col-reverse gap-2 border-t border-[#eadbd7] bg-white px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border border-[#eadbd7] px-4 py-2.5 text-sm font-semibold text-[#514743] hover:bg-[#fcf0ee]"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={
                                salvando
                                || carregandoProfissionais
                                || (diaInteiro && (!idProfissional || !data || carregandoConflitos || Boolean(erroConflitos) || conflitos.length > 0))
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Save size={16} />
                            {salvando ? "Salvando..." : "Salvar bloqueio"}
                        </button>
                    </footer>
                </form>
            </section>

            {agendamentoEmEdicao && (
                <FormAgendamento
                    agendamento={agendamentoEmEdicao}
                    modalMode
                    onClose={() => setAgendamentoEmEdicao(null)}
                    onSaved={() => {
                        setAgendamentoEmEdicao(null);
                        setAtualizacaoConflitos((valor) => valor + 1);
                    }}
                />
            )}
        </div>
    );
}
