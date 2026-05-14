import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import Input from '@components/bootstrap/forms/Input';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import type { TInputTypes } from '../../../type/input-type';
import { Frame, Stack, onValue, useTouchedField } from '../../_utils';

const meta: Meta<typeof Input> = {
	title: 'UI/Forms/Input',
	component: Input,
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof Input>;

const TextInput = ({
	type = 'text',
	placeholder = 'Enter text...',
	disabled = false,
	readOnly = false,
}: {
	type?: TInputTypes;
	placeholder?: string;
	disabled?: boolean;
	readOnly?: boolean;
}) => {
	const [value, setValue] = useState('');
	return (
		<Input
			type={type}
			placeholder={placeholder}
			value={value}
			disabled={disabled}
			readOnly={readOnly}
			onChange={onValue(setValue)}
		/>
	);
};

export const Default: Story = {
	render: () => <TextInput />,
};

const TYPES = [
	{ id: 'text', label: 'Text', type: 'text', placeholder: 'Plain text' },
	{ id: 'email', label: 'Email', type: 'email', placeholder: 'email@example.com' },
	{ id: 'password', label: 'Password', type: 'password', placeholder: '••••••••' },
	{ id: 'number', label: 'Number', type: 'number', placeholder: '0' },
	{ id: 'date', label: 'Date', type: 'date', placeholder: '' },
	{ id: 'search', label: 'Search', type: 'search', placeholder: 'Search...' },
] as const;

const TypeRow = ({ id, label, type, placeholder }: (typeof TYPES)[number]) => {
	const [value, setValue] = useState('');
	return (
		<FormGroup id={`inp-${id}`} label={label}>
			<Input
				id={`inp-${id}`}
				type={type}
				placeholder={placeholder}
				value={value}
				onChange={onValue(setValue)}
			/>
		</FormGroup>
	);
};

export const Types: Story = {
	render: () => (
		<Stack>
			{TYPES.map((t) => (
				<TypeRow key={t.id} {...t} />
			))}
		</Stack>
	),
};

const SizeRow = ({ size, placeholder }: { size?: 'sm' | 'lg'; placeholder: string }) => {
	const [value, setValue] = useState('');
	return (
		<Input size={size} placeholder={placeholder} value={value} onChange={onValue(setValue)} />
	);
};

export const Sizes: Story = {
	render: () => (
		<Stack gap='0.75rem'>
			<SizeRow size='sm' placeholder='Small input' />
			<SizeRow placeholder='Default input' />
			<SizeRow size='lg' placeholder='Large input' />
		</Stack>
	),
};

export const Disabled: Story = {
	render: () => <Input disabled value='Disabled value' onChange={() => {}} />,
};

export const ReadOnly: Story = {
	render: () => <Input readOnly value='Read only value' onChange={() => {}} />,
};

const ValidationDemo = () => {
	const field = useTouchedField();
	return (
		<Stack>
			<Input
				placeholder='Valid input (has value)'
				value='correct@email.com'
				onChange={() => {}}
				isTouched
				isValid={false}
				validFeedback='Looks good!'
				isValidMessage
			/>
			<Input
				placeholder='Type something then clear...'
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

const ControlledDemo = () => {
	const [value, setValue] = useState('');
	return (
		<Frame>
			<FormGroup id='controlled' label={`Characters: ${value.length}`}>
				<Input
					id='controlled'
					value={value}
					placeholder='Type something...'
					onChange={onValue(setValue)}
				/>
			</FormGroup>
		</Frame>
	);
};

export const Controlled: Story = {
	render: () => <ControlledDemo />,
};
