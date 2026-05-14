import { NextPage } from 'next';
import { LinkoutControls } from '@common/partial/Settings/LinkoutControls/LinkoutControls';
import SettingsLayout from '../Layout';

const Index: NextPage = () => {
	return (
		<SettingsLayout>
			<LinkoutControls />
		</SettingsLayout>
	);
};

export default Index;
