import React from 'react';
import type { NextPage } from 'next';

import SettingsLayout from '../Layout';
import SetupSso from '../../../../common/partial/Settings/SetupSSO';

const ElementsPage: NextPage = () => {
	return (
		<SettingsLayout>
			<SetupSso />
		</SettingsLayout>
	);
};

export default ElementsPage;
