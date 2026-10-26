"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
	Calendar,
	ClipboardCheck,
	Eye,
	FilePlus2,
	Filter,
	History,
	Search,
	Trash2,
	X,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";
import ModalConfirmacao from "../../components/modal/ModalConfirmacao";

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

export default function ReceitasMedicasPage() {
	const [receitas, setReceitas] = useState([]);
	const [carregando, setCarregando] = useState(true);
	const [buscaPaciente, setBuscaPaciente] = useState("");
	const [buscaAtendimento, setBuscaAtendimento] = useState("");
	const [filtroData, setFiltroData] = useState("");
	const [receitaParaExcluir, setReceitaParaExcluir] = useState(null);
	const [excluindo, setExcluindo] = useState(false);

	useEffect(() => {
		carregarReceitas();
	}, []);

	async function carregarReceitas() {
		setCarregando(true);
		try {
			const receitasResponse = await apiClient.get("/receita-medica/consultarReceitas");
			setReceitas(Array.isArray(receitasResponse) ? receitasResponse : []);
		} catch (error) {
			console.log("Erro ao buscar receitas médicas", error);
			setReceitas([]);
		} finally {
			setCarregando(false);
		}
	}

	async function confirmarExclusaoReceita() {
		if (!receitaParaExcluir) return;
		setExcluindo(true);

		try {
			const response = await apiClient.delete(`/receita-medica/${receitaParaExcluir.reme_id}`);
			if (response?.msg) {
				setReceitas((receitasAtuais) =>
					receitasAtuais.filter((receita) => String(receita.reme_id) !== String(receitaParaExcluir.reme_id)),
				);
				toast.success(response.msg || "Receita médica excluída com sucesso!");
			}
			setReceitaParaExcluir(null);
		} catch (error) {
			console.log("Erro ao deletar receita médica", error);
		} finally {
			setExcluindo(false);
		}
	}

	const receitasFiltradas = receitas.filter((receita) => {
		const pacienteNome = String(receita.pac_id?.pac_nome || "").toLowerCase();
		const matchPaciente =
			!buscaPaciente.trim() || pacienteNome.includes(buscaPaciente.trim().toLowerCase());

		const matchAtendimento =
			!buscaAtendimento.trim() ||
			String(receita.ate_id || "").includes(buscaAtendimento.trim());

		const dataReceita = extrairDataStr(receita.reme_data);
		const matchData = !filtroData || dataReceita === filtroData;

		return matchPaciente && matchAtendimento && matchData;
	});

	const temFiltroAtivo = Boolean(buscaPaciente || buscaAtendimento || filtroData);

	function limparFiltros() {
		setBuscaPaciente("");
		setBuscaAtendimento("");
		setFiltroData("");
	}

	return (
		<div className="w-full">
			<Toaster position="top-right" reverseOrder={false} />
			<div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<div className="flex flex-col gap-4 bg-[#f3e1de] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
					<div>
						<h1 className="text-lg font-semibold text-[#514743]">
							Gerenciar receitas médicas
						</h1>
					</div>
					<Link
						href="/adm/receitas-medicas/cadastrar"
						className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] sm:w-auto"
					>
						<FilePlus2 size={18} />
						Cadastrar receita
					</Link>
				</div>

				{/* Filtros */}
				<div className="border-b border-[#eadbd7] bg-white px-5 py-4">
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
						<div>
							<label
								htmlFor="filtro-paciente-receita"
								className="mb-1.5 block text-xs font-semibold text-[#514743]"
							>
								Paciente
							</label>
							<div className="relative">
								<Search
									size={16}
									className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8b7b76]"
								/>
								<input
									id="filtro-paciente-receita"
									type="search"
									value={buscaPaciente}
									onChange={(e) => setBuscaPaciente(e.target.value)}
									placeholder="Buscar pelo paciente..."
									className="h-10 w-full rounded-lg border border-[#eadbd7] bg-white pl-9 pr-3 text-sm text-[#514743] outline-none transition placeholder:text-[#a89a95] focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
								/>
							</div>
						</div>

						<div>
							<label
								htmlFor="filtro-atendimento-receita"
								className="mb-1.5 block text-xs font-semibold text-[#514743]"
							>
								ID do Atendimento
							</label>
							<div className="relative">
								<History
									size={16}
									className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#b89555]"
								/>
								<input
									id="filtro-atendimento-receita"
									type="search"
									value={buscaAtendimento}
									onChange={(e) => setBuscaAtendimento(e.target.value)}
									placeholder="Ex.: 12"
									className="h-10 w-full rounded-lg border border-[#eadbd7] bg-white pl-9 pr-3 text-sm text-[#514743] outline-none transition placeholder:text-[#a89a95] focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
								/>
							</div>
						</div>

						<div>
							<label
								htmlFor="filtro-data-receita"
								className="mb-1.5 block text-xs font-semibold text-[#514743]"
							>
								Data da receita
							</label>
							<div className="relative">
								<Calendar
									size={16}
									className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#b89555]"
								/>
								<input
									id="filtro-data-receita"
									type="date"
									value={filtroData}
									onChange={(e) => setFiltroData(e.target.value)}
									className="h-10 w-full rounded-lg border border-[#eadbd7] bg-white pl-9 pr-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
								/>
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
							Exibindo <strong>{receitasFiltradas.length}</strong> de{" "}
							<strong>{receitas.length}</strong> receitas médicas
						</div>
					)}
				</div>

				<div className="overflow-x-auto">
					{carregando ? (
						<div className="px-5 py-14 text-center text-sm text-[#8b7b76]">
							Carregando receitas médicas...
						</div>
					) : !receitas.length ? (
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b89555]">
								<ClipboardCheck size={24} strokeWidth={1.8} />
							</div>
							<h2 className="mt-4 text-sm font-semibold text-[#514743]">
								Nenhuma receita médica cadastrada
							</h2>
						</div>
					) : !receitasFiltradas.length ? (
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fcf0ee] text-[#8b7b76]">
								<Filter size={22} strokeWidth={1.8} />
							</div>
							<h2 className="mt-4 text-sm font-semibold text-[#514743]">
								Nenhuma receita médica corresponde aos filtros
							</h2>
							<p className="mt-1 text-sm text-[#8b7b76]">
								Tente alterar os termos ou limpar os filtros.
							</p>
						</div>
					) : (
						<table className="min-w-full divide-y divide-[#eadbd7]">
							<thead className="bg-[#fcefed]">
								<tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-[#514743]">
									<th className="px-5 py-3.5">ID</th>
									<th className="px-5 py-3.5">Atendimento</th>
									<th className="px-5 py-3.5">Paciente</th>
									<th className="px-5 py-3.5">Data</th>
									<th className="px-5 py-3.5 text-center">Ações</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-[#eadbd7]">
								{receitasFiltradas.map((receita) => (
									<tr
										key={receita.reme_id}
										className="bg-white text-sm transition-colors hover:bg-[#fcf0ee]"
									>
										<td className="px-5 py-4 text-[#8b7b76]">{receita.reme_id}</td>
										<td className="px-5 py-4 font-medium text-[#514743]">
											#{receita.ate_id}
										</td>
										<td className="px-5 py-4 text-[#514743]">
											{receita.pac_id?.pac_nome || "Não informado"}
										</td>
										<td className="px-5 py-4 text-[#6f615d]">
											{formatarData(receita.reme_data)}
										</td>
										<td className="px-5 py-4">
											<div className="flex justify-center gap-3">
												<Link
													href={`/adm/receitas-medicas/${receita.reme_id}`}
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#b9827d] hover:bg-[#fcf0ee] hover:text-[#b9827d]"
												>
													<Eye size={17} />
												</Link>
												<button
													type="button"
													onClick={() => setReceitaParaExcluir(receita)}
													aria-label={`Deletar receita médica ${receita.reme_id}`}
													title="Deletar receita médica"
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] transition hover:border-[#e5b8b0] hover:bg-[#fcf0ee] hover:text-[#b05f58] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1]"
												>
													<Trash2 size={17} />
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

			<ModalConfirmacao
				aberto={Boolean(receitaParaExcluir)}
				titulo="Excluir Receita Médica"
				descricao={
					receitaParaExcluir
						? `Tem certeza que deseja excluir a receita médica #${receitaParaExcluir.reme_id} do paciente ${receitaParaExcluir.pac_id?.pac_nome || ""}? Esta ação não pode ser desfeita.`
						: ""
				}
				textoConfirmar="Excluir Receita"
				textoCancelar="Cancelar"
				carregando={excluindo}
				onConfirmar={confirmarExclusaoReceita}
				onCancelar={() => setReceitaParaExcluir(null)}
			/>
		</div>
	);
}
