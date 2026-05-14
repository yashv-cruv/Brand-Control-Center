import type { Meta, StoryObj } from '@storybook/react';
import { useFormik } from 'formik';

import WebCTACustomizer from '@common/partial/OnboardSteps/BrandElements/WebCTACustomizer';

const meta: Meta<typeof WebCTACustomizer> = {
	title: 'Components/Feature/Brand Assets/WebCTACustomizer',
	component: WebCTACustomizer,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof WebCTACustomizer>;

// ── WebCTAs wrapper ──────────────────────────────────────────────────────────────

export const WebCTAs = ({ initialCta = 'both' }: { initialCta?: 'both' | 'app' | 'login' }) => {
	const formik = useFormik({
		initialValues: { web_cta: initialCta },
		onSubmit: () => {},
	});
	return <WebCTACustomizer formik={formik} />;
};

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => <WebCTAs initialCta='both' />,
};

export const BothCTA: Story = {
	render: () => <WebCTAs initialCta='both' />,
};

export const GetAppCTA: Story = {
	render: () => <WebCTAs initialCta='app' />,
};

export const LoginCTA: Story = {
	render: () => <WebCTAs initialCta='login' />,
};
