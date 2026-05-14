import type { Meta, StoryObj } from '@storybook/react';
import FormText from '@components/bootstrap/forms/FormText';
import { Stack } from '../../_utils';

const meta: Meta<typeof FormText> = {
	title: 'UI/Forms/FormText',
	component: FormText,
};
export default meta;
type Story = StoryObj<typeof FormText>;

export const Default: Story = {
	render: () => (
		<Stack width={340}>
			<div>
				<input
					id='email'
					type='email'
					className='form-control'
					placeholder='Enter email'
					aria-describedby='emailHelp'
				/>
				<FormText id='emailHelp'>
					We&apos;ll never share your email with anyone else.
				</FormText>
			</div>
			<div>
				<input
					id='pw'
					type='password'
					className='form-control'
					placeholder='Password'
					aria-describedby='pwHelp'
				/>
				<FormText id='pwHelp' className='text-danger'>
					Must be at least 8 characters.
				</FormText>
			</div>
		</Stack>
	),
};
