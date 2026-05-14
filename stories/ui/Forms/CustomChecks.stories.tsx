import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import CustomChecks from '@components/bootstrap/forms/CustomChecks';
import { Stack } from '../../_utils';

const meta: Meta<typeof CustomChecks> = {
	title: 'UI/Forms/CustomChecks',
	component: CustomChecks,
};
export default meta;
type Story = StoryObj<typeof CustomChecks>;

export const WithDescription: Story = {
	render: () => {
		const [checked, setChecked] = useState(false);
		return (
			<Stack>
				<CustomChecks
					id='cc-desc'
					type='checkbox'
					label='Enable notifications'
					description='You will receive email updates about your account activity.'
					checked={checked}
					onChange={() => setChecked((v) => !v)}
				/>
				<CustomChecks
					id='cc-desc-dis'
					type='checkbox'
					label='Disabled with description'
					description='This option is currently unavailable.'
					disabled
					checked={false}
					onChange={() => {}}
				/>
			</Stack>
		);
	},
};

export const WithIcon: Story = {
	render: () => {
		const [a, setA] = useState(false);
		const [b, setB] = useState(true);
		return (
			<Stack>
				<CustomChecks
					id='ico1'
					type='checkbox'
					label='Star'
					icon='Star'
					checked={a}
					onChange={() => setA((v) => !v)}
				/>
				<CustomChecks
					id='ico2'
					type='checkbox'
					label='Notifications'
					icon='Notifications'
					iconSize='2x'
					checked={b}
					onChange={() => setB((v) => !v)}
				/>
			</Stack>
		);
	},
};

export const WithValidation: Story = {
	render: () => {
		const [checked1, setChecked1] = useState(true);
		const [checked2, setChecked2] = useState(false);
		return (
			<Stack width={360}>
				<div>
					<CustomChecks
						id='val1'
						type='checkbox'
						label='Agree to terms'
						isTouched={checked1}
						isValid={!checked1}
						checked={checked1}
						onChange={() => setChecked1((v) => !v)}
					/>
					{checked1 && <small className='text-success ms-1'>Looks good!</small>}
				</div>
				<div>
					<CustomChecks
						id='val2'
						type='checkbox'
						label='Accept conditions'
						isTouched={!checked2}
						isValid={!checked2 ? false : undefined}
						checked={checked2}
						onChange={() => setChecked2((v) => !v)}
					/>
					{!checked2 && (
						<small className='text-danger ms-1'>This field is required.</small>
					)}
				</div>
			</Stack>
		);
	},
};
