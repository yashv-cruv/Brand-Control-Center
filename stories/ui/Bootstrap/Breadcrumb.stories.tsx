import type { Meta, StoryObj } from '@storybook/react';
import Breadcrumb, { BreadcrumbItem } from '@components/bootstrap/Breadcrumb';
import Icon from '@components/icon/Icon';
import { Frame, Stack } from '../../_utils';

const meta: Meta<typeof Breadcrumb> = {
	title: 'UI/Bootstrap/Breadcrumb',
	component: Breadcrumb,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof Breadcrumb>;

export const Default: Story = {
	render: () => (
		<Frame>
			<Breadcrumb
				list={[
					{ title: 'Home', to: '/' },
					{ title: 'Settings', to: '/settings' },
					{ title: 'Profile', to: '/settings/profile' },
				]}
			/>
		</Frame>
	),
};

export const WithChildren: Story = {
	render: () => (
		<Frame>
			<Breadcrumb>
				<BreadcrumbItem to='/'>Home</BreadcrumbItem>
				<BreadcrumbItem to='/brands'>Brands</BreadcrumbItem>
				<BreadcrumbItem to='/brands/acme' isActive>
					Acme Corp
				</BreadcrumbItem>
			</Breadcrumb>
		</Frame>
	),
};

export const NoHomeIcon: Story = {
	render: () => (
		<Frame>
			<Breadcrumb
				isToHome={null}
				list={[
					{ title: 'Dashboard', to: '/' },
					{ title: 'Users', to: '/users' },
					{ title: 'Edit', to: '/users/edit' },
				]}
			/>
		</Frame>
	),
};

export const StringDivider: Story = {
	render: () => (
		<Frame>
			<Breadcrumb
				divider='/'
				list={[
					{ title: 'Home', to: '/' },
					{ title: 'Blog', to: '/blog' },
					{ title: 'Post Title', to: '/blog/post' },
				]}
			/>
		</Frame>
	),
};

export const CustomIconDivider: Story = {
	render: () => (
		<Frame>
			<Breadcrumb
				divider={<Icon icon='ArrowForwardIos' />}
				list={[
					{ title: 'Home', to: '/' },
					{ title: 'Reports', to: '/reports' },
					{ title: 'Monthly', to: '/reports/monthly' },
				]}
			/>
		</Frame>
	),
};

export const DeepNesting: Story = {
	render: () => (
		<Stack gap='1.5rem'>
			<Breadcrumb list={[{ title: 'Home', to: '/' }]} />
			<Breadcrumb
				list={[
					{ title: 'Home', to: '/' },
					{ title: 'Level 2', to: '/l2' },
				]}
			/>
			<Breadcrumb
				list={[
					{ title: 'Home', to: '/' },
					{ title: 'Level 2', to: '/l2' },
					{ title: 'Level 3', to: '/l2/l3' },
				]}
			/>
			<Breadcrumb
				list={[
					{ title: 'Home', to: '/' },
					{ title: 'Level 2', to: '/l2' },
					{ title: 'Level 3', to: '/l2/l3' },
					{ title: 'Level 4 (current)', to: '/l2/l3/l4' },
				]}
			/>
		</Stack>
	),
};
