import React, { FC } from 'react';
import { useOptionsStore } from '@providers/store';
import { getBrandInfoAPI, updateBrandInfoAPI } from '@lib/api/v2/brand';
import BrandElements from './BrandElements';
import BrandCategories from './BrandCategories';
import ReviewBrandGuidelines from './BrandGuidelines';
import BrandPersona from './BrandPersona';
import BrandType from './BrandType';
import ConsumerBrands from './ConsumerBrands';
import BuildCommunities from './BuildCommunities';
import WhiteLabel from './WhiteLabelSetting';
import MobileSDK from './MobileSDK';
import AddCommunityBuilders from './AddCommunityBuilders';
import AddCommunityMembers from './AddCommunityMembers';
import AddLoopCollaborators from './AddLoopCollaborators';
import OutboundCommunications from '../OutboundCommunications';
import { TTab } from './OnboardingSidebar/types';
import { getNextAccessibleStep } from './OnboardingSidebar/helper';
import ServicesAgreement from './ServicesAgreement';

interface OnBoardComponentsProps {
	onActiveGroup: (step: string) => void;
	onActiveTab: (step: string) => void;
	activeTab: string;
	tabs: TTab[];
}

const OnBoardComponents: FC<OnBoardComponentsProps> = ({
	onActiveGroup,
	onActiveTab,
	activeTab,
	tabs,
}) => {
	const { brand, fonts, isMobile, brandInfo, setBrandInfo } = useOptionsStore();

	const getBrandInfo = async () => {
		await getBrandInfoAPI()
			.then(({ code, data }) => {
				if (code === 200) {
					setBrandInfo(data);
				}
			})
			.catch((error) => console.error('Error in function {fetchCompletedSteps}::', error));
	};

	const markStepAsCompleted = async (key: string) => {
		if (!key) return;
		const updateRes = await updateBrandInfoAPI({ step_to_be_completed: key });
		if (updateRes.code === 200) {
			await getBrandInfo();
		}
	};

	const goToNextStep = (isRmnBrand?: any) => {
		// Check brand type and if is not RMN so skip "Consumer Brands & Term Sheet" steps
		const hasRmnBrand = typeof isRmnBrand === 'boolean' && isRmnBrand;

		const nextAccessibleTab = getNextAccessibleStep(activeTab, tabs, isMobile, !hasRmnBrand);
		if (nextAccessibleTab === 'last') return;
		if (nextAccessibleTab?.groupId) onActiveGroup(nextAccessibleTab?.groupId);
		if (nextAccessibleTab?.tabID) onActiveTab(nextAccessibleTab?.tabID);
	};

	const isOnboardingStepCompleted = (stepKey: string) => {
		return (
			brandInfo?.completed_onboarding_steps?.some(
				({ step }: { step: string }) => step === stepKey,
			) ?? false
		);
	};

	return (
		<>
			{activeTab === 'TAB_ASSETS' && (
				<BrandElements
					onStepCompleted={goToNextStep}
					onSuccessStep={getBrandInfo}
					isStepCompleted={isOnboardingStepCompleted('brand_elements')}
					fontOptions={fonts}
				/>
			)}

			{activeTab === 'TAB_CATEGORIES' && (
				<BrandCategories
					onStepCompleted={goToNextStep}
					onSuccessStep={getBrandInfo}
					isStepCompleted={isOnboardingStepCompleted('category_selection')}
					onboardingCompletedSteps={brandInfo?.completed_onboarding_steps || []}
				/>
			)}

			{activeTab === 'TAB_GUIDELINES' && (
				<ReviewBrandGuidelines
					onStepCompleted={goToNextStep}
					onSuccessStep={getBrandInfo}
					isStepCompleted={isOnboardingStepCompleted('guidelines_selection')}
				/>
			)}

			{activeTab === 'TAB_PERSONA' && (
				<BrandPersona onStepCompleted={goToNextStep} onSuccessStep={getBrandInfo} />
			)}

			{activeTab === 'TAB_BRAND_TYPE' && (
				<BrandType
					onStepCompleted={(isRmnBrand: boolean) => goToNextStep(isRmnBrand)}
					onSuccessStep={getBrandInfo}
					isStepCompleted={isOnboardingStepCompleted('brand_type')}
				/>
			)}

			{activeTab === 'TAB_CONSUMER_BRANDS' && (
				<ConsumerBrands
					onStepCompleted={goToNextStep}
					onSuccessStep={async () => {
						if (!isOnboardingStepCompleted('consumer_brands')) {
							await markStepAsCompleted('consumer_brands');
						}
					}}
				/>
			)}

			{activeTab === 'TAB_BUILD_COMMUNITIES' && (
				<BuildCommunities
					onStepCompleted={goToNextStep}
					onSuccessStep={getBrandInfo}
					isStepCompleted={isOnboardingStepCompleted('brand_community')}
					status='pending'
				/>
			)}

			{activeTab === 'TAB_WHITE_LABEL_SETTINGS' && (
				<WhiteLabel
					onStepCompleted={goToNextStep}
					onSuccessStep={getBrandInfo}
					isStepCompleted={isOnboardingStepCompleted('white_label')}
					updateBrandDetails={getBrandInfo}
				/>
			)}

			{activeTab === 'TAB_WHITE_LABEL_EMAIL_SENDER' && (
				<OutboundCommunications
					onStepCompleted={async () => {
						if (!isOnboardingStepCompleted('white_label_email_sender')) {
							await markStepAsCompleted('white_label_email_sender');
						}
						goToNextStep();
					}}
				/>
			)}

			{activeTab === 'TAB_SDK_INTEGRATION' && (
				<MobileSDK
					onStepCompleted={goToNextStep}
					onSuccessStep={async () => {
						if (!isOnboardingStepCompleted('sdk_integration')) {
							await markStepAsCompleted('sdk_integration');
						}
					}}
				/>
			)}

			{activeTab === 'TAB_ADD_COMMUNITY_BUILDERS' && (
				<AddCommunityBuilders
					onStepCompleted={async () => {
						if (!isOnboardingStepCompleted('add_community_builders')) {
							await markStepAsCompleted('add_community_builders');
						}
						goToNextStep();
					}}
					isStepCompleted={isOnboardingStepCompleted('add_community_builders')}
				/>
			)}

			{activeTab === 'TAB_ADD_COMMUNITY_MEMBERS' && (
				<AddCommunityMembers
					onStepCompleted={goToNextStep}
					onSuccessStep={async () => {
						if (!isOnboardingStepCompleted('add_community_members')) {
							await markStepAsCompleted('add_community_members');
						}
					}}
				/>
			)}

			{activeTab === 'TAB_ADD_LOOP_COLLABORATORS' && (
				<AddLoopCollaborators
					onStepCompleted={goToNextStep}
					onSuccessStep={async () => {
						if (!isOnboardingStepCompleted('add_loop_collaborators')) {
							await markStepAsCompleted('add_loop_collaborators');
						}
					}}
				/>
			)}

			{activeTab === 'TAB_SIGN_CONTRACT' && (
				<ServicesAgreement
					brandName={brand?.name || ''}
					onSuccessStep={async () => {
						if (isOnboardingStepCompleted('saas_agreement')) {
							goToNextStep();
						} else {
							await markStepAsCompleted('saas_agreement');

							goToNextStep();
						}
					}}
					becomeCMN={(step: string, grp: string) => {
						onActiveTab(step);
						onActiveGroup(grp);
					}}
				/>
			)}

			{/* {activeTab === 'TAB_SELECT_PLAN' && (
				<Payment onStepCompleted={goToNextStep} isRMN={brandInfo?.type === 1} />
			)} */}
		</>
	);
};

export default OnBoardComponents;
