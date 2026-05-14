import React from 'react';
import { generatePath } from '@hooks/useBrandRouter';
import SubHeader, { SubHeaderLeft } from '@layout/SubHeader/SubHeader';
import Button from '@components/bootstrap/Button';
import { dashboardPagesMenu } from '../../../menu';

interface Props {
	activeTab: 'socialImport' | 'uploads' | 'clipIt';
}

const tabs = [
	{
		key: 'socialImport',
		label: 'Social import',
		path: dashboardPagesMenu.curate.subMenu.socialImport.path,
	},
	{
		key: 'uploads',
		label: 'Uploads',
		path: dashboardPagesMenu.curate.subMenu.upload.path,
	},
	{
		key: 'clipIt',
		label: 'Clip it',
		path: dashboardPagesMenu.curate.subMenu.clipIt.path,
	},
];

const EeImportVideosSubheader = ({ activeTab }: Props) => {
	return (
		<SubHeader className='rounded-1 mt-3'>
			<SubHeaderLeft className='button-tabs'>
				<Button
					tag='a'
					to={generatePath(dashboardPagesMenu.curate.subMenu.importVideo.path)}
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

export default EeImportVideosSubheader;
