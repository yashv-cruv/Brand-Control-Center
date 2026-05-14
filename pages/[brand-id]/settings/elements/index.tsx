import React from 'react';
import type { NextPage } from 'next';
import { useOptionsStore } from '@providers/store';
import BrandElements from '@common/partial/OnboardSteps/BrandElements';
import SettingsLayout from '../Layout';

const ElementsPage: NextPage = () => {
	const { fonts, brandInfo } = useOptionsStore();

	const isOnboardingStepCompleted = (stepKey: string) => {
		return (
			brandInfo?.completed_onboarding_steps?.some(
				({ step }: { step: string }) => step === stepKey,
			) || false
		);
	};

	return (
		<SettingsLayout>
			<BrandElements
				fontOptions={fonts ?? []}
				isStepCompleted={isOnboardingStepCompleted('brand_elements')}
				source='settings'
			/>
		</SettingsLayout>
	);
};

export default ElementsPage;
