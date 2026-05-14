import { NextPage } from 'next';
import Objective from '../../../create/objective/index';
import QuestProvider from '../../Layout';

const EditObjective: NextPage = () => {
	return (
		<QuestProvider>
			<Objective />
		</QuestProvider>
	);
};

export default EditObjective;
