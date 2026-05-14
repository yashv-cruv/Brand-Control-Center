import Link from 'next/link';
import { generatePath } from '@hooks/useBrandRouter';
import CreateAvatar from '@assets/img/create_avatar.png';
import Button from '@components/bootstrap/Button';
import Card from '@components/bootstrap/Card';
import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';
import { dashboardPagesMenu } from '../../../../menu';

const EmptyView = ({ importStatus }: { importStatus: any }) => {
	return (
		<Card stretch className='py-3 px-3 mb-3 rounded-1'>
			{importStatus === 'processing' && (
				<Alert
					color='warning'
					className='bg-l10-warning w-100 gap-3'
					isLight
					borderWidth={0}>
					<Icon icon='AutoFixHigh' size='3x' color='warning' />
					<span>
						<p className='fw-semibold m-0 text-gray-900'>
							Importing videos in progress...
						</p>
						<span className='m-0 text-gray-900'>
							Your videos from social media are being processed. We will notify you
							when everything is ready.
						</span>
					</span>
				</Alert>
			)}

			{importStatus === 'failed' && (
				<Alert
					color='danger'
					className='bg-l10-danger py-1 px-2 border-danger-subtle align-items-center border-radius-8'
					isLight
					borderWidth={1}>
					<div>
						<Icon
							className='flex-shrink-0 me-2 h-20px w-20px'
							icon='Info'
							color='danger'
						/>
						<small className='text-gray-700 fw-medium'>
							We couldn't process the videos from your social media handles, links or
							blogs. Please review the provided information and try again.
						</small>
					</div>
				</Alert>
			)}

			<div className='d-flex flex-column align-items-center justify-content-center bg-gray-100 rounded-1 h-100'>
				{/* eslint-disable-next-line @next/next/no-img-element */}
				<img
					src={CreateAvatar}
					style={{
						height: '186px',
					}}
					alt='CreateAvatar'
				/>
				<div className='d-flex flex-column text-center w-75'>
					<h5 className='fw-semibold'>No Content Yet</h5>
					<p>
						You haven't generated any content to review and approve.
						<br />
						Once you do, it will show up here, ready to be posted to your community.
					</p>
				</div>
				<Link href={generatePath(dashboardPagesMenu.curate.subMenu.socialImport.path)}>
					<Button icon='Add' color='primary' rounded={1}>
						Import Videos
					</Button>
				</Link>
			</div>
		</Card>
	);
};

export default EmptyView;
