import React from 'react';
import Link from 'next/link';
import classNames from 'classnames';
import { createUseStyles } from 'react-jss';
import { generatePath } from '@hooks/useBrandRouter';
import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';
import { ImportStatusData } from '../../EngageEngine/type';
import { dashboardPagesMenu } from '../../../../menu';

interface IImportStatusAlertMessages {
	importStatusData: ImportStatusData;
}

const useStyles = createUseStyles({
	closeButton: {
		'& .btn-close': {
			padding: '4px',
			fontSize: '12px !important',
			marginTop: '4px',
			marginRight: '6px',
		},
	},
});

const ImportStatusAlertMessages: React.FC<IImportStatusAlertMessages> = ({ importStatusData }) => {
	const styles = useStyles();

	const getStatusLinks = (status: string) => {
		const items: { key: string; node: JSX.Element }[] = [];

		if (importStatusData?.social_import?.status === status) {
			items.push({
				key: 'social',
				node: (
					<Link
						href={generatePath(dashboardPagesMenu.curate.subMenu.dlSocialImport.path)}
						className='text-decoration-none'>
						social imports
					</Link>
				),
			});
		}

		if (importStatusData?.uploads?.status === status) {
			items.push({
				key: 'uploads',
				node: (
					<Link
						href={generatePath(dashboardPagesMenu.curate.subMenu.dlUploads.path)}
						className='text-decoration-none'>
						direct import
					</Link>
				),
			});
		}

		if (importStatusData?.clipit?.status === status) {
			items.push({
				key: 'clipit',
				node: (
					<Link
						href={generatePath(dashboardPagesMenu.curate.subMenu.dlClipIt.path)}
						// href={`/${subMenus.dlClipIt}`}
						className='text-decoration-none'>
						clip it
					</Link>
				),
			});
		}

		return (
			<>
				{items.map((item, index) => (
					<React.Fragment key={item.key}>
						{item.node}

						{/* Insert comma or "and" */}
						{index < items.length - 2 && ', '}
						{index === items.length - 2 && ' and '}
					</React.Fragment>
				))}
			</>
		);
	};

	const statusMessages: any = {
		processing: {
			color: 'warning',
			icon: 'AutoFixHigh',
			iconSize: '3x',
			message: (
				<p className='m-0 text-gray-900'>
					<strong className='d-block'>Video creation in progress...</strong>
					Your videos from {getStatusLinks('processing')} are being processed. We will
					notify you when everything is ready.
				</p>
			),
		},
		failed: {
			color: 'danger',
			icon: 'Info',
			iconSize: '2x',
			message: (
				<small className='text-gray-700 fw-medium'>
					We couldn't process the videos from your {getStatusLinks('failed')} handles,
					links, or blogs. Please review the provided information and try again.
				</small>
			),
		},
		completed: {
			color: 'success',
			icon: 'CheckCircle',
			iconSize: '2x',
			message: (
				<small className='text-gray-700 fw-medium'>
					Videos from your {getStatusLinks('completed')} handles, links, and keywords have
					been successfully processed. Approve the video posts to add them to your
					communities.
				</small>
			),
		},
	};

	return (
		<>
			{Object.entries(statusMessages).map(
				([status, { color, icon, message, iconSize }]: any) =>
					(importStatusData?.social_import?.status === status ||
						importStatusData?.uploads?.status === status ||
						importStatusData?.clipit?.status === status) && (
						<Alert
							key={status}
							color={color}
							className={classNames(
								`bg-l10-${color} w-100 gap-3 border-radius-8 alert-video-creation`,
								styles.closeButton,
								{
									'p-3': status === 'processing',
									'py-1 px-2': status !== 'processing',
								},
							)}
							isLight
							borderWidth={1}
							isDismissible>
							<div
								className={classNames(`d-flex align-items-center`, {
									'gap-3': status === 'processing',
								})}>
								<Icon
									className='flex-shrink-0 me-2'
									icon={icon}
									color={color}
									size={iconSize}
								/>
								{message}
							</div>
						</Alert>
					),
			)}
		</>
	);
};

export default ImportStatusAlertMessages;
