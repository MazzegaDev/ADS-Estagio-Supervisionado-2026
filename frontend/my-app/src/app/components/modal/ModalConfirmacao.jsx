"use client";

import { useEffect } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";

export default function ModalConfirmacao({
	aberto,
	titulo = "Confirmar ação",
	descricao = "Tem certeza que deseja prosseguir? Esta ação não poderá ser desfeita.",
	textoConfirmar = "Confirmar",
	textoCancelar = "Cancelar",
	onConfirmar,
	onCancelar,
	carregando = false,
	variante = "perigo", // "perigo" ou "aviso"
}) {
	useEffect(() => {
		function lidarComTecla(event) {
			if (event.key === "Escape" && aberto && !carregando) {
				onCancelar();
			}
		}

		if (aberto) {
			document.addEventListener("keydown", lidarComTecla);
			document.body.style.overflow = "hidden";
		}

		return () => {
			document.removeEventListener("keydown", lidarComTecla);
			document.body.style.overflow = "unset";
		};
	}, [aberto, carregando, onCancelar]);

	if (!aberto) return null;

	const corIcone = variante === "perigo" ? "text-[#b9827d] bg-[#f3e1de]" : "text-[#b89555] bg-[#fff8f7]";
	const corBotaoConfirmar =
		variante === "perigo"
			? "bg-[#b9827d] hover:bg-[#a66f6b] text-white focus:ring-[#d8a6a1]"
			: "bg-[#b89555] hover:bg-[#a07f43] text-white focus:ring-[#eed6a5]";

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4">
			{/* Backdrop com leve desfoque */}
			<div
				className="fixed inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity"
				onClick={() => {
					if (!carregando) onCancelar();
				}}
			/>

			{/* Modal Card */}
			<div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#eadbd7] bg-white p-6 shadow-[0_20px_50px_rgba(81,71,67,0.15)] transition-all animate-in fade-in zoom-in-95 duration-150">
				<div className="flex items-start gap-4">
					<div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${corIcone}`}>
						<AlertTriangle size={24} strokeWidth={2} />
					</div>

					<div className="flex-1">
						<h3 className="text-base font-semibold leading-6 text-[#514743]">{titulo}</h3>
						<p className="mt-2 text-sm leading-5 text-[#8b7b76]">{descricao}</p>
					</div>
				</div>

				{/* Ações */}
				<div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
					<button
						type="button"
						disabled={carregando}
						onClick={onCancelar}
						className="inline-flex h-10 items-center justify-center rounded-lg border border-[#eadbd7] bg-white px-4 text-sm font-medium text-[#514743] transition hover:bg-[#fcf0ee] hover:text-[#8b5f5b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] disabled:cursor-not-allowed disabled:opacity-50"
					>
						{textoCancelar}
					</button>

					<button
						type="button"
						disabled={carregando}
						onClick={onConfirmar}
						className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold shadow-xs transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50 ${corBotaoConfirmar}`}
					>
						{carregando ? (
							<>
								<Loader2 size={16} className="animate-spin" />
								<span>Excluindo...</span>
							</>
						) : (
							<span>{textoConfirmar}</span>
						)}
					</button>
				</div>
			</div>
		</div>
	);
}
