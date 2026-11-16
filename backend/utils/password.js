import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import bcrypt from "bcryptjs";

const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;
const MAX_PASSWORD_BYTES = 1024;
const MAX_BCRYPT_PASSWORD_BYTES = 72;
const BCRYPT_ROUNDS = 12;
const HASH_PREFIX = "scrypt$v1$";
const BCRYPT_HASH_PATTERN = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;

export async function hashPassword(password) {
	if (typeof password !== "string" || Buffer.byteLength(password) > MAX_PASSWORD_BYTES) {
		throw new TypeError("A senha deve ser uma string válida.");
	}

	const salt = randomBytes(16);
	const hash = await scrypt(password, salt, KEY_LENGTH);
	return `${HASH_PREFIX}${salt.toString("hex")}$${hash.toString("hex")}`;
}

export async function hashPasswordBcrypt(password) {
	if (
		typeof password !== "string"
		|| Buffer.byteLength(password) > MAX_BCRYPT_PASSWORD_BYTES
	) {
		throw new TypeError("A senha deve ter no máximo 72 bytes.");
	}

	return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function verifyPassword(password, storedPassword) {
	if (
		typeof password !== "string"
		|| Buffer.byteLength(password) > MAX_PASSWORD_BYTES
		|| typeof storedPassword !== "string"
	) {
		return false;
	}

	if (BCRYPT_HASH_PATTERN.test(storedPassword)) {
		if (Buffer.byteLength(password) > MAX_BCRYPT_PASSWORD_BYTES) return false;
		return bcrypt.compare(password, storedPassword);
	}

	if (!storedPassword.startsWith(HASH_PREFIX)) {
		const submitted = Buffer.from(password);
		const stored = Buffer.from(storedPassword);
		return submitted.length === stored.length && timingSafeEqual(submitted, stored);
	}

	const partes = storedPassword.split("$");
	if (
		partes.length !== 4
		|| partes[0] !== "scrypt"
		|| partes[1] !== "v1"
		|| !/^[a-f\d]{32}$/i.test(partes[2])
		|| !/^[a-f\d]{128}$/i.test(partes[3])
	) {
		return false;
	}

	const salt = Buffer.from(partes[2], "hex");
	const hashArmazenado = Buffer.from(partes[3], "hex");
	const hashInformado = await scrypt(password, salt, KEY_LENGTH);
	return timingSafeEqual(hashInformado, hashArmazenado);
}

export function isPasswordHashed(password) {
	return typeof password === "string"
		&& (password.startsWith(HASH_PREFIX) || BCRYPT_HASH_PATTERN.test(password));
}
