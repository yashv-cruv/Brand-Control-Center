import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Tooltips from '@components/bootstrap/Tooltips';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import { getTaskCountAPI } from '@lib/api/engageEngine';
import Link from 'next/link';
import { subMenus } from '../../../../menu';

const ProcessingVideoCount = () => {
	const router = useRouter();
	const [processingCount, setProcessingCount] = useState(0);
	const [isLoading, setIsLoading] = useState(false);
	const [dynamicLink, setDynamicLink] = useState('');

	useEffect(() => {
		const pathSegments = router.pathname.split('/');
		const lastSegment = pathSegments[pathSegments.length - 1];

		const taskMapping: Record<string, string> = {
			'social-import': 'social_import',
			uploads: 'uploads',
			'clip-it': 'clipit',
		};

		const taskName = taskMapping[lastSegment] || '';

		const navigationMapping: Record<string, string> = {
			'social-import': subMenus.dlSocialImport,
			uploads: subMenus.dlUploads,
			'clip-it': subMenus.dlClipIt,
		};
		setDynamicLink(navigationMapping[lastSegment] || '');

		if (!taskName) return;
		setIsLoading(true);
		getTaskCountAPI({ task_name: taskName })
			.then((res: any) => {
				setProcessingCount(res?.data?.count);
			})
			.catch((error: any) => {
				console.log('ERROR', error);
			})
			.finally(() => setIsLoading(false));
	}, [router.pathname]);

	return (
		<Link href={`/${dynamicLink}`}>
			<Tooltips
				title='View processing videos and import history from here'
				placement='left'
				className='me-3'>
				<Button type='button' color='primary' isLight icon='Restore' />
			</Tooltips>
			<span
				className='bg-primary text-white w-18px h-18px d-flex align-items-center justify-content-center rounded-circle fs-10px position-absolute top-0 end-0'
				style={{
					margin: '-7px -7px 0px 0px',
				}}>
				{isLoading ? <Spinner isSmall /> : processingCount}
			</span>
		</Link>
	);
};

export default ProcessingVideoCount;
