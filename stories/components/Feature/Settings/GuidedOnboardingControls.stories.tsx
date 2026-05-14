import type { Meta, StoryObj } from '@storybook/react';
import GuidedOnboardingControls from '@common/partial/Settings/GuidedOnboardingControls';

const meta: Meta<typeof GuidedOnboardingControls> = {
	title: 'Components/Feature/Settings/GuidedOnboardingControls',
	component: GuidedOnboardingControls,
	tags: ['autodocs'],
	parameters: {
		layout: 'fullscreen',
	},
};

export default meta;
type Story = StoryObj<typeof GuidedOnboardingControls>;

const mobileMock = {
	login_signup_popup__enable: false,
	login_signup_popup__popup_after: 5,
	interest_selection_popup__enable: false,
	interest_selection_popup__popup_after: 5,
	username_popup__enable: false,
	username_popup__popup_after: 5,
	complete_profile_popup__enable: false,
	complete_profile_popup__popup_after: 5,
	idle_time_interruption__enable: false,
	idle_time_interruption__popup_after: 60,
	gesture_guidance: false,
};

const webMockLogin = {
	...mobileMock,
	get_app_popup__enable: false,
	get_app_popup__popup_after: 5,
};

const webMockApp = {
	idle_time_interruption__enable: false,
	idle_time_interruption__popup_after: 60,
	get_app_popup__enable: false,
	get_app_popup__popup_after: 5,
};

const noopSave = () => Promise.resolve();

export const DefaultAllDisabled: Story = {
	args: {
		mobile: mobileMock,
		web: webMockLogin,
		webCtaType: 'both',
		onSaveSuccess: noopSave,
	},
};

export const WebCtaTypeApp: Story = {
	args: {
		mobile: mobileMock,
		web: webMockApp,
		webCtaType: 'app',
		onSaveSuccess: noopSave,
	},
};

export const WebCtaTypeLogin: Story = {
	args: {
		mobile: mobileMock,
		web: webMockLogin,
		webCtaType: 'login',
		onSaveSuccess: noopSave,
	},
};

export const LoginPopupEnabled: Story = {
	args: {
		mobile: { ...mobileMock, login_signup_popup__enable: true },
		web: webMockLogin,
		webCtaType: 'both',
		onSaveSuccess: noopSave,
	},
};

export const IdleTimeEnabled: Story = {
	args: {
		mobile: {
			...mobileMock,
			idle_time_interruption__enable: true,
			idle_time_interruption__popup_after: 120,
		},
		web: webMockLogin,
		webCtaType: 'both',
		onSaveSuccess: noopSave,
	},
};
