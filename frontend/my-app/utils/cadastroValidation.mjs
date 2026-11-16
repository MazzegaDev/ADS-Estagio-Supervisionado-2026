export function obterDigitos(valor) {
	return String(valor ?? "").replace(/\D/g, "");
}

export function formatarCPF(valor) {
	const digitos = obterDigitos(valor).slice(0, 11);
	if (digitos.length > 9) {
		return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9)}`;
	}
	if (digitos.length > 6) {
		return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6)}`;
	}
	if (digitos.length > 3) {
		return `${digitos.slice(0, 3)}.${digitos.slice(3)}`;
	}
	return digitos;
}

export function formatarTelefone(valor) {
	const digitos = obterDigitos(valor).slice(0, 11);
	if (!digitos) return "";
	if (digitos.length <= 2) return `(${digitos}`;

	const ddd = digitos.slice(0, 2);
	const numero = digitos.slice(2);
	const tamanhoPrefixo = digitos.length > 10 ? 5 : 4;
	const numeroFormatado = numero.length > tamanhoPrefixo
		? `${numero.slice(0, tamanhoPrefixo)}-${numero.slice(tamanhoPrefixo)}`
		: numero;
	return `(${ddd}) ${numeroFormatado}`;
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

export function validarTelefone(valor) {
	const quantidade = obterDigitos(valor).length;
	return quantidade === 10 || quantidade === 11;
}

export function validarEmail(valor) {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(valor ?? "").trim());
}
