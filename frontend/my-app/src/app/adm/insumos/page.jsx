"use client";

import Link from "next/link";

import { useEffect, useState } from "react";
import { apiClient, ApiClient } from "../../../../utils/apiClient";
import toast, { Toaster } from "react-hot-toast";

import { Pencil, Trash2, SquarePlus } from "lucide-react";

export default function InsumoPage() {
	return (
		<div className="w-full">
			<div className="overflow-hidden rounded-lg bg-white shadow-md">
				{/* Cabeçalho */}
				<div className="flex items-center justify-between bg-gray-600 px-5 py-4">
					<div>
						<h1 className="text-lg font-semibold text-white">Gerenciar insumos</h1>
					</div>

					<Link
						href={"/adm/insumos/cadastrar"}
						className="
            rounded-md
            bg-green-500
            px-4
            py-2
            gap-2
            text-sm
            font-medium
            text-white
            transition
            hover:bg-green-600
            flex
            items-center
            justify-center
            "
					>
						<SquarePlus></SquarePlus>
						Cadastrar insumo
					</Link>
				</div>

				{/* Tabela */}
				<div className="overflow-x-auto">
					<table className="min-w-full">
						<thead className="bg-gray-300">
							<tr className="border-b border-gray-200 text-left text-xs font-semibold uppercase text-gray-500">
								<th className="px-5 py-3">ID</th>

								<th className="px-5 py-3">Nome</th>

								<th className="px-5 py-3">Quantidade</th>

								<th className="px-5 py-3 text-center">Ações</th>
							</tr>
						</thead>

						<tbody>
							{/* Insumo 1 */}
							<tr className="border-b border-gray-100 text-sm transition hover:bg-gray-100">
								<td className="px-5 py-4 text-gray-500">1</td>

								<td className="px-5 py-4 font-medium text-gray-800">Botox Tipo 2</td>

								<td className="px-5 py-4 text-gray-600">5</td>

								<td className="px-5 py-4">
									<div className="flex justify-center gap-3">
										<Link
											href="/adm"
											className="text-gray-500 transition hover:text-blue-500"
										>
											<Pencil size={17} />
										</Link>

										<button className="text-gray-500 transition hover:text-red-500">
											<Trash2 size={17} />
										</button>
									</div>
								</td>
							</tr>

							{/* Insumo 2 */}
							<tr className="border-b border-gray-100 text-sm transition hover:bg-gray-100">
								<td className="px-5 py-4 text-gray-500">2</td>

								<td className="px-5 py-4 font-medium text-gray-800">Ácido Hialurônico</td>

								<td className="px-5 py-4 text-gray-600">2</td>

								<td className="px-5 py-4">
									<div className="flex justify-center gap-3">
										<Link
											href="/adm"
											className="text-gray-500 transition hover:text-blue-500"
										>
											<Pencil size={17} />
										</Link>

										<button className="text-gray-500 transition hover:text-red-500">
											<Trash2 size={17} />
										</button>
									</div>
								</td>
							</tr>

							{/* Insumo 3 */}
							<tr className="border-b border-gray-100 text-sm transition hover:bg-gray-100">
								<td className="px-5 py-4 text-gray-500">3</td>

								<td className="px-5 py-4 font-medium text-gray-800">Anestésico</td>

								<td className="px-5 py-4 text-gray-600">6</td>

								<td className="px-5 py-4">
									<div className="flex justify-center gap-3">
										<Link
											href="/adm"
											className="text-gray-500 transition hover:text-blue-500"
										>
											<Pencil size={17} />
										</Link>

										<button className="text-gray-500 transition hover:text-red-500">
											<Trash2 size={17} />
										</button>
									</div>
								</td>
							</tr>
						</tbody>
					</table>
				</div>
			</div>
		</div>
	);
}
