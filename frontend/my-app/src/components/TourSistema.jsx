"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { CircleHelp } from "lucide-react";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import "./TourSistema.css";

const passosTour = [
	{
		element: '[data-tour="inicio"]',
		popover: {
			title: "Boas-vindas ao SAGE",
			description:
				"Este é o Sistema de Gestão de Clínicas Estéticas. No painel inicial você encontra atalhos operacionais e indicadores dos serviços da clínica.",
		},
	},
	{
		element: '[data-tour="pacientes"]',
		popover: {
			title: "Pacientes",
			description:
				"Cadastre pacientes e consulte suas fichas e prontuários para acompanhar o histórico de cada pessoa.",
		},
	},
	{
		element: '[data-tour="agendamentos"]',
		popover: {
			title: "Agenda e agendamentos",
			description:
				"Organize os horários da clínica, acompanhe os agendamentos e gerencie a disponibilidade da agenda.",
		},
	},
	{
		element: '[data-tour="avaliacoes"]',
		popover: {
			title: "Atendimentos e avaliações",
			description:
				"Use Atendimentos para registrar sessões e Avaliações para documentar a avaliação clínica e a anamnese.",
		},
	},
	{
		element: '[data-tour="evolucoes"]',
		popover: {
			title: "Evolução dos clientes",
			description:
				"Acompanhe o progresso com fotos de antes e depois. As imagens podem ser organizadas com legendas.",
		},
	},
	{
		element: '[data-tour="financeiro"]',
		popover: {
			title: "Financeiro e insumos",
			description:
				"Registre e consulte receitas no Financeiro. No menu Insumos, acompanhe os materiais e o estoque da clínica.",
		},
	},
	{
		element: '[data-tour="relatorios"]',
		popover: {
			title: "Relatórios gerenciais",
			description:
				"Explore os relatórios de agendamentos, atendimentos, serviços, insumos, financeiro, pacientes, avaliações e evoluções, com opção de exportação padronizada em PDF.",
		},
	},
	{
		element: '[data-tour="sage-tour-trigger"]',
		popover: {
			title: "Ajuda a qualquer momento",
			description:
				"Use este botão para rever o tutorial quando quiser, inclusive durante uma apresentação.",
		},
	},
];

export default function TourSistema({ onTourStart }) {
	const pathname = usePathname();
	const driverRef = useRef(null);
	const timerRef = useRef(null);

	const iniciarTour = useCallback(() => {
		if (typeof window === "undefined" || driverRef.current?.isActive()) return;

		onTourStart?.();
		window.clearTimeout(timerRef.current);
		timerRef.current = window.setTimeout(() => {
			const passosDisponiveis = passosTour.filter((passo) =>
				document.querySelector(passo.element),
			);

			if (passosDisponiveis.length === 0) return;

			const instancia = driver({
				steps: passosDisponiveis,
				animate: true,
				smoothScroll: true,
				overlayColor: "#3d2927",
				overlayOpacity: 0.65,
				popoverClass: "sage-tour-popover",
				showProgress: true,
				progressText: "Passo {{current}} de {{total}}",
				nextBtnText: "Próximo →",
				prevBtnText: "← Anterior",
				doneBtnText: "Concluir",
				closeBtnLabel: "Fechar tutorial",
				onDestroyed: () => {
					window.localStorage.setItem("sage_tour_concluido", "true");
					driverRef.current = null;
				},
			});

			driverRef.current = instancia;
			instancia.drive();
		}, 80);
	}, [onTourStart]);

	useEffect(() => {
		if (pathname !== "/adm" || window.localStorage.getItem("sage_tour_concluido")) {
			return undefined;
		}

		const timer = window.setTimeout(iniciarTour, 600);
		return () => window.clearTimeout(timer);
	}, [iniciarTour, pathname]);

	useEffect(
		() => () => {
			window.clearTimeout(timerRef.current);
			driverRef.current?.destroy();
		},
		[],
	);

	return (
		<button
			type="button"
			data-tour="sage-tour-trigger"
			onClick={iniciarTour}
			className="sage-tour-trigger"
			aria-label="Abrir tutorial do sistema"
			title="Rever tutorial do sistema"
		>
			<CircleHelp size={16} aria-hidden="true" />
			<span>Tutorial</span>
		</button>
	);
}
