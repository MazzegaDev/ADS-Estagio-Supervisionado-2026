"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useContext, useCallback } from "react";
import { usePathname } from "next/navigation";
import toast from "react-hot-toast";
import appContexto, { ContextProvider, ehAdministrador } from "../context/appContext";
import StatusConexaoHeader from "../components/statusConexao/StatusConexaoHeader";
import TourSistema from "../../components/TourSistema";

//Import dos icones da biblioteca lucide-react, que sao utilizados no menu lateral
import {
	LayoutDashboard,
	Users,
	Package,
	FileText,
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
	LogOut,
	ClipboardCheck,
	ScrollText,
} from "lucide-react";

function AdminLayoutContent({ children }) {
	const [sidebarOpen, setSidebarOpen] = useState(false);
	const abrirSidebarParaTour = useCallback(() => setSidebarOpen(true), []);
	const { user, logout } = useContext(appContexto);
	const pathname = usePathname();
	const usuarioAdmin = ehAdministrador(user);

	function isActive(href) {
		if (!pathname) return false;
		if (href === "/adm") return pathname === "/adm";
		return pathname.startsWith(href);
	}

	async function lidarComLogout() {
		try {
			toast.loading("Saindo do sistema...", { id: "logout-toast" });
			await logout();
			toast.success("Sessão encerrada com sucesso!", { id: "logout-toast" });
		} catch (error) {
			console.error("Erro ao efetuar logout", error);
			toast.error("Erro ao encerrar a sessão", { id: "logout-toast" });
		}
	}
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
					tour: "insumos",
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
					tour: "pacientes",
				},
			],
		},
		{
			name: "Operacional",
			items: [
				{
					name: "Receitas médicas",
					href: "/adm/receitas-medicas",
					icon: FileText,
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
					tour: "atendimentos",
				},
				{
					name: "Financeiro",
					href: "/adm/financeiro",
					icon: DollarSign,
					tour: "financeiro",
				},
				{
					name: "Agendamentos",
					href: "/adm/agendamentos",
					icon: CalendarDays,
					tour: "agendamentos",
				},
				{
					name: "Avaliações",
					href: "/adm/avaliacao",
					icon: ClipboardCheck,
					tour: "avaliacoes",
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
					tour: "relatorios",
				},
				{
					name: "Atendimentos",
					href: "/adm/relatorios/atendimentos",
					icon: FileText,
				},
				{
					name: "Serviços",
					href: "/adm/relatorios/servicos",
					icon: Wrench,
				},
				{
					name: "Insumos",
					href: "/adm/relatorios/insumos",
					icon: Package,
				},
				{
					name: "Financeiro",
					href: "/adm/relatorios/financeiro",
					icon: DollarSign,
				},
				{
					name: "Pacientes",
					href: "/adm/relatorios/pacientes",
					icon: Users,
				},
				{
					name: "Avaliações",
					href: "/adm/relatorios/avaliacoes",
					icon: ClipboardCheck,
				},
				{
					name: "Evolução de Clientes",
					href: "/adm/relatorios/evolucoes",
					icon: Activity,
					tour: "evolucoes",
				},
			],
		},
		{
			name: "Sistema",
			items: [
				{
					name: "Logs do Sistema",
					href: "/adm/logs",
					icon: ScrollText,
					adminOnly: true,
				},
				{
					name: "Saúde e Conexão",
					href: "/adm/diagnostico",
					icon: Activity,
					adminOnly: true,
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
						<Image
							src="/favicon.ico"
							alt="Logo da Clínica Pro"
							width={32}
							height={32}
							unoptimized
							className="h-8 w-8 object-contain"
						/>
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
						{(() => {
							const ativoInicio = isActive("/adm");
							return (
								<Link
									href="/adm"
									onClick={() => setSidebarOpen(false)}
									className={`
										group
										flex
										h-[46px]
										items-center
										rounded-xl
										px-4
										text-[15px]
										transition-all
										duration-200
										${
											ativoInicio
												? "bg-[#f3e1de] font-semibold text-[#514743] shadow-xs border-l-4 border-[#b9827d]"
												: "font-medium text-[#b9827d] hover:bg-[#f3e1de]/60 hover:text-[#514743]"
										}
									`}
								>
									<LayoutDashboard
										size={21}
										strokeWidth={1.8}
										className={`mr-4 transition-colors ${
											ativoInicio ? "text-[#b9827d]" : "text-[#b9827d] group-hover:text-[#eb6666]"
										}`}
									/>
									<span>Início</span>
								</Link>
							);
						})()}

						{menuGroups.map((group) => (
							<div key={group.name}>
								<h2 className="px-4 pb-2 m-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8b7b76] bg-[#f3e1de] p-2 rounded-2xl">
									{group.name}
								</h2>
								<div className="space-y-1">
									{group.items.map((item) => {
										if (item.adminOnly && !usuarioAdmin) return null;
										const Icon = item.icon;
										const itemAtivo = isActive(item.href);

										return (
											<Link
												key={item.href}
												href={item.href}
												data-tour={item.tour}
												onClick={() => setSidebarOpen(false)}
												className={`
													group
													flex
													h-[46px]
													items-center
													rounded-xl
													px-4
													text-[15px]
													transition-all
													duration-200
													${
														itemAtivo
															? "bg-[#f3e1de] font-semibold text-[#514743] shadow-xs border-l-4 border-[#b9827d]"
															: "font-medium text-[#b9827d] hover:bg-[#f3e1de]/60 hover:text-[#514743]"
													}
												`}
											>
												<Icon
													size={21}
													strokeWidth={1.8}
													className={`mr-4 transition-colors ${
														itemAtivo
															? "text-[#b9827d]"
															: "text-[#b9827d] group-hover:text-[#eb6666]"
													}`}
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
				<header className="sticky top-0 z-30 h-[62px] bg-[#fefae0] border-b border-[#eadbd7]">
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

						{/* Área direita com status, usuário e botão de logout */}
						<div className="ml-auto flex items-center gap-3 sm:gap-4">
							<TourSistema onTourStart={abrirSidebarParaTour} />

							{/* Status de Conexão em Tempo Real */}
							<StatusConexaoHeader />

							{/* Divisor */}
							<div className="h-6 w-px bg-[#eadbd7]" />

							{/* Dados do usuário */}
							<div className="flex items-center gap-2.5">
								<div
									className="
										flex
										h-9
										w-9
										items-center
										justify-center
										rounded-full
										bg-[#fff8f7]
										border
										border-[#eadbd7]
										text-[#514743]
										shadow-xs
									"
								>
									<UserCircle size={22} strokeWidth={1.7} />
								</div>
								<div className="hidden flex-col sm:flex text-left">
									<span className="text-[13px] font-semibold leading-tight text-[#514743]">
										{user?.pro_nome || "Usuário"}
									</span>
									<span className="text-[11px] font-medium text-[#8b7b76]">
										{user?.usu_perfil ? `Perfil: ${user.usu_perfil}` : "Clínica Pro"}
									</span>
								</div>
							</div>

							{/* Divisor */}
							<div className="h-6 w-px bg-[#eadbd7]" />

							{/* Botão Sair / Logout */}
							<button
								type="button"
								onClick={lidarComLogout}
								title="Sair do sistema com segurança"
								aria-label="Sair do sistema"
								className="
									inline-flex
									items-center
									gap-1.5
									rounded-lg
									border
									border-[#eadbd7]
									bg-white
									px-3
									py-1.5
									text-xs
									font-semibold
									text-[#8b5f5b]
									transition
									hover:border-[#d8a6a1]
									hover:bg-[#fcf0ee]
									hover:text-[#b05f58]
									focus:outline-none
									focus:ring-2
									focus:ring-[#d8a6a1]
								"
							>
								<LogOut size={14} />
								<span className="hidden sm:inline">Sair</span>
							</button>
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
