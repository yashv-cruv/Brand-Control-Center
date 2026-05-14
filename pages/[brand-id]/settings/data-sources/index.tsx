import { NextPage } from 'next';
import React from 'react';
import DataSource from '@common/partial/Settings/DataSources';
import SettingsLayout from '../Layout';

const DataSources: NextPage = () => {
	return (
		<SettingsLayout>
			<DataSource />
		</SettingsLayout>
	);
};

export default DataSources;
