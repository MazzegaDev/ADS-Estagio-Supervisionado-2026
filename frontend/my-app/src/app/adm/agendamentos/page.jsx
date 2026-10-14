"use client";

import Link from "next/link";
import { useEffect, useState, useMemo } from "react";
import { apiClient } from "../../../../utils/apiClient";
import toast, { Toaster } from "react-hot-toast";
import { 
    Pencil, 
    Trash2, 
    CalendarPlus, 
    CalendarDays, 
    Filter, 
    X, 
    Search, 
    Calendar, 
    Clock, 
    RotateCcw, 
    AlertCircle,
    ArrowUpDown,
    CheckCircle2
} from "lucide-react";

export default function AgendamentosPage() {
    const [agendamentos, setAgendamentos] = useState([]);
    const [profissionais, setProfissionais] = useState([]);
    const [carregando, setCarregando] = useState(true);

    // Filtros de estado - O padrão inicial conforme orientação do professor é "proximos5Dias"
    const [filtroPeriodo, setFiltroPeriodo] = useState("proximos5Dias");
    const [filtroStatus, setFiltroStatus] = useState("");
    const [filtroProfissional, setFiltroProfissional] = useState("");
    const [buscaPaciente, setBuscaPaciente] = useState("");
    const [dataInicio, setDataInicio] = useState("");
    const [dataFim, setDataFim] = useState("");
    const [ordenacao, setOrdenacao] = useState("maisProximos");

    // Modal de confirmação de exclusão
    const [modalExcluirAberto, setModalExcluirAberto] = useState(false);
    const [agendamentoParaExcluir, setAgendamentoParaExcluir] = useState(null);
    const [excluindo, setExcluindo] = useState(false);

    useEffect(() => {
        carregarDados();
    }, []);

    async function carregarDados() {
        setCarregando(true);
        try {
            const [resAgendamentos, resProfissionais] = await Promise.all([
                apiClient.get("/agendamento"),
                apiClient.get("/profissional")
            ]);

            if (resAgendamentos) setAgendamentos(resAgendamentos);
            if (resProfissionais) setProfissionais(resProfissionais);
        } catch (error) {
            console.log("Erro ao buscar dados iniciais", error);
        } finally {
            setCarregando(false);
        }
    }

    async function getAgendamentos() {
        try {
            const response = await apiClient.get("/agendamento");
            if (response) setAgendamentos(response);
        } catch (error) {
            console.log("Erro ao buscar agendamentos", error);
        }
    }

    function abrirModalExcluir(item) {
        setAgendamentoParaExcluir(item);
        setModalExcluirAberto(true);
    }

    function fecharModalExcluir() {
        setAgendamentoParaExcluir(null);
        setModalExcluirAberto(false);
    }

    async function confirmarExclusaoAgendamento() {
        if (!agendamentoParaExcluir) return;
        setExcluindo(true);

        try {
            const response = await apiClient.delete(`/agendamento/${agendamentoParaExcluir.age_id}`);
            setExcluindo(false);

            if (response?.msg) {
                fecharModalExcluir();
                await getAgendamentos();
                toast.success(response.msg);
            }
        } catch (error) {
            setExcluindo(false);
            console.log("Erro ao deletar agendamento", error);
        }
    }

    // Funções utilitárias de data (sem desvios de fuso horário)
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

        // Calcula a diferença em dias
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

    // Filtragem e ordenação dos agendamentos
    const agendamentosFiltrados = useMemo(() => {
        const hojeStr = getDataHojeStr();

        return agendamentos
            .filter((item) => {
                const dataItem = extrairDataStr(item.age_data);

                // 1. Filtro por Busca de Paciente
                if (buscaPaciente.trim()) {
                    const termo = buscaPaciente.trim().toLowerCase();
                    const nomePaciente = item.paciente_nome ? item.paciente_nome.toLowerCase() : "";
                    if (!nomePaciente.includes(termo)) return false;
                }

                // 2. Filtro por Status
                if (filtroStatus && item.age_status !== filtroStatus) {
                    return false;
                }

                // 3. Filtro por Profissional
                if (filtroProfissional && String(item.age_id_profissional) !== String(filtroProfissional)) {
                    return false;
                }

                // 4. Filtro por Período
                switch (filtroPeriodo) {
                    case "proximos5Dias": {
                        const limite5 = adicionarDiasStr(hojeStr, 5);
                        return dataItem >= hojeStr && dataItem <= limite5;
                    }
                    case "hoje": {
                        return dataItem === hojeStr;
                    }
                    case "proximos7Dias": {
                        const limite7 = adicionarDiasStr(hojeStr, 7);
                        return dataItem >= hojeStr && dataItem <= limite7;
                    }
                    case "proximos30Dias": {
                        const limite30 = adicionarDiasStr(hojeStr, 30);
                        return dataItem >= hojeStr && dataItem <= limite30;
                    }
                    case "passados": {
                        return dataItem < hojeStr;
                    }
                    case "personalizado": {
                        if (dataInicio && dataItem < dataInicio) return false;
                        if (dataFim && dataItem > dataFim) return false;
                        return true;
                    }
                    case "todos":
                    default:
                        return true;
                }
            })
            .sort((a, b) => {
                const dataA = extrairDataStr(a.age_data);
                const dataB = extrairDataStr(b.age_data);

                if (ordenacao === "maisProximos") {
                    return dataA.localeCompare(dataB);
                } else {
                    return dataB.localeCompare(dataA);
                }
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
                            <p className="text-xs text-[#8b7b76]">
                                Controle de consultas, procedimentos e disponibilidade
                            </p>
                        </div>
                        <Link 
                            href="/adm/agendamentos/cadastrar" 
                            className="flex items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1]"
                        >
                            <CalendarPlus size={19} /> Novo Agendamento
                        </Link>
                    </div>
                </div>

                {/* BARRA DE FILTROS */}
                <div className="border-b border-[#eadbd7] bg-white p-5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                        
                        {/* BUSCA POR PACIENTE */}
                        <div className="relative">
                            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#8b7b76]">
                                Paciente
                            </label>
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
                                    <button
                                        type="button"
                                        onClick={() => setBuscaPaciente("")}
                                        className="absolute right-2.5 text-[#8b7b76] hover:text-[#514743]"
                                    >
                                        <X size={15} />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* FILTRO DE PERÍODO */}
                        <div>
                            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#8b7b76]">
                                Período
                            </label>
                            <select
                                value={filtroPeriodo}
                                onChange={(e) => setFiltroPeriodo(e.target.value)}
                                className="w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
                            >
                                <option value="proximos5Dias">Próximos 5 dias (Padrão)</option>
                                <option value="hoje">Apenas hoje</option>
                                <option value="proximos7Dias">Próximos 7 dias</option>
                                <option value="proximos30Dias">Próximos 30 dias</option>
                                <option value="passados">Anteriores (Passados)</option>
                                <option value="personalizado">Personalizado (de/até)</option>
                                <option value="todos">Todos os períodos</option>
                            </select>
                        </div>

                        {/* FILTRO DE STATUS */}
                        <div>
                            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#8b7b76]">
                                Status
                            </label>
                            <select
                                value={filtroStatus}
                                onChange={(e) => setFiltroStatus(e.target.value)}
                                className="w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
                            >
                                <option value="">Todos os status</option>
                                <option value="Agendado">Agendado</option>
                                <option value="Finalizado">Finalizado</option>
                                <option value="Cancelado">Cancelado</option>
                            </select>
                        </div>

                        {/* FILTRO DE PROFISSIONAL */}
                        <div>
                            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#8b7b76]">
                                Profissional
                            </label>
                            <select
                                value={filtroProfissional}
                                onChange={(e) => setFiltroProfissional(e.target.value)}
                                className="w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
                            >
                                <option value="">Todos os profissionais</option>
                                {profissionais.map((p) => (
                                    <option key={p.pro_id || p.prf_id || p.id} value={p.pro_id || p.prf_id || p.id}>
                                        {p.pro_nome || p.prf_nome || p.nome}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* ORDENAÇÃO */}
                        <div>
                            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#8b7b76]">
                                Ordenação
                            </label>
                            <div className="relative">
                                <select
                                    value={ordenacao}
                                    onChange={(e) => setOrdenacao(e.target.value)}
                                    className="w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
                                >
                                    <option value="maisProximos">Mais próximos primeiro</option>
                                    <option value="maisDistantes">Mais distantes primeiro</option>
                                </select>
                            </div>
                        </div>

                    </div>

                    {/* CAMPOS ADICIONAIS PARA INTERVALO PERSONALIZADO */}
                    {filtroPeriodo === "personalizado" && (
                        <div className="mt-4 flex flex-col gap-3 rounded-lg border border-[#eadbd7] bg-[#fcf0ee]/50 p-3 sm:flex-row sm:items-center">
                            <span className="text-xs font-semibold text-[#514743]">
                                Filtrar por intervalo de datas:
                            </span>
                            <div className="flex items-center gap-2">
                                <label className="text-xs text-[#8b7b76]">De:</label>
                                <input
                                    type="date"
                                    value={dataInicio}
                                    onChange={(e) => setDataInicio(e.target.value)}
                                    className="rounded-lg border border-[#eadbd7] bg-white px-2.5 py-1.5 text-xs text-[#514743] outline-none focus:border-[#b9827d]"
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="text-xs text-[#8b7b76]">Até:</label>
                                <input
                                    type="date"
                                    value={dataFim}
                                    onChange={(e) => setDataFim(e.target.value)}
                                    className="rounded-lg border border-[#eadbd7] bg-white px-2.5 py-1.5 text-xs text-[#514743] outline-none focus:border-[#b9827d]"
                                />
                            </div>
                        </div>
                    )}

                    {/* INFORMATIVO DO FILTRO ATIVO E BOTÃO LIMPAR */}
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
                                <button
                                    type="button"
                                    onClick={() => setFiltroPeriodo("todos")}
                                    className="font-semibold text-[#b9827d] hover:underline"
                                >
                                    Exibir todos os agendamentos &rarr;
                                </button>
                            )}

                            {filtrosAtivos && (
                                <button
                                    type="button"
                                    onClick={limparFiltros}
                                    className="flex items-center gap-1 rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-3 py-1.5 text-xs font-semibold text-[#8b5f5b] transition hover:bg-[#f3e1de]"
                                >
                                    <RotateCcw size={12} />
                                    Limpar filtros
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
                            <Link
                                href="/adm/agendamentos/cadastrar"
                                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#b9827d] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#a66f6b]"
                            >
                                <CalendarPlus size={16} /> Novo Agendamento
                            </Link>
                        </div>
                    ) : !agendamentosFiltrados.length ? (
                        <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fcf0ee] text-[#8b7b76]">
                                <AlertCircle size={24} strokeWidth={1.8} />
                            </div>
                            <h2 className="mt-4 text-sm font-semibold text-[#514743]">
                                {filtroPeriodo === "proximos5Dias" 
                                    ? "Nenhum agendamento previsto para os próximos 5 dias"
                                    : "Nenhum agendamento encontrado com os filtros selecionados"}
                            </h2>
                            <p className="mt-1 text-xs text-[#8b7b76]">
                                Tente alterar os filtros ou verificar a lista completa de agendamentos.
                            </p>
                            <button
                                type="button"
                                onClick={limparFiltros}
                                className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#eadbd7] bg-white px-4 py-2 text-xs font-semibold text-[#514743] shadow-xs transition hover:bg-[#fcf0ee]"
                            >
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

                                    return (
                                        <tr className="bg-white text-sm transition-colors hover:bg-[#fcf0ee]" key={obj.age_id}>
                                            {/* DATA E ETIQUETA DE PROXIMIDADE */}
                                            <td className="px-5 py-4">
                                                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
                                                    <span className="font-semibold text-[#514743]">
                                                        {formatarDataBR(obj.age_data)}
                                                    </span>
                                                    {proximidade && (
                                                        <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${proximidade.cor}`}>
                                                            {proximidade.texto}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* PACIENTE */}
                                            <td className="px-5 py-4 font-medium text-[#514743]">
                                                {obj.paciente_nome}
                                            </td>

                                            {/* PROFISSIONAL */}
                                            <td className="px-5 py-4 text-[#8b7b76]">
                                                {obj.profissional_nome}
                                            </td>

                                            {/* SERVIÇOS */}
                                            <td className="px-5 py-4">
                                                {obj.servicos_nomes ? (
                                                    <div className="flex flex-wrap gap-1 max-w-xs">
                                                        {obj.servicos_nomes.split(", ").map((servNome, idx) => (
                                                            <span
                                                                key={idx}
                                                                className="inline-block rounded-md bg-[#fcf0ee] border border-[#eadbd7] px-2 py-0.5 text-[11px] font-medium text-[#8b5f5b]"
                                                            >
                                                                {servNome}
                                                            </span>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-[#8b7b76] italic">Não informado</span>
                                                )}
                                            </td>

                                            {/* STATUS */}
                                            <td className="px-5 py-4">
                                                <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                                                    obj.age_status === "Agendado"
                                                        ? "bg-blue-100 text-blue-700"
                                                        : obj.age_status === "Cancelado"
                                                            ? "bg-red-100 text-red-700"
                                                            : "bg-green-100 text-green-700"
                                                }`}>
                                                    {obj.age_status}
                                                </span>
                                            </td>

                                            {/* AÇÕES */}
                                            <td className="px-5 py-4">
                                                <div className="flex justify-center gap-3">
                                                    <Link 
                                                        href={`/adm/agendamentos/alterar/${obj.age_id}`} 
                                                        title="Editar agendamento"
                                                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] transition hover:border-[#d8a6a1] hover:bg-[#fcf0ee]"
                                                    >
                                                        <Pencil size={17} />
                                                    </Link>
                                                    <button 
                                                        type="button" 
                                                        title="Cancelar / Excluir agendamento"
                                                        onClick={() => abrirModalExcluir(obj)} 
                                                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] transition hover:border-[#e5b8b0] hover:bg-[#fcf0ee] hover:text-[#b05f58]"
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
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

            {/* MODAL DE CONFIRMAÇÃO DE EXCLUSÃO DE AGENDAMENTO */}
            {modalExcluirAberto && agendamentoParaExcluir && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#eadbd7] bg-white shadow-2xl animate-in fade-in zoom-in duration-200">
                        <div className="p-6 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b05f58]">
                                <Trash2 size={26} />
                            </div>

                            <h3 className="mt-4 text-lg font-bold text-[#514743]">
                                Cancelar / Excluir Agendamento?
                            </h3>

                            <div className="mt-3 rounded-lg border border-[#eadbd7] bg-[#fdf8f7] p-3 text-left text-xs">
                                <p className="text-[#514743]">
                                    <strong>Paciente:</strong> {agendamentoParaExcluir.paciente_nome}
                                </p>
                                <p className="mt-1 text-[#514743]">
                                    <strong>Data:</strong> {formatarDataBR(agendamentoParaExcluir.age_data)}
                                </p>
                                <p className="mt-1 text-[#514743]">
                                    <strong>Profissional:</strong> {agendamentoParaExcluir.profissional_nome}
                                </p>
                                <p className="mt-1 text-[#8b7b76]">
                                    <strong>Status atual:</strong> {agendamentoParaExcluir.age_status}
                                </p>
                            </div>

                            <p className="mt-3 text-xs text-[#8b7b76]">
                                Tem certeza de que deseja remover este agendamento? Se o paciente desmarcou, você também pode apenas editar o status para "Cancelado".
                            </p>

                            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center sm:gap-3">
                                <button
                                    type="button"
                                    disabled={excluindo}
                                    onClick={fecharModalExcluir}
                                    className="rounded-lg border border-[#eadbd7] bg-white px-4 py-2.5 text-sm font-semibold text-[#514743] transition hover:bg-[#fcf0ee]"
                                >
                                    Voltar
                                </button>

                                <button
                                    type="button"
                                    disabled={excluindo}
                                    onClick={confirmarExclusaoAgendamento}
                                    className="flex items-center justify-center gap-2 rounded-lg bg-[#b05f58] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9a4f49] disabled:opacity-50"
                                >
                                    {excluindo ? "Excluindo..." : "Sim, Excluir"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}