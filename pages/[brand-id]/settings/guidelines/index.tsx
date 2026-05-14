import React from 'react';
import type { NextPage } from 'next';
import ReviewBrandGuidelines from '@common/partial/OnboardSteps/BrandGuidelines';
import SettingsLayout from '../Layout';

const ElementsPage: NextPage = () => {
	return (
		<SettingsLayout>
			<ReviewBrandGuidelines kind='setting' />
		</SettingsLayout>
	);
};

export default ElementsPage;
