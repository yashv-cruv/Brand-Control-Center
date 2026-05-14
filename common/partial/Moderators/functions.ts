import dayjs from 'dayjs';
import { TComment } from './type';

export const getContentTypeDetails = (
	type: number | undefined,
): { iconName?: string; label?: string } => {
	const contentTypeDetailsMap: Record<number, { iconName: string; label: string }> = {
		2: { iconName: 'Vibration', label: 'Post' },
		3: { iconName: 'InsertComment', label: 'Comment' },
		4: { iconName: 'Group', label: 'User' },
		5: { iconName: 'Moderators', label: 'Group' },
		6: { iconName: 'Groups', label: 'Community' },
	};

	return type ? contentTypeDetailsMap[type] : {};
};

export const getStyleByGuideline = (item: 'brand' | 'platform' | 'community') => {
	if (item === 'brand') {
		return {
			backgroundColor: '#EDF0FF',
			color: '#4D69FA',
			border: '1px solid #DBE1FE',
		};
	}

	if (item === 'platform') {
		return {
			backgroundColor: '#F0EFFB',
			color: '#6C5DD3',
			border: '1px solid #E9E6F7',
		};
	}

	if (item === 'community') {
		return {
			backgroundColor: '#FBEBF3',
			color: '#D63384',
			border: '1px solid #F7D6E6',
		};
	}

	return null;
};

export const getStyleByAction = (action: string | null) => {
	const styleMap: Record<string, { backgroundColor: string; border: string; color: string }> = {
		deleted: {
			backgroundColor: '#FEEEE9',
			border: '1px solid #FDDDD3',
			color: '#F35421',
		},
		approved: {
			backgroundColor: '#EDF0FF',
			border: '1px solid #DBE1FE',
			color: '#4D69FA',
		},
	};
	return styleMap[action?.toLowerCase() || 'default'] || styleMap.default;
};

export const getFlaggedByText = (flaggedBy: string[]): string => {
	if (flaggedBy?.length === 0) return '-';
	if (flaggedBy?.length === 1) return flaggedBy[0];
	return `${flaggedBy[0]},\n${flaggedBy.length - 1} others`;
};

export const renderFlaggedBy = (flaggedBy: (string | null | undefined)[]): string => {
	const uniqueFlaggedBySet = new Set(flaggedBy);
	const uniqueFlaggedBy = Array.from(uniqueFlaggedBySet);

	const validFlaggedBy = uniqueFlaggedBy.filter(
		(item): item is string => typeof item === 'string',
	);
	const containsAI = validFlaggedBy.some((item) => item.toLowerCase() === 'ai');

	if (containsAI) {
		const flaggedWithoutAI = validFlaggedBy.filter((item) => item.toLowerCase() !== 'ai');
		const otherCount = flaggedWithoutAI.length;

		return otherCount === 0
			? 'AI Moderator Agent'
			: `AI Moderator Agent,\n${otherCount} others`;
	}

	const flaggedText = getFlaggedByText(validFlaggedBy);
	return `@${flaggedText}`;
};

interface IFilter {
	type: string;
	label: string;
}

interface PaginationConfig {
	filter?: IFilter[] | null; // Allow undefined or null
}

export function filterByType(paginationConfig: PaginationConfig, type: string): string[] {
	if (!paginationConfig?.filter || !Array.isArray(paginationConfig.filter)) {
		return [];
	}

	return paginationConfig.filter
		.filter((item: IFilter) => item.type === type)
		.map((item: IFilter) => item.label.toLowerCase());
}

export const formatDateRange = ({
	startDate,
	endDate,
}: {
	[key: string]: Date | undefined;
}): { start_date: string | undefined; end_date: string | undefined } => {
	if (!startDate || !endDate) {
		return { start_date: undefined, end_date: undefined };
	}

	return {
		start_date: dayjs(startDate).toISOString(),
		end_date: dayjs(endDate).add(1, 'day').startOf('day').subtract(1, 'second').toISOString(),
	};
};

export function extractFeedbackIds(comments: TComment[]) {
	const aiIds = comments.flatMap(
		(comment) => comment.feedback.ai?.map((aiFeedback) => aiFeedback.id) || [],
	);

	const userIds = comments.flatMap(
		(comment) => comment.feedback.users?.map((userFeedback) => userFeedback.id) || [],
	);

	return { aiIds, userIds };
}

export function getFeedbackIds(comments: TComment[], commentId: number) {
	const selectedComment = comments.find((item) => item.comment_id === commentId);
	return {
		aiIds: selectedComment?.feedback.ai?.map((aiFeedback) => aiFeedback.id) || [],
		userIds: selectedComment?.feedback.users?.map((userFeedback) => userFeedback.id) || [],
	};
}
