import React from 'react';
import type { NextPage } from 'next';
import OutboundCommunications from '@common/partial/OutboundCommunications';
import SettingsLayout from '../Layout';

const ElementsPage: NextPage = () => {
	return (
		<SettingsLayout>
			<OutboundCommunications kind='setting' />
		</SettingsLayout>
	);
};

export default ElementsPage;
