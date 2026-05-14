import type { Meta, StoryObj } from '@storybook/react';
import Label from '@components/bootstrap/forms/Label';
import { Stack } from '../../_utils';

const meta: Meta<typeof Label> = {
	title: 'UI/Forms/Label',
	component: Label,
};
export default meta;
type Story = StoryObj<typeof Label>;

export const Default: Story = {
	render: () => (
		<Stack>
			<Label htmlFor='demo'>Default label</Label>
			<Label htmlFor='demo' size='sm'>
				Small label
			</Label>
			<Label htmlFor='demo' size='lg'>
				Large label
			</Label>
		</Stack>
	),
};

export const Hidden: Story = {
	render: () => (
		<Stack>
			<p className='text-muted small'>
				The label below is visually hidden (accessible via screen readers):
			</p>
			<Label htmlFor='demo' isHidden>
				Hidden label text
			</Label>
			<input id='demo' className='form-control' placeholder='Input with hidden label' />
		</Stack>
	),
};

export const ColFormLabel: Story = {
	render: () => (
		<div className='row align-items-center' style={{ width: 400 }}>
			<Label htmlFor='col-input' isColForLabel className='col-3'>
				Email
			</Label>
			<div className='col-9'>
				<input id='col-input' className='form-control' placeholder='you@example.com' />
			</div>
		</div>
	),
};
