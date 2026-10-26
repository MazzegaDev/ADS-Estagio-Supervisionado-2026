"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiClient } from "../../../../utils/apiClient";
import toast, { Toaster } from "react-hot-toast";
import { Filter, Pencil, Search, SquarePlus, Trash2, Users, X } from "lucide-react";
import ModalConfirmacao from "../../components/modal/ModalConfirmacao";

export default function UsuarioPage() {
	const [usuarios, setUsuarios] = useState([]);
	const [usuarioAutenticado, setUsuarioAutenticado] = useState(null);
	const [carregando, setCarregando] = useState(true);
	const [buscaEmail, setBuscaEmail] = useState("");
	const [perfilFiltro, setPerfilFiltro] = useState("");
	const [usuarioParaExcluir, setUsuarioParaExcluir] = useState(null);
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
		getUsuarios();
	}, []);

	async function getUsuarios() {
		setCarregando(true);
		try {
			const response = await apiClient.get("/usuario");
			if (response && Array.isArray(response)) {
				setUsuarios(response);
			} else if (response) {
				setUsuarios(response);
			}
		} catch (error) {
			console.log("Erro ao buscar usuários", error);
			setUsuarios([]);
		} finally {
			setCarregando(false);
		}
	}

	async function confirmarExclusaoUsuario() {
		if (!usuarioParaExcluir) return;
		setExcluindo(true);

		try {
			const response = await apiClient.delete(`/usuario/${usuarioParaExcluir.usu_id}`);
			if (response?.msg) {
				await getUsuarios();
				toast.success(response.msg || "Usuário excluído com sucesso!");
			}
			setUsuarioParaExcluir(null);
		} catch (error) {
			console.log("Erro ao deletar o usuário", error);
		} finally {
			setExcluindo(false);
		}
	}

	const perfisDisponiveis = [
		...new Set(usuarios.map((u) => u.usu_perfil).filter(Boolean)),
	].sort();

	const usuariosFiltrados = usuarios.filter((obj) => {
		const matchEmail =
			!buscaEmail.trim() ||
			String(obj.usu_email || "")
				.toLowerCase()
				.includes(buscaEmail.trim().toLowerCase());

		const matchPerfil =
			!perfilFiltro ||
			String(obj.usu_perfil || "").toLowerCase() === perfilFiltro.toLowerCase();

		return matchEmail && matchPerfil;
	});

	const temFiltroAtivo = Boolean(buscaEmail || perfilFiltro);

	function limparFiltros() {
		setBuscaEmail("");
		setPerfilFiltro("");
	}

	return (
		<div className="w-full">
			<Toaster position="top-right" reverseOrder={false} />
			<div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<div className="bg-[#f3e1de] px-5 py-4">
					<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
						<h1 className="mt-1 text-lg font-semibold text-[#514743]">Gerenciar Usuários</h1>
						<Link
							href="/adm/usuarios/cadastrar"
							className="flex items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b]"
						>
							<SquarePlus size={19} /> Cadastrar usuário
						</Link>
					</div>
				</div>

				{/* Barra de Filtros */}
				<div className="border-b border-[#eadbd7] bg-white px-5 py-4">
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:items-end">
						<div>
							<label
								htmlFor="filtro-email-usuario"
								className="mb-1.5 block text-xs font-semibold text-[#514743]"
							>
								E-mail do Usuário
							</label>
							<div className="relative">
								<Search
									size={16}
									className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8b7b76]"
								/>
								<input
									id="filtro-email-usuario"
									type="search"
									value={buscaEmail}
									onChange={(e) => setBuscaEmail(e.target.value)}
									placeholder="Buscar por e-mail..."
									className="h-10 w-full rounded-lg border border-[#eadbd7] bg-white pl-9 pr-3 text-sm text-[#514743] outline-none transition placeholder:text-[#a89a95] focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
								/>
							</div>
						</div>

						<div>
							<label
								htmlFor="filtro-perfil-usuario"
								className="mb-1.5 block text-xs font-semibold text-[#514743]"
							>
								Perfil
							</label>
							<div className="relative">
								<Filter
									size={16}
									className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#b89555]"
								/>
								<select
									id="filtro-perfil-usuario"
									value={perfilFiltro}
									onChange={(e) => setPerfilFiltro(e.target.value)}
									className="h-10 w-full appearance-none rounded-lg border border-[#eadbd7] bg-white pl-9 pr-3 text-sm text-[#514743] outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
								>
									<option value="">Todos os perfis</option>
									{perfisDisponiveis.map((p) => (
										<option key={p} value={p}>
											{p}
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
							Exibindo <strong>{usuariosFiltrados.length}</strong> de{" "}
							<strong>{usuarios.length}</strong> usuários
						</div>
					)}
				</div>

				<div className="overflow-x-auto">
					{carregando ? (
						<div className="px-5 py-14 text-center text-sm text-[#8b7b76]">
							Carregando usuários...
						</div>
					) : !usuarios.length ? (
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b89555]">
								<Users size={24} strokeWidth={1.8} />
							</div>
							<h2 className="mt-4 text-sm font-semibold text-[#514743]">
								Nenhum usuário cadastrado
							</h2>
						</div>
					) : !usuariosFiltrados.length ? (
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fcf0ee] text-[#8b7b76]">
								<Filter size={22} strokeWidth={1.8} />
							</div>
							<h2 className="mt-4 text-sm font-semibold text-[#514743]">
								Nenhum usuário corresponde aos filtros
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
									<th className="px-5 py-3.5">E-mail</th>
									<th className="px-5 py-3.5">Perfil</th>
									<th className="px-5 py-3.5 text-center">Ações</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-[#eadbd7]">
								{usuariosFiltrados.map((obj) => (
									<tr
										className="bg-white text-sm transition-colors hover:bg-[#fcf0ee]"
										key={obj.usu_id}
									>
										<td className="px-5 py-4 text-[#8b7b76]">{obj.usu_id}</td>
										<td className="px-5 py-4 font-medium text-[#514743]">
											{obj.usu_email}
										</td>
										<td className="px-5 py-4">
											<span className="inline-flex rounded-md bg-[#f3d6d2] px-2.5 py-1 text-xs font-semibold text-[#8b5f5b]">
												{obj.usu_perfil}
											</span>
										</td>
										<td className="px-5 py-4">
											<div className="flex justify-center gap-3">
												{(() => {
													const usuarioAtualId = Number(
														usuarioAutenticado?.usu_id?.usu_id ??
															usuarioAutenticado?.usu_id ??
															usuarioAutenticado?.id ??
															0,
													);
													const ehMesmoUsuario =
														usuarioAtualId > 0 &&
														Number(obj.usu_id) === usuarioAtualId;

													if (!usuarioAutenticado || ehMesmoUsuario) {
														return (
															<span
																title="Você está conectado com esta conta de usuário"
																className="inline-flex items-center rounded-md bg-[#f3e1de] px-2.5 py-1 text-xs font-semibold text-[#8b5f5b]"
															>
																Sua conta (Ativo)
															</span>
														);
													}

													return (
														<>
															<Link
																href={`/adm/usuarios/alterar/${obj.usu_id}`}
																title="Alterar usuário"
																className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#d8a6a1] hover:bg-[#fcf0ee]"
															>
																<Pencil size={17} />
															</Link>
															<button
																type="button"
																title="Excluir usuário"
																onClick={() => setUsuarioParaExcluir(obj)}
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
				aberto={Boolean(usuarioParaExcluir)}
				titulo="Excluir Usuário"
				descricao={
					usuarioParaExcluir
						? `Tem certeza que deseja excluir o usuário "${usuarioParaExcluir.usu_email}"? Esta ação não pode ser desfeita.`
						: ""
				}
				textoConfirmar="Excluir Usuário"
				textoCancelar="Cancelar"
				carregando={excluindo}
				onConfirmar={confirmarExclusaoUsuario}
				onCancelar={() => setUsuarioParaExcluir(null)}
			/>
		</div>
	);
}
