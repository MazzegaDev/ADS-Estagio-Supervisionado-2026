"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
	Activity,
	AlertCircle,
	Calendar,
	CheckCircle2,
	Clock3,
	Eye,
	FilePlus2,
	Filter,
	Pencil,
	Search,
	Stethoscope,
	Trash2,
	X,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";
import ModalConfirmacao from "../../components/modal/ModalConfirmacao";

function obterApresentacaoStatus(status) {
	const statusNormalizado = String(status || "")
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.trim()
		.toLowerCase();

	const apresentacoes = {
		"nao iniciado": {
			label: "Não iniciado",
			className: "border-[#eed6a5] bg-[#fff5df] text-[#91651c]",
			Icone: Clock3,
		},
		iniciado: {
			label: "Iniciado",
			className: "border-[#c9d9ed] bg-[#edf4fc] text-[#45698d]",
			Icone: Activity,
		},
		concluido: {
			label: "Concluído",
			className: "border-[#c9dfce] bg-[#edf6ef] text-[#4d7657]",
			Icone: CheckCircle2,
		},
	};

	return (
		apresentacoes[statusNormalizado] || {
			label: status || "Não informado",
			className: "border-[#eadbd7] bg-[#f8f3f1] text-[#6f615d]",
			Icone: AlertCircle,
		}
	);
}

function extrairDataStr(data) {
	if (!data) return "";
	const dataString = String(data);
	const match = dataString.match(/^(\d{4}-\d{2}-\d{2})/);
	return match ? match[1] : "";
}

function formatarData(data) {
	if (!data) return "Não informada";

	const dataString = String(data);
	const dataSomente = dataString.match(/^(\d{4})-(\d{2})-(\d{2})/);
	const dataFormatada = dataSomente
		? new Date(Number(dataSomente[1]), Number(dataSomente[2]) - 1, Number(dataSomente[3]))
		: new Date(data);

	if (Number.isNaN(dataFormatada.getTime())) return dataString;
	return dataFormatada.toLocaleDateString("pt-BR");
}

export default function AtendimentosPage() {
	const [atendimentos, setAtendimentos] = useState([]);
	const [carregando, setCarregando] = useState(true);
	const [busca, setBusca] = useState("");
	const [statusFiltro, setStatusFiltro] = useState("");
	const [profissionalFiltro, setProfissionalFiltro] = useState("");
	const [dataFiltro, setDataFiltro] = useState("");
	const [excluindoId, setExcluindoId] = useState(null);

	useEffect(() => {
		async function carregarAtendimentos() {
			try {
				const atendimentosResponse = await apiClient.get("/atendimento");

				if (!Array.isArray(atendimentosResponse)) {
					throw new Error("A resposta de atendimentos está indisponível.");
				}

				setAtendimentos(atendimentosResponse);
			} catch (error) {
				console.error("Erro ao carregar atendimentos", error);
			} finally {
				setCarregando(false);
			}
		}

		carregarAtendimentos();
	}, []);

	// Lista de profissionais únicos para o select
	const profissionaisDisponiveis = [
		...new Set(
			atendimentos
				.map(
					(atendimento) =>
						atendimento.age_id?.profissional_nome || atendimento.profissional_nome,
				)
				.filter(Boolean),
		),
	].sort();

	const atendimentosFiltrados = atendimentos.filter((atendimento) => {
		const termoBusca = busca.trim().toLocaleLowerCase("pt-BR");
		const paciente =
			atendimento.tra_id?.pac_id?.pac_nome ||
			atendimento.paciente_nome ||
			"";
		const profissional =
			atendimento.age_id?.profissional_nome ||
			atendimento.profissional_nome ||
			"";
		const dataAtendimento = extrairDataStr(
			atendimento.ate_data || atendimento.age_id?.age_data,
		);

		const camposBusca = [
			atendimento.ate_id,
			atendimento.ate_tipo,
			paciente,
			profissional,
		]
			.map((valor) => String(valor || "").toLocaleLowerCase("pt-BR"))
			.join(" ");

		const statusAtual = obterApresentacaoStatus(atendimento.ate_status).label;

		const bateBusca = !termoBusca || camposBusca.includes(termoBusca);
		const bateStatus = !statusFiltro || statusAtual === statusFiltro;
		const bateProfissional =
			!profissionalFiltro ||
			profissional.toLocaleLowerCase("pt-BR") ===
				profissionalFiltro.toLocaleLowerCase("pt-BR");
		const bateData = !dataFiltro || dataAtendimento === dataFiltro;

		return bateBusca && bateStatus && bateProfissional && bateData;
	});

	const temFiltroAtivo = Boolean(busca || statusFiltro || profissionalFiltro || dataFiltro);

	function limparFiltros() {
		setBusca("");
		setStatusFiltro("");
		setProfissionalFiltro("");
		setDataFiltro("");
	}

	const [atendimentoParaExcluir, setAtendimentoParaExcluir] = useState(null);
	const [excluindoAtendimento, setExcluindoAtendimento] = useState(false);

	async function confirmarExclusaoAtendimento() {
		if (!atendimentoParaExcluir) return;
		const id = atendimentoParaExcluir.ate_id;
		setExcluindoAtendimento(true);

		try {
			const response = await apiClient.delete(`/atendimento/${id}`);
			if (!response) return;

			setAtendimentos((lista) =>
				lista.filter((atendimento) => String(atendimento.ate_id) !== String(id)),
			);
			toast.success(response.msg || "Atendimento excluído com sucesso!");
			setAtendimentoParaExcluir(null);
		} catch (error) {
			console.error(`Erro ao excluir atendimento ${id}`, error);
		} finally {
			setExcluindoAtendimento(false);
		}
	}

	return (
		<div className="w-full">
			<Toaster position="top-right" reverseOrder={false} />
			<div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<div className="flex flex-col gap-4 bg-[#f3e1de] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
					<h1 className="text-lg font-semibold text-[#514743]">Gerenciar Atendimentos</h1>
					<Link
						href="/adm/atendimentos/cadastrar"
						className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] sm:w-auto"
					>
						<FilePlus2 size={18} />
						Cadastrar atendimento
					</Link>
				</div>

				{/* Barra de Filtros */}
				<div className="border-b border-[#eadbd7] bg-white px-5 py-4">
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
						{/* Busca por paciente, código ou tipo */}
						<div className="lg:col-span-2">
							<label
								htmlFor="buscar-atendimentos"
								className="mb-1.5 block text-xs font-semibold text-[#514743]"
							>
								Paciente, tipo ou código
							</label>
							<div className="relative">
								<Search
									size={17}
									className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8b7b76]"
								/>
								<input
									id="buscar-atendimentos"
									type="search"
									value={busca}
									onChange={(event) => setBusca(event.target.value)}
									placeholder="Buscar por paciente, tipo ou código..."
									className="h-10 w-full rounded-lg border border-[#eadbd7] bg-white pl-9 pr-3 text-sm text-[#514743] outline-none transition placeholder:text-[#a89a95] focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
								/>
							</div>
						</div>

						{/* Filtro por Profissional */}
						<div>
							<label
								htmlFor="filtrar-profissional-atendimento"
								className="mb-1.5 block text-xs font-semibold text-[#514743]"
							>
								Profissional
							</label>
							<div className="relative">
								<Stethoscope
									size={16}
									className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#b89555]"
								/>
								<select
									id="filtrar-profissional-atendimento"
									value={profissionalFiltro}
									onChange={(event) => setProfissionalFiltro(event.target.value)}
									className="h-10 w-full appearance-none rounded-lg border border-[#eadbd7] bg-white pl-9 pr-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
								>
									<option value="">Todos os profissionais</option>
									{profissionaisDisponiveis.map((prof) => (
										<option key={prof} value={prof}>
											{prof}
										</option>
									))}
								</select>
							</div>
						</div>

						{/* Filtro por Data */}
						<div>
							<label
								htmlFor="filtrar-data-atendimento"
								className="mb-1.5 block text-xs font-semibold text-[#514743]"
							>
								Data do atendimento
							</label>
							<div className="relative">
								<Calendar
									size={16}
									className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#b89555]"
								/>
								<input
									id="filtrar-data-atendimento"
									type="date"
									value={dataFiltro}
									onChange={(event) => setDataFiltro(event.target.value)}
									className="h-10 w-full rounded-lg border border-[#eadbd7] bg-white pl-9 pr-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
								/>
							</div>
						</div>

						{/* Filtro por Status */}
						<div>
							<label
								htmlFor="filtrar-status-atendimento"
								className="mb-1.5 block text-xs font-semibold text-[#514743]"
							>
								Status
							</label>
							<div className="relative">
								<Filter
									size={16}
									className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#b89555]"
								/>
								<select
									id="filtrar-status-atendimento"
									value={statusFiltro}
									onChange={(event) => setStatusFiltro(event.target.value)}
									className="h-10 w-full appearance-none rounded-lg border border-[#eadbd7] bg-white pl-9 pr-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
								>
									<option value="">Todos os status</option>
									<option value="Não iniciado">Não iniciado</option>
									<option value="Iniciado">Iniciado</option>
									<option value="Concluído">Concluído</option>
								</select>
							</div>
						</div>
					</div>

					{temFiltroAtivo && (
						<div className="mt-3 flex items-center justify-between border-t border-[#eadbd7]/60 pt-3">
							<span className="text-xs text-[#8b7b76]">
								Exibindo <strong>{atendimentosFiltrados.length}</strong> de{" "}
								<strong>{atendimentos.length}</strong> atendimentos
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
							Carregando atendimentos...
						</div>
					) : !atendimentos.length ? (
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b89555]">
								<Activity size={24} strokeWidth={1.8} />
							</div>
							<h2 className="mt-4 text-sm font-semibold text-[#514743]">
								Nenhum atendimento encontrado
							</h2>
						</div>
					) : !atendimentosFiltrados.length ? (
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fcf0ee] text-[#8b7b76]">
								<Filter size={22} strokeWidth={1.8} />
							</div>
							<h2 className="mt-4 text-sm font-semibold text-[#514743]">
								Nenhum atendimento corresponde aos filtros
							</h2>
							<p className="mt-1 text-sm text-[#8b7b76]">
								Tente alterar os termos ou limpar os filtros.
							</p>
						</div>
					) : (
						<table className="min-w-full divide-y divide-[#eadbd7]">
							<thead className="bg-[#fcefed]">
								<tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-[#514743]">
									<th className="px-5 py-3.5">Data</th>
									<th className="px-5 py-3.5">Paciente</th>
									<th className="px-5 py-3.5">Profissional</th>
									<th className="px-5 py-3.5">Tipo</th>
									<th className="px-5 py-3.5">Status</th>
									<th className="px-5 py-3.5 text-center">Ações</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-[#eadbd7]">
								{atendimentosFiltrados.map((atendimento) => {
									const status = obterApresentacaoStatus(atendimento.ate_status);
									const StatusIcone = status.Icone;

									return (
										<tr
											key={atendimento.ate_id}
											className="bg-white text-sm transition-colors hover:bg-[#fcf0ee]"
										>
											<td className="px-5 py-4 font-medium text-[#514743]">
												{formatarData(
													atendimento.ate_data || atendimento.age_id?.age_data,
												)} às {atendimento.age_id?.age_hora?.slice(0, 5) || "08:00"}
											</td>
											<td className="px-5 py-4 text-[#6f615d]">
												{atendimento.tra_id?.pac_id?.pac_nome ||
													atendimento.paciente_nome ||
													"Não informado"}
											</td>
											<td className="px-5 py-4 text-[#6f615d]">
												{atendimento.age_id?.profissional_nome ||
													atendimento.profissional_nome ||
													"Não informado"}
											</td>
											<td className="px-5 py-4 text-[#6f615d]">
												{atendimento.ate_tipo || "Não informado"}
											</td>
											<td className="px-5 py-4">
												<span
													className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${status.className}`}
												>
													<StatusIcone size={14} />
													{status.label}
												</span>
											</td>
											<td className="px-5 py-4">
												<div className="flex items-center justify-center gap-2">
													{/* Ver detalhes */}
													<Link
														href={`/adm/atendimentos/${atendimento.ate_id}`}
														aria-label={`Mais detalhes do atendimento ${atendimento.ate_id}`}
														title="Mais detalhes"
														className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] transition hover:border-[#b9827d] hover:bg-[#fcf0ee] hover:text-[#b9827d] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1]"
													>
														<Eye size={17} />
													</Link>

													{/* Alterar */}
													<Link
														href={`/adm/atendimentos/alterar/${atendimento.ate_id}`}
														aria-label={`Alterar atendimento ${atendimento.ate_id}`}
														title="Alterar atendimento"
														className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] transition hover:border-[#b9827d] hover:bg-[#fcf0ee] hover:text-[#b9827d] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1]"
													>
														<Pencil size={17} />
													</Link>

													{/* Excluir */}
													<button
														type="button"
														onClick={() => setAtendimentoParaExcluir(atendimento)}
														aria-label={`Excluir atendimento ${atendimento.ate_id}`}
														title="Excluir atendimento"
														className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b9827d] transition hover:border-[#b9827d] hover:bg-[#fcf0ee] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1]"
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

			<ModalConfirmacao
				aberto={Boolean(atendimentoParaExcluir)}
				titulo="Excluir Atendimento"
				descricao={
					atendimentoParaExcluir
						? `Tem certeza que deseja excluir o atendimento #${atendimentoParaExcluir.ate_id}? Esta ação não pode ser desfeita.`
						: ""
				}
				textoConfirmar="Excluir Atendimento"
				textoCancelar="Cancelar"
				carregando={excluindoAtendimento}
				onConfirmar={confirmarExclusaoAtendimento}
				onCancelar={() => setAtendimentoParaExcluir(null)}
			/>
		</div>
	);
}
