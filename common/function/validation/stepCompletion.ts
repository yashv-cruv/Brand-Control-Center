import { DESKTOP_TABS } from '@common/partial/OnboardSteps/OnboardingSidebar/helper';

type TStep = {
	step: string;
	timestamp: number;
};

const EXCLUDED_IDS = new Set(['consumer_brands', 'rmn_term_sheet']);
const ALL_TABS = DESKTOP_TABS.flatMap((el) => el?.tabs?.map((tab) => tab.id));
const RMN_TABS = ALL_TABS.filter((tabId) => !EXCLUDED_IDS.has(tabId));

export function validateStepsCompletion(completedSteps: TStep[], type: number) {
	if (!(completedSteps || type)) return false;

	const stepsToValidate = type === 1 ? RMN_TABS : ALL_TABS;
	const completedStepIds = new Set(completedSteps.map((step) => step.step));

	return stepsToValidate.every((tabId) => completedStepIds.has(tabId));
}
