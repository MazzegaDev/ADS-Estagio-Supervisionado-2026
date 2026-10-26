"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiClient } from "../../../../utils/apiClient";
import toast, { Toaster } from "react-hot-toast";
import { Filter, PackageOpen, Pencil, Search, Trash2, SquarePlus, X, AlertTriangle } from "lucide-react";
import ModalConfirmacao from "../../components/modal/ModalConfirmacao";

export default function InsumoPage() {
	const [insumos, setInsumos] = useState([]);
	const [carregando, setCarregando] = useState(true);
	const [nomeBusca, setNomeBusca] = useState("");
	const [buscaAtiva, setBuscaAtiva] = useState("");
	const [insumoParaExcluir, setInsumoParaExcluir] = useState(null);
	const [excluindo, setExcluindo] = useState(false);

	useEffect(() => {
		carregarInsumos();
	}, []);

	// Buscar insumos
	async function carregarInsumos(nome = "") {
		setCarregando(true);
		try {
			const termo = nome.trim();
			const endpoint = termo ? `/insumo/nome/${encodeURIComponent(termo)}` : "/insumo";
			const response = await apiClient.get(endpoint);
			const lista = termo ? (response ? (Array.isArray(response) ? response : [response]) : []) : (response ?? []);
			setInsumos(lista);
			setBuscaAtiva(termo);
		} catch (error) {
			console.log("Erro ao buscar insumos", error);
			setInsumos([]);
		} finally {
			setCarregando(false);
		}
	}

	function pesquisarInsumo(event) {
		event.preventDefault();
		carregarInsumos(nomeBusca);
	}

	function limparBusca() {
		setNomeBusca("");
		setBuscaAtiva("");
		carregarInsumos("");
	}

	// Deletar Insumo seguro
	async function confirmarExclusaoInsumo() {
		if (!insumoParaExcluir) return;
		setExcluindo(true);

		try {
			const response = await apiClient.delete(`/insumo/${insumoParaExcluir.ins_id}`);
			if (response?.msg) {
				await carregarInsumos(buscaAtiva);
				toast.success(response.msg || "Insumo excluído com sucesso!");
			}
			setInsumoParaExcluir(null);
		} catch (error) {
			console.log("Erro ao deletar o insumo", error);
		} finally {
			setExcluindo(false);
		}
	}

	// Filtro local instantâneo enquanto o usuário digita
	const insumosExibidos = insumos.filter((item) => {
		if (buscaAtiva) return true; // Já veio filtrado do backend
		if (!nomeBusca.trim()) return true;
		return String(item.ins_nome || "")
			.toLowerCase()
			.includes(nomeBusca.trim().toLowerCase());
	});

	const temFiltroAtivo = Boolean(nomeBusca || buscaAtiva);

	return (
		<div className="w-full">
			<Toaster position="top-right" reverseOrder={false} />
			<div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				{/* Cabeçalho */}
				<div className="flex flex-col gap-3 bg-[#f3e1de] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
					<div>
						<h1 className="mt-1 text-lg font-semibold text-[#514743]">Gerenciar insumos</h1>
					</div>

					<Link
						href="/adm/insumos/cadastrar"
						className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] sm:w-auto"
					>
						<SquarePlus size={19} />
						Cadastrar insumo
					</Link>
				</div>

				<div className="border-b border-[#eadbd7] bg-white px-5 py-4">
					<form
						onSubmit={pesquisarInsumo}
						className="flex flex-col gap-3 sm:flex-row sm:items-end"
					>
						<div className="w-full sm:max-w-md">
							<label
								htmlFor="pesquisa-insumo"
								className="mb-1.5 block text-xs font-semibold text-[#514743]"
							>
								Nome do insumo
							</label>
							<div className="relative">
								<Search
									size={17}
									aria-hidden="true"
									className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#b89555]"
								/>
								<input
									id="pesquisa-insumo"
									value={nomeBusca}
									onChange={(event) => setNomeBusca(event.target.value)}
									placeholder="Digite o nome do insumo..."
									aria-label="Pesquisar insumo pelo nome"
									className="h-10 w-full rounded-lg border border-[#eadbd7] bg-white pl-9 pr-10 text-sm text-[#514743] outline-none transition placeholder:text-[#b49da1] focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
								/>
								{nomeBusca && (
									<button
										type="button"
										onClick={limparBusca}
										aria-label="Limpar pesquisa"
										title="Limpar pesquisa"
										className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[#b89555] transition hover:bg-[#fcf0ee] hover:text-[#8b5f5b]"
									>
										<X size={15} />
									</button>
								)}
							</div>
						</div>
						<button
							type="submit"
							className="flex h-10 items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] sm:w-auto"
						>
							<Search size={16} />
							Pesquisar
						</button>
						{temFiltroAtivo && (
							<button
								type="button"
								onClick={limparBusca}
								className="flex h-10 items-center justify-center gap-1.5 rounded-lg border border-[#eadbd7] bg-white px-3 text-sm font-medium text-[#514743] transition hover:border-[#d8a6a1] hover:bg-[#fcf0ee] hover:text-[#8b5f5b] sm:w-auto"
							>
								<X size={16} />
								Limpar filtros
							</button>
						)}
					</form>

					{temFiltroAtivo && (
						<div className="mt-3 text-xs text-[#8b7b76]">
							Exibindo <strong>{insumosExibidos.length}</strong> insumo(s)
						</div>
					)}
				</div>

				<div className="overflow-x-auto">
					{carregando ? (
						<div className="px-5 py-14 text-center text-sm text-[#8b7b76]">
							Carregando insumos...
						</div>
					) : !insumos.length ? (
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b89555]">
								<PackageOpen size={24} strokeWidth={1.8} />
							</div>
							<h2 className="mt-4 text-sm font-semibold text-[#514743]">
								Nenhum insumo cadastrado
							</h2>
						</div>
					) : !insumosExibidos.length ? (
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fcf0ee] text-[#8b7b76]">
								<Filter size={22} strokeWidth={1.8} />
							</div>
							<h2 className="mt-4 text-sm font-semibold text-[#514743]">
								Nenhum insumo corresponde aos filtros
							</h2>
							<p className="mt-1 text-sm text-[#8b7b76]">
								Tente alterar os termos ou limpar os filtros.
							</p>
						</div>
					) : (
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
										Quantidade
									</th>
									<th scope="col" className="px-5 py-3.5 text-center">
										Ações
									</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-[#eadbd7]">
								{insumosExibidos.map((obj) => (
									<tr
										className="bg-white text-sm transition-colors hover:bg-[#fcf0ee]"
										key={obj.ins_id}
									>
										<td className="px-5 py-4 text-[#8b7b76]">{obj.ins_id}</td>
										<td className="px-5 py-4 font-medium text-[#514743]">
											{obj.ins_nome}
										</td>
										<td className="px-5 py-4">
											{(() => {
												const qtd = Number(obj.ins_quantidade) || 0;
												if (qtd <= 0) {
													return (
														<span className="inline-flex items-center gap-1 rounded-md border border-[#eed6a5] bg-[#fff5df] px-2.5 py-1 text-xs font-semibold text-[#91651c]">
															<AlertTriangle size={12} />
															Esgotado (0)
														</span>
													);
												}
												if (qtd <= 5) {
													return (
														<span className="inline-flex items-center gap-1 rounded-md border border-[#eed6a5] bg-[#fff5df] px-2.5 py-1 text-xs font-semibold text-[#91651c]">
															Estoque Baixo ({qtd})
														</span>
													);
												}
												return (
													<span className="inline-flex min-w-10 justify-center rounded-md bg-[#f3d6d2] px-2.5 py-1 text-xs font-semibold text-[#8b5f5b]">
														{qtd} un
													</span>
												);
											})()}
										</td>
										<td className="px-5 py-4">
											<div className="flex justify-center gap-3">
												<Link
													href={`/adm/insumos/alterar/${obj.ins_id}`}
													aria-label={`Editar insumo ${obj.ins_nome}`}
													title="Editar insumo"
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] bg-white text-[#b89555] shadow-sm transition hover:border-[#d8a6a1] hover:bg-[#fcf0ee] hover:text-[#8b5f5b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1]"
												>
													<Pencil size={17} />
												</Link>
												<button
													type="button"
													aria-label={`Excluir insumo ${obj.ins_nome}`}
													title="Excluir insumo"
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] bg-white text-[#b89555] shadow-sm transition hover:border-[#e5b8b0] hover:bg-[#fcf0ee] hover:text-[#b05f58] focus:outline-none focus:ring-2 focus:ring-[#e5b8b0]"
													onClick={() => setInsumoParaExcluir(obj)}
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
				aberto={Boolean(insumoParaExcluir)}
				titulo="Excluir Insumo"
				descricao={
					insumoParaExcluir
						? `Tem certeza que deseja excluir o insumo "${insumoParaExcluir.ins_nome}"? Esta ação removerá o insumo do cadastro da clínica.`
						: ""
				}
				textoConfirmar="Excluir Insumo"
				textoCancelar="Cancelar"
				carregando={excluindo}
				onConfirmar={confirmarExclusaoInsumo}
				onCancelar={() => setInsumoParaExcluir(null)}
			/>
		</div>
	);
}
