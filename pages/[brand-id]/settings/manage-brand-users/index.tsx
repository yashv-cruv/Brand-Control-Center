import React from 'react';
import type { NextPage } from 'next';
import { BrandUser } from '@common/partial/UserManagement/BrandUser';
import SettingsLayout from '../Layout';

const Index: NextPage = () => {
	return (
		<SettingsLayout>
			<BrandUser />
		</SettingsLayout>
	);
};

export default Index;
