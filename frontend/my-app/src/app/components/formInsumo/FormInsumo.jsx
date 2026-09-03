import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";

export default function FormInsumo() {
	return (
		<div className="h-full w-full p-6">
			<div className="flex h-full w-full flex-col overflow-hidden rounded-lg bg-white shadow-md">
				{/* Cabeçalho */}
				<div className="flex items-center gap-4 bg-gray-600 px-6 py-5">
					{/* Voltar */}
					<Link
						href="/adm/insumos"
						className="
                  flex h-9 w-9
                  items-center justify-center
                  rounded-md
                  text-gray-200
                  transition
                  hover:bg-gray-500
                  hover:text-white
               "
					>
						<ArrowLeft size={20} />
					</Link>

					{/* Título + Botão */}
					<div className="flex flex-1 items-center justify-between">
						{/* Título */}
						<div>
							<h1 className="text-xl font-semibold text-white">Cadastrar insumo</h1>
						</div>

						{/* Botão */}
						<button
							type="submit"
							className="
                     flex
                     items-center
                     justify-center
                     gap-2
                     rounded-md
                     bg-green-500
                     px-6
                     py-3
                     text-sm
                     font-medium
                     text-white
                     transition
                     hover:bg-green-600
                     "
						>
							<Save size={18} />
							Cadastrar insumo
						</button>
					</div>
				</div>
				{/* Conteúdo */}
				<div className="flex flex-1 flex-col">
					<form className="flex flex-1 flex-col p-8">
						<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
							{/* Nome */}
							<div className="flex flex-col gap-2">
								<label htmlFor="nome" className="text-sm font-medium text-gray-700">
									Nome do insumo
								</label>
								<input
									id="nome"
									name="nome"
									type="text"
									placeholder="Digite o nome do insumo"
									className=" w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:ring-1 focus:ring-green-500 "
								/>
							</div>
							{/* Quantidade */}
							<div className="flex flex-col gap-2">
								<label htmlFor="quantidade" className="text-sm font-medium text-gray-700">
									Quantidade
								</label>
								<input
									id="quantidade"
									name="quantidade"
									type="number"
									min="0"
									placeholder="Digite a quantidade"
									className=" w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:ring-1 focus:ring-green-500 "
								/>
							</div>
						</div>
						{/* Área inferior */}
						<div className="mt-auto flex justify-end border-t border-gray-200 pt-6"></div>
					</form>
				</div>
			</div>
		</div>
	);
}
