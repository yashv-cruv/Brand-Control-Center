const usernamePattern = /^[a-zA-Z0-9À-ž._]+$/;
const twitterUsernamePattern = /^[a-zA-Z0-9À-ž_]+$/;
const linkedinUsernamePattern = /^[a-zA-Z0-9À-ž-]+$/;
const redditUsernamePattern = /^[a-zA-Z0-9][a-zA-Z0-9_]{2,20}$/;
const discordUsernamePattern = /[a-zA-Z0-9]{3,50}$/;
const youtubeUsernamePattern = /^@?[0-9a-zA-Z_.-]+$/;

const tiktokPattern = /^(?:https?:\/\/)?(?:www\.)?tiktok\.com\/@([a-zA-Z0-9À-ž._]+)/;
const instagramPattern =
	/^(?:https?:\/\/)?(?:www\.)?(?:instagram\.com|instagr\.am|instagr\.com)\/([a-zA-Z0-9À-ž._]+)/;
const twitterPattern = /^(?:https?:\/\/)?(?:www\.|m\.)?(x|twitter)\.com\/([a-zA-Z0-9À-ž_]+)/;
const linkedinPattern =
	/^(?:https?:\/\/)?(?:www\.)?(in\.)?linkedin\.com\/(pub|in|profile|company)\/([a-zA-Z0-9À-ž-]+)/;

const redditPattern = /^https?:\/\/(?:www\.)?reddit\.com\/r\/([a-zA-Z0-9][a-zA-Z0-9_]{2,20})/;
const discordPattern =
	/^https?:\/\/(?:www\.)?(discord|discordapp)\.(gg|com|me|io|li)(\/users)?\/([a-zA-Z0-9]{3,50})/;
const youtubePattern = /(https?:\/\/)?(www\.)?youtube\.com(\/[channel|user])?\/@?([0-9a-zA-Z_.-]+)/;

export const isValidTiktok = (value: any) => {
	if (!value) return true; // Allow null or empty values
	return usernamePattern.test(value) || tiktokPattern.test(value);
};

export const isValidInstagram = (value: any) => {
	if (!value) return true; // Allow null or empty values
	return usernamePattern.test(value) || instagramPattern.test(value);
};

export const isValidTwitter = (value: any) => {
	if (!value) return true; // Allow null or empty values
	return twitterUsernamePattern.test(value) || twitterPattern.test(value);
};

export const isValidLinkedIn = (value: any) => {
	if (!value) return true; // Allow null or empty values
	return linkedinPattern.test(value);
};

export const isValidReddit = (value: any) => {
	if (!value) return true; // Allow null or empty values
	return redditUsernamePattern.test(value) || redditPattern.test(value);
};

export const isValidDiscord = (value: any) => {
	if (!value) return true; // Allow null or empty values
	return discordUsernamePattern.test(value) || discordPattern.test(value);
};

export const isValidYoutube = (value: any) => {
	if (!value) return true; // Allow null or empty values
	return youtubeUsernamePattern.test(value) || youtubePattern.test(value);
};

export const extractUsername = (
	url: string,
	type: 'tiktok' | 'instagram' | 'twitter' | 'linkedin' | 'reddit' | 'discord' | 'youtube',
) => {
	if (!url) return null;

	let pattern;

	switch (type.toLowerCase()) {
		case 'tiktok':
			pattern = tiktokPattern;
			break;
		case 'instagram':
			pattern = instagramPattern;
			break;
		case 'twitter':
			pattern = twitterPattern;
			break;
		case 'linkedin':
			pattern = linkedinPattern;
			break;
		case 'reddit':
			pattern = redditPattern;
			break;
		case 'discord':
			pattern = discordPattern;
			break;
		case 'youtube':
			pattern = youtubePattern;
			break;
		default:
			return null;
	}

	const match = url.match(pattern);
	if (match) {
		return match[match.length - 1];
	}

	if (
		url.match(
			usernamePattern ||
				twitterUsernamePattern ||
				linkedinUsernamePattern ||
				redditUsernamePattern ||
				discordUsernamePattern,
		)
	)
		return url;

	if (type === 'youtube' && url.match(youtubeUsernamePattern)) {
		if (url.startsWith('@')) {
			return url.slice(1);
		}
		return url;
	}

	return null;
};
