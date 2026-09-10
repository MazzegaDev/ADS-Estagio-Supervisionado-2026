"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiClient } from "../../../../utils/apiClient";
import toast, { Toaster } from "react-hot-toast";
import { Clock3, Pencil, Trash2, SquarePlus, Filter, X } from "lucide-react";

export default function ServicoPage() {
	const [servicos, setServicos] = useState([]);
	const [filtro, setFiltro] = useState("");
	const [fServicos, setFServicos] = useState([]);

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

	async function deletarServico(id) {
		try {
			const response = await apiClient.delete(`/servico/${id}`);

			if (response?.msg) {
				await getServicos();
				toast.success(response.msg);
			}
		} catch (error) {
			console.log("Erro ao deletar o serviço", error);
		}
	}

	function aplicarFiltro(valor) {
		setFiltro(valor);

		if (!valor) {
			setFServicos(servicos);
			return;
		}

		const lista = [...servicos];

		switch (valor) {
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

		setFServicos(lista);
	}

	function limparFiltro() {
		setFiltro("");
		setFServicos(servicos);
	}

	function converterDuracao(duracao) {
		if (!duracao) return 0;

		const partes = duracao.split(":");

		const horas = Number(partes[0]);
		const minutos = Number(partes[1]);

		return horas * 60 + minutos;
	}
	return (
		<div className="w-full">
			<div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				{/* CABEÇALHO */}
				<div className="bg-[#f3e1de] px-5 py-4">
					<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
						<div>
							<h1 className="mt-1 text-lg font-semibold text-[#514743]">
								Gerenciar Serviços
							</h1>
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
					<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
						<div className="flex flex-col gap-2 sm:flex-row sm:items-center">
							<div className="flex items-center gap-2">
								<Filter size={18} className="text-[#b89555]" />
							</div>

							<select
								value={filtro}
								onChange={(e) => aplicarFiltro(e.target.value)}
								className="rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm text-[#514743] shadow-sm outline-none transition focus:border-[#b9827d] focus:ring-2 focus:ring-[#b9827d]/20"
							>
								<option value="">Selecione um filtro</option>

								<option value="maiorValor">Maior valor</option>

								<option value="menorValor">Menor valor</option>

								<option value="maiorDuracao">Maior duração</option>

								<option value="menorDuracao">Menor duração</option>
							</select>
						</div>

						{/* BOTÃO LIMPAR */}
						{filtro && (
							<button
								type="button"
								onClick={limparFiltro}
								className="flex items-center justify-center gap-2 rounded-lg border border-[#eadbd7] bg-white px-3 py-2 text-sm font-medium text-[#514743] shadow-sm transition hover:border-[#d8a6a1] hover:bg-[#fcf0ee] hover:text-[#8b5f5b]"
							>
								<X size={16} />
								Limpar filtro
							</button>
						)}
					</div>
				</div>

				{/* CONTEÚDO */}
				<div className="overflow-x-auto">
					<Toaster position="top-right" reverseOrder={false} />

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

												{obj.serv_duracao}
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

												{/* EXCLUIR */}
												<button
													type="button"
													aria-label={`Excluir serviço ${obj.serv_nome}`}
													title="Excluir serviço"
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] bg-white text-[#b89555] shadow-sm transition hover:border-[#e5b8b0] hover:bg-[#fcf0ee] hover:text-[#b05f58] focus:outline-none focus:ring-2 focus:ring-[#e5b8b0]"
													onClick={() => deletarServico(obj.serv_id)}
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
		</div>
	);
}
