"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiClient } from "../../../../utils/apiClient";
import toast, { Toaster } from "react-hot-toast";
import { 
	Clock3, 
	Pencil, 
	Trash2, 
	SquarePlus, 
	Filter, 
	X, 
	AlertTriangle, 
	CalendarDays, 
	ArrowRight,
	Loader2,
	Search
} from "lucide-react";

export default function ServicoPage() {
	const [servicos, setServicos] = useState([]);
	const [buscaNome, setBuscaNome] = useState("");
	const [filtro, setFiltro] = useState("");
	const [fServicos, setFServicos] = useState([]);

	// Estados para o modal de bloqueio / aviso de agendamentos
	const [modalAvisoAberto, setModalAvisoAberto] = useState(false);
	const [modalConfirmarAberto, setModalConfirmarAberto] = useState(false);
	const [servicoSelecionado, setServicoSelecionado] = useState(null);
	const [agendamentosVinculados, setAgendamentosVinculados] = useState([]);
	const [verificandoId, setVerificandoId] = useState(null);
	const [excluindo, setExcluindo] = useState(false);

	useEffect(() => {
		getServicos();
	}, []);

	async function getServicos() {
		try {
			const response = await apiClient.get("/servico");

			if (response) {
				setServicos(response);
				setFServicos(response);
			}
		} catch (error) {
			console.log("Erro ao buscar serviços", error);
		}
	}

	// Inicia a tentativa de exclusão verificando vínculos com agendamentos
	async function tentarExcluirServico(servico) {
		setServicoSelecionado(servico);
		setVerificandoId(servico.serv_id);

		try {
			const agendamentos = await apiClient.get(`/servico/${servico.serv_id}/agendamentos`);
			setVerificandoId(null);

			if (agendamentos && agendamentos.length > 0) {
				// Se possui agendamentos vinculados, exibe o aviso com a listagem e bloqueia
				setAgendamentosVinculados(agendamentos);
				setModalAvisoAberto(true);
			} else {
				// Se não possui agendamentos, abre modal para confirmação segura
				setModalConfirmarAberto(true);
			}
		} catch (error) {
			setVerificandoId(null);
			console.log("Erro ao verificar agendamentos do serviço", error);
		}
	}

	async function confirmarExclusao() {
		if (!servicoSelecionado) return;
		setExcluindo(true);

		try {
			const response = await apiClient.delete(`/servico/${servicoSelecionado.serv_id}`);
			setExcluindo(false);

			if (response?.msg) {
				setModalConfirmarAberto(false);
				setServicoSelecionado(null);
				await getServicos();
				toast.success(response.msg);
			}
		} catch (error) {
			setExcluindo(false);
			console.log("Erro ao deletar o serviço", error);
		}
	}

	function fecharModais() {
		setModalAvisoAberto(false);
		setModalConfirmarAberto(false);
		setServicoSelecionado(null);
		setAgendamentosVinculados([]);
	}

	function formatarData(dataISO) {
		if (!dataISO) return "-";
		const data = new Date(dataISO);
		data.setMinutes(data.getMinutes() + data.getTimezoneOffset());
		return data.toLocaleDateString("pt-BR");
	}

	useEffect(() => {
		let lista = [...servicos];

		if (buscaNome.trim()) {
			const termo = buscaNome.trim().toLowerCase();
			lista = lista.filter((s) =>
				String(s.serv_nome || "").toLowerCase().includes(termo),
			);
		}

		if (filtro) {
			switch (filtro) {
				case "maiorValor":
					lista.sort((a, b) => Number(b.serv_valor) - Number(a.serv_valor));
					break;
				case "menorValor":
					lista.sort((a, b) => Number(a.serv_valor) - Number(b.serv_valor));
					break;
				case "maiorDuracao":
					lista.sort(
						(a, b) => converterDuracao(b.serv_duracao) - converterDuracao(a.serv_duracao),
					);
					break;
				case "menorDuracao":
					lista.sort(
						(a, b) => converterDuracao(a.serv_duracao) - converterDuracao(b.serv_duracao),
					);
					break;
				default:
					break;
			}
		}

		setFServicos(lista);
	}, [servicos, buscaNome, filtro]);

	function limparFiltros() {
		setBuscaNome("");
		setFiltro("");
	}

	function converterDuracao(duracao) {
		if (!duracao) return 0;

		const partes = duracao.split(":");
		const horas = Number(partes[0]);
		const minutos = Number(partes[1]);

		return horas * 60 + minutos;
	}

	const temFiltroAtivo = Boolean(buscaNome || filtro);

	return (
		<div className="w-full">
			<Toaster position="top-right" reverseOrder={false} />

			<div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				{/* CABEÇALHO */}
				<div className="bg-[#f3e1de] px-5 py-4">
					<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
						<div>
							<h1 className="mt-1 text-lg font-semibold text-[#514743]">
								Gerenciar Serviços
							</h1>
							<p className="text-xs text-[#8b7b76]">
								Catálogo de procedimentos e regras de desativação
							</p>
						</div>

						<Link
							href="/adm/servicos/cadastrar"
							className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] sm:w-auto"
						>
							<SquarePlus size={19} />
							Cadastrar serviço
						</Link>
					</div>
				</div>

				{/* FILTROS */}
				<div className="border-b border-[#eadbd7] bg-white px-5 py-4">
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:items-end">
						<div>
							<label htmlFor="filtro-nome-servico" className="mb-1.5 block text-xs font-semibold text-[#514743]">
								Nome do Serviço
							</label>
							<div className="relative">
								<Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8b7b76]" />
								<input
									id="filtro-nome-servico"
									type="search"
									value={buscaNome}
									onChange={(e) => setBuscaNome(e.target.value)}
									placeholder="Buscar pelo nome..."
									className="h-10 w-full rounded-lg border border-[#eadbd7] bg-white pl-9 pr-3 text-sm text-[#514743] outline-none transition placeholder:text-[#a89a95] focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
								/>
							</div>
						</div>

						<div>
							<label htmlFor="filtro-ordenacao-servico" className="mb-1.5 block text-xs font-semibold text-[#514743]">
								Classificar por
							</label>
							<div className="relative">
								<Filter size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#b89555]" />
								<select
									id="filtro-ordenacao-servico"
									value={filtro}
									onChange={(e) => setFiltro(e.target.value)}
									className="h-10 w-full appearance-none rounded-lg border border-[#eadbd7] bg-white pl-9 pr-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
								>
									<option value="">Ordenação padrão</option>
									<option value="maiorValor">Maior valor</option>
									<option value="menorValor">Menor valor</option>
									<option value="maiorDuracao">Maior duração</option>
									<option value="menorDuracao">Menor duração</option>
								</select>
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
							Exibindo <strong>{fServicos.length}</strong> de <strong>{servicos.length}</strong> serviços
						</div>
					)}
				</div>

				{/* CONTEÚDO */}
				<div className="overflow-x-auto">
					{/* NENHUM SERVIÇO CADASTRADO */}
					{!servicos.length ? (
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b89555]">
								<Clock3 size={24} strokeWidth={1.8} />
							</div>

							<h2 className="mt-4 text-sm font-semibold text-[#514743]">
								Nenhum serviço cadastrado
							</h2>
						</div>
					) : !fServicos.length ? (
						/* NENHUM RESULTADO */
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fcf0ee] text-[#8b7b76]">
								<Filter size={22} strokeWidth={1.8} />
							</div>

							<h2 className="mt-4 text-sm font-semibold text-[#514743]">
								Nenhum serviço encontrado
							</h2>

							<p className="mt-1 text-sm text-[#8b7b76]">
								Tente alterar ou limpar o filtro.
							</p>
						</div>
					) : (
						/* TABELA */
						<table className="min-w-full divide-y divide-[#eadbd7]">
							<thead className="bg-[#fcefed]">
								<tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-[#514743]">
									<th scope="col" className="whitespace-nowrap px-5 py-3.5">
										ID
									</th>
									<th scope="col" className="px-5 py-3.5">
										Nome
									</th>
									<th scope="col" className="px-5 py-3.5">
										Duração
									</th>
									<th scope="col" className="px-5 py-3.5">
										Valor
									</th>
									<th scope="col" className="px-5 py-3.5 text-center">
										Ações
									</th>
								</tr>
							</thead>

							<tbody className="divide-y divide-[#eadbd7]">
								{fServicos.map((obj) => (
									<tr
										className="bg-white text-sm transition-colors hover:bg-[#fcf0ee]"
										key={obj.serv_id}
									>
										{/* ID */}
										<td className="px-5 py-4 text-[#8b7b76]">{obj.serv_id}</td>

										{/* NOME */}
										<td className="px-5 py-4 font-medium text-[#514743]">
											{obj.serv_nome}
										</td>

										{/* DURAÇÃO */}
										<td className="px-5 py-4">
											<span className="inline-flex items-center gap-1.5 rounded-md bg-[#f3d6d2] px-2.5 py-1 text-xs font-semibold text-[#8b5f5b]">
												<Clock3 size={14} />
												{obj.serv_duracao ? String(obj.serv_duracao).slice(0, 5) : ""}
											</span>
										</td>

										{/* VALOR */}
										<td className="px-5 py-4 font-semibold text-[#8b5f5b]">
											R$ {Number(obj.serv_valor).toFixed(2)}
										</td>

										{/* AÇÕES */}
										<td className="px-5 py-4">
											<div className="flex justify-center gap-3">
												{/* EDITAR */}
												<Link
													href={`/adm/servicos/alterar/${obj.serv_id}`}
													aria-label={`Editar serviço ${obj.serv_nome}`}
													title="Editar serviço"
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] bg-white text-[#b89555] shadow-sm transition hover:border-[#d8a6a1] hover:bg-[#fcf0ee] hover:text-[#8b5f5b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1]"
												>
													<Pencil size={17} />
												</Link>

												{/* EXCLUIR COM VERIFICAÇÃO */}
												<button
													type="button"
													aria-label={`Excluir serviço ${obj.serv_nome}`}
													title="Excluir serviço"
													disabled={verificandoId === obj.serv_id}
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] bg-white text-[#b89555] shadow-sm transition hover:border-[#e5b8b0] hover:bg-[#fcf0ee] hover:text-[#b05f58] focus:outline-none focus:ring-2 focus:ring-[#e5b8b0] disabled:opacity-50"
													onClick={() => tentarExcluirServico(obj)}
												>
													{verificandoId === obj.serv_id ? (
														<Loader2 size={17} className="animate-spin text-[#b9827d]" />
													) : (
														<Trash2 size={17} />
													)}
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

			{/* MODAL 1: BLOQUEIO / AVISO COM AGENDAMENTOS VINCULADOS */}
			{modalAvisoAberto && servicoSelecionado && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs">
					<div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#eadbd7] bg-white shadow-2xl animate-in fade-in zoom-in duration-200">
						{/* TOPO DO MODAL */}
						<div className="border-b border-[#eadbd7] bg-[#fbf0ee] p-5">
							<div className="flex items-start gap-4">
								<div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
									<AlertTriangle size={24} />
								</div>
								<div className="flex-1">
									<div className="flex items-center justify-between">
										<span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
											Ação Não Permitida
										</span>
										<button
											onClick={fecharModais}
											className="rounded-lg p-1 text-[#8b7b76] hover:bg-[#f3e1de] hover:text-[#514743]"
										>
											<X size={18} />
										</button>
									</div>
									<h2 className="mt-1 text-lg font-bold text-[#514743]">
										Não é possível desativar ou excluir este serviço
									</h2>
									<p className="mt-1 text-sm text-[#8b7b76]">
										O serviço <strong className="text-[#514743] font-semibold">"{servicoSelecionado.serv_nome}"</strong> possui{" "}
										<strong className="text-red-600 font-semibold">{agendamentosVinculados.length}</strong> agendamento(s) vinculado(s).
										Para manter a integridade dos atendimentos da clínica, não é permitido desativar serviços com agendamentos ativos.
									</p>
								</div>
							</div>
						</div>

						{/* LISTAGEM DOS AGENDAMENTOS COM ESSE SERVIÇO */}
						<div className="max-h-72 overflow-y-auto p-5">
							<h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#8b7b76]">
								Agendamentos vinculados a este serviço:
							</h3>

							<div className="overflow-hidden rounded-xl border border-[#eadbd7]">
								<table className="min-w-full divide-y divide-[#eadbd7] text-left text-xs">
									<thead className="bg-[#fcefed] font-semibold text-[#514743]">
										<tr>
											<th className="px-4 py-2.5">Data e horário</th>
											<th className="px-4 py-2.5">Paciente</th>
											<th className="px-4 py-2.5">Profissional</th>
											<th className="px-4 py-2.5">Status</th>
										</tr>
									</thead>
									<tbody className="divide-y divide-[#eadbd7] bg-white text-[#514743]">
										{agendamentosVinculados.map((item) => (
											<tr key={item.age_id} className="hover:bg-[#fcf0ee]/50">
												<td className="px-4 py-2.5 font-medium">
													{formatarData(item.age_data)} às {item.age_hora?.slice(0, 5) || "08:00"}
												</td>
												<td className="px-4 py-2.5 text-[#8b7b76]">
													{item.paciente_nome}
												</td>
												<td className="px-4 py-2.5 text-[#8b7b76]">
													{item.profissional_nome}
												</td>
												<td className="px-4 py-2.5">
													<span
														className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${
															item.age_status === "Agendado"
																? "bg-blue-100 text-blue-700"
																: item.age_status === "Cancelado"
																	? "bg-red-100 text-red-700"
																	: "bg-green-100 text-green-700"
														}`}
													>
														{item.age_status}
													</span>
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						</div>

						{/* RODAPÉ DO MODAL */}
						<div className="flex flex-col-reverse gap-2 border-t border-[#eadbd7] bg-[#fcf0ee]/30 p-4 sm:flex-row sm:justify-end sm:gap-3">
							<button
								type="button"
								onClick={fecharModais}
								className="rounded-lg border border-[#eadbd7] bg-white px-4 py-2 text-sm font-semibold text-[#514743] transition hover:bg-[#f3e1de]"
							>
								Entendi e Fechar
							</button>

							<Link
								href="/adm/agendamentos"
								onClick={fecharModais}
								className="flex items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#a66f6b]"
							>
								<CalendarDays size={16} />
								Gerenciar Agendamentos
								<ArrowRight size={14} />
							</Link>
						</div>
					</div>
				</div>
			)}

			{/* MODAL 2: CONFIRMAÇÃO DE EXCLUSÃO (QUANDO NÃO HÁ VÍNCULOS) */}
			{modalConfirmarAberto && servicoSelecionado && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs">
					<div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#eadbd7] bg-white shadow-2xl animate-in fade-in zoom-in duration-200">
						<div className="p-6 text-center">
							<div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b05f58]">
								<Trash2 size={26} />
							</div>

							<h3 className="mt-4 text-lg font-bold text-[#514743]">
								Excluir Serviço?
							</h3>

							<p className="mt-2 text-sm text-[#8b7b76]">
								Tem certeza que deseja excluir o serviço{" "}
								<strong className="text-[#514743]">"{servicoSelecionado.serv_nome}"</strong>?
								Esta ação removerá o serviço permanentemente.
							</p>

							<div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center sm:gap-3">
								<button
									type="button"
									disabled={excluindo}
									onClick={fecharModais}
									className="rounded-lg border border-[#eadbd7] bg-white px-4 py-2.5 text-sm font-semibold text-[#514743] transition hover:bg-[#fcf0ee]"
								>
									Cancelar
								</button>

								<button
									type="button"
									disabled={excluindo}
									onClick={confirmarExclusao}
									className="flex items-center justify-center gap-2 rounded-lg bg-[#b05f58] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9a4f49] disabled:opacity-50"
								>
									{excluindo ? (
										<>
											<Loader2 size={16} className="animate-spin" />
											Excluindo...
										</>
									) : (
										"Sim, Excluir"
									)}
								</button>
							</div>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
