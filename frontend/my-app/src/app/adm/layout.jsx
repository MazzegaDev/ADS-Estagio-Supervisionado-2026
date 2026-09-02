"use client";

import Link from "next/link";
import { useState } from "react";

//Import dos icones da biblioteca lucide-react, que sao utilizados no menu lateral
import {
	LayoutDashboard,
	Users,
	Package,
	ClipboardCheck,
	BriefcaseMedical,
	RotateCcw,
	CalendarDays,
	History,
	Wrench,
	UserCircle,
	Menu,
	X,
	Stethoscope,
} from "lucide-react";

export default function AdminLayout({ children }) {
	const [sidebarOpen, setSidebarOpen] = useState(false);

	/*
      Responsavel por gerar os icones e seus atributos no menu lateral

      Para adicionar novos itens, basta seguir o padrao abaixo: 
      {
         name: nome que ira aparecer no menu,
         href: qual rota sera redirecionada,
         icon: icone que sera exibido, 
      } 
      OBS: Para os icones deve ser consultado seu nome na bibliotece lucide-react, e importado no inicio do arquivo.
   */
	const menuItems = [
		{
			name: "Inicio",
			href: "/adm",
			icon: LayoutDashboard,
		},
		{
			name: "Pacientes",
			href: "/adm/pacientes",
			icon: Users,
		},
		{
			name: "Insumos",
			href: "/adm/insumos",
			icon: Package,
		},
		{
			name: "Serviços",
			href: "/adm/servicos",
			icon: Wrench,
		},
		{
			name: "Avaliações",
			href: "/adm/avaliacoes",
			icon: ClipboardCheck,
		},
		{
			name: "Procedimentos",
			href: "/adm/procedimentos",
			icon: BriefcaseMedical,
		},
		{
			name: "Retorno",
			href: "/adm/retorno",
			icon: RotateCcw,
		},
		{
			name: "Agendamento",
			href: "/adm/agendamento",
			icon: CalendarDays,
		},
		{
			name: "Históricos",
			href: "/adm/historicos",
			icon: History,
		},
	];

	return (
		<div className="min-h-screen bg-[#f5f7f8]">
			{/* Overlay para telas menores */}
			{sidebarOpen && (
				<div
					className="fixed inset-0 z-40 bg-black/30 lg:hidden"
					onClick={() => setSidebarOpen(false)}
				/>
			)}

			{/* =====================================================
                SIDEBAR
            ====================================================== */}
			<aside
				className={`
                    fixed
                    left-0
                    top-0
                    z-50
                    flex
                    h-screen
                    w-[250px]
                    flex-col
                    border-r
                    border-gray-200
                    bg-white
                    transition-transform
                    duration-300
                    lg:translate-x-0
                    ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
                `}
			>
				{/* Logo */}
				<div className="flex h-[62px] items-center border-b border-gray-100 px-5">
					<div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e4f1e9]">
						<Stethoscope size={23} strokeWidth={1.8} className="text-[#72aa8c]" />
					</div>

					<div className="ml-3">
						<h1 className="text-[17px] font-semibold leading-tight text-green-300">
							Clínica Pro
						</h1>

						<span className="text-[12px] font-medium text-gray-500">SAGE</span>
					</div>

					{/* Fechar menu no mobile */}
					<button
						onClick={() => setSidebarOpen(false)}
						className="ml-auto rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
					>
						<X size={20} />
					</button>
				</div>

				{/* Menu */}
				<nav className="flex-1 overflow-y-auto px-3 py-5">
					<div className="space-y-1">
						{menuItems.map((item) => {
							const Icon = item.icon;

							return (
								<Link
									key={item.href}
									href={item.href}
									onClick={() => setSidebarOpen(false)}
									className="
                                        group
                                        flex
                                        h-[46px]
                                        items-center
                                        rounded-xl
                                        px-4
                                        text-[15px]
                                        font-medium
                                        text-gray-700
                                        transition-all
                                        duration-200
                                        hover:bg-[#edf6f0]
                                        hover:text-[#5d9677]
                                    "
								>
									<Icon
										size={21}
										strokeWidth={1.8}
										className="
                                            mr-4
                                            text-gray-600
                                            transition-colors
                                            group-hover:text-[#5d9677]
                                        "
									/>

									<span>{item.name}</span>
								</Link>
							);
						})}
					</div>
				</nav>
			</aside>

			{/* =====================================================
                ÁREA PRINCIPAL
            ====================================================== */}
			<div className="lg:pl-[250px]">
				{/* =================================================
                    HEADER
                ================================================== */}
				<header className="sticky top-0 z-30 h-[62px] bg-green-200 shadow-sm">
					<div className="flex h-full items-center justify-between px-4 sm:px-6 lg:px-8">
						{/* Menu mobile */}
						<button
							onClick={() => setSidebarOpen(true)}
							className="
                                rounded-lg
                                p-2
                                text-white
                                transition
                                hover:bg-white/20
                                lg:hidden
                            "
						>
							<Menu size={24} />
						</button>

						{/* Área direita */}
						<div className="ml-auto flex items-center gap-4">
							{/* Nome estático */}
							<span className="hidden text-[15px] font-medium text-slate-800 sm:block">
								Dra. Meire Mazzega
							</span>

							{/* Avatar */}
							<div
								className="
                                    flex
                                    h-10
                                    w-10
                                    items-center
                                    justify-center
                                    rounded-full
                                    bg-white
                                    text-gray-600
                                    shadow-sm
                                "
							>
								<UserCircle size={25} strokeWidth={1.7} />
							</div>
						</div>
					</div>
				</header>

				{/* =================================================
                    CONTEÚDO
                ================================================== */}
				<main className="min-h-[calc(100vh-62px)] bg-[#f5f7f8] p-5 sm:p-6 lg:p-8">
					<div className="mx-auto w-full max-w-[1600px]">{children}</div>
				</main>
			</div>
		</div>
	);
}
