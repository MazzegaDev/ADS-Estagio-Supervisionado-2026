"use client";

import { useContext, useEffect, useState } from "react";
import Link from "next/link";
import { Activity, CheckCircle2, ChevronRight, Cloud, Laptop, Wifi, WifiOff } from "lucide-react";
import { apiClient } from "../../../../utils/apiClient";
import appContexto, { ehAdministrador } from "../../context/appContext";

export default function StatusConexaoHeader() {
	const { user } = useContext(appContexto);
	const usuarioAdmin = ehAdministrador(user);
	const [status, setStatus] = useState("verificando"); // "conectado" | "indisponivel" | "offline"
	const [ambiente, setAmbiente] = useState(null);
	const [latenciaMs, setLatenciaMs] = useState(null);
	const [menuAberto, setMenuAberto] = useState(false);

	const checarConectividade = async () => {
		if (typeof window !== "undefined" && !navigator.onLine) {
			setStatus("offline");
			return;
		}

		const inicio = Date.now();
		try {
			const res = await apiClient.get("/diagnostico/ambiente");
			const duracao = Date.now() - inicio;
			setLatenciaMs(duracao);

			if (res && res.sucesso) {
				setStatus("conectado");
				setAmbiente(res);
			} else {
				setStatus("indisponivel");
			}
		} catch (error) {
			setStatus("indisponivel");
		}
	};

	useEffect(() => {
		if (!usuarioAdmin) return undefined;
		checarConectividade();

		const lidarOnline = () => checarConectividade();
		const lidarOffline = () => setStatus("offline");

		window.addEventListener("online", lidarOnline);
		window.addEventListener("offline", lidarOffline);

		// Verificação leve a cada 60 segundos
		const intervalo = setInterval(() => {
			checarConectividade();
		}, 60000);

		return () => {
			window.removeEventListener("online", lidarOnline);
			window.removeEventListener("offline", lidarOffline);
			clearInterval(intervalo);
		};
	}, [usuarioAdmin]);

	if (!usuarioAdmin) return null;

	const isConectado = status === "conectado";
	const isOffline = status === "offline";

	return (
		<div className="relative">
			<button
				type="button"
				onClick={() => setMenuAberto((v) => !v)}
				onBlur={() => setTimeout(() => setMenuAberto(false), 200)}
				title="Ver status de conectividade do sistema"
				className={`group inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
					isConectado
						? "border-[#c6e7ce] bg-[#edf6ef] text-[#276738] hover:bg-[#e1f2e5]"
						: isOffline
						? "border-[#fecaca] bg-[#fef2f2] text-[#991b1b] hover:bg-[#fee2e2]"
						: "border-[#fde68a] bg-[#fffbeb] text-[#92400e] hover:bg-[#fef3c7]"
				}`}
			>
				<span className="relative flex h-2 w-2">
					{isConectado && (
						<span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#276738] opacity-75" />
					)}
					<span
						className={`relative inline-flex h-2 w-2 rounded-full ${
							isConectado ? "bg-[#276738]" : isOffline ? "bg-[#dc2626]" : "bg-[#d97706]"
						}`}
					/>
				</span>

				<span className="hidden sm:inline">
					{isConectado
						? ambiente?.emNuvem
							? "Nuvem (OCI)"
							: "Localhost"
						: isOffline
						? "Sem Internet"
						: "Verificando..."}
				</span>

				<span className="sm:hidden font-mono text-[11px]">
					{isConectado ? "Online" : isOffline ? "Offline" : "..."}
				</span>

				{latenciaMs !== null && isConectado && (
					<span className="hidden md:inline font-mono text-[10px] text-[#276738]/80 font-normal">
						{latenciaMs}ms
					</span>
				)}
			</button>

			{/* Mini Popover Informativo */}
			{menuAberto && (
				<div className="absolute right-0 top-full z-50 mt-2 w-72 rounded-2xl border border-[#eadbd7] bg-white p-4 shadow-lg animate-in fade-in slide-in-from-top-2 duration-150">
					<div className="flex items-center justify-between border-b border-[#eadbd7] pb-3">
						<div className="flex items-center gap-2">
							<Activity size={16} className="text-[#b9827d]" />
							<span className="text-xs font-bold uppercase tracking-wider text-[#514743]">
								Saúde da Conexão
							</span>
						</div>
						<span
							className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
								isConectado
									? "bg-[#edf6ef] text-[#276738]"
									: isOffline
									? "bg-[#fef2f2] text-[#991b1b]"
									: "bg-[#fffbeb] text-[#92400e]"
							}`}
						>
							{isConectado ? "Operacional" : isOffline ? "Desconectado" : "Instável"}
						</span>
					</div>

					<div className="mt-3 space-y-2 text-xs">
						<div className="flex items-center justify-between text-[#8b7b76]">
							<span>Ambiente ativo:</span>
							<span className="font-semibold text-[#514743] flex items-center gap-1">
								{ambiente?.emNuvem ? <Cloud size={13} /> : <Laptop size={13} />}
								{ambiente?.rotulo || (isOffline ? "Offline" : "Local")}
							</span>
						</div>

						<div className="flex items-center justify-between text-[#8b7b76]">
							<span>Latência de rede:</span>
							<span className="font-semibold text-[#514743] font-mono">
								{latenciaMs !== null ? `${latenciaMs} ms` : "—"}
							</span>
						</div>

						<div className="flex items-center justify-between text-[#8b7b76]">
							<span>Segurança:</span>
							<span className="font-semibold text-[#276738] text-[11px]">
								Pool & KeepAlive Ativos
							</span>
						</div>
					</div>

					<div className="mt-4 border-t border-[#eadbd7] pt-3">
						<Link
							href="/adm/diagnostico"
							className="flex w-full items-center justify-between rounded-xl bg-[#f3e1de] px-3 py-2 text-xs font-semibold text-[#514743] transition hover:bg-[#b9827d] hover:text-white group"
						>
							<span>Abrir Diagnóstico Completo</span>
							<ChevronRight size={14} className="transition-transform group-hover:translate-x-0.5" />
						</Link>
					</div>
				</div>
			)}
		</div>
	);
}
