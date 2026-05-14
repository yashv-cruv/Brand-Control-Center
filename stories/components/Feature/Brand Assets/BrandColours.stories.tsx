import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import BrandColoursComponent, {
	brandDefaultColor,
} from '@common/partial/OnboardSteps/BrandElements/BrandColours';

type ColorState = { primary: string; secondary: string; tertiary: string };

const meta: Meta<typeof BrandColoursComponent> = {
	title: 'Components/Feature/Brand Assets/BrandColour',
	component: BrandColoursComponent,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof BrandColoursComponent>;

export const BrandColour: Story = {
	render: () => {
		// eslint-disable-next-line react-hooks/rules-of-hooks
		const [colors, setColors] = useState<ColorState>(brandDefaultColor);
		return <BrandColoursComponent brandColors={colors} onColorsChange={setColors} />;
	},
};
