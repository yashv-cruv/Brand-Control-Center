import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Select from '@components/bootstrap/forms/Select';
import Textarea from '@components/bootstrap/forms/Textarea';
import Option from '@components/bootstrap/Option';
import { Frame, Stack, onValue } from '../../_utils';

const meta: Meta<typeof FormGroup> = {
	title: 'UI/Forms/FormGroup',
	component: FormGroup,
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof FormGroup>;

const DefaultDemo = () => {
	const [value, setValue] = useState('');
	return (
		<Frame>
			<FormGroup id='fg-name' label='Full Name'>
				<Input
					id='fg-name'
					placeholder='John Doe'
					value={value}
					onChange={onValue(setValue)}
				/>
			</FormGroup>
		</Frame>
	);
};

export const Default: Story = {
	render: () => <DefaultDemo />,
};

const RequiredDemo = () => {
	const [value, setValue] = useState('');
	return (
		<Frame>
			<FormGroup id='fg-email' label='Email Address' isRequired>
				<Input
					id='fg-email'
					type='email'
					placeholder='you@example.com'
					value={value}
					onChange={onValue(setValue)}
				/>
			</FormGroup>
		</Frame>
	);
};

export const Required: Story = {
	render: () => <RequiredDemo />,
};

const FormTextDemo = () => {
	const [value, setValue] = useState('');
	return (
		<Frame>
			<FormGroup
				id='fg-username'
				label='Username'
				formText='Letters and numbers only. No spaces.'>
				<Input
					id='fg-username'
					placeholder='username'
					value={value}
					onChange={onValue(setValue)}
				/>
			</FormGroup>
		</Frame>
	);
};

export const WithFormText: Story = {
	render: () => <FormTextDemo />,
};

const FloatingDemo = () => {
	const [email, setEmail] = useState('');
	const [pass, setPass] = useState('');
	const [role, setRole] = useState('');
	return (
		<Stack>
			<FormGroup id='fl-email' label='Email address' isFloating>
				<Input
					id='fl-email'
					type='email'
					placeholder='Email address'
					value={email}
					onChange={onValue(setEmail)}
				/>
			</FormGroup>
			<FormGroup id='fl-pass' label='Password' isFloating>
				<Input
					id='fl-pass'
					type='password'
					placeholder='Password'
					value={pass}
					onChange={onValue(setPass)}
				/>
			</FormGroup>
			<FormGroup id='fl-select' label='Role' isFloating>
				<Select id='fl-select' ariaLabel='Role' value={role} onChange={onValue(setRole)}>
					<Option value='admin'>Admin</Option>
					<Option value='editor'>Editor</Option>
					<Option value='viewer'>Viewer</Option>
				</Select>
			</FormGroup>
		</Stack>
	);
};

export const Floating: Story = {
	render: () => <FloatingDemo />,
};

const CharCountDemo = () => {
	const [value, setValue] = useState('');
	return (
		<Frame>
			<FormGroup id='fg-bio' label='Bio' currentCharLength={value.length} charLength={150}>
				<Textarea
					id='fg-bio'
					value={value}
					rows={3}
					placeholder='Tell us about yourself...'
					onChange={onValue(setValue)}
				/>
			</FormGroup>
		</Frame>
	);
};

export const WithCharCount: Story = {
	render: () => <CharCountDemo />,
};

const TooltipDemo = () => {
	const [value, setValue] = useState('');
	return (
		<Frame>
			<FormGroup
				id='fg-tooltip'
				label='API Key'
				tooltipText='Your secret API key. Never share this with anyone.'>
				<Input
					id='fg-tooltip'
					placeholder='sk-••••••••'
					value={value}
					onChange={onValue(setValue)}
				/>
			</FormGroup>
		</Frame>
	);
};

export const WithTooltip: Story = {
	render: () => <TooltipDemo />,
};
