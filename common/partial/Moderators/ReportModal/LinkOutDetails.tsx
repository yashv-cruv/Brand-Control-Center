import { defaultImg } from '@common/function/onImageError';
import React from 'react';

interface LinkOutDetailsProps {
	videoDetails: {
		video_metadata: {
			message: {
				linkouts: any[];
				thumbnail_url: string;
			};
		};
	};
}

const LinkOutDetails: React.FC<LinkOutDetailsProps> = ({ videoDetails }) => {
	return (
		<>
			<h5 className='fw-semibold mb-3'>Link</h5>
			<div className='border border-radius-12 p-2'>
				<div className='d-flex align-items-center w-100 gap-3 overflow-hidden'>
					{/* Image */}
					<div
						className='ratio-1x1 bg-gray-100 overflow-hidden border-radius-8 flex-shrink-0'
						style={{
							width: '60px',
							height: '60px',
						}}>
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							src={
								videoDetails?.video_metadata?.message?.thumbnail_url ||
								defaultImg('hyperlink')
							}
							alt='link-thumbnail'
							className='w-100 h-100 object-fit-contain'
						/>
					</div>

					{/* Text and Button Container */}
					<div
						className='d-flex justify-content-between align-items-center flex-grow-1 overflow-hidden'
						style={{
							gap: '16px',
							minWidth: '0',
						}}>
						{/* Title and URL */}
						<div
							className='d-flex flex-column flex-grow-1 gap-2 overflow-hidden'
							style={{
								minWidth: '0',
							}}>
							<span className='fw-medium text-truncate'>
								{
									videoDetails?.video_metadata?.message?.linkouts?.[0]?.links?.[0]
										?.link
								}
							</span>
							<span className='small text-gray-600 text-truncate'>
								{
									videoDetails?.video_metadata?.message?.linkouts?.[0]?.links?.[0]
										?.title
								}
							</span>
						</div>
					</div>
				</div>
			</div>
		</>
	);
};

export default LinkOutDetails;
