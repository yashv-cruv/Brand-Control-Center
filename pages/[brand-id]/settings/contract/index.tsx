import React from 'react';
import type { NextPage } from 'next';
import ServicesAgreement from '@common/partial/OnboardSteps/ServicesAgreement';
import { useOptionsStore } from '@providers/store';
import SettingsLayout from '../Layout';

const ElementsPage: NextPage = () => {
	const { brand } = useOptionsStore();
	return (
		<SettingsLayout>
			<ServicesAgreement brandName={brand?.name || ''} isInSettings />
		</SettingsLayout>
	);
};

export default ElementsPage;
