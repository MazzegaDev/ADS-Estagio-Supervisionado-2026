"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, RefreshCw, Search } from "lucide-react";
import { apiClient } from "../../../../../utils/apiClient";

const STATUS_RELATORIO = [
    { valor: "", texto: "Todos os status" },
    { valor: "Agendado", texto: "Agendado" },
    { valor: "Concluído", texto: "Concluído" },
    { valor: "Cancelado", texto: "Cancelado" },
    { valor: "Faltou", texto: "Faltou" },
    { valor: "Pendente", texto: "Pendente" }
];

function obterDatasIniciais() {
    const hoje = new Date();
    const hojeLocal = [
        hoje.getFullYear(),
        String(hoje.getMonth() + 1).padStart(2, "0"),
        String(hoje.getDate()).padStart(2, "0")
    ].join("-");

    return {
        inicio: `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-01`,
        fim: hojeLocal
    };
}

function formatarData(data) {
    if (!data) return "—";
    const dataString = typeof data === "string" ? data.slice(0, 10) : "";
    const [ano, mes, dia] = dataString.split("-");
    return ano && mes && dia ? `${dia}/${mes}/${ano}` : "—";
}

function statusEhPendente(agendamento) {
    const data = typeof agendamento.age_data === "string"
        ? agendamento.age_data.slice(0, 10)
        : "";
    const hoje = obterDatasIniciais().fim;

    return agendamento.age_status === "Pendente" ||
        (agendamento.age_status === "Agendado" && data < hoje);
}

function formatarStatus(agendamento) {
    return statusEhPendente(agendamento) ? "Pendente" : agendamento.age_status;
}

function csvSeguro(valor) {
    const texto = String(valor ?? "");
    const protegido = /^[=+\-@]/.test(texto) ? `'${texto}` : texto;
    return `"${protegido.replace(/"/g, '""')}"`;
}

function Indicador({ titulo, valor, detalhe, cor }) {
    return (
        <article className="rounded-xl border border-[#eadbd7] bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-[#8b7b76]">{titulo}</p>
            <p className={`mt-3 text-3xl font-semibold ${cor}`}>{valor}</p>
            {detalhe && <p className="mt-1 text-xs text-[#8b7b76]">{detalhe}</p>}
        </article>
    );
}

export default function RelatorioAgendamentosPage() {
    const datasIniciais = obterDatasIniciais();
    const [dataInicio, setDataInicio] = useState(datasIniciais.inicio);
    const [dataFim, setDataFim] = useState(datasIniciais.fim);
    const [idProfissional, setIdProfissional] = useState("");
    const [status, setStatus] = useState("");
    const [profissionais, setProfissionais] = useState([]);
    const [indicadores, setIndicadores] = useState(null);
    const [agendamentos, setAgendamentos] = useState([]);
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState("");
    const requisicaoAtual = useRef(0);

    useEffect(() => {
        let ativo = true;

        async function carregarProfissionais() {
            try {
                const resposta = await apiClient.get("/profissional");
                if (ativo && Array.isArray(resposta)) setProfissionais(resposta);
            } catch (error) {
                console.error("Erro ao carregar profissionais do relatório", error);
                if (ativo) setErro("Não foi possível carregar a lista de profissionais.");
            }
        }

        carregarProfissionais();
        return () => {
            ativo = false;
        };
    }, []);

    const gerarRelatorio = useCallback(async (event) => {
        event?.preventDefault();
        if (!dataInicio || !dataFim) {
            setErro("Informe a data inicial e a data final.");
            return;
        }
        const hoje = obterDatasIniciais().fim;
        if (dataInicio > hoje) {
            setErro("A data inicial não pode ser futura.");
            return;
        }
        if (dataInicio > dataFim) {
            setErro("A data inicial não pode ser posterior à data final.");
            return;
        }

        const requisicao = ++requisicaoAtual.current;
        const parametros = new URLSearchParams({ dataInicio, dataFim });
        if (idProfissional) parametros.set("idProfissional", idProfissional);
        if (status) parametros.set("status", status);

        setCarregando(true);
        setErro("");
        try {
            const resposta = await apiClient.get(`/relatorios/agendamentos?${parametros.toString()}`);
            if (requisicao !== requisicaoAtual.current) return;
            if (!resposta || !resposta.indicadores || !Array.isArray(resposta.agendamentos)) {
                throw new Error("Formato inesperado na resposta do relatório.");
            }
            setIndicadores(resposta.indicadores);
            setAgendamentos(resposta.agendamentos);
        } catch (error) {
            console.error("Erro ao gerar relatório de agendamentos", error);
            if (requisicao === requisicaoAtual.current) {
                setErro("Não foi possível gerar o relatório. Tente novamente.");
                setIndicadores(null);
                setAgendamentos([]);
            }
        } finally {
            if (requisicao === requisicaoAtual.current) setCarregando(false);
        }
    }, [dataInicio, dataFim, idProfissional, status]);

    function exportarCsv() {
        const colunas = ["Data", "Horário", "Paciente", "Profissional", "Serviços", "Status", "Observações"];
        const linhas = agendamentos.map((agendamento) => [
            formatarData(agendamento.age_data),
            agendamento.age_hora?.slice(0, 5) || "08:00",
            agendamento.paciente_nome,
            agendamento.profissional_nome,
            agendamento.servicos_nomes,
            formatarStatus(agendamento),
            agendamento.age_observacao
        ]);
        const conteudo = [colunas, ...linhas]
            .map((linha) => linha.map(csvSeguro).join(";"))
            .join("\r\n");
        const arquivo = new Blob(["\uFEFF", conteudo], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(arquivo);
        const link = document.createElement("a");
        link.href = url;
        link.download = `relatorio-agendamentos-${dataInicio}-${dataFim}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    }

    const classeCampo = "mt-1 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2.5 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20";

    return (
        <main className="mx-auto w-full max-w-[1500px] px-5 py-8 text-[#514743] sm:px-8 sm:py-10 lg:px-12 lg:py-12">
            <header className="border-b border-[#eadbd7] pb-7 sm:pb-9">
                <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">
                    Relatório de Agendamentos
                </h1>
            </header>

            <form
                onSubmit={gerarRelatorio}
                className="mt-7 grid gap-4 rounded-xl border border-[#eadbd7] bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
            >
                <div>
                    <label htmlFor="dataInicio" className="text-xs font-semibold uppercase tracking-wide text-[#8b7b76]">
                        Data Inicial
                    </label>
                    <input
                        id="dataInicio"
                        type="date"
                        required
                        max={datasIniciais.fim}
                        value={dataInicio}
                        onChange={(event) => {
                            const novaDataInicio = event.target.value;
                            setDataInicio(novaDataInicio);
                            if (dataFim && novaDataInicio > dataFim) setDataFim(novaDataInicio);
                        }}
                        className={classeCampo}
                    />
                </div>
                <div>
                    <label htmlFor="dataFim" className="text-xs font-semibold uppercase tracking-wide text-[#8b7b76]">
                        Data Final
                    </label>
                    <input
                        id="dataFim"
                        type="date"
                        required
                        min={dataInicio || undefined}
                        value={dataFim}
                        onChange={(event) => setDataFim(event.target.value)}
                        className={classeCampo}
                    />
                </div>
                <div>
                    <label htmlFor="profissional" className="text-xs font-semibold uppercase tracking-wide text-[#8b7b76]">
                        Profissional
                    </label>
                    <select
                        id="profissional"
                        value={idProfissional}
                        onChange={(event) => setIdProfissional(event.target.value)}
                        className={classeCampo}
                    >
                        <option value="">Todos os profissionais</option>
                        {profissionais.map((profissional) => (
                            <option key={profissional.pro_id} value={profissional.pro_id}>
                                {profissional.pro_nome}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="status" className="text-xs font-semibold uppercase tracking-wide text-[#8b7b76]">
                        Status
                    </label>
                    <select
                        id="status"
                        value={status}
                        onChange={(event) => setStatus(event.target.value)}
                        className={classeCampo}
                    >
                        {STATUS_RELATORIO.map((opcao) => (
                            <option key={opcao.valor} value={opcao.valor}>{opcao.texto}</option>
                        ))}
                    </select>
                </div>
                <button
                    type="submit"
                    disabled={carregando}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#8b5f5b] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#754e4a] disabled:cursor-wait disabled:opacity-60"
                >
                    <Search size={16} />
                    {carregando ? "Gerando..." : "Gerar relatório"}
                </button>
            </form>

            {erro && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
                    <span>{erro}</span>
                    <button type="button" onClick={gerarRelatorio} className="inline-flex items-center gap-1 font-semibold underline">
                        <RefreshCw size={14} /> Tentar novamente
                    </button>
                </div>
            )}

            <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-5" aria-label="Indicadores de agendamentos">
                <Indicador titulo="Total no período" valor={indicadores?.total ?? "—"} cor="text-[#514743]" />
                <Indicador titulo="Concluídos" valor={indicadores?.concluidos ?? "—"} cor="text-green-700" />
                <Indicador
                    titulo="Cancelados e faltas"
                    valor={indicadores ? Number(indicadores.cancelados) + Number(indicadores.faltas) : "—"}
                    detalhe={indicadores ? `${indicadores.cancelados} cancelados · ${indicadores.faltas} faltas` : ""}
                    cor="text-red-700"
                />
                <Indicador titulo="Pendentes" valor={indicadores?.pendentes ?? "—"} cor="text-orange-700" />
                <Indicador titulo="Agendados" valor={indicadores?.agendados ?? "—"} cor="text-blue-700" />
            </section>

            <section className="mt-8 overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-sm">
                <div className="flex flex-col gap-3 border-b border-[#eadbd7] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="font-semibold">Agendamentos do relatório</h2>
                        <p className="mt-1 text-xs text-[#8b7b76]">
                            {formatarData(dataInicio)} — {formatarData(dataFim)}
                            {indicadores && ` · ${agendamentos.length} registros`}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={exportarCsv}
                        disabled={!agendamentos.length || carregando}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#eadbd7] px-3 py-2 text-sm font-semibold text-[#8b5f5b] transition hover:bg-[#fcf0ee] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Download size={16} /> Exportar CSV
                    </button>
                </div>

                {carregando ? (
                    <p className="px-5 py-12 text-center text-sm text-[#8b7b76]" role="status">
                        Carregando relatório...
                    </p>
                ) : !indicadores ? (
                    <p className="px-5 py-12 text-center text-sm text-[#8b7b76]">
                        Selecione os filtros e clique em “Gerar relatório”.
                    </p>
                ) : agendamentos.length === 0 ? (
                    <p className="px-5 py-12 text-center text-sm text-[#8b7b76]">
                        Nenhum agendamento encontrado para os filtros selecionados.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#eadbd7]">
                            <thead className="bg-[#fcf0ee]">
                                <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-[#514743]">
                                    <th scope="col" className="whitespace-nowrap px-5 py-3">Data</th>
                                    <th scope="col" className="px-5 py-3">Paciente</th>
                                    <th scope="col" className="px-5 py-3">Profissional</th>
                                    <th scope="col" className="px-5 py-3">Serviços</th>
                                    <th scope="col" className="px-5 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#eadbd7]">
                                {agendamentos.map((agendamento) => {
                                    const statusAtual = formatarStatus(agendamento);
                                    const corStatus = statusAtual === "Faltou" || statusAtual === "Cancelado"
                                        ? "bg-red-100 text-red-700"
                                        : statusAtual === "Pendente"
                                            ? "bg-orange-100 text-orange-800"
                                            : statusAtual === "Agendado"
                                                ? "bg-blue-100 text-blue-700"
                                                : "bg-green-100 text-green-700";

                                    return (
                                        <tr key={agendamento.age_id} className="text-sm hover:bg-[#fffafa]">
                                            <td className="whitespace-nowrap px-5 py-4">
                                                {formatarData(agendamento.age_data)} às {agendamento.age_hora?.slice(0, 5) || "08:00"}
                                            </td>
                                            <td className="px-5 py-4 font-medium">{agendamento.paciente_nome || "—"}</td>
                                            <td className="px-5 py-4">{agendamento.profissional_nome || "—"}</td>
                                            <td className="px-5 py-4">{agendamento.servicos_nomes || "—"}</td>
                                            <td className="px-5 py-4">
                                                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${corStatus}`}>
                                                    {statusAtual}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </main>
    );
}
