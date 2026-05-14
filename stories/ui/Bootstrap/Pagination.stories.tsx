import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import Pagination, { PaginationItem } from '@components/bootstrap/Pagination';

const meta: Meta<typeof Pagination> = {
	title: 'UI/Bootstrap/Pagination',
	component: Pagination,
};

export default meta;
type Story = StoryObj<typeof Pagination>;

const PaginationDemo = () => {
	const [currentPage, setCurrentPage] = useState(3);
	const totalPages = 7;
	return (
		<Pagination ariaLabel='Page navigation'>
			<PaginationItem
				isPrev
				isDisabled={currentPage === 1}
				onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
			/>
			{Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
				<PaginationItem
					key={page}
					isActive={page === currentPage}
					onClick={() => setCurrentPage(page)}>
					{page}
				</PaginationItem>
			))}
			<PaginationItem
				isNext
				isDisabled={currentPage === totalPages}
				onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
			/>
		</Pagination>
	);
};

const FullPaginationDemo = () => {
	const [currentPage, setCurrentPage] = useState(1);
	const totalPages = 5;
	return (
		<Pagination ariaLabel='Full pagination'>
			<PaginationItem
				isFirst
				isDisabled={currentPage === 1}
				onClick={() => setCurrentPage(1)}
			/>
			<PaginationItem
				isPrev
				isDisabled={currentPage === 1}
				onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
			/>
			{Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
				<PaginationItem
					key={page}
					isActive={page === currentPage}
					onClick={() => setCurrentPage(page)}>
					{page}
				</PaginationItem>
			))}
			<PaginationItem
				isNext
				isDisabled={currentPage === totalPages}
				onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
			/>
			<PaginationItem
				isLast
				isDisabled={currentPage === totalPages}
				onClick={() => setCurrentPage(totalPages)}
			/>
		</Pagination>
	);
};

export const Default: Story = {
	render: () => <PaginationDemo />,
};

export const WithFirstLast: Story = {
	render: () => <FullPaginationDemo />,
};

export const Sizes: Story = {
	render: () => (
		<div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
			<Pagination ariaLabel='Small' size='sm'>
				<PaginationItem isPrev />
				<PaginationItem isActive>1</PaginationItem>
				<PaginationItem>2</PaginationItem>
				<PaginationItem>3</PaginationItem>
				<PaginationItem isNext />
			</Pagination>
			<Pagination ariaLabel='Default'>
				<PaginationItem isPrev />
				<PaginationItem isActive>1</PaginationItem>
				<PaginationItem>2</PaginationItem>
				<PaginationItem>3</PaginationItem>
				<PaginationItem isNext />
			</Pagination>
			<Pagination ariaLabel='Large' size='lg'>
				<PaginationItem isPrev />
				<PaginationItem isActive>1</PaginationItem>
				<PaginationItem>2</PaginationItem>
				<PaginationItem>3</PaginationItem>
				<PaginationItem isNext />
			</Pagination>
		</div>
	),
};
