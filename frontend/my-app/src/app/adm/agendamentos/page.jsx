"use client";

import Link from "next/link";
import { useEffect, useState, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "../../../../utils/apiClient";
import toast, { Toaster } from "react-hot-toast";
import ModalBloqueioAgenda from "../../components/formAgendamento/ModalBloqueioAgenda";
import { 
    Activity,
    AlertCircle,
    CalendarDays, 
    CalendarPlus, 
    CheckCircle2,
    ClipboardPlus,
    Filter, 
    LockKeyhole,
    Pencil, 
    RotateCcw, 
    Search, 
    X
} from "lucide-react";

export default function AgendamentosPage() {
    const router = useRouter();
    const [agendamentos, setAgendamentos] = useState([]);
    const [atualizandoStatus, setAtualizandoStatus] = useState({});
    const [profissionais, setProfissionais] = useState([]);
    const [avaliacoes, setAvaliacoes] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const requisicaoAgendamentos = useRef(0);

    const [filtroPeriodo, setFiltroPeriodo] = useState("proximos5Dias");
    const [filtroStatus, setFiltroStatus] = useState("");
    const [filtroProfissional, setFiltroProfissional] = useState("");
    const [buscaPaciente, setBuscaPaciente] = useState("");
    const [dataInicio, setDataInicio] = useState("");
    const [dataFim, setDataFim] = useState("");
    const [ordenacao, setOrdenacao] = useState("maisProximos");

    useEffect(() => {
        carregarDados();
    }, []);

    async function carregarDados() {
        const requisicao = ++requisicaoAgendamentos.current;
        setCarregando(true);
        try {
            const [resAgendamentos, resProfissionais, resAvaliacoes] = await Promise.all([
                apiClient.get("/agendamento"),
                apiClient.get("/profissional"),
                apiClient.get("/avaliacao")
            ]);

            if (requisicao === requisicaoAgendamentos.current && resAgendamentos) {
                setAgendamentos(resAgendamentos);
            }
            if (resProfissionais) setProfissionais(resProfissionais);
            if (Array.isArray(resAvaliacoes)) setAvaliacoes(resAvaliacoes);
        } catch (error) {
            console.log("Erro ao buscar dados iniciais", error);
        } finally {
            if (requisicao === requisicaoAgendamentos.current) setCarregando(false);
        }
    }

    function agendamentoTemAvaliacao(ageId) {
        return avaliacoes.some(
            (ava) => String(ava.ava_id_agendamento) === String(ageId)
        );
    }

    function pacienteTemAvaliacao(pacienteId) {
        if (!pacienteId) return false;
        return avaliacoes.some((ava) => {
            const idPacAva = ava.paciente_id || ava.agendamento_id_paciente;
            return idPacAva != null && String(idPacAva) === String(pacienteId);
        });
    }

    const [agendamentoSemAvaliacao, setAgendamentoSemAvaliacao] = useState(null);
    const [modalBloqueioAberto, setModalBloqueioAberto] = useState(false);

    async function handleCriarAtendimento(agendamento) {
        const pacienteId = agendamento.age_id_paciente || agendamento.id_paciente;

        let temAvaliacao = pacienteTemAvaliacao(pacienteId);
        if (!temAvaliacao && pacienteId) {
            try {
                const check = await apiClient.get(`/avaliacao?pacienteId=${encodeURIComponent(pacienteId)}`);
                if (Array.isArray(check) && check.length > 0) {
                    temAvaliacao = true;
                    setAvaliacoes((atuais) => [...atuais, ...check]);
                }
            } catch (e) {
                console.error("Erro ao verificar avaliações do paciente", e);
            }
        }

        if (!temAvaliacao) {
            setAgendamentoSemAvaliacao(agendamento);
            return;
        }

        router.push(`/adm/atendimentos/cadastrar?agendamentoId=${agendamento.age_id}`);
    }

    async function filtrarPorStatus(status) {
        const requisicao = ++requisicaoAgendamentos.current;
        setFiltroStatus(status);
        if (status) setFiltroPeriodo("todos");

        setCarregando(true);
        try {
            const query = status ? `?status=${encodeURIComponent(status)}` : "";
            const resAgendamentos = await apiClient.get(`/agendamento${query}`);
            if (requisicao === requisicaoAgendamentos.current && resAgendamentos) {
                setAgendamentos(resAgendamentos);
            }
        } catch (error) {
            console.log("Erro ao filtrar agendamentos por status", error);
        } finally {
            if (requisicao === requisicaoAgendamentos.current) setCarregando(false);
        }
    }

    async function handleAlterarStatus(agendamento, status) {
        if (status === agendamento.age_status || atualizandoStatus[agendamento.age_id]) return;

        setAtualizandoStatus((atuais) => ({ ...atuais, [agendamento.age_id]: true }));
        try {
            const resposta = await apiClient.patch(
                `/agendamento/${agendamento.age_id}/status`,
                { age_status: status }
            );
            if (resposta) {
                setAgendamentos((atuais) => atuais.map((item) =>
                    item.age_id === agendamento.age_id ? { ...item, age_status: status } : item
                ));
                toast.success("Status do agendamento atualizado.");
            }
        } finally {
            setAtualizandoStatus((atuais) => {
                const proximos = { ...atuais };
                delete proximos[agendamento.age_id];
                return proximos;
            });
        }
    }

    function extrairDataStr(dataISO) {
        if (!dataISO) return "";
        if (dataISO.includes("T")) {
            return dataISO.split("T")[0];
        }
        return dataISO.substring(0, 10);
    }

    function getDataHojeStr() {
        const now = new Date();
        const ano = now.getFullYear();
        const mes = String(now.getMonth() + 1).padStart(2, "0");
        const dia = String(now.getDate()).padStart(2, "0");
        return `${ano}-${mes}-${dia}`;
    }

    function adicionarDiasStr(dataBaseStr, dias) {
        const [ano, mes, dia] = dataBaseStr.split("-").map(Number);
        const d = new Date(ano, mes - 1, dia);
        d.setDate(d.getDate() + dias);
        const rAno = d.getFullYear();
        const rMes = String(d.getMonth() + 1).padStart(2, "0");
        const rDia = String(d.getDate()).padStart(2, "0");
        return `${rAno}-${rMes}-${rDia}`;
    }

    function formatarDataBR(dataISO) {
        if (!dataISO) return "-";
        const str = extrairDataStr(dataISO);
        const partes = str.split("-");
        if (partes.length === 3) {
            return `${partes[2]}/${partes[1]}/${partes[0]}`;
        }
        return str;
    }

    function normalizarStatus(status) {
        const statusNormalizado = String(status ?? "")
            .trim()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLocaleLowerCase("pt-BR");

        const statusCanonico = {
            agendado: "agendado",
            cancelado: "cancelado",
            concluido: "concluido",
            pendente: "pendente",
            faltou: "faltou",
            finalizado: "concluido"
        };

        return statusCanonico[statusNormalizado] || statusNormalizado;
    }

    function statusParaSelecao(status) {
        const statusNormalizado = normalizarStatus(status);
        if (statusNormalizado === "concluido") return "Finalizado";
        if (["agendado", "cancelado", "pendente", "faltou"].includes(statusNormalizado)) {
            return statusNormalizado[0].toUpperCase() + statusNormalizado.slice(1);
        }
        return status;
    }

    function getEtiquetaProximidade(dataISO) {
        const dataStr = extrairDataStr(dataISO);
        const hojeStr = getDataHojeStr();

        if (dataStr === hojeStr) {
            return { texto: "Hoje", cor: "bg-amber-100 text-amber-800 border-amber-200" };
        }

        const amanhaStr = adicionarDiasStr(hojeStr, 1);
        if (dataStr === amanhaStr) {
            return { texto: "Amanhã", cor: "bg-blue-100 text-blue-800 border-blue-200" };
        }

        const [a1, m1, d1] = hojeStr.split("-").map(Number);
        const [a2, m2, d2] = dataStr.split("-").map(Number);
        const dateHoje = new Date(a1, m1 - 1, d1);
        const dateAgend = new Date(a2, m2 - 1, d2);
        const diffDias = Math.round((dateAgend.getTime() - dateHoje.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDias > 1 && diffDias <= 5) {
            return { texto: `Em ${diffDias} dias`, cor: "bg-[#f3e1de] text-[#8b5f5b] border-[#eadbd7]" };
        } else if (diffDias > 5) {
            return { texto: `Em ${diffDias} dias`, cor: "bg-gray-100 text-gray-700 border-gray-200" };
        } else if (diffDias < 0) {
            return { texto: "Passado", cor: "bg-gray-100 text-gray-500 border-gray-200" };
        }

        return null;
    }

    // Demanda 2: Função para verificar atrasos (Data passada com status 'Agendado')
    function verificarAtraso(dataISO, status) {
        if (!dataISO) return false;
        const hojeStr = getDataHojeStr();
        const dataStr = extrairDataStr(dataISO);
        return dataStr < hojeStr && status === "Agendado";
    }

    // Filtragem e ordenação dos agendamentos
    const agendamentosFiltrados = useMemo(() => {
        const hojeStr = getDataHojeStr();

        return agendamentos
            .filter((item) => {
                const dataItem = extrairDataStr(item.age_data);

                if (buscaPaciente.trim()) {
                    const termo = buscaPaciente.trim().toLowerCase();
                    const nomePaciente = item.paciente_nome ? item.paciente_nome.toLowerCase() : "";
                    if (!nomePaciente.includes(termo)) return false;
                }

                const correspondeStatus =
                    normalizarStatus(item.age_status) === normalizarStatus(filtroStatus);
                const correspondePendente =
                    normalizarStatus(filtroStatus) === "pendente" &&
                    verificarAtraso(item.age_data, item.age_status);

                if (filtroStatus && !correspondeStatus && !correspondePendente) {
                    return false;
                }

                if (filtroProfissional && String(item.age_id_profissional) !== String(filtroProfissional)) {
                    return false;
                }

                switch (filtroPeriodo) {
                    case "proximos5Dias": {
                        const limite5 = adicionarDiasStr(hojeStr, 5);
                        return dataItem >= hojeStr && dataItem <= limite5;
                    }
                    case "hoje": return dataItem === hojeStr;
                    case "proximos7Dias": {
                        const limite7 = adicionarDiasStr(hojeStr, 7);
                        return dataItem >= hojeStr && dataItem <= limite7;
                    }
                    case "proximos30Dias": {
                        const limite30 = adicionarDiasStr(hojeStr, 30);
                        return dataItem >= hojeStr && dataItem <= limite30;
                    }
                    case "passados": return dataItem < hojeStr;
                    case "personalizado": {
                        if (dataInicio && dataItem < dataInicio) return false;
                        if (dataFim && dataItem > dataFim) return false;
                        return true;
                    }
                    case "todos":
                    default: return true;
                }
            })
            .sort((a, b) => {
                const dataHoraA = `${extrairDataStr(a.age_data)}T${a.age_hora?.slice(0, 8) || "08:00:00"}`;
                const dataHoraB = `${extrairDataStr(b.age_data)}T${b.age_hora?.slice(0, 8) || "08:00:00"}`;
                const comparacao = dataHoraA.localeCompare(dataHoraB);
                return ordenacao === "maisProximos" ? comparacao : -comparacao;
            });
    }, [agendamentos, filtroPeriodo, filtroStatus, filtroProfissional, buscaPaciente, dataInicio, dataFim, ordenacao]);

    function limparFiltros() {
        setFiltroPeriodo("todos");
        setFiltroStatus("");
        setFiltroProfissional("");
        setBuscaPaciente("");
        setDataInicio("");
        setDataFim("");
        setOrdenacao("maisProximos");
    }

    const filtrosAtivos = filtroPeriodo !== "proximos5Dias" || filtroStatus !== "" || filtroProfissional !== "" || buscaPaciente.trim() !== "" || dataInicio !== "" || dataFim !== "";

    return (
        <div className="w-full">
            <Toaster position="top-right" />

            <div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
                
                {/* CABEÇALHO */}
                <div className="bg-[#f3e1de] px-5 py-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h1 className="mt-1 text-lg font-semibold text-[#514743]">Gerenciar Agendamentos</h1>
                           
                        </div>
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <Link
                                href="/adm/agendamentos/cadastrar"
                                className="flex items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1]"
                            >
                                <CalendarPlus size={19} /> Novo Agendamento
                            </Link>
                            <button
                                type="button"
                                onClick={() => setModalBloqueioAberto(true)}
                                className="flex items-center justify-center gap-2 rounded-lg border border-orange-300 bg-orange-50 px-4 py-2.5 text-sm font-semibold text-orange-800 transition hover:border-orange-400 hover:bg-orange-100 focus:outline-none focus:ring-2 focus:ring-orange-300"
                            >
                                <LockKeyhole size={17} /> Bloquear Agenda
                            </button>
                        </div>
                    </div>
                </div>

                {/* BARRA DE FILTROS */}
                <div className="border-b border-[#eadbd7] bg-white p-5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                        <div className="relative">
                            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#8b7b76]">Paciente</label>
                            <div className="relative flex items-center">
                                <Search size={16} className="absolute left-3 text-[#b89555]" />
                                <input
                                    type="text"
                                    placeholder="Buscar paciente..."
                                    value={buscaPaciente}
                                    onChange={(e) => setBuscaPaciente(e.target.value)}
                                    className="w-full rounded-lg border border-[#eadbd7] bg-white py-2 pl-9 pr-8 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
                                />
                                {buscaPaciente && (
                                    <button type="button" onClick={() => setBuscaPaciente("")} className="absolute right-2.5 text-[#8b7b76] hover:text-[#514743]">
                                        <X size={15} />
                                    </button>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#8b7b76]">Período</label>
                            <select value={filtroPeriodo} onChange={(e) => setFiltroPeriodo(e.target.value)} className="w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20">
                                <option value="proximos5Dias">Próximos 5 dias (Padrão)</option>
                                <option value="hoje">Apenas hoje</option>
                                <option value="proximos7Dias">Próximos 7 dias</option>
                                <option value="proximos30Dias">Próximos 30 dias</option>
                                <option value="passados">Anteriores (Passados)</option>
                                <option value="personalizado">Personalizado (de/até)</option>
                                <option value="todos">Todos os períodos</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#8b7b76]">Status</label>
                            <select
                                value={filtroStatus}
                                onChange={(e) => filtrarPorStatus(e.target.value)}
                                className="w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
                            >
                                <option value="">Todos os status</option>
                                <option value="Agendado">Agendado</option>
                                <option value="Finalizado">Concluído</option>
                                <option value="Cancelado">Cancelado</option>
                                <option value="Pendente">Pendente</option>
                                <option value="Faltou">Faltou</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#8b7b76]">Profissional</label>
                            <select value={filtroProfissional} onChange={(e) => setFiltroProfissional(e.target.value)} className="w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20">
                                <option value="">Todos os profissionais</option>
                                {profissionais.map((p) => (
                                    <option key={p.pro_id || p.prf_id || p.id} value={p.pro_id || p.prf_id || p.id}>
                                        {p.pro_nome || p.prf_nome || p.nome}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#8b7b76]">Ordenação</label>
                            <select value={ordenacao} onChange={(e) => setOrdenacao(e.target.value)} className="w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20">
                                <option value="maisProximos">Mais próximos primeiro</option>
                                <option value="maisDistantes">Mais distantes primeiro</option>
                            </select>
                        </div>
                    </div>

                    {filtroPeriodo === "personalizado" && (
                        <div className="mt-4 flex flex-col gap-3 rounded-lg border border-[#eadbd7] bg-[#fcf0ee]/50 p-3 sm:flex-row sm:items-center">
                            <span className="text-xs font-semibold text-[#514743]">Filtrar por intervalo de datas:</span>
                            <div className="flex items-center gap-2">
                                <label className="text-xs text-[#8b7b76]">De:</label>
                                <input type="date" value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} className="rounded-lg border border-[#eadbd7] bg-white px-2.5 py-1.5 text-xs text-[#514743] outline-none focus:border-[#b9827d]" />
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="text-xs text-[#8b7b76]">Até:</label>
                                <input type="date" value={dataFim} onChange={(e) => setDataFim(e.target.value)} className="rounded-lg border border-[#eadbd7] bg-white px-2.5 py-1.5 text-xs text-[#514743] outline-none focus:border-[#b9827d]" />
                            </div>
                        </div>
                    )}

                    <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-[#eadbd7]/60 pt-3 text-xs text-[#8b7b76]">
                        <div className="flex items-center gap-1.5">
                            <Filter size={13} className="text-[#b89555]" />
                            <span>
                                {filtroPeriodo === "proximos5Dias" ? (
                                    <>Visualizando agendamentos dos <strong>próximos 5 dias</strong></>
                                ) : filtroPeriodo === "hoje" ? (
                                    <>Visualizando agendamentos de <strong>hoje</strong></>
                                ) : (
                                    <>Visualizando agendamentos filtrados</>
                                )}
                                : <strong className="text-[#514743]">{agendamentosFiltrados.length}</strong> de {agendamentos.length} no total
                            </span>
                        </div>
                        <div className="flex items-center gap-3">
                            {filtroPeriodo === "proximos5Dias" && (
                                <button type="button" onClick={() => setFiltroPeriodo("todos")} className="font-semibold text-[#b9827d] hover:underline">
                                    Exibir todos os agendamentos &rarr;
                                </button>
                            )}
                            {filtrosAtivos && (
                                <button type="button" onClick={limparFiltros} className="flex items-center gap-1 rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-3 py-1.5 text-xs font-semibold text-[#8b5f5b] transition hover:bg-[#f3e1de]">
                                    <RotateCcw size={12} /> Limpar filtros
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* TABELA DE AGENDAMENTOS */}
                <div className="overflow-x-auto">
                    {carregando ? (
                        <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
                            <div className="h-8 w-8 animate-spin rounded-full border-3 border-[#eadbd7] border-t-[#b9827d]" />
                            <p className="mt-3 text-sm text-[#8b7b76]">Carregando agendamentos...</p>
                        </div>
                    ) : !agendamentos.length ? (
                        <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b89555]">
                                <CalendarDays size={24} strokeWidth={1.8} />
                            </div>
                            <h2 className="mt-4 text-sm font-semibold text-[#514743]">Nenhum agendamento cadastrado</h2>
                            <p className="mt-1 text-xs text-[#8b7b76]">Comece criando o primeiro agendamento da clínica.</p>
                            <Link href="/adm/agendamentos/cadastrar" className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#b9827d] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#a66f6b]">
                                <CalendarPlus size={16} /> Novo Agendamento
                            </Link>
                        </div>
                    ) : !agendamentosFiltrados.length ? (
                        <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fcf0ee] text-[#8b7b76]">
                                <AlertCircle size={24} strokeWidth={1.8} />
                            </div>
                            <h2 className="mt-4 text-sm font-semibold text-[#514743]">Nenhum agendamento encontrado</h2>
                            <button type="button" onClick={limparFiltros} className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#eadbd7] bg-white px-4 py-2 text-xs font-semibold text-[#514743] shadow-xs transition hover:bg-[#fcf0ee]">
                                <RotateCcw size={14} /> Ver todos os agendamentos
                            </button>
                        </div>
                    ) : (
                        <table className="min-w-full divide-y divide-[#eadbd7]">
                            <thead className="bg-[#fcefed]">
                                <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-[#514743]">
                                    <th className="px-5 py-3.5">Data / Proximidade</th>
                                    <th className="px-5 py-3.5">Paciente</th>
                                    <th className="px-5 py-3.5">Profissional</th>
                                    <th className="px-5 py-3.5">Serviço(s)</th>
                                    <th className="px-5 py-3.5">Status</th>
                                    <th className="px-5 py-3.5 text-center">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#eadbd7]">
                                {agendamentosFiltrados.map((obj) => {
                                    const proximidade = getEtiquetaProximidade(obj.age_data);
                                    const isAtrasado = verificarAtraso(obj.age_data, obj.age_status); // Demanda 2
                                    const statusAtual = isAtrasado ? "pendente" : normalizarStatus(obj.age_status);

                                    return (
                                        <tr className={`text-sm transition-colors ${isAtrasado ? "bg-[#fff0f0] border-l-4 border-[#d32f2f]" : "bg-white hover:bg-[#fcf0ee]"}`} key={obj.age_id}>
                                            <td className="px-5 py-4">
                                                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
                                                    <span className="font-semibold text-[#514743]">
                                                        {formatarDataBR(obj.age_data)} {
                                                            obj.age_tipo_agendamento === "Bloqueio Administrativo" && obj.age_hora?.slice(0, 5) === "00:00"
                                                                ? "· Dia inteiro"
                                                                : `às ${obj.age_hora?.slice(0, 5) || "08:00"}`
                                                        }
                                                    </span>
                                                    {proximidade && (
                                                        <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${proximidade.cor}`}>
                                                            {proximidade.texto}
                                                        </span>
                                                    )}
                                                </div>
                                                {isAtrasado && (
                                                    <span className="mt-1 block text-[10px] font-bold text-[#d32f2f]">
                                                        Pendente de Atualização
                                                    </span>
                                                )}
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="font-medium text-[#514743]">{obj.paciente_nome}</div>
                                                <div className="flex flex-wrap items-center gap-1 mt-1">
                                                    <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide ${
                                                        obj.age_tipo_agendamento === 'Avaliação Clínica' 
                                                        ? 'bg-[#e5b8b0] text-[#7a4039]' 
                                                        : 'bg-[#d1e8ff] text-[#2b5a8c]'
                                                    }`}>
                                                        {obj.age_tipo_agendamento || "Execução de Serviço"}
                                                    </span>
                                                    {obj.tratamento_nome && (
                                                        <span className="inline-block rounded-full bg-[#fefae0] border border-[#eadbd7] px-2 py-0.5 text-[10px] font-semibold text-[#8b5f5b]" title={`Plano de Tratamento: ${obj.tratamento_nome}`}>
                                                            {obj.tratamento_nome}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 text-[#8b7b76]">
                                                {obj.profissional_nome}
                                            </td>

                                            <td className="px-5 py-4">
                                                {obj.servicos_nomes ? (
                                                    <div className="flex flex-wrap gap-1 max-w-xs">
                                                        {obj.servicos_nomes.split(", ").map((servNome, idx) => (
                                                            <span key={idx} className="inline-block rounded-md bg-[#fcf0ee] border border-[#eadbd7] px-2 py-0.5 text-[11px] font-medium text-[#8b5f5b]">
                                                                {servNome}
                                                            </span>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-[#8b7b76] italic">Não informado</span>
                                                )}
                                            </td>

                                            <td className="px-5 py-4">
                                                <select
                                                    aria-label={`Alterar status do agendamento de ${obj.paciente_nome || "paciente"}`}
                                                    title="Alterar status rapidamente"
                                                    value={isAtrasado ? "Pendente" : statusParaSelecao(obj.age_status)}
                                                    disabled={Boolean(atualizandoStatus[obj.age_id])}
                                                    onChange={(event) => handleAlterarStatus(obj, event.target.value)}
                                                    className={`rounded-full border-0 px-3 py-1 text-xs font-semibold outline-none transition focus:ring-2 focus:ring-[#b9827d]/40 disabled:cursor-wait disabled:opacity-60 ${
                                                        statusAtual === "pendente" ? "bg-orange-100 text-orange-800" :
                                                        statusAtual === "agendado" ? "bg-blue-100 text-blue-700" :
                                                        statusAtual === "cancelado" || statusAtual === "faltou" ? "bg-red-100 text-red-700" :
                                                        "bg-green-100 text-green-700"
                                                    }`}
                                                >
                                                    <option value="Agendado">Agendado</option>
                                                    <option value="Finalizado">Concluído</option>
                                                    <option value="Pendente">Pendente</option>
                                                    <option value="Cancelado">Cancelado</option>
                                                    <option value="Faltou">Faltou</option>
                                                </select>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    {/* Criar avaliação a partir deste agendamento */}
                                                    {agendamentoTemAvaliacao(obj.age_id) ? (
                                                        <span
                                                            title="Avaliação já cadastrada para este agendamento"
                                                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#c9dfce] bg-[#edf6ef] text-[#4d7657] opacity-80 cursor-default"
                                                        >
                                                            <CheckCircle2 size={16} />
                                                        </span>
                                                    ) : (
                                                        <Link 
                                                            href={`/adm/avaliacao/cadastrar?agendamentoId=${obj.age_id}`} 
                                                            title="Criar avaliação a partir deste agendamento"
                                                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#8b5f5b] transition hover:border-[#b9827d] hover:bg-[#fcf0ee] hover:text-[#b9827d]"
                                                        >
                                                            <ClipboardPlus size={16} />
                                                        </Link>
                                                    )}

                                                    {/* Criar atendimento a partir deste agendamento */}
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCriarAtendimento(obj)}
                                                        title="Criar atendimento a partir deste agendamento"
                                                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#514743] transition hover:border-[#b9827d] hover:bg-[#fcf0ee] hover:text-[#b9827d]"
                                                    >
                                                        <Activity size={16} />
                                                    </button>

                                                    {/* Editar agendamento */}
                                                    <Link 
                                                        href={`/adm/agendamentos/alterar/${obj.age_id}`} 
                                                        title="Editar agendamento"
                                                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] transition hover:border-[#d8a6a1] hover:bg-[#fcf0ee]"
                                                    >
                                                        <Pencil size={16} />
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Modal de Avaliação Obrigatória */}
            {agendamentoSemAvaliacao && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
                        onClick={() => setAgendamentoSemAvaliacao(null)}
                    />
                    <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#eadbd7] bg-white p-6 shadow-[0_20px_50px_rgba(81,71,67,0.15)] animate-in fade-in zoom-in-95 duration-150">
                        <div className="flex items-start gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#fff5df] text-[#b89555]">
                                <ClipboardPlus size={24} strokeWidth={2} />
                            </div>
                            <div>
                                <h3 className="text-base font-semibold text-[#514743]">
                                    Avaliação Clínica Obrigatória
                                </h3>
                                <p className="mt-2 text-sm leading-5 text-[#8b7b76]">
                                    O paciente <strong className="text-[#514743]">{agendamentoSemAvaliacao.paciente_nome}</strong> ainda não possui uma avaliação clínica cadastrada. Toda consulta inicial exige um registro prévio de queixas e histórico clínico.
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
                            <button
                                type="button"
                                onClick={() => setAgendamentoSemAvaliacao(null)}
                                className="inline-flex h-10 items-center justify-center rounded-lg border border-[#eadbd7] bg-white px-4 text-sm font-medium text-[#514743] transition hover:bg-[#fcf0ee] hover:text-[#8b5f5b]"
                            >
                                Cancelar
                            </button>
                            <Link
                                href={`/adm/avaliacao/cadastrar?agendamentoId=${agendamentoSemAvaliacao.age_id}`}
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1]"
                            >
                                <ClipboardPlus size={16} />
                                Criar Avaliação Agora
                            </Link>
                        </div>
                    </div>
                </div>
            )}
            {modalBloqueioAberto && (
                <ModalBloqueioAgenda
                    onClose={() => setModalBloqueioAberto(false)}
                    onSaved={async () => {
                        setModalBloqueioAberto(false);
                        await carregarDados();
                    }}
                />
            )}
        </div>
    );
}