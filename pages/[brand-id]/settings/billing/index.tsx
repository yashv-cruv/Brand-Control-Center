import React from 'react';
import type { NextPage } from 'next';
import Payment from '@common/partial/OnboardSteps/SelectPlan';
import { useOptionsStore } from '@providers/store';
import SettingsLayout from '../Layout';

const ElementsPage: NextPage = () => {
	const { brandInfo } = useOptionsStore();
	return (
		<SettingsLayout>
			<Payment isInSettings isRMN={brandInfo?.type === 1} />
		</SettingsLayout>
	);
};

export default ElementsPage;
