"use client";

import { Filter, Pencil, Search, SquarePlus, Stethoscope, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { apiClient } from "../../../../utils/apiClient";
import toast, { Toaster } from "react-hot-toast";
import ModalConfirmacao from "../../components/modal/ModalConfirmacao";

export default function ProfissionalPage() {
	const [profissionais, setProfissionais] = useState([]);
	const [usuarioAutenticado, setUsuarioAutenticado] = useState(null);
	const [carregando, setCarregando] = useState(true);
	const [buscaNome, setBuscaNome] = useState("");
	const [especialidadeFiltro, setEspecialidadeFiltro] = useState("");
	const [profParaExcluir, setProfParaExcluir] = useState(null);
	const [excluindo, setExcluindo] = useState(false);

	useEffect(() => {
		async function carregarUsuarioAtual() {
			try {
				const response = await apiClient.get("/auth/");
				if (response) {
					setUsuarioAutenticado(response);
				}
			} catch (error) {
				console.log("Erro ao buscar usuário autenticado", error);
			}
		}

		carregarUsuarioAtual();
		getProfissionais();
	}, []);

	async function getProfissionais() {
		setCarregando(true);
		try {
			const response = await apiClient.get("/profissional");
			if (response && Array.isArray(response)) {
				setProfissionais(response);
			} else if (response) {
				setProfissionais(response);
			}
		} catch (erro) {
			console.log("Erro ao buscar profissionais", erro);
		} finally {
			setCarregando(false);
		}
	}

	async function confirmarExclusaoProfissional() {
		if (!profParaExcluir) return;
		setExcluindo(true);

		try {
			const response = await apiClient.delete(`/profissional/${profParaExcluir.pro_id}`);
			if (response?.msg) {
				await getProfissionais();
				toast.success(response.msg || "Profissional excluído com sucesso!");
			}
			setProfParaExcluir(null);
		} catch (error) {
			console.log("Erro ao deletar", error);
		} finally {
			setExcluindo(false);
		}
	}

	// Lista de especialidades únicas
	const especialidadesDisponiveis = [
		...new Set(profissionais.map((p) => p.pro_especialidade).filter(Boolean)),
	].sort();

	const profissionaisFiltrados = profissionais.filter((prof) => {
		const matchNome =
			!buscaNome.trim() ||
			String(prof.pro_nome || "").toLowerCase().includes(buscaNome.trim().toLowerCase());

		const matchEspecialidade =
			!especialidadeFiltro ||
			String(prof.pro_especialidade || "").toLowerCase() === especialidadeFiltro.toLowerCase();

		return matchNome && matchEspecialidade;
	});

	const temFiltroAtivo = Boolean(buscaNome || especialidadeFiltro);

	function limparFiltros() {
		setBuscaNome("");
		setEspecialidadeFiltro("");
	}

	return (
		<div className="w-full">
			<Toaster position="top-right" reverseOrder={false} />
			<div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<div className="bg-[#f3e1de] px-5 py-4">
					<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
						<h1 className="mt-1 text-lg font-semibold text-[#514743]">
							Gerenciar Profissionais
						</h1>
						<Link
							href="/adm/profissionais/cadastrar"
							className="flex items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b]"
						>
							<SquarePlus size={19} /> Cadastrar profissional
						</Link>
					</div>
				</div>

				{/* Filtros */}
				<div className="border-b border-[#eadbd7] bg-white px-5 py-4">
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:items-end">
						<div>
							<label htmlFor="filtro-nome-profissional" className="mb-1.5 block text-xs font-semibold text-[#514743]">
								Nome do Profissional
							</label>
							<div className="relative">
								<Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8b7b76]" />
								<input
									id="filtro-nome-profissional"
									type="search"
									value={buscaNome}
									onChange={(e) => setBuscaNome(e.target.value)}
									placeholder="Buscar pelo nome..."
									className="h-10 w-full rounded-lg border border-[#eadbd7] bg-white pl-9 pr-3 text-sm text-[#514743] outline-none transition placeholder:text-[#a89a95] focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
								/>
							</div>
						</div>

						<div>
							<label htmlFor="filtro-especialidade-profissional" className="mb-1.5 block text-xs font-semibold text-[#514743]">
								Especialidade
							</label>
							<div className="relative">
								<Filter size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#b89555]" />
								<select
									id="filtro-especialidade-profissional"
									value={especialidadeFiltro}
									onChange={(e) => setEspecialidadeFiltro(e.target.value)}
									className="h-10 w-full appearance-none rounded-lg border border-[#eadbd7] bg-white pl-9 pr-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
								>
									<option value="">Todas as especialidades</option>
									{especialidadesDisponiveis.map((esp) => (
										<option key={esp} value={esp}>
											{esp}
										</option>
									))}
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
							Exibindo <strong>{profissionaisFiltrados.length}</strong> de <strong>{profissionais.length}</strong> profissionais
						</div>
					)}
				</div>

				<div className="overflow-x-auto">
					{carregando ? (
						<div className="px-5 py-14 text-center text-sm text-[#8b7b76]">
							Carregando profissionais...
						</div>
					) : !profissionais.length ? (
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b89555]">
								<Stethoscope size={24} strokeWidth={1.8} />
							</div>
							<h2 className="mt-4 text-sm font-semibold text-[#514743]">
								Nenhum profissional cadastrado
							</h2>
						</div>
					) : !profissionaisFiltrados.length ? (
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fcf0ee] text-[#8b7b76]">
								<Filter size={22} strokeWidth={1.8} />
							</div>
							<h2 className="mt-4 text-sm font-semibold text-[#514743]">
								Nenhum profissional corresponde aos filtros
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
									<th className="px-5 py-3.5">Nome</th>
									<th className="px-5 py-3.5">Especialidade</th>
									<th className="px-5 py-3.5">Telefone</th>
									<th className="px-5 py-3.5 text-center">Ações</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-[#eadbd7]">
								{profissionaisFiltrados.map((obj) => (
									<tr
										className="bg-white text-sm transition-colors hover:bg-[#fcf0ee]"
										key={obj.pro_id}
									>
										<td className="px-5 py-4 text-[#8b7b76]">{obj.pro_id}</td>
										<td className="px-5 py-4 font-medium text-[#514743]">
											{obj.pro_nome}
										</td>
										<td className="px-5 py-4 text-[#8b7b76]">{obj.pro_especialidade}</td>
										<td className="px-5 py-4 text-[#8b7b76]">{obj.pro_telefone}</td>
										<td className="px-5 py-4">
											<div className="flex justify-center gap-3">
												{(() => {
													const profissionalAutenticadoId = Number(
														usuarioAutenticado?.pro_id ??
															usuarioAutenticado?.idProfissional ??
															0,
													);
													const usuarioAutenticadoId = Number(
														usuarioAutenticado?.usu_id?.usu_id ??
															usuarioAutenticado?.usu_id ??
															usuarioAutenticado?.id ??
															0,
													);
													const ehMesmoProfissional =
														profissionalAutenticadoId > 0 &&
														(Number(obj.pro_id) === profissionalAutenticadoId ||
															Number(obj.usu_id) === usuarioAutenticadoId);

													if (!usuarioAutenticado || ehMesmoProfissional) {
														return (
															<span
																title="Você está conectado com esta conta de profissional"
																className="inline-flex items-center rounded-md bg-[#f3e1de] px-2.5 py-1 text-xs font-semibold text-[#8b5f5b]"
															>
																Sua conta (Ativo)
															</span>
														);
													}

													return (
														<>
															<Link
																href={`/adm/profissionais/alterar/${obj.pro_id}`}
																title="Alterar profissional"
																className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#d8a6a1] hover:bg-[#fcf0ee]"
															>
																<Pencil size={17} />
															</Link>
															<button
																type="button"
																title="Excluir profissional"
																onClick={() => setProfParaExcluir(obj)}
																className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#e5b8b0] hover:bg-[#fcf0ee] hover:text-[#b05f58]"
															>
																<Trash2 size={17} />
															</button>
														</>
													);
												})()}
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
				aberto={Boolean(profParaExcluir)}
				titulo="Excluir Profissional"
				descricao={
					profParaExcluir
						? `Tem certeza que deseja excluir o profissional "${profParaExcluir.pro_nome}"? Esta ação não pode ser desfeita.`
						: ""
				}
				textoConfirmar="Excluir Profissional"
				textoCancelar="Cancelar"
				carregando={excluindo}
				onConfirmar={confirmarExclusaoProfissional}
				onCancelar={() => setProfParaExcluir(null)}
			/>
		</div>
	);
}
