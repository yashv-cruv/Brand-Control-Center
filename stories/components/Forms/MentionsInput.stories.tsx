import { useState } from 'react';
import { useFormik } from 'formik';
import type { Meta, StoryObj } from '@storybook/react';
import MentionsInput from '@components/forms/MentionsInput';
import { Frame } from '../../_utils';

const meta: Meta<typeof MentionsInput> = {
	title: 'Components/Forms/MentionsInput',
	component: MentionsInput,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof MentionsInput>;

const longText = 'This is a very long description that exceeds the character limit. '.repeat(4);

const Demo = ({
	disabled = false,
	withError = false,
	initialValue,
	maxLength = 200,
}: {
	disabled?: boolean;
	withError?: boolean;
	initialValue?: string;
	maxLength?: number;
}) => {
	const [value, setValue] = useState(initialValue ?? (withError ? longText : ''));
	const formik = useFormik({
		initialValues: { description: '' },
		initialErrors: withError ? { description: 'Description is too long' } : {},
		initialTouched: withError ? { description: true } : {},
		onSubmit: () => {},
	});

	return (
		<Frame width={500}>
			<MentionsInput
				label='Post Description'
				postId='demo-post-id'
				formik={formik}
				maxLength={maxLength}
				mentionInputVal={value}
				setMentionInputVal={setValue}
				onChange={() => {}}
				disabled={disabled}
			/>
		</Frame>
	);
};

export const Default: Story = {
	render: () => <Demo />,
};

export const Disabled: Story = {
	render: () => <Demo disabled />,
};

export const WithValidationError: Story = {
	render: () => <Demo withError />,
};

export const WithPrefilledValue: Story = {
	render: () => <Demo initialValue='Check out this amazing content!' />,
};

export const NearMaxLength: Story = {
	render: () => (
		<Demo initialValue='This description is almost at the limit, just a few characters left now.' />
	),
};

export const WithMentionSyntax: Story = {
	render: () => (
		<Demo initialValue='Great post by {id: member-1-member, display: @alicejohnson} — worth watching!' />
	),
};

export const LargeMaxLength: Story = {
	render: () => <Demo maxLength={500} />,
};
