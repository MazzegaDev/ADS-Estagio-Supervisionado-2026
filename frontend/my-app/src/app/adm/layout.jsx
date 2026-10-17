"use client";

import Link from "next/link";
import { useState, useContext } from "react";
import appContexto, { ContextProvider } from "../context/appContext";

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
	DollarSign,
	Menu,
	X,
	Stethoscope,
	Activity,
	BarChart3,
} from "lucide-react";

function AdminLayoutContent({ children }) {
	const [sidebarOpen, setSidebarOpen] = useState(false);
	const { user } = useContext(appContexto);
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
	const menuGroups = [
		{
			name: "Gerenciamento",
			items: [
				{
					name: "Medicamentos",
					href: "/adm/medicamentos",
					icon: BriefcaseMedical,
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
					name: "Usuários",
					href: "/adm/usuarios",
					icon: Users,
				},
				{
					name: "Profissionais",
					href: "/adm/profissionais",
					icon: Stethoscope,
				},
				{
					name: "Pacientes",
					href: "/adm/pacientes",
					icon: UserCircle,
				},
			],
		},
		{
			name: "Operacional",
			items: [
				{
					name: "Receita médica",
					href: "/adm/receitas-medicas",
					icon: ClipboardCheck,
				},
				{
					name: "Tratamentos",
					href: "/adm/tratamentos",
					icon: Activity,
				},
				{
					name: "Atendimentos",
					href: "/adm/atendimentos",
					icon: History,
				},
				{
					name: "Financeiro",
					href: "/adm/financeiro",
					icon: DollarSign,
				},
				{
					name: "Agendamento",
					href: "/adm/agendamentos",
					icon: CalendarDays,
				},
				{
					name: "Avaliação",
					href: "/adm/avaliacao",
					icon: ClipboardCheck,
				},
			],
		},
		{
			name: "Relatórios",
			items: [
				{
					name: "Agendamentos",
					href: "/adm/relatorios/agendamentos",
					icon: BarChart3,
				},
			],
		},
	];

	return (
		<div className="min-h-screen bg-[#fff8f7]">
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
					border-[#eadbd7]
					bg-[#fefae0]
                    transition-transform
                    duration-300
                    lg:translate-x-0
                    ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
                `}
			>
				{/* Logo */}
				<div className="flex h-[62px] items-center border-[#eadbd7] px-5">
					<div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fff8f7]">
						<Stethoscope size={23} strokeWidth={1.8} className="text-[#b89555]" />
					</div>

					<div className="ml-3">
						<h1 className="text-[17px] font-semibold leading-tight text-[#b9827d]">
							Clínica Pro
						</h1>

						<span className="text-[12px] font-medium text-[#514743]">SAGE</span>
					</div>

					{/* Fechar menu no mobile */}
					<button
						onClick={() => setSidebarOpen(false)}
						className="ml-auto rounded-lg p-2 text-[#514743] hover:bg-white/40 lg:hidden"
					>
						<X size={20} />
					</button>
				</div>

				{/* Menu */}
				<nav className="flex-1 overflow-y-auto px-3 py-5">
					<div className="space-y-6">
						<Link
							href="/adm"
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
										text-[#b9827d]
                                        transition-all
                                        duration-200
										hover:bg-[#f3e1de]
										hover:text-[#514743]
                                    "
						>
							<LayoutDashboard
								size={21}
								strokeWidth={1.8}
								className="
                                            mr-4
											text-[#b9827d]
                                            transition-colors
											group-hover:text-[#eb6666]
                                        "
							/>
							<span>Início</span>
						</Link>

						{menuGroups.map((group) => (
							<div key={group.name}>
								<h2 className="px-4 pb-2 m-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8b7b76] bg-[#f3e1de] p-2 rounded-2xl">
									{group.name}
								</h2>
								<div className="space-y-1">
									{group.items.map((item) => {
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
													text-[#b9827d]
													transition-all
													duration-200
													hover:bg-[#f3e1de]
													hover:text-[#514743]
												"
											>
												<Icon
													size={21}
													strokeWidth={1.8}
													className="
														mr-4
														text-[#b9827d]
														transition-colors
														group-hover:text-[#eb6666]
													"
												/>
												<span>{item.name}</span>
											</Link>
										);
									})}
								</div>
							</div>
						))}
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
				<header className="sticky top-0 z-30 h-[62px] bg-[#fefae0] border-[#eadbd7]">
					<div className="flex h-full items-center justify-between px-4 sm:px-6 lg:px-8">
						{/* Menu mobile */}
						<button
							onClick={() => setSidebarOpen(true)}
							className="
                                rounded-lg
                                p-2
								text-[#514743]
								transition
								hover:bg-white/30
                                lg:hidden
                            "
						>
							<Menu size={24} />
						</button>

						{/* Área direita */}
						<div className="ml-auto flex items-center gap-4">
							{/* Nome do profissional autenticado */}
							<span className="hidden text-[13px] font-medium text-[#b9827d] sm:block">
								{user?.pro_nome || "Usuário"}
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
									bg-[#fff8f7]
									text-[#514743]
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
				<main className="min-h-[calc(100vh-62px)] bg-[#fff8f7] p-5 sm:p-6 lg:p-8">
					<div className="mx-auto w-full max-w-[1600px]">{children}</div>
				</main>
			</div>
		</div>
	);
}

export default function AdminLayout({ children }) {
	return (
		<ContextProvider>
			<AdminLayoutContent>{children}</AdminLayoutContent>
		</ContextProvider>
	);
}
