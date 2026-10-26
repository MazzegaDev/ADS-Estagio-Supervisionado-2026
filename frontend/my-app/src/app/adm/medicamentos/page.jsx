"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList, Filter, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";
import ModalConfirmacao from "../../components/modal/ModalConfirmacao";

export default function MedicamentosPage() {
	const [medicamentos, setMedicamentos] = useState([]);
	const [carregando, setCarregando] = useState(true);
	const [buscaPrincipioAtivo, setBuscaPrincipioAtivo] = useState("");
	const [tipoSelecionado, setTipoSelecionado] = useState("");
	const [modoSelecionado, setModoSelecionado] = useState("");
	const [unidadeSelecionada, setUnidadeSelecionada] = useState("");
	const [medicamentoParaExcluir, setMedicamentoParaExcluir] = useState(null);
	const [excluindo, setExcluindo] = useState(false);

	async function carregarMedicamentos() {
		setCarregando(true);
		try {
			const response = await apiClient.get("/medicamento");
			setMedicamentos(Array.isArray(response) ? response : []);
		} catch (error) {
			console.log("Erro ao buscar medicamentos", error);
			setMedicamentos([]);
		} finally {
			setCarregando(false);
		}
	}

	async function confirmarExclusaoMedicamento() {
		if (!medicamentoParaExcluir) return;
		setExcluindo(true);

		try {
			const response = await apiClient.delete(`/medicamento/${medicamentoParaExcluir.med_id}`);
			if (response?.msg) {
				setMedicamentos((atuais) => atuais.filter((m) => m.med_id !== medicamentoParaExcluir.med_id));
				toast.success(response.msg || "Medicamento excluído com sucesso!");
			}
			setMedicamentoParaExcluir(null);
		} catch (error) {
			console.log("Erro ao deletar medicamento", error);
		} finally {
			setExcluindo(false);
		}
	}

	useEffect(() => {
		carregarMedicamentos();
	}, []);

	function nomeTipo(tipo) {
		if (tipo === "Interno") return "Interno";
		if (tipo === "Externo") return "Externo";
		return "Não informado";
	}

	const modosDeConsumo = [
		...new Set(medicamentos.map((medicamento) => medicamento.med_modoDeConsumo).filter(Boolean)),
	].sort();

	const unidadesDeMedida = [
		...new Set(medicamentos.map((medicamento) => medicamento.med_unidadeDeMedida).filter(Boolean)),
	].sort();

	const medicamentosFiltrados = medicamentos.filter((medicamento) => {
		const matchBusca =
			!buscaPrincipioAtivo.trim() ||
			String(medicamento.med_principioAtivo || "")
				.toLowerCase()
				.includes(buscaPrincipioAtivo.trim().toLowerCase());

		const matchTipo = !tipoSelecionado || medicamento.med_tipo === tipoSelecionado;
		const matchModo = !modoSelecionado || medicamento.med_modoDeConsumo === modoSelecionado;
		const matchUnidade =
			!unidadeSelecionada || medicamento.med_unidadeDeMedida === unidadeSelecionada;

		return matchBusca && matchTipo && matchModo && matchUnidade;
	});

	const temFiltroAtivo = Boolean(
		buscaPrincipioAtivo || tipoSelecionado || modoSelecionado || unidadeSelecionada,
	);

	function limparFiltros() {
		setBuscaPrincipioAtivo("");
		setTipoSelecionado("");
		setModoSelecionado("");
		setUnidadeSelecionada("");
	}

	return (
		<div className="w-full">
			<Toaster position="top-right" reverseOrder={false} />
			<div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<div className="flex flex-col gap-4 bg-[#f3e1de] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
					<div>
						<h1 className="text-lg font-semibold text-[#514743]">Gerenciar medicamentos</h1>
					</div>
					<Link
						href="/adm/medicamentos/cadastrar"
						className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] sm:w-auto"
					>
						<Plus size={18} />
						Cadastrar medicamento
					</Link>
				</div>

				<div className="overflow-x-auto">
					{carregando ? (
						<div className="px-5 py-14 text-center text-sm text-[#8b7b76]">
							Carregando medicamentos...
						</div>
					) : !medicamentos.length ? (
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b89555]">
								<ClipboardList size={24} strokeWidth={1.8} />
							</div>
							<h2 className="mt-4 text-sm font-semibold text-[#514743]">
								Nenhum medicamento cadastrado
							</h2>
							<p className="mt-1 text-sm text-[#8b7b76]">
								Use o botão acima para cadastrar o primeiro.
							</p>
						</div>
					) : (
						<>
							{/* Barra de Filtros */}
							<div className="border-b border-[#eadbd7] bg-white px-5 py-4">
								<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
									<div>
										<label
											htmlFor="filtro-principio-ativo"
											className="mb-1.5 block text-xs font-semibold text-[#514743]"
										>
											Princípio ativo / Nome
										</label>
										<div className="relative">
											<Search
												size={16}
												className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8b7b76]"
											/>
											<input
												id="filtro-principio-ativo"
												type="search"
												value={buscaPrincipioAtivo}
												onChange={(e) => setBuscaPrincipioAtivo(e.target.value)}
												placeholder="Buscar princípio ativo..."
												className="h-10 w-full rounded-lg border border-[#eadbd7] bg-white pl-9 pr-3 text-sm text-[#514743] outline-none transition placeholder:text-[#a89a95] focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
											/>
										</div>
									</div>

									<div>
										<label
											htmlFor="filtro-tipo-uso"
											className="mb-1.5 block text-xs font-semibold text-[#514743]"
										>
											Tipo de uso
										</label>
										<div className="relative">
											<Filter
												size={16}
												className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#b89555]"
											/>
											<select
												id="filtro-tipo-uso"
												value={tipoSelecionado}
												onChange={(event) => setTipoSelecionado(event.target.value)}
												className="h-10 w-full appearance-none rounded-lg border border-[#eadbd7] bg-white pl-9 pr-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
											>
												<option value="">Todos os tipos</option>
												<option value="Interno">Uso interno</option>
												<option value="Externo">Uso externo</option>
											</select>
										</div>
									</div>

									<div>
										<label
											htmlFor="filtro-modo-consumo"
											className="mb-1.5 block text-xs font-semibold text-[#514743]"
										>
											Modo de consumo
										</label>
										<select
											id="filtro-modo-consumo"
											value={modoSelecionado}
											onChange={(event) => setModoSelecionado(event.target.value)}
											className="h-10 w-full rounded-lg border border-[#eadbd7] bg-white px-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
										>
											<option value="">Todos os modos</option>
											{modosDeConsumo.map((modo) => (
												<option key={modo} value={modo}>
													{modo}
												</option>
											))}
										</select>
									</div>

									<div>
										<label
											htmlFor="filtro-unidade-medida"
											className="mb-1.5 block text-xs font-semibold text-[#514743]"
										>
											Unidade de medida
										</label>
										<select
											id="filtro-unidade-medida"
											value={unidadeSelecionada}
											onChange={(event) => setUnidadeSelecionada(event.target.value)}
											className="h-10 w-full rounded-lg border border-[#eadbd7] bg-white px-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
										>
											<option value="">Todas as unidades</option>
											{unidadesDeMedida.map((unidade) => (
												<option key={unidade} value={unidade}>
													{unidade}
												</option>
											))}
										</select>
									</div>
								</div>

								{temFiltroAtivo && (
									<div className="mt-3 flex items-center justify-between border-t border-[#eadbd7]/60 pt-3">
										<span className="text-xs text-[#8b7b76]">
											Exibindo <strong>{medicamentosFiltrados.length}</strong> de{" "}
											<strong>{medicamentos.length}</strong> medicamentos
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

							{medicamentosFiltrados.length ? (
								<table className="min-w-full divide-y divide-[#eadbd7]">
									<thead className="bg-[#fcefed]">
										<tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-[#514743]">
											<th className="px-5 py-3.5">ID</th>
											<th className="px-5 py-3.5">Princípio ativo</th>
											<th className="px-5 py-3.5">Modo de consumo</th>
											<th className="px-5 py-3.5">Unidade de medida</th>
											<th className="px-5 py-3.5">Tipo de uso</th>
											<th className="px-5 py-3.5 text-center">Ações</th>
										</tr>
									</thead>
									<tbody className="divide-y divide-[#eadbd7]">
										{medicamentosFiltrados.map((medicamento) => (
											<tr
												key={medicamento.med_id}
												className="bg-white text-sm transition-colors hover:bg-[#fcf0ee]"
											>
												<td className="px-5 py-4 text-[#8b7b76]">{medicamento.med_id}</td>
												<td className="px-5 py-4 font-medium text-[#514743]">
													{medicamento.med_principioAtivo}
												</td>
												<td className="px-5 py-4 text-[#8b7b76]">
													{medicamento.med_modoDeConsumo}
												</td>
												<td className="px-5 py-4 text-[#8b7b76]">
													{medicamento.med_unidadeDeMedida}
												</td>
												<td className="px-5 py-4">
													<span className="inline-flex rounded-md bg-[#f3d6d2] px-2.5 py-1 text-xs font-semibold text-[#8b5f5b]">
														{nomeTipo(medicamento.med_tipo)}
													</span>
												</td>
												<td className="px-5 py-4">
													<div className="flex justify-center gap-3">
														<Link
															href={`/adm/medicamentos/alterar/${medicamento.med_id}`}
															aria-label={`Editar medicamento ${medicamento.med_principioAtivo}`}
															title="Editar medicamento"
															className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] bg-white text-[#b89555] shadow-sm transition hover:border-[#d8a6a1] hover:bg-[#fcf0ee] hover:text-[#8b5f5b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1]"
														>
															<Pencil size={17} />
														</Link>
														<button
															type="button"
															onClick={() => setMedicamentoParaExcluir(medicamento)}
															aria-label={`Excluir medicamento ${medicamento.med_principioAtivo}`}
															title="Excluir medicamento"
															className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] bg-white text-[#b89555] shadow-sm transition hover:border-[#e5b8b0] hover:bg-[#fcf0ee] hover:text-[#b05f58] focus:outline-none focus:ring-2 focus:ring-[#e5b8b0]"
														>
															<Trash2 size={17} />
														</button>
													</div>
												</td>
											</tr>
										))}
									</tbody>
								</table>
							) : (
								<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
									<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fcf0ee] text-[#8b7b76]">
										<Filter size={22} strokeWidth={1.8} />
									</div>
									<h2 className="mt-4 text-sm font-semibold text-[#514743]">
										Nenhum medicamento corresponde aos filtros
									</h2>
									<p className="mt-1 text-sm text-[#8b7b76]">
										Tente alterar os termos ou limpar os filtros.
									</p>
								</div>
							)}
						</>
					)}
				</div>
			</div>

			<ModalConfirmacao
				aberto={Boolean(medicamentoParaExcluir)}
				titulo="Excluir Medicamento"
				descricao={
					medicamentoParaExcluir
						? `Tem certeza que deseja excluir o medicamento "${medicamentoParaExcluir.med_principioAtivo}"? Esta ação removerá o medicamento do cadastro.`
						: ""
				}
				textoConfirmar="Excluir Medicamento"
				textoCancelar="Cancelar"
				carregando={excluindo}
				onConfirmar={confirmarExclusaoMedicamento}
				onCancelar={() => setMedicamentoParaExcluir(null)}
			/>
		</div>
	);
}
