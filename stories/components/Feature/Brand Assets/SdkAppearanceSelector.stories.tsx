import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import SdkAppearanceSelector from '@common/partial/OnboardSteps/BrandElements/SdkAppearanceSelector';

const meta: Meta<typeof SdkAppearanceSelector> = {
	title: 'Components/Feature/Brand Assets/SdkAppearanceSelector',
	component: SdkAppearanceSelector,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof SdkAppearanceSelector>;

// ── SdkAppearance wrapper ──────────────────────────────────────────────────────────────
export const SdkAppearance = () => {
	const [selectedSdkAppearance, setSelectedSdkAppearance] = useState('light');
	return (
		<SdkAppearanceSelector
			selectedAppearance={selectedSdkAppearance}
			onSelect={setSelectedSdkAppearance}
		/>
	);
};

export const SdkAppearanceStory: Story = {
	render: () => <SdkAppearance />,
};
