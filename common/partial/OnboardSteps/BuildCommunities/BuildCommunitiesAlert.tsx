import React, { FC } from 'react';
import classNames from 'classnames';
import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';

interface IBuildCommunitiesAlert {
	kind: 'processing' | 'fetched' | 'approved' | 'failed';
	fetchedDetails?: {
		no_of_communities: number;
		handle: string;
	};
	failedMessage?: string;
}

type TRejectedVideoAlert = {
	rejectedBy: string | null;
	reason: string;
};

export const RejectedVideoAlert = ({ rejectedBy, reason }: TRejectedVideoAlert) => {
	return (
		<Alert color='danger' className='bg-l10-danger  mb-2 w-100' isLight borderWidth={1}>
			<div className='d-flex align-items-center'>
				<Icon className='flex-shrink-0 me-2 w-20px h-20px' icon='Info' color='danger' />

				<div className='d-flex flex-column text-wrap'>
					<p
						className={classNames('text-gray-900 mb-1 text-break', {
							'fw-semibold': !rejectedBy,
						})}>
						{rejectedBy ? 'This video was rejected by' : 'This video was rejected'}{' '}
						{rejectedBy && <b className='fw-semibold text-break'>{rejectedBy}</b>}
					</p>

					<small className='text-gray-600 text-break'>{reason}</small>
				</div>
			</div>
		</Alert>
	);
};

const BuildCommunitiesAlert: FC<IBuildCommunitiesAlert> = ({
	kind,
	fetchedDetails,
	failedMessage,
}) => {
	if (kind === 'processing') {
		return (
			<Alert color='warning' className='text-black' isLight borderWidth={0}>
				<div className='row w-100'>
					<div className='col-auto d-flex align-items-start'>
						<Icon icon='AutoFixHigh' size='3x' color='warning' />
					</div>
					<div className='col'>
						<p className='fw-semibold fs-6'>Importing videos in progress...</p>
						<p className='m-0 small'>
							Your latest 100 vertical videos are being imported — this process might
							take a few hours. We will notify you when it's ready. You can continue
							to the next step in the meantime.
						</p>
					</div>
				</div>
			</Alert>
		);
	}

	if (kind === 'approved') {
		return (
			<Alert
				color='success'
				isLight
				rounded={1}
				borderWidth={1}
				className='text-black px-3 py-2 flex-nowrap'>
				<Icon icon='CheckCircle' color='success' size='lg' className='me-2 flex-shrink-0' />
				<p className='small m-0 fw-medium'>
					Great news! All communities are now live. Copy and share the link across your
					platforms.
				</p>
			</Alert>
		);
	}

	if (kind === 'fetched') {
		return (
			<Alert
				color='success'
				isLight
				rounded={1}
				borderWidth={1}
				className='text-black px-3 py-2 flex-nowrap'>
				<Icon icon='CheckCircle' color='success' size='lg' className='me-2 flex-shrink-0' />
				<p className='small m-0 fw-medium'>
					{fetchedDetails?.no_of_communities} communities have been auto-created from{' '}
					{fetchedDetails?.handle}. Approve the video posts to publish your communities.
				</p>
			</Alert>
		);
	}

	if (kind === 'failed') {
		return (
			<Alert color='danger' className='text-black' isLight borderWidth={1}>
				<div className='row'>
					<div className='col d-flex align-items-center'>
						<Icon
							className='flex-shrink-0 me-2 w-20px h-20px'
							icon='Info'
							color='danger'
						/>
						<p className='small m-0'>{failedMessage}</p>
					</div>
				</div>
			</Alert>
		);
	}

	return <div />;
};

export default BuildCommunitiesAlert;
