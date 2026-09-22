"use client";

import { Pencil, SquarePlus, Stethoscope, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { apiClient } from "../../../../utils/apiClient";
import toast, { Toaster } from "react-hot-toast";

export default function ProfissionalPage() {
	const [profissionais, setProfissionais] = useState([]);
	const [usuarioAutenticado, setUsuarioAutenticado] = useState(null);

	const getUsuarioAutenticadoId = () => {
		if (!usuarioAutenticado) return null;
		if (Number.isFinite(Number(usuarioAutenticado.pro_id)))
			return Number(usuarioAutenticado.pro_id);
		if (usuarioAutenticado.usu_id) {
			const usuarioId = usuarioAutenticado.usu_id.usu_id ?? usuarioAutenticado.usu_id;
			if (Number.isFinite(Number(usuarioId))) return Number(usuarioId);
		}
		if (Number.isFinite(Number(usuarioAutenticado.idProfissional)))
			return Number(usuarioAutenticado.idProfissional);
		return null;
	};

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
		try {
			const response = await apiClient.get("/profissional");
			if (response) {
				setProfissionais(response);
			}
		} catch (erro) {
			console.log("Erro ao buscar profissionais", erro);
		}
	}

	async function deletarProfissional(id) {
		try {
			const response = await apiClient.delete(`/profissional/${id}`);
			if (response?.msg) {
				await getProfissionais();
				toast.success(response.msg);
			}
		} catch (error) {
			console.log("Erro ao deletar", error);
		}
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

				<div className="overflow-x-auto">
					{!profissionais.length ? (
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b89555]">
								<Stethoscope size={24} strokeWidth={1.8} />
							</div>
							<h2 className="mt-4 text-sm font-semibold text-[#514743]">
								Nenhum profissional cadastrado
							</h2>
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
								{profissionais.map((obj) => (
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
														return null;
													}

													return (
														<>
															<Link
																href={`/adm/profissionais/alterar/${obj.pro_id}`}
																className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#d8a6a1] hover:bg-[#fcf0ee]"
															>
																<Pencil size={17} />
															</Link>
															<button
																type="button"
																onClick={() => deletarProfissional(obj.pro_id)}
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
		</div>
	);
}
