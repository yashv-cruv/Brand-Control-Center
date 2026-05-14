import type { Meta, StoryObj } from '@storybook/react';
import { useFormik } from 'formik';

import InFeedReactionForm from '@common/partial/Settings/PlayerControls/InFeedReactionForm';

const meta: Meta<typeof InFeedReactionForm> = {
	title: 'Components/Feature/Brand Assets/InFeedReactionForm',
	component: InFeedReactionForm,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<typeof InFeedReactionForm>;

interface IFormValues {
	slogan: string;
	slogan_name: string;
	select_font_id: string;
	select_font_weight: string;
	web_cta: string;
	meta_title: string;
	meta_description: string;
	app_store_url: string;
	play_store_url: string;
	privacy_policy: string;
	terms_and_condition: string;
	faviconIconFileName: string;
	profileLogoFileName: string;
	brandBannerFileName: string;
	sloganImageFileName: string;
	shareImageFileName: string;
	industry_type: string | null;
	reaction_type: string;
	sdk_color_theme: string;
}

// ── Stories ───────────────────────────────────────────────────────────────────

const InFeedReaction = () => {
	const formik = useFormik<IFormValues>({
		initialValues: {
			slogan: 'slogan-text',
			slogan_name: '',
			select_font_id: '',
			select_font_weight: 'normal',
			web_cta: 'login',
			meta_title: '',
			meta_description: '',
			app_store_url: '',
			play_store_url: '',
			privacy_policy: '',
			terms_and_condition: '',
			faviconIconFileName: '',
			profileLogoFileName: '',
			brandBannerFileName: '',
			sloganImageFileName: '',
			shareImageFileName: '',
			industry_type: null,
			reaction_type: 'spark',
			sdk_color_theme: 'light',
		},
		validateOnChange: true,
		validateOnMount: true,
		enableReinitialize: true,
		onSubmit: (values) => {
			console.log('values', values);
		},
	});
	return <InFeedReactionForm formik={formik} type='onboarding' />;
};

export const Default: Story = {
	render: () => <InFeedReaction />,
};
