"use client";

import { useContext, useEffect } from "react";
import { useRouter } from "next/navigation";
import appContexto, { ehAdministrador } from "../../context/appContext";

export default function AdminOnly({ children }) {
	const { user } = useContext(appContexto);
	const router = useRouter();
	const autorizado = ehAdministrador(user);

	useEffect(() => {
		if (!autorizado) router.replace("/");
	}, [autorizado, router]);

	if (!autorizado) return null;
	return children;
}
