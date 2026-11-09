"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, RefreshCw, Search, Users } from "lucide-react";
import { apiClient } from "../../../../../utils/apiClient";

const indicadoresVazios = {
	totalPacientes: 0,
	novosPacientes: 0,
	ativos: 0,
	inativos: 0,
};

function formatarData(data) {
	if (!data) return "—";
	const partes = String(data).slice(0, 10).split("-");
	return partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : "—";
}

function csvSeguro(valor) {
	const texto = String(valor ?? "");
	const protegido = /^[=+\-@]/.test(texto) ? `'${texto}` : texto;
	return `"${protegido.replace(/"/g, '""')}"`;
}

function CartaoIndicador({ titulo, valor, detalhe }) {
	return (
		<article className="rounded-xl border border-[#eadbd7] bg-white p-5 shadow-sm">
			<div className="flex items-center justify-between gap-3">
				<p className="text-sm font-medium text-[#8b7b76]">{titulo}</p>
				<Users size={17} className="text-[#b9827d]" aria-hidden="true" />
			</div>
			<p className="mt-3 text-3xl font-semibold text-[#514743]">{valor}</p>
			{detalhe && <p className="mt-1 text-xs text-[#8b7b76]">{detalhe}</p>}
		</article>
	);
}

function GraficoNovosPacientes({ dados, carregando }) {
	if (!dados.length) {
		return (
			<p className="flex h-44 items-center justify-center rounded-lg border border-dashed border-[#eadbd7] bg-[#fffaf9] p-6 text-center text-sm text-[#8b7b76]">
				{carregando
					? "Carregando dados do gráfico..."
					: "Nenhum novo paciente encontrado no período selecionado."}
			</p>
		);
	}

	const altura = 190;
	const margemTopo = 20;
	const margemBase = 34;
	const margemEsquerda = 38;
	const margemDireita = 16;
	const areaAltura = altura - margemTopo - margemBase;
	const maximo = Math.max(1, ...dados.map((item) => Number(item.quantidade || 0)));
	const larguraSlot = (1000 - margemEsquerda - margemDireita) / dados.length;
	const larguraBarra = Math.max(6, Math.min(30, larguraSlot * 0.62));
	const passoRotulo = Math.ceil(dados.length / 14);

	return (
		<div className="overflow-x-auto">
			<div className="min-w-[500px]">
				<svg
					viewBox={`0 0 1000 ${altura}`}
					className="w-full"
					role="img"
					aria-label="Novos pacientes agrupados por período"
				>
					{[0, Math.ceil(maximo / 2), maximo].map((valor, indice) => {
						const y = margemTopo + areaAltura - (valor / maximo) * areaAltura;
						return (
							<g key={`grade-${indice}`}>
								<line
									x1={margemEsquerda}
									y1={y}
									x2={1000 - margemDireita}
									y2={y}
									stroke="#eadbd7"
									strokeDasharray={valor === 0 ? undefined : "3,3"}
								/>
								<text
									x={margemEsquerda - 8}
									y={y + 4}
									fontSize="11"
									textAnchor="end"
									fill="#8b7b76"
								>
									{valor}
								</text>
							</g>
						);
					})}
					{dados.map((item, indice) => {
						const quantidade = Number(item.quantidade || 0);
						const xCentro = margemEsquerda + indice * larguraSlot + larguraSlot / 2;
						const alturaBarra = (quantidade / maximo) * areaAltura;
						const yBarra = margemTopo + areaAltura - alturaBarra;
						const mostrarRotulo = indice % passoRotulo === 0 || indice === dados.length - 1;

						return (
							<g key={`${item.periodo}-${indice}`}>
								<title>{`${item.periodo}: ${quantidade} ${quantidade === 1 ? "paciente" : "pacientes"}`}</title>
								{quantidade > 0 ? (
									<>
										<rect
											x={xCentro - larguraBarra / 2}
											y={yBarra}
											width={larguraBarra}
											height={alturaBarra}
											rx="3"
											fill="#b9827d"
										/>
										<text
											x={xCentro}
											y={yBarra - 5}
											fontSize="10"
											fontWeight="600"
											textAnchor="middle"
											fill="#514743"
										>
											{quantidade}
										</text>
									</>
								) : (
									<circle
										cx={xCentro}
										cy={margemTopo + areaAltura}
										r="2.5"
										fill="#d8c5c0"
									/>
								)}
								{mostrarRotulo && (
									<text
										x={xCentro}
										y={altura - 8}
										fontSize="10"
										textAnchor="middle"
										fill="#8b7b76"
									>
										{item.periodo}
									</text>
								)}
							</g>
						);
					})}
				</svg>
			</div>
		</div>
	);
}

export default function RelatorioPacientesPage() {
	const [dataCadastroInicio, setDataCadastroInicio] = useState("");
	const [dataCadastroFim, setDataCadastroFim] = useState("");
	const [status, setStatus] = useState("");
	const [buscaTextual, setBuscaTextual] = useState("");
	const [filtrosAtivos, setFiltrosAtivos] = useState({
		dataCadastroInicio: "",
		dataCadastroFim: "",
		status: "",
		buscaTextual: "",
	});
	const [indicadores, setIndicadores] = useState(indicadoresVazios);
	const [grafico, setGrafico] = useState([]);
	const [listaDetalhada, setListaDetalhada] = useState([]);
	const [carregando, setCarregando] = useState(true);
	const [erro, setErro] = useState("");
	const requisicaoAtual = useRef(0);

	const carregarRelatorio = useCallback(async (filtros) => {
		const requisicao = ++requisicaoAtual.current;
		const parametros = new URLSearchParams();
		if (filtros.dataCadastroInicio) {
			parametros.set("dataCadastroInicio", filtros.dataCadastroInicio);
		}
		if (filtros.dataCadastroFim) {
			parametros.set("dataCadastroFim", filtros.dataCadastroFim);
		}
		if (filtros.status) parametros.set("status", filtros.status);
		if (filtros.buscaTextual) parametros.set("buscaTextual", filtros.buscaTextual);

		setCarregando(true);
		setErro("");
		try {
			const query = parametros.toString();
			const resposta = await apiClient.get(
				`/relatorios/pacientes${query ? `?${query}` : ""}`,
			);
			if (requisicao !== requisicaoAtual.current) return;
			if (!resposta) {
				throw new Error("Não foi possível carregar o relatório de pacientes.");
			}
			if (
				!resposta.estatisticas
				|| !Array.isArray(resposta.grafico)
				|| !Array.isArray(resposta.listaDetalhada)
			) {
				throw new Error("Formato inesperado na resposta do relatório.");
			}

			setIndicadores({ ...indicadoresVazios, ...resposta.estatisticas });
			setGrafico(resposta.grafico);
			setListaDetalhada(resposta.listaDetalhada);
			setFiltrosAtivos(filtros);
		} catch (error) {
			console.error("Erro ao carregar relatório de pacientes", error);
			if (requisicao === requisicaoAtual.current) {
				setErro(error.message || "Não foi possível carregar o relatório de pacientes.");
				setIndicadores(indicadoresVazios);
				setGrafico([]);
				setListaDetalhada([]);
			}
		} finally {
			if (requisicao === requisicaoAtual.current) setCarregando(false);
		}
	}, []);

	useEffect(() => {
		carregarRelatorio({
			dataCadastroInicio: "",
			dataCadastroFim: "",
			status: "",
			buscaTextual: "",
		});
	}, [carregarRelatorio]);

	function aplicarFiltros(event) {
		event.preventDefault();
		if (
			dataCadastroInicio
			&& dataCadastroFim
			&& dataCadastroInicio > dataCadastroFim
		) {
			setErro("A data inicial não pode ser posterior à data final.");
			return;
		}

		carregarRelatorio({ dataCadastroInicio, dataCadastroFim, status, buscaTextual: buscaTextual.trim() });
	}

	function limparFiltros() {
		setDataCadastroInicio("");
		setDataCadastroFim("");
		setStatus("");
		setBuscaTextual("");
		carregarRelatorio({
			dataCadastroInicio: "",
			dataCadastroFim: "",
			status: "",
			buscaTextual: "",
		});
	}

	function exportarCsv() {
		const colunas = ["Nome", "CPF", "Telefone", "Data de Cadastro", "Status"];
		const linhas = listaDetalhada.map((paciente) => [
			paciente.nome,
			paciente.cpf,
			paciente.telefone || "—",
			formatarData(paciente.dataCadastro),
			paciente.status,
		]);
		const conteudo = [colunas, ...linhas]
			.map((linha) => linha.map(csvSeguro).join(";"))
			.join("\r\n");
		const arquivo = new Blob(["\uFEFF", conteudo], {
			type: "text/csv;charset=utf-8;",
		});
		const url = URL.createObjectURL(arquivo);
		const link = document.createElement("a");
		const inicio = filtrosAtivos.dataCadastroInicio || "todos";
		const fim = filtrosAtivos.dataCadastroFim || "todos";
		link.href = url;
		link.download = `relatorio-pacientes-${inicio}-${fim}.csv`;
		document.body.appendChild(link);
		link.click();
		link.remove();
		URL.revokeObjectURL(url);
	}

	return (
		<main className="mx-auto w-full max-w-[1500px] space-y-6 px-4 py-6 text-[#514743] sm:px-6 sm:py-8 lg:px-10 lg:py-10">
			<header className="border-b border-[#eadbd7] pb-5">
				<p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8b7b76]">
					Relatórios
				</p>
				<h1 className="mt-1 text-2xl font-bold sm:text-3xl">Relatório de Pacientes</h1>
				<p className="mt-1 text-sm text-[#8b7b76]">
					A data de cadastro é estimada pelo primeiro agendamento; pacientes sem
					agendamentos aparecem sem data.
				</p>
			</header>

			<section className="rounded-xl border border-[#eadbd7] bg-white p-5 shadow-sm">
				<h2 className="mb-4 text-base font-semibold">Filtros</h2>
				<form
					onSubmit={aplicarFiltros}
					className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
				>
					<div>
						<label htmlFor="dataCadastroInicio" className="text-xs font-semibold text-[#8b7b76]">
							Data Inicial
						</label>
						<input
							id="dataCadastroInicio"
							type="date"
							value={dataCadastroInicio}
							max={dataCadastroFim || undefined}
							onChange={(event) => setDataCadastroInicio(event.target.value)}
							className="mt-1 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
						/>
					</div>
					<div>
						<label htmlFor="dataCadastroFim" className="text-xs font-semibold text-[#8b7b76]">
							Data Final
						</label>
						<input
							id="dataCadastroFim"
							type="date"
							value={dataCadastroFim}
							min={dataCadastroInicio || undefined}
							onChange={(event) => setDataCadastroFim(event.target.value)}
							className="mt-1 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
						/>
					</div>
					<div>
						<label htmlFor="statusPaciente" className="text-xs font-semibold text-[#8b7b76]">
							Status
						</label>
						<select
							id="statusPaciente"
							value={status}
							onChange={(event) => setStatus(event.target.value)}
							className="mt-1 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
						>
							<option value="">Todos os status</option>
							<option value="Ativo">Ativo</option>
							<option value="Inativo">Inativo</option>
						</select>
					</div>
					<div className="sm:col-span-2 lg:col-span-2">
						<label htmlFor="buscaTextual" className="text-xs font-semibold text-[#8b7b76]">
							Buscar por Nome ou CPF
						</label>
						<input
							id="buscaTextual"
							type="text"
							value={buscaTextual}
							onChange={(event) => setBuscaTextual(event.target.value)}
							maxLength={100}
							placeholder="Digite um nome ou CPF"
							className="mt-1 w-full rounded-lg border border-[#eadbd7] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
						/>
					</div>
					<div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-5">
						<button
							type="submit"
							disabled={carregando}
							className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#8b5f5b] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#754e4a] disabled:cursor-wait disabled:opacity-60"
						>
							<Search size={16} />
							{carregando ? "Consultando..." : "Aplicar filtros"}
						</button>
						<button
							type="button"
							onClick={exportarCsv}
							disabled={carregando || listaDetalhada.length === 0}
							className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#eadbd7] px-4 py-2.5 text-sm font-semibold text-[#8b5f5b] transition hover:bg-[#fffaf9] disabled:cursor-not-allowed disabled:opacity-50"
						>
							<Download size={16} />
							Exportar CSV
						</button>
						<button
							type="button"
							onClick={limparFiltros}
							disabled={carregando}
							className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-[#8b5f5b] hover:bg-[#fffaf9] disabled:opacity-50"
						>
							<RefreshCw size={15} />
							Limpar
						</button>
					</div>
				</form>
			</section>

			{erro && (
				<div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
					{erro}
				</div>
			)}

			<section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Indicadores de pacientes">
				<CartaoIndicador titulo="Total de pacientes" valor={indicadores.totalPacientes} />
				<CartaoIndicador
					titulo="Novos pacientes"
					valor={indicadores.novosPacientes}
					detalhe="Com primeiro agendamento no recorte consultado"
				/>
				<CartaoIndicador titulo="Ativos" valor={indicadores.ativos} detalhe="Agendamento nos últimos 12 meses ou futuro" />
				<CartaoIndicador titulo="Inativos" valor={indicadores.inativos} detalhe="Sem agendamento recente" />
			</section>

			<section className="rounded-xl border border-[#eadbd7] bg-white p-5 shadow-sm" aria-label="Gráfico de novos pacientes">
				<div className="mb-4 border-b border-[#eadbd7] pb-3">
					<h2 className="text-base font-bold text-[#514743]">Entrada de Novos Pacientes</h2>
					<p className="text-xs text-[#8b7b76]">
						Pacientes agrupados pela data do primeiro agendamento; diário em períodos de até 45 dias e mensal nos demais.
					</p>
				</div>
				<GraficoNovosPacientes dados={grafico} carregando={carregando} />
			</section>

			<section className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-sm">
				<div className="border-b border-[#eadbd7] bg-[#fffaf9] px-5 py-4">
					<h2 className="font-semibold">Pacientes do relatório</h2>
					<p className="mt-1 text-xs text-[#8b7b76]">
						{listaDetalhada.length} {listaDetalhada.length === 1 ? "registro" : "registros"}
						{" · "}data de cadastro estimada pelo primeiro agendamento
					</p>
				</div>
				{carregando ? (
					<p className="px-5 py-12 text-center text-sm text-[#8b7b76]" role="status">
						Carregando relatório de pacientes...
					</p>
				) : erro ? (
					<p className="px-5 py-12 text-center text-sm text-[#8b7b76]">
						Não foi possível exibir os registros até que a consulta seja concluída.
					</p>
				) : listaDetalhada.length === 0 ? (
					<div className="px-5 py-12 text-center text-sm text-[#8b7b76]">
						<p>Nenhum paciente encontrado para os filtros selecionados.</p>
						<p className="mt-1">Ajuste os critérios ou limpe os filtros para consultar novamente.</p>
					</div>
				) : (
					<div className="overflow-x-auto">
						<table className="min-w-full divide-y divide-[#eadbd7] text-left text-sm">
							<thead className="bg-[#fcf0ee] text-[11px] font-semibold uppercase tracking-wider text-[#514743]">
								<tr>
									<th scope="col" className="px-5 py-3">Nome</th>
									<th scope="col" className="px-5 py-3">CPF</th>
									<th scope="col" className="px-5 py-3">Telefone</th>
									<th scope="col" className="px-5 py-3">Data de Cadastro</th>
									<th scope="col" className="px-5 py-3">Status</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-[#eadbd7]">
								{listaDetalhada.map((paciente) => {
									const ativo = paciente.status === "Ativo";
									return (
										<tr key={paciente.paciente_id} className="hover:bg-[#fffafa]">
											<td className="px-5 py-4 font-medium">{paciente.nome || "—"}</td>
											<td className="whitespace-nowrap px-5 py-4">{paciente.cpf || "—"}</td>
											<td className="whitespace-nowrap px-5 py-4">{paciente.telefone || "—"}</td>
											<td className="whitespace-nowrap px-5 py-4">{formatarData(paciente.dataCadastro)}</td>
											<td className="px-5 py-4">
												<span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${ativo ? "bg-[#edf6ef] text-[#2d6a4f]" : "bg-[#fef2f2] text-[#b91c1c]"}`}>
													{paciente.status || "—"}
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
