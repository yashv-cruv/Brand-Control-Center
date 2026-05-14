'use client';

import { usePostTileStyles } from '../styles';
import { Checkbox } from './Components';
import { ProfileDetails } from './ProfileDetails';
import { ISponsoredPostOverlay } from './types';

const SponsoredPostOverlay = ({ checkbox, postDetails }: ISponsoredPostOverlay) => {
	const classes = usePostTileStyles();
	const { metadata } = postDetails;

	return (
		<>
			<div className='position-absolute w-100 top-0' aria-label='Tile Topbar'>
				<div
					className='d-flex align-items-center justify-content-end'
					style={{ padding: 10 }}>
					{checkbox && <Checkbox {...checkbox} />}
				</div>
			</div>
			<div
				className={`position-absolute w-100 bottom-0 ${classes.cardBottomInfo}`}
				aria-label='Tile Bottom Bar'
				style={{
					background: 'linear-gradient(0deg, #000 11.56%, rgba(0, 0, 0, 0.00) 99.56%)',
				}}>
				<ProfileDetails className='p-3' options={{ showAvatar: false }} {...metadata} />
			</div>
			{/* <div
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
			</div> */}
		</>
	);
};

export { SponsoredPostOverlay };
