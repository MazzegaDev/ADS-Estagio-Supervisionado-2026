import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ContextProvider } from "./context/appContext";

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

export const metadata = {
	title: "Clínica Pro SAGE | Login",
	description: "Acesso ao sistema de gestão da Clínica Pro SAGE",
};

export default function RootLayout({ children }) {
	return (
		<ContextProvider>
			<html
				lang="pt-BR"
				className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
			>
				<body className="min-h-full flex flex-col">{children}</body>
			</html>
		</ContextProvider>
	);
}
