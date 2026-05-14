'use client';

import type { ComponentProps, FC } from 'react';
import Avatar from '@components/Avatar';
import Icon from '@components/icon/Icon';
import { IcEarth } from '@assets/icons/ic-earth';
import { defaultImg, onImageError } from '@common/function/onImageError';
import classNames from 'classnames';

type TSize = 'md' | 'lg';
interface IProps extends ComponentProps<'div'> {
	community: {
		name: string;
		handle: string;
		type: number;
		dp: string;
	} & ComponentProps<'div'>;
	group: {
		name: string;
		actions: { action_id: number; access_type_id: number }[];
	} & ComponentProps<'div'>;
	size?: TSize;
}
type GroupPrivacyInfoProps = { actionId: number; accessTypeId: number; size: TSize };

const GroupPrivacyInfo: FC<GroupPrivacyInfoProps> = ({ actionId, accessTypeId, size }) => {
	let icon;
	let text;

	const sizeVariants = {
		md: {
			iconClasses: 'w-12px h-12px',
			textClasses: 'fs-8px',
		},
		lg: {
			iconClasses: 'w-16px h-16px',
			textClasses: 'fs-10px',
		},
	};

	if (actionId === 3 && accessTypeId === 5) {
		icon = <IcEarth className={`flex-shrink-0 ${sizeVariants[size].iconClasses}`} />;
		text = 'Everyone';
	} else if (actionId === 4 && accessTypeId === 7) {
		icon = (
			<Icon
				icon='Groups'
				className={`text-gray-600 flex-shrink-0 ${sizeVariants[size].iconClasses}`}
			/>
		);
		text = 'Visible to community members only';
	} else {
		icon = (
			<Icon
				icon='Moderators'
				className={`text-gray-600 flex-shrink-0 ${sizeVariants[size].iconClasses}`}
			/>
		);
		text = 'Visible to Group Members only';
	}

	return (
		<div className='d-flex flex-fill align-items-center gap-1'>
			{icon}
			<p className={`text-gray-600 m-0 ${sizeVariants[size].textClasses}`}>{text}</p>
		</div>
	);
};

const CommunityInfo: FC<IProps['community'] & { size: TSize }> = ({
	dp,
	handle,
	name,
	type,
	className,
	size,
	...props
}) => {
	const sizeVariants = {
		md: {
			avatarSize: 24,
			nameClasses: 'fs-12px',
			iconClasses: 'w-12px h-12px',
			handleClasses: 'fs-10px',
		},
		lg: {
			avatarSize: 40,
			nameClasses: 'fs-14px',
			iconClasses: 'w-16px h-16px',
			handleClasses: 'fs-12px',
		},
	};

	return (
		<div className={`w-100 d-flex align-items-center gap-2 ${className}`} {...props}>
			<Avatar
				src={dp || defaultImg('community')}
				size={sizeVariants[size].avatarSize}
				placeholder={defaultImg('community')}
				onError={(e) => onImageError(e, 'community')}
			/>
			<div className='d-flex flex-column flex-fill'>
				<div className='d-flex flex-row align-items-center flex-fill gap-1'>
					<p
						className={`fw-medium m-0 text-overflow-clamp-1 wb-break-all ${sizeVariants[size].nameClasses}`}>
						{name}
					</p>
					<Icon
						icon={type === 1 ? 'LockOpenOutline' : 'LockOutline'}
						className={`flex-shrink-0 text-gray-600 ${sizeVariants[size].iconClasses}`}
					/>
				</div>
				<p
					className={`text-gray-600 m-0 text-overflow-clamp-1 wb-break-all ${sizeVariants[size].handleClasses}`}>
					{handle ? `@${handle}` : ''}
				</p>
			</div>
		</div>
	);
};

const GroupInfo: FC<IProps['group'] & { size: TSize }> = ({
	actions,
	name,
	className,
	size,
	...props
}) => {
	const sizeVariants = {
		md: {
			avatarSize: 24,
			nameClasses: 'fs-12px',
			iconClasses: 'w-12px h-12px',
			handleClasses: 'fs-10px',
		},
		lg: {
			avatarSize: 40,
			nameClasses: 'fs-14px',
			iconClasses: 'w-16px h-16px',
			handleClasses: 'fs-12px',
		},
	};

	return (
		<div
			className={classNames(
				`w-100 d-flex flex-column gap-1 bg-gray-100 
      border border-1 border-radius-8
       ${className}`,
				{
					'padding-top-6 padding-right-6 padding-bottom-6 padding-left-6': size === 'md',
					'padding-top-12 padding-right-12 padding-bottom-12 padding-left-12':
						size === 'lg',
				},
			)}
			{...props}>
			<p
				className={`fw-medium text-overflow-clamp-1 wb-break-all m-0 ${sizeVariants[size].nameClasses}`}>
				{name}
			</p>
			{actions?.length > 0 && (
				<GroupPrivacyInfo
					size={size}
					actionId={actions[0]?.action_id}
					accessTypeId={actions[0]?.access_type_id}
				/>
			)}
		</div>
	);
};

const CurveShape = ({ size }: { size: TSize }) => {
	const sizeVariants = {
		md: {
			containerStyle: { top: '28px' },
			innterStyle: { left: 11 },
		},
		lg: {
			containerStyle: {},
			innterStyle: { left: 20 },
		},
	};

	return (
		<div
			className={classNames('position-absolute', {
				'w-36px h-28px': size === 'md',
				'w-32px h-32px': size === 'lg',
			})}
			style={sizeVariants[size].containerStyle}>
			<div
				className={classNames(
					'position-absolute w-100 h-100 border-bottom border-start border-gray-300',
					{
						'border-1': size === 'md',
						'border-2': size === 'lg',
					},
				)}
				style={{ borderBottomLeftRadius: 12, ...sizeVariants[size].innterStyle }}
			/>
		</div>
	);
};

const CommunityGroupInfoCard: FC<IProps> = ({
	community,
	group,
	className,
	size = 'lg',
	...props
}) => {
	const sizeVariants = {
		md: {
			groupInfoContainerStyle: { left: '32px', width: 'calc(100% - 32px)' },
		},
		lg: {
			groupInfoContainerStyle: { left: '46px', width: 'calc(100% - 46px)' },
		},
	};

	return (
		<div className={`w-100 d-flex flex-shrink-0 ${className}`} {...props}>
			<div className='w-100 position-relative'>
				<CommunityInfo size={size} {...community} />

				{/* Curve Shape */}
				<CurveShape size={size} />

				<div
					className={classNames('position-absolute', {
						'margin-top-6': size === 'md',
						'margin-top-16': size === 'lg',
					})}
					style={sizeVariants[size].groupInfoContainerStyle}>
					<GroupInfo size={size} {...group} />
				</div>
			</div>
		</div>
	);
};

export { CommunityGroupInfoCard };
