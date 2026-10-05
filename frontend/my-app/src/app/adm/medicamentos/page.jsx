"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList, Pencil, Plus, Trash2 } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";

export default function MedicamentosPage() {
	const [medicamentos, setMedicamentos] = useState([]);
	const [carregando, setCarregando] = useState(true);
	const [tipoSelecionado, setTipoSelecionado] = useState("");
	const [modoSelecionado, setModoSelecionado] = useState("");
	const [unidadeSelecionada, setUnidadeSelecionada] = useState("");

	async function carregarMedicamentos() {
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

	async function deletarMedicamento(id) {
		try {
			const response = await apiClient.delete(`/medicamento/${id}`);
			if (response?.msg) {
				setMedicamentos((atuais) => atuais.filter((medicamento) => medicamento.med_id !== id));
				toast.success(response.msg);
			}
		} catch (error) {
			console.log("Erro ao deletar medicamento", error);
			toast.error("Não foi possível deletar o medicamento.");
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

	const modosDeConsumo = [...new Set(medicamentos.map((medicamento) => medicamento.med_modoDeConsumo).filter(Boolean))].sort();
	const unidadesDeMedida = [...new Set(medicamentos.map((medicamento) => medicamento.med_unidadeDeMedida).filter(Boolean))].sort();
	const medicamentosFiltrados = medicamentos.filter(
		(medicamento) =>
			(!tipoSelecionado || medicamento.med_tipo === tipoSelecionado) &&
			(!modoSelecionado || medicamento.med_modoDeConsumo === modoSelecionado) &&
			(!unidadeSelecionada || medicamento.med_unidadeDeMedida === unidadeSelecionada),
	);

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
							<div className="grid grid-cols-1 gap-4 border-b border-[#eadbd7] bg-white px-5 py-4 sm:grid-cols-3">
								<div className="flex flex-col gap-1.5">
									<label htmlFor="filtro-tipo-uso" className="text-xs font-semibold text-[#514743]">
										Tipo de uso
									</label>
									<select
										id="filtro-tipo-uso"
										value={tipoSelecionado}
										onChange={(event) => setTipoSelecionado(event.target.value)}
										className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-3 py-2 text-sm text-[#514743] outline-none focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
									>
										<option value="">Todos os tipos</option>
										<option value="Interno">Uso interno</option>
										<option value="Externo">Uso externo</option>
									</select>
								</div>
								<div className="flex flex-col gap-1.5">
									<label htmlFor="filtro-modo-consumo" className="text-xs font-semibold text-[#514743]">
										Modo de consumo
									</label>
									<select
										id="filtro-modo-consumo"
										value={modoSelecionado}
										onChange={(event) => setModoSelecionado(event.target.value)}
										className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-3 py-2 text-sm text-[#514743] outline-none focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
									>
										<option value="">Todos os modos</option>
										{modosDeConsumo.map((modo) => (
											<option key={modo} value={modo}>{modo}</option>
										))}
									</select>
								</div>
								<div className="flex flex-col gap-1.5">
									<label htmlFor="filtro-unidade-medida" className="text-xs font-semibold text-[#514743]">
										Unidade de medida
									</label>
									<select
										id="filtro-unidade-medida"
										value={unidadeSelecionada}
										onChange={(event) => setUnidadeSelecionada(event.target.value)}
										className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-3 py-2 text-sm text-[#514743] outline-none focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
									>
										<option value="">Todas as unidades</option>
										{unidadesDeMedida.map((unidade) => (
											<option key={unidade} value={unidade}>{unidade}</option>
										))}
									</select>
								</div>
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
															onClick={() => deletarMedicamento(medicamento.med_id)}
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
								<div className="px-5 py-10 text-center text-sm text-[#8b7b76]">
									Nenhum medicamento encontrado com os filtros selecionados.
								</div>
							)}
						</>
					)}
				</div>
			</div>
		</div>
	);
}
