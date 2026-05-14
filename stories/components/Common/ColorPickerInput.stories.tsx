import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ColorPickerInput } from '@components/ColorPickerInput';
import { Frame, onValue } from '../../_utils';

const meta: Meta<typeof ColorPickerInput> = {
	title: 'Components/Common/ColorPickerInput',
	component: ColorPickerInput,
};

export default meta;
type Story = StoryObj<typeof ColorPickerInput>;

const ColorPickerDemo = ({ initial = '#4D69FA' }: { initial?: string }) => {
	const [value, setValue] = useState(initial);
	return (
		<Frame width={300}>
			<ColorPickerInput
				name='brand-color'
				value={value}
				setValue={setValue}
				onChange={onValue(setValue)}
			/>
			<p style={{ marginTop: '0.5rem', fontSize: 12, color: '#6c757d' }}>
				Selected: <strong>{value}</strong>
			</p>
		</Frame>
	);
};

export const Default: Story = {
	render: () => <ColorPickerDemo />,
};

export const Presets: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
			{['#4D69FA', '#46BCAA', '#F35421', '#FFCF52', '#6C5DD3'].map((color) => (
				<ColorPickerDemo key={color} initial={color} />
			))}
		</div>
	),
};
