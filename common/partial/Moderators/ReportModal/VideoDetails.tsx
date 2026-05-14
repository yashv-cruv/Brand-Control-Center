import React from 'react';
import EditLinkout from '@common/partial/OnboardSteps/BuildCommunities/EditLinkout';
import classNames from 'classnames';
import ExpandableText from '../../ExpandableText';
import PostTo from './PostTo';

interface VideoDetailsProps {
	videoDetails?: any;
}

const VideoDetails: React.FC<VideoDetailsProps> = ({ videoDetails }) => {
	return (
		<>
			{videoDetails?.video_metadata?.message?.description_data && (
				<div
					className={classNames({
						'pb-2 border-bottom mb-3':
							videoDetails?.video_metadata?.message?.description_data?.length > 0,
					})}>
					<div className='h5 fw-semibold pb-2'>Description</div>
					<ExpandableText
						text={videoDetails?.video_metadata?.message?.description_text}
						buttonText={{
							collapse: 'Read more',
							expand: 'Read less',
						}}
						displayUrlsAsLinks
					/>
				</div>
			)}
			{/* VIDEO LINK OUTS DETAILS */}
			{videoDetails?.video_metadata?.message?.linkouts.length > 0 && (
				<div className='border-bottom pb-3'>
					<div className='h5 fw-semibold pb-2'>Link</div>
					<EditLinkout
						videoId={videoDetails.video_metadata.post_id}
						loopId={videoDetails?.video_metadata?.message?.loop?.chat_id}
						videoStaus={videoDetails.status}
						linkoutsDetails={videoDetails?.video_metadata?.message?.linkouts[0]}
					/>
				</div>
			)}

			{/* VIDEO POST DETAILS */}
			<PostTo videoDetails={videoDetails} />
		</>
	);
};

export default VideoDetails;
