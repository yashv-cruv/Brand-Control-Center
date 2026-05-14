import { onImageError } from '@common/function/onImageError';
import { validateAvatar } from '@common/function/validation/validateAvatar';
import Avatar from '@components/Avatar';
import classNames from 'classnames';
import { ComponentProps } from 'react';

interface IProfileDetails extends ComponentProps<'div'> {
	description?: string;
	avatar?: string;
	isAvatar?: boolean;
	title?: string;
	titlePrefix?: string;
	subtitle?: string;
	size?: 'md' | 'lg';
	options?: {
		showAvatar?: boolean;
		titleClassName?: string;
		subTitleClassName?: string;
	};
}

const ProfileDetails = ({
	description,
	avatar,
	isAvatar = false,
	title,
	subtitle,
	titlePrefix,
	size = 'md',
	className,
	options,
	...props
}: IProfileDetails) => {
	const sizeVariants = {
		md: {
			avatarSize: 32,
		},
		lg: {
			avatarSize: 40,
		},
	};

	const defaultOptions = {
		showAvatar: options?.showAvatar ?? true,
		titleClassName: options?.titleClassName ?? '',
		subTitleClassName: options?.subTitleClassName ?? '',
	};

	return (
		<div className={classNames('d-flex flex-column gap-1', className)} {...props}>
			<p className='fw-medium fs-12px text-white m-0 text-overflow-clamp-1 wb-break-all'>
				{description || '--'}
			</p>
			<div className='d-flex gap-2'>
				{defaultOptions.showAvatar && (
					<Avatar
						src={validateAvatar(isAvatar, avatar ?? '')}
						size={sizeVariants[size].avatarSize}
						onError={(e) => onImageError(e, 'user')}
					/>
				)}
				<div className='d-flex flex-column'>
					{title && (
						<p className='text-white m-0 fs-12px fw-medium text-overflow-clamp-1 wb-break-all'>
							{titlePrefix + title}
						</p>
					)}
					{subtitle && (
						<p className='text-gray-600 m-0 fs-10px fw-medium text-overflow-clamp-1 wb-break-all'>
							{subtitle}
						</p>
					)}
				</div>
			</div>
		</div>
	);
};

export { ProfileDetails };
