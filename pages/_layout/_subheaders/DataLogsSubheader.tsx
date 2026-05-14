import React from 'react';
import { generatePath } from '@hooks/useBrandRouter';
import SubHeader, { SubHeaderLeft } from '@layout/SubHeader/SubHeader';
import Button from '@components/bootstrap/Button';
import { dashboardPagesMenu } from '../../../menu';

const tabs = [
	{
		key: 'socialImport',
		label: 'Social import',
		path: dashboardPagesMenu.curate.subMenu.dlSocialImport.path,
	},
	{
		key: 'uploads',
		label: 'Direct Import',
		path: dashboardPagesMenu.curate.subMenu.dlUploads.path,
	},
	{ key: 'clipIt', label: 'Clip it', path: dashboardPagesMenu.curate.subMenu.dlClipIt.path },
];

const DataLogsSubheader = ({ activeTab }: { activeTab: 'socialImport' | 'uploads' | 'clipIt' }) => {
	return (
		<SubHeader className='rounded-1 mb-3'>
			<SubHeaderLeft className='button-tabs'>
				<Button
					tag='a'
					to={generatePath(dashboardPagesMenu.curate.subMenu.dlSocialImport.path)}
					// to={`/${subMenus.dlSocialImport}`}
					icon='home'
					type='button'
					className='bg-gray-100 border-radius-8 text-gray-600'
				/>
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

export default DataLogsSubheader;
