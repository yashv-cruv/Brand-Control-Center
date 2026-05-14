import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { brandGuidelinesAPI, brandGuidelinesListAPI } from '@lib/api/onbordingstep';
import { hasPermission } from '@common/function/permissionUtils';
import showNotification from '@components/extras/showNotification';
import ReviewBrandGuidelines from '../index';

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, isDisable, type, icon }: any) => (
		<button
			type={type === 'submit' ? 'submit' : 'button'}
			onClick={onClick}
			disabled={!!isDisable}
			data-testid={`btn-${icon ?? children}`}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Card', () => {
	const Card = ({ children }: any) => <div data-testid='card'>{children}</div>;
	const CardBody = ({ children }: any) => <div data-testid='card-body'>{children}</div>;
	const CardHeader = ({ children }: any) => <div data-testid='card-header'>{children}</div>;
	const CardFooter = ({ children }: any) => <div data-testid='card-footer'>{children}</div>;
	const CardFooterRight = ({ children }: any) => <div>{children}</div>;
	return { default: Card, CardBody, CardHeader, CardFooter, CardFooterRight };
});

vi.mock('@components/bootstrap/Spinner', () => ({
	default: () => <div data-testid='spinner' />,
}));

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon }: any) => <span data-testid={`icon-${icon}`} />,
}));

vi.mock('@components/extras/showNotification', () => ({
	default: vi.fn(),
}));

vi.mock('@common/function/permissionUtils', () => ({
	hasPermission: vi.fn(() => true),
}));

vi.mock('@lib/api/onbordingstep', () => ({
	brandGuidelinesAPI: vi.fn(),
	brandGuidelinesListAPI: vi.fn(),
}));

vi.mock('../GuidelinesList', () => ({
	default: ({ BRANDGUIDELINE }: any) => (
		<div data-testid='guidelines-list'>count:{BRANDGUIDELINE?.length ?? 0}</div>
	),
}));

vi.mock('../AddGuidelineModal', () => ({
	default: ({ isOpenAddGuideline }: any) => (
		<div data-testid='add-guideline-modal'>{String(isOpenAddGuideline)}</div>
	),
}));

vi.mock('../EditGuidelinesModal', () => ({
	default: ({ isOpenEditGuideline }: any) => (
		<div data-testid='edit-guidelines-modal'>{String(isOpenEditGuideline)}</div>
	),
}));

vi.mock('../GuidelinessEmptyView', () => ({
	default: ({ onSetAddGuideline }: any) => (
		<button type='button' data-testid='empty-view-add' onClick={() => onSetAddGuideline(true)}>
			empty
		</button>
	),
}));

const fixture = [
	{ id: 1, title: 'g1', description: 'd1', position: 1 },
	{ id: 2, title: 'g2', description: 'd2', position: 2 },
];

const mockListAPI = (selected: any[] = fixture, def: any[] = []) => {
	(brandGuidelinesListAPI as any).mockImplementation((p: any) =>
		Promise.resolve({ code: 200, data: p?.is_default ? def : selected }),
	);
};

describe('ReviewBrandGuidelines', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		(hasPermission as any).mockReturnValue(true);
	});

	it('fetches selected and default guidelines on mount', async () => {
		mockListAPI();
		render(<ReviewBrandGuidelines />);
		await waitFor(() => {
			expect(brandGuidelinesListAPI).toHaveBeenCalledWith({ is_default: false });
			expect(brandGuidelinesListAPI).toHaveBeenCalledWith({ is_default: true });
		});
	});

	it('shows spinner while loading', () => {
		(brandGuidelinesListAPI as any).mockReturnValue(new Promise(() => {}));
		render(<ReviewBrandGuidelines />);
		expect(screen.getByTestId('spinner')).toBeInTheDocument();
	});

	it('renders GuidelinesList when guidelines exist', async () => {
		mockListAPI();
		render(<ReviewBrandGuidelines />);
		await waitFor(() => {
			expect(screen.getByTestId('guidelines-list')).toHaveTextContent('count:2');
		});
	});

	it('renders empty view when no guidelines', async () => {
		mockListAPI([]);
		render(<ReviewBrandGuidelines />);
		await waitFor(() => {
			expect(screen.getByTestId('empty-view-add')).toBeInTheDocument();
		});
		expect(screen.queryByTestId('guidelines-list')).not.toBeInTheDocument();
	});

	it('opens AddGuideline modal when empty view triggers add', async () => {
		mockListAPI([]);
		render(<ReviewBrandGuidelines />);
		await waitFor(() => screen.getByTestId('empty-view-add'));
		expect(screen.getByTestId('add-guideline-modal')).toHaveTextContent('false');
		await userEvent.click(screen.getByTestId('empty-view-add'));
		await waitFor(() => {
			expect(screen.getByTestId('add-guideline-modal')).toHaveTextContent('true');
		});
	});

	it('renders Step 3 of 4 header in onboarding (non-setting) mode', async () => {
		mockListAPI();
		render(<ReviewBrandGuidelines />);
		await waitFor(() =>
			expect(screen.getByText('Set up your brand guidelines')).toBeInTheDocument(),
		);
		expect(screen.getByText('Step 3 of 4')).toBeInTheDocument();
	});

	it('renders setting-mode header without Step text and shows Edit/Add buttons', async () => {
		mockListAPI();
		render(<ReviewBrandGuidelines kind='setting' />);
		await waitFor(() => expect(screen.getByText('Brand Guidelines')).toBeInTheDocument());
		expect(screen.queryByText('Step 3 of 4')).not.toBeInTheDocument();
		expect(screen.getByTestId('btn-Create')).toBeInTheDocument();
		expect(screen.getByTestId('btn-add')).toBeInTheDocument();
	});

	it('hides Continue footer button in setting mode', async () => {
		mockListAPI();
		render(<ReviewBrandGuidelines kind='setting' />);
		await waitFor(() => screen.getByText('Brand Guidelines'));
		expect(screen.queryByText('Continue')).not.toBeInTheDocument();
	});

	it('opens AddGuideline modal when Add button clicked', async () => {
		mockListAPI();
		render(<ReviewBrandGuidelines kind='setting' />);
		await waitFor(() => screen.getByTestId('btn-add'));
		await userEvent.click(screen.getByTestId('btn-add'));
		await waitFor(() => {
			expect(screen.getByTestId('add-guideline-modal')).toHaveTextContent('true');
		});
	});

	it('opens EditGuidelines modal when Edit button clicked', async () => {
		mockListAPI();
		render(<ReviewBrandGuidelines kind='setting' />);
		await waitFor(() => screen.getByTestId('btn-Create'));
		await userEvent.click(screen.getByTestId('btn-Create'));
		await waitFor(() => {
			expect(screen.getByTestId('edit-guidelines-modal')).toHaveTextContent('true');
		});
	});

	it('disables Continue when user lacks create+edit permissions', async () => {
		mockListAPI();
		(hasPermission as any).mockImplementation(
			(_: any, perms: any) => !(Array.isArray(perms) && perms.includes('create')),
		);
		render(<ReviewBrandGuidelines />);
		await waitFor(() => screen.getByText('Continue'));
		expect(screen.getByText('Continue').closest('button')).toBeDisabled();
	});

	it('calls brandGuidelinesAPI on Continue and fires success callbacks', async () => {
		mockListAPI();
		(brandGuidelinesAPI as any).mockResolvedValue({ code: 200 });
		const onSuccessStep = vi.fn();
		const onStepCompleted = vi.fn();
		render(
			<ReviewBrandGuidelines
				onSuccessStep={onSuccessStep}
				onStepCompleted={onStepCompleted}
			/>,
		);
		await waitFor(() => screen.getByText('Continue'));
		await userEvent.click(screen.getByText('Continue'));
		await waitFor(() => {
			expect(brandGuidelinesAPI).toHaveBeenCalledWith({
				guidelines: { updated: fixture },
			});
			expect(showNotification).toHaveBeenCalledWith(
				'Success!',
				'Brand guidelines have been updated successfully.',
			);
			expect(onSuccessStep).toHaveBeenCalled();
			expect(onStepCompleted).toHaveBeenCalledWith('TAB_PERSONA', 'BRAND_ELEMENTS');
		});
	});

	it('skips API call when isStepCompleted=true and still calls step callbacks', async () => {
		mockListAPI();
		const onSuccessStep = vi.fn();
		const onStepCompleted = vi.fn();
		render(
			<ReviewBrandGuidelines
				isStepCompleted
				onSuccessStep={onSuccessStep}
				onStepCompleted={onStepCompleted}
			/>,
		);
		await waitFor(() => screen.getByText('Continue'));
		await userEvent.click(screen.getByText('Continue'));
		await waitFor(() => {
			expect(onSuccessStep).toHaveBeenCalled();
			expect(onStepCompleted).toHaveBeenCalledWith('TAB_PERSONA', 'BRAND_ELEMENTS');
		});
		expect(brandGuidelinesAPI).not.toHaveBeenCalled();
	});

	it('does not show success notification when API returns non-200', async () => {
		mockListAPI();
		(brandGuidelinesAPI as any).mockResolvedValue({ code: 400 });
		const onSuccessStep = vi.fn();
		render(<ReviewBrandGuidelines onSuccessStep={onSuccessStep} />);
		await waitFor(() => screen.getByText('Continue'));
		await userEvent.click(screen.getByText('Continue'));
		await waitFor(() => expect(brandGuidelinesAPI).toHaveBeenCalled());
		expect(showNotification).not.toHaveBeenCalled();
		expect(onSuccessStep).not.toHaveBeenCalled();
	});

	it('logs error when fetching guidelines rejects', async () => {
		const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
		(brandGuidelinesListAPI as any).mockRejectedValue(new Error('net'));
		render(<ReviewBrandGuidelines />);
		await waitFor(() => expect(errSpy).toHaveBeenCalled());
		errSpy.mockRestore();
	});
});
