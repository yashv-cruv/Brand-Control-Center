import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import EnvironmentSelector from '@components/EnvironmentSelector';
import { Frame } from '../../_utils';

const meta: Meta<typeof EnvironmentSelector> = {
	title: 'Components/Common/EnvironmentSelector',
	component: EnvironmentSelector,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof EnvironmentSelector>;

type EnvValue = {
	environment_type: 'global' | 'specific';
	environment?: 'web' | 'app';
};

const Demo = ({ disabled = false, initial }: { disabled?: boolean; initial: EnvValue }) => {
	const [value, setValue] = useState<EnvValue>(initial);
	return (
		<Frame width={340}>
			<EnvironmentSelector value={value} onChange={setValue} disabled={disabled} />
			<p className='mt-3 text-muted small'>
				type: <strong>{value.environment_type}</strong>
				{value.environment && (
					<>
						, env: <strong>{value.environment}</strong>
					</>
				)}
			</p>
		</Frame>
	);
};

export const Global: Story = {
	render: () => <Demo initial={{ environment_type: 'global' }} />,
};

export const SpecificWeb: Story = {
	render: () => <Demo initial={{ environment_type: 'specific', environment: 'web' }} />,
};

export const SpecificApp: Story = {
	render: () => <Demo initial={{ environment_type: 'specific', environment: 'app' }} />,
};

export const Disabled: Story = {
	render: () => <Demo initial={{ environment_type: 'global' }} disabled />,
};
