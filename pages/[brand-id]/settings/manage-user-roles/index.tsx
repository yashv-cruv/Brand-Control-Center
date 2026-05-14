import React from 'react';
import type { NextPage } from 'next';
import { UserRoles } from '@common/partial/UserManagement/UserRoles';
import SettingsLayout from '../Layout';

const ElementsPage: NextPage = () => {
	return (
		<SettingsLayout>
			<UserRoles />
		</SettingsLayout>
	);
};

export default ElementsPage;
