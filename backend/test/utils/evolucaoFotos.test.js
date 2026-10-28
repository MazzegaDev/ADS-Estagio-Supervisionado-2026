import assert from "node:assert/strict";
import test from "node:test";
import {
	identificarImagem,
	obterCaminhoFotoEvolucao,
} from "../../utils/evolucaoFotos.js";

test("identificarImagem recognizes JPEG, PNG, and WEBP signatures", () => {
	assert.deepEqual(
		identificarImagem(Buffer.from([0xff, 0xd8, 0xff, 0xe0])),
		{ tipo: "image/jpeg", extensao: ".jpg" },
	);
	assert.deepEqual(
		identificarImagem(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
		{ tipo: "image/png", extensao: ".png" },
	);
	assert.deepEqual(
		identificarImagem(Buffer.from("RIFF0000WEBP", "ascii")),
		{ tipo: "image/webp", extensao: ".webp" },
	);
});

test("identificarImagem rejects invalid or non-image file contents", () => {
	assert.equal(identificarImagem(Buffer.from("not an image")), null);
	assert.equal(identificarImagem(null), null);
	assert.equal(identificarImagem(Buffer.from([0xff, 0xd8])), null);
});

test("photo file path accepts only generated UUID filenames", () => {
	assert.match(
		obterCaminhoFotoEvolucao("123e4567-e89b-42d3-a456-426614174000.jpg"),
		/123e4567-e89b-42d3-a456-426614174000\.jpg$/,
	);
	assert.equal(obterCaminhoFotoEvolucao("../../secret.jpg"), null);
	assert.equal(obterCaminhoFotoEvolucao("photo.jpg"), null);
});
