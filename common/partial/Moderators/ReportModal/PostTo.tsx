import { CommunityIcon } from '@assets/icons/CommunityIcon';
import { IcEarth } from '@assets/icons/ic-earth';
import { defaultImg, onImageError } from '@common/function/onImageError';
import { DecorativeList } from '@common/partial/OnboardSteps/BuildCommunities/DecorativeList';
import Avatar from '@components/Avatar';
import React from 'react';

interface PostToProps {
	videoDetails: {
		video_metadata: {
			message: {
				community: {
					dp: string;
					name: string;
					handle: string;
					description: string;
				};
				owner: {
					nickname: string;
					name: string;
				};
				loop: {
					name: string;
					description: string;
				};
			};
		};
	};
}

const PostTo: React.FC<PostToProps> = ({ videoDetails }) => {
	return (
		<>
			<div className='d-flex align-items-center justify-content-between mt-3 mb-3'>
				<span className='h5 fw-semibold'>Post to</span>
				<span className='mb-0 small text-gray-800 me-2 fw-medium'>
					Posted by
					<span className='bg-gray-200 py-1 px-2 border-radius-12 ms-2'>
						@{videoDetails?.video_metadata?.message?.owner?.nickname}
					</span>
				</span>
			</div>

			<div className='d-flex justify-content-between'>
				<span className='d-flex gap-2'>
					<Avatar
						rounded='circle'
						size={44}
						className='overflow-hidden'
						src={
							videoDetails?.video_metadata?.message?.community?.dp ||
							defaultImg('community')
						}
						onError={(e) => onImageError(e, 'community')}
					/>
					<span>
						<p className='mb-0 fw-semibold text-black'>
							{videoDetails?.video_metadata?.message?.community?.name}
						</p>
						<p className='mb-0 text-gray-600'>
							@ {videoDetails?.video_metadata?.message?.community?.handle}
						</p>
					</span>
				</span>
				<span className='d-flex gap-2 align-items-center px-2 py-1 rounded bg-gray-200 width-fit-content height-fit-content flex-shrink-0'>
					<IcEarth width={14} height={14} />
				</span>
			</div>

			<DecorativeList curvatureMarginFromTop={0.4}>
				<p className='mb-0 margin-left-20 padding-top-12 padding-bottom-12'>
					{videoDetails?.video_metadata?.message?.community?.description}
				</p>
				<li className='margin-left-12'>
					<div
						className='bg-gray-100 border-gray-300 border-radius-12'
						style={{
							padding: 12,
						}}>
						<span className='d-flex justify-content-between align-items-center gap-1 padding-bottom-12'>
							<p className='mb-0 fw-medium text-overflow-clamp-2 wb-break-all'>
								{videoDetails?.video_metadata?.message?.loop?.name}
							</p>
							<span className='d-flex gap-2 align-items-center px-2 py-1 rounded bg-gray-200 width-fit-content height-fit-content flex-shrink-0'>
								<CommunityIcon />
							</span>
						</span>
						<p className='mb-0'>
							{videoDetails?.video_metadata?.message?.loop?.description}
						</p>
					</div>
				</li>
			</DecorativeList>
		</>
	);
};

export default PostTo;
