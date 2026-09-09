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
			<div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
				{/* CABEÇALHO */}
				<div className="bg-gray-700 px-5 py-4">
					<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
						<div>
							<h1 className="mt-1 text-lg font-semibold text-white">Gerenciar Serviços</h1>
						</div>

						<Link
							href="/adm/servicos/cadastrar"
							className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-300 focus:ring-offset-2 sm:w-auto"
						>
							<SquarePlus size={19} />
							Cadastrar serviço
						</Link>
					</div>
				</div>

				{/* FILTROS */}
				<div className="border-b border-gray-200 bg-white px-5 py-4">
					<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
						<div className="flex flex-col gap-2 sm:flex-row sm:items-center">
							<div className="flex items-center gap-2">
								<Filter size={18} className="text-gray-500" />
							</div>

							<select
								value={filtro}
								onChange={(e) => aplicarFiltro(e.target.value)}
								className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 shadow-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-200"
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
								className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-600 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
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
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-600">
								<Clock3 size={24} strokeWidth={1.8} />
							</div>

							<h2 className="mt-4 text-sm font-semibold text-gray-800">
								Nenhum serviço cadastrado
							</h2>

							<p className="mt-1 text-sm text-gray-500">
								Cadastre um serviço para começar seu catálogo.
							</p>
						</div>
					) : !fServicos.length ? (
						/* NENHUM RESULTADO */
						<div className="flex flex-col items-center justify-center px-5 py-14 text-center">
							<div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-500">
								<Filter size={22} strokeWidth={1.8} />
							</div>

							<h2 className="mt-4 text-sm font-semibold text-gray-800">
								Nenhum serviço encontrado
							</h2>

							<p className="mt-1 text-sm text-gray-500">Tente alterar ou limpar o filtro.</p>
						</div>
					) : (
						/* TABELA */
						<table className="min-w-full divide-y divide-gray-200">
							<thead className="bg-gray-50">
								<tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500">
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

							<tbody className="divide-y divide-gray-100">
								{fServicos.map((obj) => (
									<tr
										className="text-sm transition-colors hover:bg-green-50/40"
										key={obj.serv_id}
									>
										{/* ID */}
										<td className="px-5 py-4 text-gray-500">{obj.serv_id}</td>

										{/* NOME */}
										<td className="px-5 py-4 font-medium text-gray-800">
											{obj.serv_nome}
										</td>

										{/* DURAÇÃO */}
										<td className="px-5 py-4">
											<span className="inline-flex items-center gap-1.5 rounded-md bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700">
												<Clock3 size={14} />

												{obj.serv_duracao}
											</span>
										</td>

										{/* VALOR */}
										<td className="px-5 py-4 font-semibold text-gray-700">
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
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200"
												>
													<Pencil size={17} />
												</Link>

												{/* EXCLUIR */}
												<button
													type="button"
													aria-label={`Excluir serviço ${obj.serv_nome}`}
													title="Excluir serviço"
													className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-200"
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
