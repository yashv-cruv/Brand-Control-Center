// Silent no-op stubs for Node's `crypto` module.
// Components that import crypto utilities (e.g. helpers/helpers.ts) will load
// without throwing in the browser. Functions that require real crypto will
// return harmless empty values rather than blowing up Storybook.

const noopCipher = {
	update: () => '',
	final: () => '',
	setAutoPadding: () => noopCipher,
};

export const createCipheriv = () => noopCipher;
export const createDecipheriv = () => noopCipher;
export const randomBytes = (size = 0) => Buffer.alloc(size);
export const randomUUID = () => '00000000-0000-0000-0000-000000000000';

export default { createCipheriv, createDecipheriv, randomBytes, randomUUID };
