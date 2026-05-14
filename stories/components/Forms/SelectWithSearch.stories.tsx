import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import SelectWithSearch from '@components/forms/SelectWithSearch';
import { Frame } from '../../_utils';

type Item = { value: string; label: string };

const COUNTRIES: Item[] = [
	{ value: 'us', label: 'United States' },
	{ value: 'uk', label: 'United Kingdom' },
	{ value: 'in', label: 'India' },
	{ value: 'ca', label: 'Canada' },
	{ value: 'au', label: 'Australia' },
	{ value: 'de', label: 'Germany' },
	{ value: 'fr', label: 'France' },
	{ value: 'jp', label: 'Japan' },
];

const ROLES: Item[] = [
	{ value: 'admin', label: 'Admin' },
	{ value: 'editor', label: 'Editor' },
	{ value: 'viewer', label: 'Viewer' },
	{ value: 'moderator', label: 'Moderator' },
];

const meta: Meta<typeof SelectWithSearch> = {
	title: 'Components/Forms/SelectWithSearch',
	component: SelectWithSearch,
};

export default meta;
type Story = StoryObj<typeof SelectWithSearch>;

const SelectDemo = ({
	list,
	label,
	placeholder = 'Search...',
	disabled = false,
}: {
	list: Item[];
	label: string;
	placeholder?: string;
	disabled?: boolean;
}) => {
	const [value, setValue] = useState('');
	return (
		<Frame width={320}>
			<div style={{ paddingBottom: '16rem' }}>
				<SelectWithSearch
					name='demo'
					label={label}
					list={list}
					value={value}
					disabled={disabled}
					searchInputPlaceholder={placeholder}
					onSelect={(item) => setValue((item as Item).value)}
				/>
				<p style={{ marginTop: '1rem', color: '#6c757d', fontSize: 13 }}>
					Selected: <strong>{value || '—'}</strong>
				</p>
			</div>
		</Frame>
	);
};

export const Default: Story = {
	render: () => <SelectDemo list={COUNTRIES} label='Country' placeholder='Search country...' />,
};

export const Roles: Story = {
	render: () => <SelectDemo list={ROLES} label='Role' placeholder='Search role...' />,
};

export const Disabled: Story = {
	render: () => <SelectDemo list={ROLES} label='Role' disabled />,
};
