export function obterDigitos(valor) {
	return String(valor ?? "").replace(/\D/g, "");
}

export function validarCPF(valor) {
	const cpf = obterDigitos(valor);
	if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

	const calcularDigito = (quantidade, pesoInicial) => {
		let soma = 0;
		for (let indice = 0; indice < quantidade; indice += 1) {
			soma += Number(cpf[indice]) * (pesoInicial - indice);
		}
		const resto = (soma * 10) % 11;
		return resto === 10 ? 0 : resto;
	};

	return calcularDigito(9, 10) === Number(cpf[9])
		&& calcularDigito(10, 11) === Number(cpf[10]);
}

export function formatarTelefone(valor) {
	const digitos = obterDigitos(valor);
	if (digitos.length === 11) {
		return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
	}
	if (digitos.length === 10) {
		return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
	}
	return "";
}
