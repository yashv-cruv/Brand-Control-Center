import type { Meta, StoryObj } from '@storybook/react';
import Dropdown, {
	DropdownToggle,
	DropdownMenu,
	DropdownItem,
} from '@components/bootstrap/Dropdown';
import Button from '@components/bootstrap/Button';

const meta: Meta<typeof Dropdown> = {
	title: 'UI/Bootstrap/Dropdown',
	component: Dropdown,
};

export default meta;
type Story = StoryObj<typeof Dropdown>;

export const Default: Story = {
	render: () => (
		<div style={{ paddingBottom: '8rem' }}>
			<Dropdown>
				<DropdownToggle hasIcon>
					<Button color='primary'>Actions</Button>
				</DropdownToggle>
				<DropdownMenu>
					<DropdownItem>
						<span>Edit</span>
					</DropdownItem>
					<DropdownItem>
						<span>Duplicate</span>
					</DropdownItem>
					<DropdownItem isDivider />
					<DropdownItem>
						<span>Delete</span>
					</DropdownItem>
				</DropdownMenu>
			</Dropdown>
		</div>
	),
};

export const WithHeader: Story = {
	render: () => (
		<div style={{ paddingBottom: '10rem' }}>
			<Dropdown>
				<DropdownToggle hasIcon>
					<Button color='secondary'>Options</Button>
				</DropdownToggle>
				<DropdownMenu>
					<DropdownItem isHeader>Account</DropdownItem>
					<DropdownItem>
						<span>Profile</span>
					</DropdownItem>
					<DropdownItem>
						<span>Settings</span>
					</DropdownItem>
					<DropdownItem isDivider />
					<DropdownItem isHeader>Session</DropdownItem>
					<DropdownItem>
						<span>Sign out</span>
					</DropdownItem>
				</DropdownMenu>
			</Dropdown>
		</div>
	),
};

export const Directions: Story = {
	parameters: { layout: 'padded' },
	render: () => (
		<div style={{ display: 'flex', gap: '2rem', paddingTop: '12rem', paddingBottom: '12rem' }}>
			{(['up', 'down', 'start', 'end'] as const).map((dir) => (
				<Dropdown key={dir} direction={dir}>
					<DropdownToggle hasIcon>
						<Button color='primary' isOutline>
							{dir}
						</Button>
					</DropdownToggle>
					<DropdownMenu>
						<DropdownItem>
							<span>Item One</span>
						</DropdownItem>
						<DropdownItem>
							<span>Item Two</span>
						</DropdownItem>
					</DropdownMenu>
				</Dropdown>
			))}
		</div>
	),
};
