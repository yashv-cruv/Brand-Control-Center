import { FC, useMemo } from 'react';
import { TaskLogs } from '@common/partial/DataLogs/type';
import Dropdown, { DropdownMenu, DropdownToggle } from '@components/bootstrap/Dropdown';
import Icon from '@components/icon/Icon';
import YouTubeIcon from '@assets/icons/social-icons/youtube-icon.svg';
import InstagramIcon from '@assets/icons/social-icons/instagram-icon.svg';
import TikTokIcon from '@assets/icons/social-icons/tiktok-icon.svg';

interface IProps {
	source?: 'activity'; // Curate/activity
	taskLogData: Pick<TaskLogs, 'socials'> & {
		metrics: Pick<TaskLogs['metrics'], 'total_submitted'>;
	};
	brandId: number | undefined;
}

const PLATFORM_ICONS: Record<string, string> = {
	youtube: YouTubeIcon,
	instagram: InstagramIcon,
	tiktok: TikTokIcon,
} as const;

const SOCIAL_HANDLE_STYLES = {
	wrapper: { flex: '0 1 auto' },
	container: { minWidth: '100px', maxWidth: '100%' },
	scrollableArea: { maxHeight: '200px' },
} as const;

interface SocialGroupType {
	label: string;
	socials: TaskLogs['socials'];
	showLabel: boolean;
}

const getFailedSocialsText = (failedCount: number, firstHandle: string): string => {
	if (failedCount === 1) return firstHandle;
	if (failedCount === 2) return `${firstHandle} and 1 other`;
	return `${firstHandle} and ${failedCount - 1} others`;
};

const SocialHandleItem: FC<{ social: TaskLogs['socials'][0] }> = ({ social }) => (
	<div className='p-1' style={SOCIAL_HANDLE_STYLES.wrapper}>
		<div
			className={`d-flex gap-2 align-items-center p-1 px-2 bg-gray-100 border overflow-hidden white-space-nowrap rounded-5 ${
				social.status === 'failed' ? 'border-danger' : ''
			}`}
			style={SOCIAL_HANDLE_STYLES.container}>
			<img
				src={PLATFORM_ICONS[social.platform]}
				alt={`${social.platform} icon`}
				width={20}
				height={20}
				className='w-20px h-20px'
			/>
			<span className='text-gray-800 overflow-hidden text-overflow-ellipsis w-auto white-space-nowrap'>
				@{social.handle}
			</span>
		</div>
	</div>
);

const SocialGroup: FC<{ group: SocialGroupType }> = ({ group }) => (
	<>
		{group.showLabel && <span className='text-gray-800 pt-2 fw-medium'>{group.label}</span>}
		<div className='d-flex flex-wrap'>
			{group.socials.map((social) => (
				<SocialHandleItem key={`${social.brand_id}-${social.handle}`} social={social} />
			))}
		</div>
	</>
);

const DropdownSocialComponent: FC<IProps> = ({ source, taskLogData, brandId }) => {
	const { myBrandSocials, consumerBrandSocials, failedSocials } = useMemo(() => {
		const myBrand = taskLogData.socials.filter((social) => social.brand_id === brandId);
		const consumerBrand = taskLogData.socials.filter((social) => social.brand_id !== brandId);
		const failed = taskLogData.socials.filter((social) => social.status === 'failed');

		return {
			myBrandSocials: myBrand,
			consumerBrandSocials: consumerBrand,
			failedSocials: failed,
		};
	}, [taskLogData.socials, brandId]);

	const failedText = useMemo(() => {
		if (!failedSocials.length) return null;
		const firstHandle = failedSocials[0]?.handle ? `@${failedSocials[0].handle}` : 'accounts';
		return getFailedSocialsText(failedSocials.length, firstHandle);
	}, [failedSocials]);

	const groups: SocialGroupType[] = useMemo(
		() => [
			{
				label: 'My Brand',
				socials: myBrandSocials,
				showLabel: myBrandSocials.length > 0,
			},
			{
				label: 'Consumer Brands',
				socials: consumerBrandSocials,
				showLabel: consumerBrandSocials.length > 0,
			},
		],
		[myBrandSocials, consumerBrandSocials],
	);

	const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
		if (e.key === 'Enter' || e.key === ' ') {
			e.stopPropagation();
		}
	};

	return (
		<div
			role='button'
			onClick={(e) => e.stopPropagation()}
			onKeyDown={handleKeyDown}
			tabIndex={0}
			className={source === 'activity' ? 'me-2' : ''}>
			<Dropdown>
				<DropdownToggle hasIcon={false} hoverEnabled>
					{source === 'activity' ? (
						<span className='p-2 d-flex flex-shrink-0 width-fit-content align-items-center gap-1'>
							<Icon icon='InfoOutline' color='danger' />
							<span className='text-danger fs-12px fw-medium'>
								{taskLogData.metrics.total_submitted} Failed
							</span>
						</span>
					) : (
						<span className='p-2'>{taskLogData.metrics.total_submitted}</span>
					)}
				</DropdownToggle>
				<DropdownMenu size='lg'>
					<div className='px-4'>
						<div
							className='overflow-hidden overflow-y-scroll'
							style={SOCIAL_HANDLE_STYLES.scrollableArea}>
							{groups.map((group) => (
								<SocialGroup key={group.label} group={group} />
							))}
						</div>

						{failedSocials.length > 0 && (
							<span className='d-flex align-items-center'>
								<Icon
									icon='InfoOutline'
									className='me-1 flex-shrink-0'
									color='danger'
									size='md'
								/>
								<small className='text-danger'>
									Unable to fetch videos from {failedText}
									{source !== 'activity' &&
										' please go to social import and try again'}
								</small>
							</span>
						)}
					</div>
				</DropdownMenu>
			</Dropdown>
		</div>
	);
};

export default DropdownSocialComponent;
