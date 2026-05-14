import React, { useState } from 'react';
import type { NextPage } from 'next';
import AdConfiguration from '@common/partial/Settings/AdConfiguration/AdConfiguration';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import SubHeader, { SubHeaderLeft } from '@layout/SubHeader/SubHeader';
import Head from 'next/head';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { useBrandRouter } from '@hooks/useBrandRouter';
import { dashboardPagesMenu } from '../../../../../menu';

const ElementsPage: NextPage = () => {
	const router = useBrandRouter();
	const { query } = router;
	const isNew = query.id === 'new';
	const presetId = typeof query.id === 'string' ? query.id : 'new';
	const [presetName, setPresetName] = useState('');
	const [isDiscardModalOpen, setIsDiscardModalOpen] = useState(false);

	const handleSaveSuccess = (environmentType: 'global' | 'specific') => {
		if (environmentType === 'global') {
			router.push(`/${dashboardPagesMenu.settings.subMenu.configuration.path}`);
		}
	};

	const handleCancel = () => {
		setIsDiscardModalOpen(true);
	};

	const handleDiscardConfirm = () => {
		setIsDiscardModalOpen(false);
		router.push(`/${dashboardPagesMenu.settings.subMenu.configuration.path}`);
	};

	const handleDiscardClose = () => {
		setIsDiscardModalOpen(false);
	};

	return (
		<PageWrapper>
			<Head>
				<title>Presets</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>
			<SubHeader className='mt-3 rounded-1'>
				<SubHeaderLeft>
					<Breadcrumb
						list={[
							{
								title: 'Ads Configurations',
								to: router.generatePath(
									dashboardPagesMenu.settings.subMenu.configuration.path,
								),
							},
							{
								title: isNew ? presetName || 'New Preset' : presetName || '...',
								to: '',
							},
						]}
					/>
				</SubHeaderLeft>
			</SubHeader>
			<Page container='fluid'>
				<GenericModal
					isOpen={isDiscardModalOpen}
					config={modalConfigs.discardPresetChanges}
					onClose={handleDiscardClose}
					onProceed={handleDiscardConfirm}
				/>
				<AdConfiguration
					presetId={presetId}
					onNameChange={setPresetName}
					onSaveSuccess={handleSaveSuccess}
					onCancel={handleCancel}
				/>
			</Page>
		</PageWrapper>
	);
};

export default ElementsPage;
