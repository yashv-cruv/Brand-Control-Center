import React, { useEffect, useState } from 'react';
import type { NextPage } from 'next';
import { getBrandProfileAPI } from '@lib/api/brand';
import { getBrandAssetsAPI } from '@lib/api/v2/brand';
import SettingsLayout from '../Layout';
import BrandProfile from '../../../../common/partial/Settings/BrandProfile/BrandProfile';

const Profile: NextPage = () => {
	const [website, setWebSite] = useState('');
	const [brandProfileData, setBrandProfileData] = useState<any>({});

	const getBrandProfile = async (action?: 'init') => {
		if (action === 'init') {
			const brandAssetsRes = await getBrandAssetsAPI();
			setWebSite(brandAssetsRes.data.website);
		}
		await getBrandProfileAPI()
			.then((data) => {
				if (data.code === 200) {
					setBrandProfileData(data.data);
				}
			})
			.catch((error) => console.error('GET BRAND PROFILE ERROR::', error));
	};

	useEffect(() => {
		getBrandProfile('init');
	}, []);

	return (
		<SettingsLayout>
			<BrandProfile
				brandProfileData={brandProfileData}
				brandWebsite={website}
				handleUpdate={getBrandProfile}
			/>
		</SettingsLayout>
	);
};

export default Profile;
