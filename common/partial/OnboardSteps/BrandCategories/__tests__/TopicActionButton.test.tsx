import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TopicActionButton from '../TopicActionButton';

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, isDisable, type }: any) => (
		<button
			onClick={onClick}
			type={type === 'submit' ? 'submit' : 'button'}
			disabled={!!isDisable}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Dropdown', () => {
	const Dropdown = ({ children }: any) => <div data-testid='dropdown'>{children}</div>;
	const DropdownToggle = ({ children }: any) => <div>{children}</div>;
	const DropdownMenu = ({ children }: any) => <div data-testid='dropdown-menu'>{children}</div>;
	const DropdownItem = ({ children }: any) => <div>{children}</div>;
	return { default: Dropdown, DropdownToggle, DropdownMenu, DropdownItem };
});

vi.mock('@components/bootstrap/Tooltips', () => ({
	default: ({ children, title }: any) => (
		<div data-testid='tooltip' title={title}>
			{children}
		</div>
	),
}));

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon }: any) => <span data-testid={`icon-${icon}`} />,
}));

const baseTopic = { topic_id: 't1', topic: 'AI' };
const baseCategory = {
	category_id: 'cat1',
	topics: [baseTopic, { topic_id: 't2', topic: 'ML' }],
};

describe('TopicActionButton', () => {
	const onEdit = vi.fn();
	const onDelete = vi.fn();

	beforeEach(() => vi.clearAllMocks());

	it('renders dropdown with Edit and Delete buttons', () => {
		render(
			<TopicActionButton
				onEdit={onEdit}
				onDelete={onDelete}
				category={baseCategory}
				topic={baseTopic}
				permissionStatuses={{}}
			/>,
		);
		expect(screen.getByText('Edit Topic')).toBeInTheDocument();
		expect(screen.getByText('Delete Topic')).toBeInTheDocument();
	});

	it('calls onEdit on Edit Topic click', async () => {
		render(
			<TopicActionButton
				onEdit={onEdit}
				onDelete={onDelete}
				category={baseCategory}
				topic={baseTopic}
				permissionStatuses={{}}
			/>,
		);
		await userEvent.click(screen.getByText('Edit Topic'));
		expect(onEdit).toHaveBeenCalled();
	});

	it('calls onDelete with category and topic ids on Delete Topic click', async () => {
		render(
			<TopicActionButton
				onEdit={onEdit}
				onDelete={onDelete}
				category={baseCategory}
				topic={baseTopic}
				permissionStatuses={{}}
			/>,
		);
		await userEvent.click(screen.getByText('Delete Topic'));
		expect(onDelete).toHaveBeenCalledWith('cat1', 't1', 'AI');
	});

	it('disables Edit Topic when edit permission false', () => {
		render(
			<TopicActionButton
				onEdit={onEdit}
				onDelete={onDelete}
				category={baseCategory}
				topic={baseTopic}
				permissionStatuses={{ edit: true }}
			/>,
		);
		expect(screen.getByText('Edit Topic').closest('button')).toBeDisabled();
	});

	it('disables Delete Topic when only 1 topic in category', () => {
		const singleTopicCategory = { category_id: 'cat1', topics: [baseTopic] };
		render(
			<TopicActionButton
				onEdit={onEdit}
				onDelete={onDelete}
				category={singleTopicCategory}
				topic={baseTopic}
				permissionStatuses={{}}
			/>,
		);
		expect(screen.getByText('Delete Topic').closest('button')).toBeDisabled();
	});

	it('disables Delete Topic when delete permission false', () => {
		render(
			<TopicActionButton
				onEdit={onEdit}
				onDelete={onDelete}
				category={baseCategory}
				topic={baseTopic}
				permissionStatuses={{ delete: true }}
			/>,
		);
		expect(screen.getByText('Delete Topic').closest('button')).toBeDisabled();
	});

	it('tooltip visible when only 1 topic', () => {
		const singleTopicCategory = { category_id: 'cat1', topics: [baseTopic] };
		render(
			<TopicActionButton
				onEdit={onEdit}
				onDelete={onDelete}
				category={singleTopicCategory}
				topic={baseTopic}
				permissionStatuses={{}}
			/>,
		);
		expect(screen.getByTestId('tooltip').getAttribute('title')).toContain(
			"last topic can't be removed",
		);
	});
});
