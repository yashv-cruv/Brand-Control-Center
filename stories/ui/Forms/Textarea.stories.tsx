import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import Textarea from '@components/bootstrap/forms/Textarea';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import { Frame, Stack, onValue, useTouchedField } from '../../_utils';

const meta: Meta<typeof Textarea> = {
	title: 'UI/Forms/Textarea',
	component: Textarea,
};

export default meta;
type Story = StoryObj<typeof Textarea>;

const TextareaDemo = ({
	size,
	rows = 3,
	placeholder = 'Enter text...',
}: {
	size?: 'sm' | 'lg';
	rows?: number;
	placeholder?: string;
}) => {
	const [value, setValue] = useState('');
	return (
		<Textarea
			size={size}
			rows={rows}
			placeholder={placeholder}
			value={value}
			onChange={onValue(setValue)}
		/>
	);
};

export const Default: Story = {
	render: () => <TextareaDemo />,
};

export const Sizes: Story = {
	render: () => (
		<Stack gap='0.75rem'>
			<TextareaDemo size='sm' rows={2} placeholder='Small textarea' />
			<TextareaDemo rows={3} placeholder='Default textarea' />
			<TextareaDemo size='lg' rows={4} placeholder='Large textarea' />
		</Stack>
	),
};

export const Disabled: Story = {
	render: () => <Textarea disabled value='Disabled content' onChange={() => {}} />,
};

const ValidationDemo = () => {
	const field = useTouchedField();
	return (
		<Stack>
			<Textarea
				value='Great content!'
				onChange={() => {}}
				isTouched
				isValid={false}
				validFeedback='Looks good!'
				isValidMessage
			/>
			<Textarea
				placeholder='Required field — try leaving empty...'
				value={field.value}
				onChange={field.onChange}
				isTouched={field.isTouched}
				isValid={false}
				invalidFeedback={
					field.isTouched && !field.value ? 'This field is required.' : undefined
				}
				isValidMessage
			/>
		</Stack>
	);
};

export const WithValidation: Story = {
	render: () => <ValidationDemo />,
};

const CharCountDemo = () => {
	const [value, setValue] = useState('');
	const max = 200;
	return (
		<Frame>
			<FormGroup
				id='textarea-chars'
				label='Description'
				currentCharLength={value.length}
				charLength={max}>
				<Textarea
					id='textarea-chars'
					value={value}
					rows={4}
					placeholder='Write a description...'
					onChange={onValue(setValue)}
				/>
			</FormGroup>
		</Frame>
	);
};

export const WithCharCount: Story = {
	render: () => <CharCountDemo />,
};
