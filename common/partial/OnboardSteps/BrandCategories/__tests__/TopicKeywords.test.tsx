import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TopicKeywords from '../TopicKeywords';

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon, onClick }: any) => (
		<span data-testid={`icon-${icon}`} onClick={onClick} style={{ cursor: 'pointer' }} />
	),
}));

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, className, type }: any) => (
		<button
			onClick={onClick}
			className={className}
			type={type === 'submit' ? 'submit' : 'button'}>
			{children}
		</button>
	),
}));

vi.mock('@common/function/permissionUtils', () => ({
	hasPermission: vi.fn(() => true),
}));

const keywords = [
	{ keyword_id: 'k1', keyword: 'React', keywordChecked: true },
	{ keyword_id: 'k2', keyword: 'TypeScript', keywordChecked: false },
];

const baseTopic = { keywords, topic_id: 't1' };

describe('TopicKeywords', () => {
	beforeEach(() => vi.clearAllMocks());

	describe('onboard kind', () => {
		it('renders all keywords as badges', () => {
			render(<TopicKeywords kind='onboard' topic={baseTopic} categoryId='cat1' />);
			expect(screen.getByText('React')).toBeInTheDocument();
			expect(screen.getByText('TypeScript')).toBeInTheDocument();
		});

		it('shows keyword count / 1000', () => {
			render(<TopicKeywords kind='onboard' topic={baseTopic} categoryId='cat1' />);
			const count = 'React'.length + 'TypeScript'.length;
			expect(screen.getByText(`${count} / 1000`)).toBeInTheDocument();
		});

		it('calls onRemoveKeyword when Clear icon clicked', async () => {
			const onRemoveKeyword = vi.fn();
			render(
				<TopicKeywords
					kind='onboard'
					topic={baseTopic}
					categoryId='cat1'
					onRemoveKeyword={onRemoveKeyword}
				/>,
			);
			const clearIcons = screen.getAllByTestId('icon-Clear');
			await userEvent.click(clearIcons[0]);
			expect(onRemoveKeyword).toHaveBeenCalledWith('cat1', 't1', 'k1');
		});

		it('shows no keywords message when empty', () => {
			render(
				<TopicKeywords
					kind='onboard'
					topic={{ keywords: [], topic_id: 't1' }}
					categoryId='cat1'
				/>,
			);
			expect(screen.getByText('No Keywords found')).toBeInTheDocument();
		});
	});

	describe('manage kind', () => {
		it('renders keyword badges without Clear icon', () => {
			render(<TopicKeywords kind='manage' topic={baseTopic} categoryId='cat1' />);
			expect(screen.getByText('React')).toBeInTheDocument();
			expect(screen.queryByTestId('icon-Clear')).not.toBeInTheDocument();
		});
	});

	describe('placement kind', () => {
		it('renders keywords as toggle buttons', () => {
			render(<TopicKeywords kind='placement' topic={baseTopic} categoryId='cat1' />);
			expect(screen.getByText('React')).toBeInTheDocument();
			expect(screen.getByText('TypeScript')).toBeInTheDocument();
		});

		it('calls onToggleKeyword on keyword button click', async () => {
			const onToggleKeyword = vi.fn();
			render(
				<TopicKeywords
					kind='placement'
					topic={baseTopic}
					categoryId='cat1'
					onToggleKeyword={onToggleKeyword}
				/>,
			);
			await userEvent.click(screen.getByText('React'));
			expect(onToggleKeyword).toHaveBeenCalledWith('cat1', 't1', 'k1');
		});
	});
});
