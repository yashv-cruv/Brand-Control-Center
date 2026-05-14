import React from 'react';
import classNames from 'classnames';
import Card from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import Collapse from '@components/bootstrap/Collapse';
import { useOptionsStore } from '@providers/store';
import { TTab, TChildTab } from './types';

interface IOnboardingSidebar {
	expandedSections: string | null;
	setExpandedSections: (id: string) => void;
	activeStep: string;
	setActiveStep: (step: string) => void;
	disabledTab: boolean;
	Tabs: TTab[];
}

export const OnboardingSidebar = ({
	expandedSections,
	setExpandedSections,
	activeStep,
	setActiveStep,
	disabledTab,
	Tabs,
}: IOnboardingSidebar) => {
	const { brandInfo } = useOptionsStore();

	/* Check how many steps are completed */
	const isAllSubtasksCompleted = (grpID: any) => {
		const completedSteps = brandInfo?.completed_onboarding_steps;
		const group = Tabs.find((tab: TTab) => tab.id === grpID);
		if (!group) return false;

		const { tabs, id: groupID } = group;
		if (!tabs) {
			return completedSteps?.some((steps: any) => steps.step === groupID);
		}
		return tabs?.every((tab: TChildTab) =>
			completedSteps?.some((steps: any) => steps?.step === tab.id),
		);
	};

	/* Ensure that all required steps are completed before enabling the others */
	const hasStepsCompleted = ['brand_elements', 'category_selection'].every((key) =>
		brandInfo?.completed_onboarding_steps?.some(({ step }: { step: string }) => step === key),
	);

	return (
		<div className='col-12 col-md-3'>
			<Card className='p-4 rounded-4'>
				<div className='row gap-2'>
					{Tabs.map((tab: TTab) => (
						<div className='col-12' key={tab.id}>
							<Button
								className={classNames(
									'w-100 p-3 text-start position-relative out d-flex align-items-center justify-content-between',
									{
										'btn-light-primary': expandedSections === tab.id,
										'is-disable-item':
											!hasStepsCompleted && tab?.id !== expandedSections,
									},
								)}
								onClick={() => setExpandedSections(tab.id)}>
								<div className='d-flex align-items-center'>
									<Icon
										icon='Verified'
										size='2x'
										className={`me-2 flex-shrink-0 ${
											isAllSubtasksCompleted(tab.id)
												? 'text-success'
												: 'text-black-50'
										}`}
									/>
									{tab.title}
								</div>
								<Icon
									icon='ArrowBackIos'
									className={classNames(
										`float-end mt-2 flex-shrink-0 ${
											expandedSections === tab.id
												? 'text-primary'
												: 'text-black-50'
										}`,
										{
											'd-none': !tab.tabs,
										},
									)}
									style={{
										transform:
											expandedSections === tab.id
												? 'rotate(90deg)'
												: 'rotate(270deg)',
									}}
								/>
							</Button>

							{tab?.tabs?.map((subTab: TChildTab) => (
								<div
									className={
										(subTab.tabID === 'TAB_CONSUMER_BRANDS' && disabledTab) ||
										(subTab.tabID === 'TAB_SIGN_TERM_SHEET' && disabledTab)
											? 'disable-tab ms-4'
											: 'ms-4'
									}
									key={subTab.id}>
									<Collapse isOpen={expandedSections === subTab.groupID}>
										<Button
											key={subTab.id}
											className={classNames(
												'w-100 text-start rounded-1 mt-2 d-flex',
												{
													'btn-light-primary active-tab':
														activeStep === subTab.tabID,
												},
												{
													'is-disable-item':
														!hasStepsCompleted &&
														subTab.id !== 'brand_elements' &&
														subTab.id !== 'category_selection',
												},
											)}
											onClick={() => setActiveStep(subTab?.tabID)}>
											<Icon
												icon='Circle'
												className={`me-2 flex-shrink-0 mt-1 ${
													brandInfo?.completed_onboarding_steps?.find(
														(steps: any) => steps?.step === subTab.id,
													)
														? 'text-success'
														: 'text-black-50'
												}`}
											/>
											{subTab.title}
										</Button>
									</Collapse>
								</div>
							))}
						</div>
					))}
				</div>
			</Card>
		</div>
	);
};
