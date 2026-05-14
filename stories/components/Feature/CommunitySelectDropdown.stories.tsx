import { useFormik } from 'formik';
import type { Meta, StoryObj } from '@storybook/react';
import CommunitySelectDropdown from '@components/CommunitySelectDropdown';
import { Frame } from '../../_utils';

const meta: Meta<typeof CommunitySelectDropdown> = {
	title: 'Components/Feature/CommunitySelectDropdown',
	component: CommunitySelectDropdown,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof CommunitySelectDropdown>;

const communities = [
	{
		id: 'c1',
		name: 'Acme Community',
		dp: 'https://i.pravatar.cc/40?img=1',
		type: 1,
		brand: { name: 'Acme Corp', logo: 'https://i.pravatar.cc/20?img=10' },
	},
	{
		id: 'c2',
		name: 'Globex Fans',
		dp: 'https://i.pravatar.cc/40?img=2',
		type: 1,
		brand: { name: 'Globex Inc', logo: 'https://i.pravatar.cc/20?img=11' },
	},
	{
		id: 'c3',
		name: 'Tech Enthusiasts',
		dp: 'https://i.pravatar.cc/40?img=3',
		type: 2,
		brand: { name: 'TechCo', logo: 'https://i.pravatar.cc/20?img=12' },
	},
	{
		id: 'c4',
		name: 'Design Hub',
		dp: 'https://i.pravatar.cc/40?img=4',
		type: 1,
		brand: { name: 'DesignLab', logo: 'https://i.pravatar.cc/20?img=13' },
	},
];

const Demo = ({ isLoading = false, list = communities }) => {
	const formik = useFormik({
		initialValues: { community: null },
		onSubmit: () => {},
	});
	return (
		<Frame width={400}>
			<CommunitySelectDropdown
				communities={list}
				paginationConfig={{ pageNo: 1, queryString: '' }}
				setPaginationConfig={() => {}}
				onResetCommunities={() => {}}
				isLoading={isLoading}
				formik={formik}
			/>
		</Frame>
	);
};

export const Default: Story = {
	render: () => <Demo />,
};

export const Loading: Story = {
	render: () => <Demo isLoading />,
};

export const Empty: Story = {
	render: () => <Demo list={[]} />,
};
