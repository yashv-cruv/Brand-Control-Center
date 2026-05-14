import React from 'react';
import { generatePath } from '@hooks/useBrandRouter';
import SubHeader, { SubHeaderLeft } from '@layout/SubHeader/SubHeader';
import Button from '@components/bootstrap/Button';
import { dashboardPagesMenu } from '../../../menu';

const tabs = [
	{
		key: 'placement',
		label: 'Placement',
		path: dashboardPagesMenu.grow.subMenu.placement.path,
	},
	{
		key: 'embed',
		label: 'Embed',
		path: dashboardPagesMenu.grow.subMenu.embed.path,
	},
];

const OnsiteSubheader = ({ activeTab }: { activeTab: 'placement' | 'embed' }) => {
	return (
		<SubHeader className='rounded-1 mb-3'>
			<SubHeaderLeft className='button-tabs'>
				{tabs.map(({ key, label, path }) => (
					<Button
						key={key}
						type='button'
						color='primary'
						className='fw-medium'
						isLight={activeTab !== key}
						isActive={activeTab === key}
						tag='a'
						to={activeTab !== key ? generatePath(path) : undefined}>
						{label}
					</Button>
				))}
			</SubHeaderLeft>
		</SubHeader>
	);
};

export default OnsiteSubheader;
