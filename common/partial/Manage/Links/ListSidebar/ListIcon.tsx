'use client';

import { memo, useMemo } from 'react';
import Icon from '@components/icon/Icon';
import { TListVariant } from '../types';

type ListIconSize = 'sm' | 'md';
type IconColor = 'primary' | 'danger';

interface ListIconProps {
	variant?: TListVariant;
	size?: ListIconSize;
}

const SIZE_VARIANTS: Record<ListIconSize, { bg: string; icon: string }> = {
	sm: { bg: 'w-24px h-24px', icon: 'w-12px h-12px' },
	md: { bg: 'w-32px h-32px', icon: 'w-20px h-20px' },
};

const COLOR_VARIANTS: Record<
	TListVariant,
	{ bgClasses: string; iconColor: IconColor; iconClasses?: string }
> = {
	all: { bgClasses: 'bg-blue-200', iconColor: 'primary' },
	blocked: {
		bgClasses: 'bg-flamingo-200',
		iconColor: 'danger',
		iconClasses: 'text-flamingo-900',
	},
	'blocked-domains': {
		bgClasses: 'bg-flamingo-200',
		iconColor: 'danger',
		iconClasses: 'text-flamingo-900',
	},
	custom: { bgClasses: 'bg-blue-200', iconColor: 'primary' },
};

export const ListIcon = memo(({ variant = 'all', size = 'md' }: ListIconProps) => {
	const { bg, icon } = SIZE_VARIANTS[size];
	const { bgClasses, iconColor, iconClasses } = COLOR_VARIANTS[variant];
	const icons = { all: 'Link', blocked: 'Block', 'blocked-domains': 'Block', custom: 'Link' };

	const containerClass = useMemo(
		() =>
			`rounded-circle text-center justify-content-center flex-shrink-0 d-flex align-items-center ${bg} ${bgClasses}`,
		[bg, bgClasses],
	);

	const iconClass = useMemo(() => `${icon} ${iconClasses ?? ''}`, [icon, iconClasses]);

	return (
		<div className={`${containerClass}`}>
			<Icon icon={icons[variant]} className={iconClass} color={iconColor} />
		</div>
	);
});

ListIcon.displayName = 'ListIcon';
