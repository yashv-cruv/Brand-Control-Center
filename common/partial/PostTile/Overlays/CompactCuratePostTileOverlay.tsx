'use client';

import React from 'react';
import classNames from 'classnames';
import { StatusTag } from './StatusTag';
import { usePostTileStyles } from '../styles';
import { ICompactCuratePostTileOverlay } from './types';
import { Checkbox, FailedTag, RestoredTag, ViewButton } from './Components';

const CompactCuratePostTileOverlay = ({
	checkbox,
	actionButton,
	postDetails,
}: ICompactCuratePostTileOverlay) => {
	const classes = usePostTileStyles();
	const { status, restored, scheduled } = postDetails;

	return (
		<>
			{/* Black background on hover */}
			<div className={classes.overlay} />

			<div className='position-absolute w-100 top-0' aria-label='Tile Topbar'>
				<div
					className='d-flex align-items-center justify-content-between'
					style={{ padding: 6 }}>
					<div className='d-flex align-items-center gap-2'>
						{restored && <RestoredTag size='sm' />}
						{status === 'failed' && <FailedTag size='sm' tooltip='Failed to Post' />}
					</div>

					<Checkbox {...checkbox} />
				</div>
			</div>

			<div
				className={classNames('position-absolute w-100', classes.animatedDiv)}
				aria-label='Tile Animated Section'>
				<div
					className={classNames('d-flex flex-fill flex-column align-items-center px-2', {
						'gap-3': status === 'pending' || status === 'failed', // When there is no status tag
						'gap-5':
							(scheduled && status === 'pending') ||
							(status !== 'pending' && status !== 'failed'), // When there is a status tag but not scheduled
					})}>
					<ViewButton icon='' className='w-100' {...actionButton} />

					<div />
				</div>
			</div>

			{status && (
				<div className='position-absolute w-100 bottom-0'>
					<StatusTag status={status} size='md' />
				</div>
			)}
			{scheduled && (
				<div className='position-absolute w-100 bottom-0'>
					<StatusTag status='scheduled' size='md' />
				</div>
			)}
		</>
	);
};

export { CompactCuratePostTileOverlay };
