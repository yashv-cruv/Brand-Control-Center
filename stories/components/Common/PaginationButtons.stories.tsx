import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import PaginationButtons from '@components/PaginationButtons';

const meta: Meta<typeof PaginationButtons> = {
	title: 'Components/Common/PaginationButtons',
	component: PaginationButtons,
};

export default meta;
type Story = StoryObj<typeof PaginationButtons>;

const PaginationDemo = ({ totalItems = 50 }: { totalItems?: number }) => {
	const [currentPage, setCurrentPage] = useState(1);
	const [perPage, setPerPage] = useState(10);
	return (
		<PaginationButtons
			data={totalItems}
			label='items'
			currentPage={currentPage}
			setCurrentPage={setCurrentPage}
			perPage={perPage}
			setPerPage={setPerPage}
			isFirst
			isLast
		/>
	);
};

export const Default: Story = {
	render: () => <PaginationDemo />,
};

export const LargeDataset: Story = {
	render: () => <PaginationDemo totalItems={200} />,
};
