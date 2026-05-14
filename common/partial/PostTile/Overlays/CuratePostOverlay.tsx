'use client';

import classNames from 'classnames';
import { ChannelBottomLayout } from './Layouts';
import { usePostTileStyles } from '../styles';
import { ProfileDetails } from './ProfileDetails';
import { CommunityGroupInfoCard } from '../../CommunityGroupInfoCard';
import { StatusTag } from './StatusTag';
import { ViralScores } from './ViralScores';
import { Checkbox, DurationTag, FailedTag, RestoredTag, ViewButton } from './Components';
import { ICuratePostOverlay } from './types';

const CuratePostOverlay = ({
	importSource,
	checkbox,
	actionButton,
	postDetails,
}: ICuratePostOverlay) => {
	const { duration, restored, scheduled, status, viralScore, metadata, community, group } =
		postDetails;
	const classes = usePostTileStyles();

	return (
		<>
			<div className='position-absolute w-100 top-0' aria-label='Tile Topbar'>
				<div
					className='d-flex align-items-center justify-content-between'
					style={{ padding: 10 }}>
					<div className='d-flex align-items-center gap-2'>
						{importSource === 'clipit' && duration && (
							<DurationTag duration={duration} />
						)}
						{restored && <RestoredTag />}
						{status === 'failed' && <FailedTag tooltip='Failed to Post' />}
					</div>

					<Checkbox {...checkbox} />
				</div>
			</div>
			<div
				className={`position-absolute w-100 bottom-0 ${classes.cardBottomInfo}`}
				aria-label='Tile Bottom Bar'
				style={{
					background: 'linear-gradient(0deg, #000 11.56%, rgba(0, 0, 0, 0.00) 99.56%)',
				}}>
				{(importSource === 'social-import' || importSource === 'uploads') && (
					<ProfileDetails titlePrefix='@' className='p-3' {...metadata} />
				)}

				{status && (
					<StatusTag status={status === 'pending' && scheduled ? 'scheduled' : status} />
				)}

				{/* When source is clipit */}
				{importSource === 'clipit' && viralScore && (
					<ViralScores viralScore={viralScore} style={{ padding: 8 }} />
				)}
			</div>
			<div
				className={classNames('position-absolute w-100', classes.animatedDiv)}
				aria-label='Tile Animated Section'>
				<div className='d-flex flex-fill flex-column align-items-center gap-5'>
					<ViewButton {...actionButton} />

					<div className='w-100 d-flex flex-column'>
						{status && (
							<StatusTag
								status={status === 'pending' && scheduled ? 'scheduled' : status}
								size='md'
							/>
						)}

						{community && group && (
							<ChannelBottomLayout title='Will be posted in'>
								<CommunityGroupInfoCard
									community={community}
									group={group}
									size='md'
									style={{ minHeight: '112px' }}
								/>
							</ChannelBottomLayout>
						)}
					</div>
				</div>
			</div>
		</>
	);
};

export { CuratePostOverlay };
