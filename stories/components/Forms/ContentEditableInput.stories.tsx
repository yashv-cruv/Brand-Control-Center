import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ContentEditableInput } from '@components/forms/ContentEditableInput';
import { Frame } from '../../_utils';

const meta: Meta<typeof ContentEditableInput> = {
	title: 'Components/Forms/ContentEditableInput',
	component: ContentEditableInput,
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof ContentEditableInput>;

const ContentEditableDemo = ({
	placeholder = 'Type here...',
	readOnly = false,
	minRows = 1,
}: {
	placeholder?: string;
	readOnly?: boolean;
	minRows?: number;
}) => {
	const [value, setValue] = useState('');
	return (
		<Frame width={500}>
			<ContentEditableInput
				id='ce-demo'
				value={value}
				onChange={setValue}
				placeholder={placeholder}
				readOnly={readOnly}
				minRows={minRows}
			/>
			<p style={{ marginTop: '0.5rem', color: '#6c757d', fontSize: 12 }}>
				Value: <strong>{value || '—'}</strong>
			</p>
		</Frame>
	);
};

export const Default: Story = {
	render: () => <ContentEditableDemo />,
};

export const MultiLine: Story = {
	render: () => <ContentEditableDemo placeholder='Write a multi-line message...' minRows={3} />,
};

export const ReadOnly: Story = {
	render: () => (
		<Frame width={500}>
			<ContentEditableInput
				id='ce-readonly'
				value='This content cannot be edited.'
				onChange={() => {}}
				readOnly
			/>
		</Frame>
	),
};

const ValidationDemo = () => {
	const [value, setValue] = useState('');
	const [touched, setTouched] = useState(false);
	return (
		<Frame width={500}>
			<ContentEditableInput
				id='ce-valid'
				value={value}
				onChange={(v) => {
					setValue(v);
					setTouched(true);
				}}
				onBlur={() => setTouched(true)}
				placeholder='Required field...'
				isTouched={touched}
				isValid={false}
				invalidFeedback={touched && !value ? 'This field is required.' : undefined}
			/>
		</Frame>
	);
};

export const WithValidation: Story = {
	render: () => <ValidationDemo />,
};
