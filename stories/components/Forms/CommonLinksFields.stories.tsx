import { useFormik } from 'formik';
import * as Yup from 'yup';
import type { Meta, StoryObj } from '@storybook/react';
import CommonSocialLinksFields, { TSocialLinksFields } from '@common/partial/CommonLinksFields';
import { Frame } from '../../_utils';

const meta: Meta<typeof CommonSocialLinksFields> = {
	title: 'Components/Forms/CommonSocialLinksFields',
	component: CommonSocialLinksFields,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof CommonSocialLinksFields>;

// ── Validation schema (mirrors real usage) ────────────────────────────────────

const urlSchema = Yup.string().url('Must be a valid URL').nullable();

const validationSchema = Yup.object({
	reddit: urlSchema,
	discord: urlSchema,
	linkedin: urlSchema,
	instagram: Yup.string().nullable(),
	customURL: urlSchema,
});

const emptyValues: TSocialLinksFields = {
	reddit: '',
	discord: '',
	linkedin: '',
	instagram: '',
	customURL: '',
};

const filledValues: TSocialLinksFields = {
	reddit: 'https://reddit.com/r/webdev',
	discord: 'https://discord.gg/example',
	linkedin: 'https://linkedin.com/in/johndoe',
	instagram: '@johndoe',
	customURL: 'https://johndoe.dev',
};

// ── Demo wrapper ──────────────────────────────────────────────────────────────

const Demo = ({
	initialValues = emptyValues,
	isSmall,
	isReadOnly,
	withValidation,
}: {
	initialValues?: TSocialLinksFields;
	isSmall?: boolean;
	isReadOnly?: boolean;
	withValidation?: boolean;
}) => {
	const formik = useFormik<TSocialLinksFields>({
		initialValues,
		validationSchema: withValidation ? validationSchema : undefined,
		validateOnChange: true,
		validateOnBlur: true,
		onSubmit: () => {},
	});

	return (
		<Frame width={520}>
			<div className='row'>
				<CommonSocialLinksFields
					formik={formik}
					isSmall={isSmall}
					isReadOnly={isReadOnly}
				/>
			</div>
		</Frame>
	);
};

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => <Demo />,
};

export const WithValues: Story = {
	render: () => <Demo initialValues={filledValues} />,
};

export const ReadOnly: Story = {
	render: () => <Demo initialValues={filledValues} isReadOnly />,
};

export const SmallVariant: Story = {
	render: () => <Demo isSmall />,
};

export const SmallWithValues: Story = {
	render: () => <Demo initialValues={filledValues} isSmall />,
};

export const WithValidationErrors: Story = {
	render: () => (
		<Demo
			initialValues={{
				reddit: 'not-a-url',
				discord: 'also-invalid',
				linkedin: 'bad-link',
				instagram: '@validhandle',
				customURL: 'missing-protocol',
			}}
			withValidation
		/>
	),
};
