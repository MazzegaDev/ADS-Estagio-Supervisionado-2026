"use client";

import { Activity, Eye, Filter, Pencil, Search, SquarePlus, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { apiClient } from "../../../../utils/apiClient";
import toast, { Toaster } from "react-hot-toast";
import ModalConfirmacao from "../../components/modal/ModalConfirmacao";

export default function TratamentoPage() {
	const [tratamentos, setTratamentos] = useState([]);
	const [carregando, setCarregando] = useState(true);
	const [buscaPaciente, setBuscaPaciente] = useState("");
	const [buscaTratamento, setBuscaTratamento] = useState("");
	const [tratamentoParaExcluir, setTratamentoParaExcluir] = useState(null);
	const [excluindo, setExcluindo] = useState(false);

	useEffect(() => {
		getTratamentos();
	}, []);

	async function getTratamentos() {
		setCarregando(true);
		try {
			const response = await apiClient.get("/tratamento");
			if (response && Array.isArray(response)) {
				setTratamentos(response);
			} else if (response) {
				setTratamentos(response);
			}
		} catch (erro) {
			console.log("Erro ao buscar tratamentos", erro);
		} finally {
			setCarregando(false);
		}
	}

	async function confirmarExclusaoTratamento() {
		if (!tratamentoParaExcluir) return;
		setExcluindo(true);

		try {
			const response = await apiClient.delete(`/tratamento/${tratamentoParaExcluir.tra_id}`);
			if (response?.msg) {
				await getTratamentos();
				toast.success(response.msg || "Plano de tratamento excluído com sucesso!");
			}
			setTratamentoParaExcluir(null);
		} catch (error) {
			console.log("Erro ao deletar", error);
		} finally {
			setExcluindo(false);
		}
	}

	const tratamentosFiltrados = tratamentos.filter((obj) => {
		const nomePaciente = String(obj.pac_id?.pac_nome || obj.pac_nome || "").toLowerCase();
		const nomeTratamento = String(obj.tra_nome || "").toLowerCase();

		const matchPaciente =
			!buscaPaciente.trim() || nomePaciente.includes(buscaPaciente.trim().toLowerCase());
		const matchTratamento =
			!buscaTratamento.trim() || nomeTratamento.includes(buscaTratamento.trim().toLowerCase());

		return matchPaciente && matchTratamento;
	});

	const temFiltroAtivo = Boolean(buscaPaciente || buscaTratamento);

	function limparFiltros() {
		setBuscaPaciente("");
		setBuscaTratamento("");
	}

	return (
		<div className="w-full">
			<Toaster position="top-right" reverseOrder={false} />
			<div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<div className="bg-[#f3e1de] px-5 py-4">
					<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
						<h1 className="mt-1 text-lg font-semibold text-[#514743]">
							Gerenciar Tratamentos
						</h1>
						<Link
							href="/adm/tratamentos/cadastrar"
							className="flex items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b]"
						>
							<SquarePlus size={19} /> Cadastrar tratamento
						</Link>
					</div>
				</div>

				{/* Filtros */}
				<div className="border-b border-[#eadbd7] bg-white px-5 py-4">
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:items-end">
						<div>
							<label
								htmlFor="filtro-paciente-tratamento"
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
									id="filtro-paciente-tratamento"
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
								htmlFor="filtro-nome-tratamento"
								className="mb-1.5 block text-xs font-semibold text-[#514743]"
							>
								Tratamento / Pacote
							</label>
							<div className="relative">
								<Search
									size={16}
									className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8b7b76]"
								/>
								<input
									id="filtro-nome-tratamento"
									type="search"
									value={buscaTratamento}
									onChange={(e) => setBuscaTratamento(e.target.value)}
									placeholder="Buscar pelo nome do pacote..."
									className="h-10 w-full rounded-lg border border-[#eadbd7] bg-white pl-9 pr-3 text-sm text-[#514743] outline-none transition placeholder:text-[#a89a95] focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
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
							Exibindo <strong>{tratamentosFiltrados.length}</strong> de{" "}
							<strong>{tratamentos.length}</strong> tratamentos
						</div>
					)}
				</div>

				<div className="overflow-x-auto">
					{carregando ? (
						<div className="px-5 py-14 text-center text-sm text-[#8b7b76]">
							Carregando tratamentos...
						</div>
					) : !tratamentos.length ? (
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b89555]">
								<Activity size={24} strokeWidth={1.8} />
							</div>
							<h2 className="mt-4 text-sm font-semibold text-[#514743]">
								Nenhum tratamento cadastrado
							</h2>
						</div>
					) : !tratamentosFiltrados.length ? (
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fcf0ee] text-[#8b7b76]">
								<Filter size={22} strokeWidth={1.8} />
							</div>
							<h2 className="mt-4 text-sm font-semibold text-[#514743]">
								Nenhum tratamento corresponde aos filtros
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
									<th className="px-5 py-3.5">Nome do Pacote</th>
									<th className="px-5 py-3.5">Paciente</th>
									<th className="px-5 py-3.5">Sessões</th>
									<th className="px-5 py-3.5">Valor Total</th>
									<th className="px-5 py-3.5 text-center">Ações</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-[#eadbd7]">
								{tratamentosFiltrados.map((obj) => (
									<tr
										className="bg-white text-sm transition-colors hover:bg-[#fcf0ee]"
										key={obj.tra_id}
									>
										<td className="px-5 py-4 text-[#8b7b76]">{obj.tra_id}</td>
										<td className="px-5 py-4 font-medium text-[#514743]">
											{obj.tra_nome}
										</td>
										<td className="px-5 py-4 text-[#8b7b76]">
											{obj.pac_id?.pac_nome || obj.pac_nome || "-"}
										</td>
										<td className="px-5 py-4 text-[#8b7b76]">
											{obj.tra_quantidadeSessoes}
										</td>
										<td className="px-5 py-4 text-[#8b7b76]">
											{obj.tra_valorTotal != null
												? `R$ ${Number(obj.tra_valorTotal).toFixed(2).replace(".", ",")}`
												: "-"}
										</td>
										<td className="px-5 py-4">
											<div className="flex justify-center gap-3">
												<Link
													href={`/adm/tratamentos/${obj.tra_id}`}
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#b9827d] hover:bg-[#fcf0ee] hover:text-[#b9827d]"
												>
													<Eye size={17} />
												</Link>
												<Link
													href={`/adm/tratamentos/alterar/${obj.tra_id}`}
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#d8a6a1] hover:bg-[#fcf0ee]"
												>
													<Pencil size={17} />
												</Link>
												<button
													type="button"
													title="Excluir tratamento"
													onClick={() => setTratamentoParaExcluir(obj)}
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#e5b8b0] hover:bg-[#fcf0ee] hover:text-[#b05f58]"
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
				aberto={Boolean(tratamentoParaExcluir)}
				titulo="Excluir Plano de Tratamento"
				descricao={
					tratamentoParaExcluir
						? `Tem certeza que deseja excluir o plano de tratamento "${tratamentoParaExcluir.tra_nome}"? Esta ação não pode ser desfeita.`
						: ""
				}
				textoConfirmar="Excluir Tratamento"
				textoCancelar="Cancelar"
				carregando={excluindo}
				onConfirmar={confirmarExclusaoTratamento}
				onCancelar={() => setTratamentoParaExcluir(null)}
			/>
		</div>
	);
}
