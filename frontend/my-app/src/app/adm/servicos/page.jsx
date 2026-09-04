"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiClient } from "../../../../utils/apiClient";
import toast, { Toaster } from "react-hot-toast";
import { Pencil, Trash2, SquarePlus } from "lucide-react";

export default function ServicoPage() {
	const [servicos, setServicos] = useState([]);

	useEffect(() => {
		getServicos();
	}, []);

	async function getServicos() {
		try {
			const response = await apiClient.get("/servico");
			if (response) setServicos(response);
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

	return (
		<div className="w-full">
			<div className="overflow-hidden rounded-lg bg-white shadow-md">
				<div className="flex items-center justify-between bg-gray-600 px-5 py-4">
					<div>
						<h1 className="text-lg font-semibold text-white">Gerenciar serviços</h1>
					</div>

					<Link
						href="/adm/servicos/cadastrar"
						className="flex items-center justify-center gap-2 rounded-md bg-green-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-green-600"
					>
						<SquarePlus />
						Cadastrar serviço
					</Link>
				</div>

				<div className="overflow-x-auto">
					<Toaster position="top-right" reverseOrder={false} />

					{!servicos.length ? (
						<h1 className="px-5 py-3 text-center text-black">
							Nenhum serviço foi cadastrado
						</h1>
					) : (
						<table className="min-w-full">
							<thead className="bg-gray-300">
								<tr className="border-b border-gray-200 text-left text-xs font-semibold uppercase text-gray-500">
									<th className="px-5 py-3">ID</th>
									<th className="px-5 py-3">Nome</th>
									<th className="px-5 py-3">Duração</th>
									<th className="px-5 py-3">Valor</th>
									<th className="px-5 py-3 text-center">Ações</th>
								</tr>
							</thead>
							<tbody>
								{servicos.map((obj) => (
									<tr
										className="border-b border-gray-100 text-sm transition hover:bg-gray-100"
										key={obj.serv_id}
									>
										<td className="px-5 py-4 text-gray-500">{obj.serv_id}</td>
										<td className="px-5 py-4 font-medium text-gray-800">
											{obj.serv_nome}
										</td>
										<td className="px-5 py-4 text-gray-600">{obj.serv_duracao}</td>
										<td className="px-5 py-4 text-gray-600">
											R$ {Number(obj.serv_valor).toFixed(2)}
										</td>
										<td className="px-5 py-4">
											<div className="flex justify-center gap-3">
												<Link
													href={`/adm/servicos/alterar/${obj.serv_id}`}
													className="text-gray-500 transition hover:text-blue-500"
												>
													<Pencil size={17} />
												</Link>
												<button
													className="text-gray-500 transition hover:text-red-500"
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
