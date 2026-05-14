import React from 'react';
import type { NextPage } from 'next';
import BrandPersona from '@common/partial/OnboardSteps/BrandPersona';
import SettingsLayout from '../Layout';

const ElementsPage: NextPage = () => {
	return (
		<SettingsLayout>
			<BrandPersona kind='setting' />
		</SettingsLayout>
	);
};

export default ElementsPage;
