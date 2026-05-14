export const usernameReg = /^[a-zA-Z0-9._]{2,100}$/;
export const emailRegex = /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/;
export const flexibleUrlRegex = /^(https?:\/\/)?([a-zA-Z0-9_-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/.*)?$/;
export const phoneNumberRegex =
	/^(\+?[1-9]{1,4}[\s-]?)?(\(?\d{1,4}\)?[\s-]?)?\d{1,4}([\s-]?\d{1,4}){1,3}$/;
export const positiveIntegerRegex = /^\d+$/;
export const HexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
export const variableRegex = /^[A-Za-z][A-Za-z0-9_]{2,24}$/;
export const stringRegex = /^[A-Za-z]+$/; // To validate string without spaces, signs or number
export const sortByKeyRegex = /^[A-Za-z_-]+$/; // To validate string without spaces, signs or number
