import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import MultiSelectDropdown from '@components/multi-select-dropdown';
import { Frame } from '../../_utils';

const meta: Meta<typeof MultiSelectDropdown> = {
	title: 'Components/Feature/MultiSelectDropdown',
	component: MultiSelectDropdown,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof MultiSelectDropdown>;

const COMMUNITIES = [
	{
		value: 'comm-1',
		label: 'Design Community',
		handle: 'design-community',
		submenu: [
			{
				value: 'grp-1',
				name: 'UI Team',
				community_id: 'comm-1',
				description: '',
				is_new: false,
			},
			{
				value: 'grp-2',
				name: 'UX Research',
				community_id: 'comm-1',
				description: '',
				is_new: false,
			},
		],
	},
	{
		value: 'comm-2',
		label: 'Engineering',
		handle: 'engineering',
		submenu: [
			{
				value: 'grp-3',
				name: 'Frontend',
				community_id: 'comm-2',
				description: '',
				is_new: false,
			},
			{
				value: 'grp-4',
				name: 'Backend',
				community_id: 'comm-2',
				description: '',
				is_new: false,
			},
			{
				value: 'grp-5',
				name: 'DevOps',
				community_id: 'comm-2',
				description: '',
				is_new: false,
			},
		],
	},
	{
		value: 'comm-3',
		label: 'Marketing',
		handle: 'marketing',
	},
];

const Demo = ({ defaultSelected = '', isDisabled = false }) => {
	const [lastSelected, setLastSelected] = useState<string>('');
	return (
		<Frame width={600}>
			<MultiSelectDropdown
				options={COMMUNITIES}
				defaultSelected={defaultSelected}
				onSelectedValue={(id) => setLastSelected(id)}
				isDisabled={isDisabled}
				loader={null}
			/>
			{lastSelected && (
				<p className='mt-3 text-muted small'>
					Last selected: <strong>{lastSelected}</strong>
				</p>
			)}
		</Frame>
	);
};

export const Default: Story = {
	render: () => <Demo />,
};

export const WithDefault: Story = {
	render: () => <Demo defaultSelected='design-community' />,
};

export const Disabled: Story = {
	render: () => <Demo defaultSelected='engineering' isDisabled />,
};
