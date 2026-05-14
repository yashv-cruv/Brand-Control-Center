import type { NextPage } from 'next';
import { useEffect, useState } from 'react';
import GuidedOnboardingControls from '@common/partial/Settings/GuidedOnboardingControls';
import { getGuidedOnboardingControlsAPI } from '@lib/api/v2/settings';
import { flattenObject } from '@common/function/formikUtils';
import { getBrandAssetsAPI } from '@lib/api/v2/brand';
import PlayerControlsInitialLoader from '@common/partial/Settings/PlayerControls/InitialLoader';
import SettingsLayout from '../Layout';

const Index: NextPage = () => {
	const [guidedOnboarding, setGuidedOnboarding] = useState<any>({});
	const [webCta, setWebCta] = useState('');

	const getGuidedOnboardingControls = async (action?: 'initial') => {
		if (action === 'initial') {
			const { data: brandAssetsRes } = await getBrandAssetsAPI();
			setWebCta(brandAssetsRes.web_cta);
		}

		await getGuidedOnboardingControlsAPI()
			.then(({ code, data }) => {
				if (code === 200) {
					if (webCta === 'app') {
						delete data.web_configs.interest_selection_popup;
						delete data.web_configs.username_popup;
						delete data.web_configs.login_signup_popup;
						delete data.web_configs.complete_profile_popup;
					}

					if (webCta !== 'app') {
						delete data.web_configs.get_app_popup;
					}

					setGuidedOnboarding({
						mobile: flattenObject(data.mobile_configs),
						web: flattenObject(data.web_configs),
					});
				}
			})
			.catch(() => setGuidedOnboarding({}));
	};

	useEffect(() => {
		getGuidedOnboardingControls('initial');
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<SettingsLayout>
			{!guidedOnboarding?.web || !guidedOnboarding?.mobile ? (
				<PlayerControlsInitialLoader />
			) : (
				<GuidedOnboardingControls
					mobile={guidedOnboarding.mobile}
					web={guidedOnboarding.web}
					webCtaType={webCta}
					onSaveSuccess={getGuidedOnboardingControls}
				/>
			)}
		</SettingsLayout>
	);
};

export default Index;
