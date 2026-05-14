import React from 'react';
import classNames from 'classnames';
import { useRouter } from 'next/router';
import { createUseStyles } from 'react-jss';
import { generatePath } from '@hooks/useBrandRouter';
import Icon from '@components/icon/Icon';
import Card, { CardBody } from '@components/bootstrap/Card';
import { dashboardPagesMenu } from '../../../menu';

interface IImportVideoMethods {
	qCommunityId: string;
	qGroupId: string;
}

const cardData = [
	{
		title: 'Social Import',
		description: 'Fetch videos from your social handles',
		icon: 'ImportantDevices',
		path: generatePath(dashboardPagesMenu.curate.subMenu.socialImport.path),
		bgClass: 'bg-primary-subtle',
	},
	{
		title: 'Direct Import',
		description: 'Drop a link or upload from any source',
		icon: 'CloudUpload',
		path: generatePath(dashboardPagesMenu.curate.subMenu.upload.path),
		bgClass: 'bg-primary-subtle',
	},
	{
		title: 'Clip it',
		description: 'Viral clips from long form video',
		icon: 'ContentCut',
		path: generatePath(dashboardPagesMenu.curate.subMenu.clipIt.path),
		bgClass: 'bg-primary-subtle',
	},
];

const useStyles = createUseStyles({
	iconBox: {
		width: '48px',
		height: '48px',
	},
	cardBody: {
		padding: '24px',
	},
	cardHover: {
		border: '1px solid transparent',
		'&:hover': {
			border: '1px solid #4D69FA',
		},
	},
});

const ImportVideoMethods: React.FC<IImportVideoMethods> = ({ qCommunityId, qGroupId }) => {
	const router = useRouter();
	const classes = useStyles();

	const buildRedirectionPath = (path?: string) => {
		if (!path) return null;

		const params = new URLSearchParams();

		if (qCommunityId) params.set('communityId', qCommunityId);
		if (qGroupId) params.set('groupId', qGroupId);

		const queryString = params.toString();
		return queryString ? `${path}?${queryString}` : path;
	};

	const handleCardClick = (path?: string) => {
		const url = buildRedirectionPath(path);
		if (!url) return;

		router.push(url);
	};

	return (
		<div className='row'>
			{cardData.map((card) => {
				const isClickable = Boolean(card?.path);

				return (
					<div className='col-4' key={card.title}>
						<Card
							onClick={() => (isClickable ? handleCardClick(card.path) : null)}
							className={classNames(
								'border-radius-12',
								card.path && 'cursor-pointer',
								classes.cardHover,
							)}>
							<CardBody
								className={classNames(
									'd-flex p-4 align-items-center',
									classes.cardBody,
								)}>
								<div className='flex-shrink-0 me-4'>
									<div
										className={classNames(
											'align-items-center d-flex flex-shrink-0 justify-content-center border-radius-12',
											card.bgClass,
											classes.iconBox,
										)}>
										<Icon
											icon={card.icon}
											className={classNames(
												'fs-3',
												!card.path ? 'text-gray-500' : 'text-primary',
											)}
										/>
									</div>
								</div>
								<div className='flex-shrink-1'>
									<h5
										className={classNames(
											'fw-medium h6',
											card.path ? 'text-gray-900' : 'text-gray-600',
										)}>
										<span className='me-3'>{card.title}</span>
									</h5>
									<p className='mb-0 text-gray-600 small'>{card.description}</p>
								</div>
							</CardBody>
						</Card>
					</div>
				);
			})}
		</div>
	);
};

export default ImportVideoMethods;
