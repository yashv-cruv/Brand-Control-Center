import React from 'react';
import classNames from 'classnames';
import Icon from '@components/icon/Icon';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Card, { CardBody } from '@components/bootstrap/Card';
import { createUseStyles } from 'react-jss';
import { COLORS } from '@styles/colors';
import { dashboardPagesMenu } from '../../../../menu';

const cardData = [
	{
		title: 'Social Import',
		description: 'Fetch videos from your social handles',
		icon: 'ImportantDevices',
		link: dashboardPagesMenu.curate.subMenu.socialImport.path,
		bgClass: 'bg-primary-subtle',
	},
	{
		title: 'Uploads',
		description: 'Bulk upload short form videos',
		icon: 'CloudUpload',
		link: dashboardPagesMenu.curate.subMenu.upload.path,
		bgClass: 'bg-primary-subtle',
	},
	{
		title: 'Clip it',
		description: 'Viral clips from long form video',
		icon: 'ContentCut',
		link: dashboardPagesMenu.curate.subMenu.clipIt.path,
		bgClass: 'bg-primary-subtle',
	},
	{
		title: 'From URL',
		description: 'Directly import videos from URLs',
		icon: 'InsertLink',
		link: '',
		bgClass: 'bg-gray-100',
		comingSoon: true,
	},
	{
		title: 'Blog to video',
		description: 'Generate talking videos by AI avatars',
		icon: 'VideoCameraBack',
		link: '',
		bgClass: 'bg-gray-100',
		comingSoon: true,
	},
];

const useStyles = createUseStyles({
	cardHover: {
		border: '1px solid transparent',
		'&:hover': {
			border: `1px solid ${COLORS.primary}`,
		},
	},
});

const ImportVideoMethods = () => {
	const router = useBrandRouter();
	const classes = useStyles();

	return (
		<div className='row'>
			{cardData.map((card) => (
				<div className='col-4' key={card.title}>
					<Card
						onClick={card.link ? () => router.push(card.link) : undefined}
						className={classNames(
							'border-radius-12',
							card.link && 'cursor-pointer',
							classes.cardHover,
						)}>
						<CardBody className='d-flex p-4 align-items-center'>
							<div className='flex-shrink-0 me-4'>
								<div
									className={classNames(
										'align-items-center d-flex flex-shrink-0 justify-content-center border-radius-12 w-48px h-48px',
										card.bgClass,
									)}>
									<Icon
										icon={card.icon}
										className={classNames(
											'fs-3',
											!card.link ? 'text-gray-500' : 'text-primary',
										)}
									/>
								</div>
							</div>
							<div className='flex-shrink-1'>
								<h5
									className={classNames(
										'fw-medium h6',
										card.link ? 'text-gray-900' : 'text-gray-600',
										card.comingSoon && 'mb-3',
									)}>
									<span className='me-3'>{card.title}</span>
									{card.comingSoon && (
										<span className='bg-gray-200 p-1 px-2 rounded small d-inline-block fs-12px'>
											Coming soon
										</span>
									)}
								</h5>
								<p className='mb-0 text-gray-600 small'>{card.description}</p>
							</div>
						</CardBody>
					</Card>
				</div>
			))}
		</div>
	);
};

export default ImportVideoMethods;
