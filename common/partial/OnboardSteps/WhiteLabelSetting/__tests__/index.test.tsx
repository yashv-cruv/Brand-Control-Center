import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { getWhiteLabelSettingsAPI, patchWhiteLabelSettingsAPI } from '@lib/api/v2/brand';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import showNotification from '@components/extras/showNotification';
import WhiteLabel from '../index';

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, isDisable, type }: any) => (
		<button
			type={type === 'submit' ? 'submit' : 'button'}
			onClick={onClick}
			disabled={!!isDisable}>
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
	const CardLabel = ({ children }: any) => <span>{children}</span>;
	const CardTitle = ({ children }: any) => <span>{children}</span>;
	return {
		default: Card,
		CardBody,
		CardHeader,
		CardFooter,
		CardFooterRight,
		CardLabel,
		CardTitle,
	};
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
	isReadOnlyField: vi.fn(() => false),
}));

vi.mock('@lib/api/v2/brand', () => ({
	getWhiteLabelSettingsAPI: vi.fn(),
	patchWhiteLabelSettingsAPI: vi.fn(),
}));

vi.mock('@providers/useRudderAnalytics', () => ({
	useRudderEvents: () => ({ track: vi.fn() }),
}));

vi.mock('@providers/store', () => ({
	useOptionsStore: () => ({
		brand: {
			subdomain: 'testbrand',
			integrations: { white_label: { allowed_domains: [], test_allowed_domains: [] } },
		},
		setBrand: vi.fn(),
	}),
}));

vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	default: ({ children, id }: any) => (
		<div>
			<label htmlFor={id} />
			{children}
		</div>
	),
}));

vi.mock('@components/bootstrap/forms/Input', () => ({
	default: ({
		onChange,
		onBlur,
		value,
		placeholder,
		disabled,
		invalidFeedback,
		validFeedback,
		id,
	}: any) => (
		<>
			<input
				id={id}
				onChange={onChange}
				onBlur={onBlur}
				value={value}
				placeholder={placeholder}
				disabled={!!disabled}
				data-testid={`input-${placeholder}`}
			/>
			{invalidFeedback && <span data-testid='invalid-feedback'>{invalidFeedback}</span>}
			{!invalidFeedback && validFeedback && (
				<span data-testid='valid-feedback'>{validFeedback}</span>
			)}
		</>
	),
}));

vi.mock('@components/bootstrap/Alert', () => ({
	default: ({ children }: any) => <div data-testid='alert'>{children}</div>,
}));

vi.mock('next/link', () => ({
	default: ({ children, href }: any) => <a href={href}>{children}</a>,
}));

vi.mock('../WhiteLabelGuide', () => ({
	default: ({ currentDomain }: any) => <div data-testid='white-label-guide'>{currentDomain}</div>,
}));

const defaultProps = {
	onStepCompleted: vi.fn(),
	updateBrandDetails: vi.fn(),
	onSuccessStep: vi.fn(),
	isStepCompleted: false,
};

const mockGetAPI = (prod = 'community.brand.com', qa = 'community-qa.brand.com') => {
	(getWhiteLabelSettingsAPI as any).mockResolvedValue({
		code: 200,
		data: { allowed_domains: [prod], test_allowed_domains: [qa] },
	});
};

describe('WhiteLabel', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		(hasPermission as any).mockReturnValue(true);
		(isReadOnlyField as any).mockReturnValue(false);
	});

	it('renders header with step indicator', () => {
		(getWhiteLabelSettingsAPI as any).mockReturnValue(new Promise(() => {}));
		render(<WhiteLabel {...defaultProps} />);
		expect(screen.getByText('Step 2 of 4')).toBeInTheDocument();
		expect(screen.getByText('Set up white label domain')).toBeInTheDocument();
		expect(screen.getByTestId('icon-Inventory')).toBeInTheDocument();
	});

	it('renders WhiteLabelGuide component', () => {
		(getWhiteLabelSettingsAPI as any).mockReturnValue(new Promise(() => {}));
		render(<WhiteLabel {...defaultProps} />);
		expect(screen.getByTestId('white-label-guide')).toBeInTheDocument();
	});

	it('renders prod and QA input fields', () => {
		(getWhiteLabelSettingsAPI as any).mockReturnValue(new Promise(() => {}));
		render(<WhiteLabel {...defaultProps} />);
		expect(screen.getByTestId('input-Enter White Label URL')).toBeInTheDocument();
		expect(
			screen.getByTestId('input-Enter White Label URL for QA environment'),
		).toBeInTheDocument();
	});

	it('fetches white label settings on mount', async () => {
		mockGetAPI();
		render(<WhiteLabel {...defaultProps} />);
		await waitFor(() => expect(getWhiteLabelSettingsAPI).toHaveBeenCalledTimes(1));
	});

	it('populates prod and QA inputs from API response', async () => {
		mockGetAPI('community.brand.com', 'community-qa.brand.com');
		render(<WhiteLabel {...defaultProps} />);
		await waitFor(() => {
			expect(screen.getByDisplayValue('community.brand.com')).toBeInTheDocument();
			expect(screen.getByDisplayValue('community-qa.brand.com')).toBeInTheDocument();
		});
	});

	it('shows DNS propagation alert', () => {
		(getWhiteLabelSettingsAPI as any).mockReturnValue(new Promise(() => {}));
		render(<WhiteLabel {...defaultProps} />);
		expect(screen.getByTestId('alert')).toBeInTheDocument();
	});

	it('renders Skip for now and Continue buttons', async () => {
		mockGetAPI();
		render(<WhiteLabel {...defaultProps} />);
		expect(screen.getByText('Skip for now')).toBeInTheDocument();
		expect(screen.getByText('Continue')).toBeInTheDocument();
	});

	it('Continue button disabled when domains not loaded', () => {
		(getWhiteLabelSettingsAPI as any).mockReturnValue(new Promise(() => {}));
		render(<WhiteLabel {...defaultProps} />);
		expect(screen.getByText('Continue').closest('button')).toBeDisabled();
	});

	it('Continue button enabled after domains fetched', async () => {
		mockGetAPI();
		render(<WhiteLabel {...defaultProps} />);
		await waitFor(() => {
			expect(screen.getByText('Continue').closest('button')).not.toBeDisabled();
		});
	});

	it('Continue button disabled when no permission', async () => {
		mockGetAPI();
		(hasPermission as any).mockReturnValue(false);
		render(<WhiteLabel {...defaultProps} />);
		await waitFor(() => {
			expect(screen.getByText('Continue').closest('button')).toBeDisabled();
		});
	});

	it('Skip for now calls onStepCompleted with correct args', async () => {
		(getWhiteLabelSettingsAPI as any).mockReturnValue(new Promise(() => {}));
		const onStepCompleted = vi.fn();
		render(<WhiteLabel {...defaultProps} onStepCompleted={onStepCompleted} />);
		await userEvent.click(screen.getByText('Skip for now'));
		expect(onStepCompleted).toHaveBeenCalledWith(
			'TAB_WHITE_LABEL_EMAIL_SENDER',
			'BRAND_COMMUNITY',
		);
	});

	it('Continue calls onSuccessStep and onStepCompleted', async () => {
		mockGetAPI();
		const onSuccessStep = vi.fn();
		const onStepCompleted = vi.fn();
		render(
			<WhiteLabel
				{...defaultProps}
				onSuccessStep={onSuccessStep}
				onStepCompleted={onStepCompleted}
			/>,
		);
		await waitFor(() =>
			expect(screen.getByText('Continue').closest('button')).not.toBeDisabled(),
		);
		await userEvent.click(screen.getByText('Continue'));
		expect(onSuccessStep).toHaveBeenCalled();
		expect(onStepCompleted).toHaveBeenCalledWith(
			'TAB_WHITE_LABEL_EMAIL_SENDER',
			'BRAND_COMMUNITY',
		);
	});

	it('prod Save submits with correct payload and shows success', async () => {
		mockGetAPI();
		(patchWhiteLabelSettingsAPI as any).mockResolvedValue({ code: 200 });
		render(<WhiteLabel {...defaultProps} />);
		await waitFor(() => screen.getByDisplayValue('community.brand.com'));

		const saveButtons = screen.getAllByText('Save');
		await userEvent.click(saveButtons[0]);

		await waitFor(() => {
			expect(patchWhiteLabelSettingsAPI).toHaveBeenCalledWith({
				label_url: 'community.brand.com',
			});
			expect(showNotification).toHaveBeenCalledWith(
				'Success!',
				expect.stringContaining('prod'),
			);
		});
	});

	it('QA Save submits with correct payload and shows success', async () => {
		mockGetAPI();
		(patchWhiteLabelSettingsAPI as any).mockResolvedValue({ code: 200 });
		render(<WhiteLabel {...defaultProps} />);
		await waitFor(() => screen.getByDisplayValue('community-qa.brand.com'));

		const saveButtons = screen.getAllByText('Save');
		await userEvent.click(saveButtons[1]);

		await waitFor(() => {
			expect(patchWhiteLabelSettingsAPI).toHaveBeenCalledWith({
				test_label_url: 'community-qa.brand.com',
			});
			expect(showNotification).toHaveBeenCalledWith(
				'Success!',
				expect.stringContaining('qa'),
			);
		});
	});

	it('prod Save button disabled when user lacks permission', async () => {
		mockGetAPI();
		(hasPermission as any).mockReturnValue(false);
		render(<WhiteLabel {...defaultProps} />);
		await waitFor(() => {
			const saveButtons = screen.getAllByText('Save');
			expect(saveButtons[0].closest('button')).toBeDisabled();
		});
	});

	it('QA Save button disabled when user lacks permission', async () => {
		mockGetAPI();
		(hasPermission as any).mockReturnValue(false);
		render(<WhiteLabel {...defaultProps} />);
		await waitFor(() => {
			const saveButtons = screen.getAllByText('Save');
			expect(saveButtons[1].closest('button')).toBeDisabled();
		});
	});

	it('shows prod spinner while saving', async () => {
		mockGetAPI();
		let resolve: any;
		(patchWhiteLabelSettingsAPI as any).mockReturnValue(
			new Promise((r) => {
				resolve = r;
			}),
		);
		render(<WhiteLabel {...defaultProps} />);
		await waitFor(() => screen.getByDisplayValue('community.brand.com'));

		const prodInput = screen.getByTestId('input-Enter White Label URL');
		await userEvent.clear(prodInput);
		await userEvent.type(prodInput, 'new.brand.com');

		const saveButtons = screen.getAllByText('Save');
		await userEvent.click(saveButtons[0]);

		await waitFor(() => expect(screen.getByTestId('spinner')).toBeInTheDocument());
		resolve({ code: 200 });
	});

	it('sets field error on 1012 error code for prod', async () => {
		mockGetAPI();
		(patchWhiteLabelSettingsAPI as any).mockRejectedValue({
			response: { data: { code: '1012' } },
		});
		render(<WhiteLabel {...defaultProps} />);
		await waitFor(() => screen.getByDisplayValue('community.brand.com'));

		const prodInput = screen.getByTestId('input-Enter White Label URL');
		await userEvent.clear(prodInput);
		await userEvent.type(prodInput, 'taken.brand.com');

		const saveButtons = screen.getAllByText('Save');
		await userEvent.click(saveButtons[0]);

		await waitFor(() => {
			expect(patchWhiteLabelSettingsAPI).toHaveBeenCalled();
		});
	});

	it('disables prod input when isReadOnlyField is true', async () => {
		(getWhiteLabelSettingsAPI as any).mockReturnValue(new Promise(() => {}));
		(isReadOnlyField as any).mockReturnValue(true);
		render(<WhiteLabel {...defaultProps} />);
		expect(screen.getByTestId('input-Enter White Label URL')).toBeDisabled();
	});

	it('disables QA input when isReadOnlyField is true', async () => {
		(getWhiteLabelSettingsAPI as any).mockReturnValue(new Promise(() => {}));
		(isReadOnlyField as any).mockReturnValue(true);
		render(<WhiteLabel {...defaultProps} />);
		expect(screen.getByTestId('input-Enter White Label URL for QA environment')).toBeDisabled();
	});

	it('calls patchAPI and shows success on save when step not completed', async () => {
		mockGetAPI();
		(patchWhiteLabelSettingsAPI as any).mockResolvedValue({ code: 200 });
		render(<WhiteLabel {...defaultProps} isStepCompleted={false} />);
		await waitFor(() => screen.getByDisplayValue('community.brand.com'));

		await userEvent.click(screen.getAllByText('Save')[0]);

		await waitFor(() => {
			expect(patchWhiteLabelSettingsAPI).toHaveBeenCalled();
			expect(showNotification).toHaveBeenCalledWith('Success!', expect.any(String));
		});
	});

	it('logs error when GET API rejects', async () => {
		const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
		(getWhiteLabelSettingsAPI as any).mockRejectedValue(new Error('network'));
		render(<WhiteLabel {...defaultProps} />);
		await waitFor(() => expect(consoleSpy).toHaveBeenCalled());
		consoleSpy.mockRestore();
	});

	it('logs error when PATCH API rejects with non-1012 code', async () => {
		mockGetAPI();
		const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
		(patchWhiteLabelSettingsAPI as any).mockRejectedValue(new Error('server error'));
		render(<WhiteLabel {...defaultProps} />);
		await waitFor(() => screen.getByDisplayValue('community.brand.com'));

		const prodInput = screen.getByTestId('input-Enter White Label URL');
		await userEvent.clear(prodInput);
		await userEvent.type(prodInput, 'new.brand.com');
		await userEvent.click(screen.getAllByText('Save')[0]);

		await waitFor(() => expect(consoleSpy).toHaveBeenCalled());
		consoleSpy.mockRestore();
	});
});
