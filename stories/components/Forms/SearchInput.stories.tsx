import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import SearchInput from '@components/forms/SearchInput';
import { Frame } from '../../_utils';

const meta: Meta<typeof SearchInput> = {
	title: 'Components/Forms/SearchInput',
	component: SearchInput,
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof SearchInput>;

const SearchDemo = ({
	placeholder = 'Search...',
	isDisabled = false,
}: {
	placeholder?: string;
	isDisabled?: boolean;
}) => {
	const [value, setValue] = useState('');
	return (
		<Frame>
			<SearchInput
				id='search-demo'
				value={value}
				placeholder={placeholder}
				isDisabled={isDisabled}
				onChange={setValue}
			/>
		</Frame>
	);
};

export const Default: Story = {
	render: () => <SearchDemo />,
};

export const WithPlaceholder: Story = {
	render: () => <SearchDemo placeholder='Search users...' />,
};

export const Disabled: Story = {
	render: () => <SearchDemo isDisabled />,
};
