import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import Validation from '@components/bootstrap/forms/Validation';
import { Stack } from '../../_utils';

const meta: Meta<typeof Validation> = {
	title: 'UI/Forms/Validation',
	component: Validation,
};
export default meta;
type Story = StoryObj<typeof Validation>;

export const InvalidFeedback: Story = {
	render: () => {
		const [val, setVal] = useState('');
		const touched = val.length > 0 || val === '';
		const isInvalid = val.trim() === '';
		return (
			<Stack width={340}>
				<div>
					<input
						className={`form-control ${isInvalid ? 'is-invalid' : 'is-valid'}`}
						value={val}
						onChange={(e) => setVal(e.target.value)}
						placeholder='Type something...'
					/>
					<Validation
						isTouched={touched}
						invalidFeedback={isInvalid ? 'This field is required.' : undefined}
						validFeedback={!isInvalid ? 'Looks good!' : undefined}
					/>
				</div>
			</Stack>
		);
	},
};

export const ValidFeedback: Story = {
	render: () => {
		const [val, setVal] = useState('user@example.com');
		const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
		return (
			<Stack width={340}>
				<div>
					<input
						className={`form-control ${isValid ? 'is-valid' : 'is-invalid'}`}
						value={val}
						onChange={(e) => setVal(e.target.value)}
						placeholder='Enter email'
					/>
					<Validation
						isTouched={!isValid}
						invalidFeedback={!isValid ? 'Please enter a valid email.' : undefined}
						validFeedback={isValid ? 'Valid email address!' : undefined}
					/>
				</div>
			</Stack>
		);
	},
};

export const TooltipStyle: Story = {
	render: () => {
		const [val, setVal] = useState('');
		const isInvalid = val.trim() === '';
		return (
			<Stack width={340}>
				<div className='position-relative'>
					<input
						className={`form-control ${isInvalid ? 'is-invalid' : 'is-valid'}`}
						value={val}
						onChange={(e) => setVal(e.target.value)}
						placeholder='Type something...'
					/>
					<Validation
						isTouched={isInvalid}
						invalidFeedback={isInvalid ? 'This field is required.' : undefined}
						isTooltip
					/>
				</div>
			</Stack>
		);
	},
};
