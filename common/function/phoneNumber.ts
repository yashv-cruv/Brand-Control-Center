import {
	parsePhoneNumber,
	formatPhoneNumberIntl,
	isPossiblePhoneNumber,
	isValidPhoneNumber,
} from 'react-phone-number-input';

export function formatAndParsePhoneNumber(phoneNumber: string): any {
	if (!phoneNumber) return '';
	const formattedNumber = formatPhoneNumberIntl(`+${phoneNumber}`);
	return parsePhoneNumber(formattedNumber);
}

export function validatePhoneNumber(phoneNumber: string) {
	if (!phoneNumber) return false;
	if (isValidPhoneNumber(phoneNumber) || isPossiblePhoneNumber(phoneNumber)) {
		return true;
	}
	return false;
}
