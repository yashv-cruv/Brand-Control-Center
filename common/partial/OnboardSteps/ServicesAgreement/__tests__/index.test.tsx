import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/v2/agreement', () => ({
	getAgreementDetailsAPI: vi.fn(),
	getAgreementStatusAPI: vi.fn(),
}));

vi.mock('@lib/api/onbordingstep', () => ({
	agreementDetailsAPI: vi.fn(),
	agreementPdfAPI: vi.fn(),
}));

vi.mock('@common/function/permissionUtils', () => ({
	hasPermission: vi.fn(() => true),
}));

// ─── Store mock ───────────────────────────────────────────────────────────────
vi.mock('@providers/store', () => ({
	useOptionsStore: vi.fn(() => ({
		brandInfo: {
			completed_onboarding_steps: [],
			show_clipit_captions: false,
			type: 1,
			traffic: 'high',
		},
		role: 'user',
	})),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Card', () => {
	const Card = ({ children }: any) => <div data-testid='card'>{children}</div>;
	const CardBody = ({ children }: any) => <div data-testid='card-body'>{children}</div>;
	const CardHeader = ({ children }: any) => <div data-testid='card-header'>{children}</div>;
	const CardFooter = ({ children }: any) => <div data-testid='card-footer'>{children}</div>;
	const CardFooterLeft = ({ children }: any) => (
		<div data-testid='card-footer-left'>{children}</div>
	);
	const CardFooterRight = ({ children }: any) => (
		<div data-testid='card-footer-right'>{children}</div>
	);
	return { default: Card, CardBody, CardHeader, CardFooter, CardFooterLeft, CardFooterRight };
});

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, isDisable }: any) => (
		<button onClick={onClick} disabled={!!isDisable} data-testid='continue-btn'>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	default: () => <div data-testid='spinner' />,
}));

vi.mock('@components/bootstrap/Alert', () => ({
	default: ({ children, color }: any) => <div data-testid={`alert-${color}`}>{children}</div>,
}));

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon }: any) => <span data-testid={`icon-${icon}`} />,
}));

// ─── Child component mocks (capture callbacks) ────────────────────────────────
let capturedSignContractSetIsOpen: ((open: boolean) => void) | null = null;

vi.mock('../SignContract', () => ({
	default: ({ isOpen, setIsOpen, isSignNow, status }: any) => {
		capturedSignContractSetIsOpen = setIsOpen;
		return (
			<div
				data-testid='sign-contract'
				data-open={String(isOpen)}
				data-is-sign-now={String(isSignNow)}
				data-status={status ?? ''}
			/>
		);
	},
}));

let capturedDocSignSetIsOpen: ((open: boolean) => void) | null = null;

vi.mock('../SignContract/DocSignModal', () => ({
	default: ({ isOpen, setIsOpen }: any) => {
		capturedDocSignSetIsOpen = setIsOpen;
		return <div data-testid='doc-sign-modal' data-open={String(isOpen)} />;
	},
}));

let capturedUploadModalOnResponse: (() => void) | null = null;
let capturedUploadModalOnOfflinePDF: ((link: string) => void) | null = null;

vi.mock('../UploadContract', () => ({
	default: ({ isOpen, setIsOpen, onResponse, onOfflinePDF }: any) => {
		capturedUploadModalOnResponse = onResponse;
		capturedUploadModalOnOfflinePDF = onOfflinePDF;
		return <div data-testid='upload-contract-modal' data-open={String(isOpen)} />;
	},
}));

let capturedSetIsRequestSignModal: ((val: boolean) => void) | null = null;
let capturedSetIsViewModal: ((open: boolean) => void) | null = null;
let capturedSetIsS3Link: (() => void) | null = null;
let capturedSetIsSignNow: ((val: boolean) => void) | null = null;
let capturedSetIsModalOpen: ((open: boolean) => void) | null = null;

vi.mock('../ContractCard', () => ({
	default: ({
		status,
		isSuperAdmin,
		setIsModalOpen,
		setIsRequestSignModal,
		setIsViewModal,
		setIsSignNow,
		setIsS3Link,
		offlinePDF,
		downloadLoading,
		isPolling,
	}: any) => {
		capturedSetIsRequestSignModal = setIsRequestSignModal;
		capturedSetIsViewModal = setIsViewModal;
		capturedSetIsS3Link = setIsS3Link;
		capturedSetIsSignNow = setIsSignNow;
		capturedSetIsModalOpen = setIsModalOpen;
		return (
			<div
				data-testid='contract-card'
				data-status={status ?? ''}
				data-is-super-admin={String(isSuperAdmin)}
				data-is-polling={String(isPolling)}
				data-download-loading={String(downloadLoading)}
				data-offline-pdf={offlinePDF ?? ''}
			/>
		);
	},
}));

vi.mock('../PlanCard', () => ({
	default: ({ isSuperAdmin, showShareComponent, brandName }: any) => (
		<div
			data-testid='plan-card'
			data-is-super-admin={String(isSuperAdmin)}
			data-show-share={String(showShareComponent)}
			data-brand-name={brandName}
		/>
	),
}));

vi.mock('../HeaderBar', () => ({
	default: ({ isLoading, status, title, isInSettings, isPolling }: any) => (
		<div
			data-testid='header-bar'
			data-is-loading={String(isLoading)}
			data-status={status ?? ''}
			data-title={title}
			data-is-in-settings={String(!!isInSettings)}
			data-is-polling={String(isPolling)}
		/>
	),
}));

// ─── Lazy imports (after mocks) ───────────────────────────────────────────────
import ServicesAgreement from '../index';
import { getAgreementDetailsAPI, getAgreementStatusAPI } from '@lib/api/v2/agreement';
import { agreementDetailsAPI } from '@lib/api/onbordingstep';
import { hasPermission } from '@common/function/permissionUtils';
import { useOptionsStore } from '@providers/store';

// ─── Mock data ────────────────────────────────────────────────────────────────
const mockAgreementDetailsResponse = {
	genuin_share: 50,
	brand_share: 50,
	cost_per_minute: 0.02,
	is_rev_share_waived: false,
	notes: 'test notes',
};

const mockOfflineStatusResponse = {
	data: {
		genuin_contract: null,
		offline_agreement: {
			signer_details: {
				signed_at: '2024-01-01T00:00:00Z',
				email: 'offline@example.com',
			},
			pdf_link: 'https://example.com/agreement.pdf',
		},
	},
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const resolveStatusWith = (status: string) =>
	(getAgreementStatusAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
		data: {
			genuin_contract: {
				status,
				signer_details: {
					signed_at: '2024-01-01T00:00:00Z',
					email: 'signer@example.com',
				},
			},
			offline_agreement: null,
		},
	});

const resolveStatusWithOffline = () =>
	(getAgreementStatusAPI as ReturnType<typeof vi.fn>).mockResolvedValue(
		mockOfflineStatusResponse,
	);

const resolveDetailsApi = () =>
	(getAgreementDetailsAPI as ReturnType<typeof vi.fn>).mockResolvedValue(
		mockAgreementDetailsResponse,
	);

const pendingStatusApi = () =>
	(getAgreementStatusAPI as ReturnType<typeof vi.fn>).mockReturnValue(new Promise(() => {}));

const rejectStatusApi = () =>
	(getAgreementStatusAPI as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('API Error'));

const renderWithPendingStatus = async () => {
	resolveStatusWith('pending');
	render(<ServicesAgreement brandName='Test Brand' />);
	await waitFor(() => screen.getByTestId('contract-card'));
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ServicesAgreement', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedSignContractSetIsOpen = null;
		capturedDocSignSetIsOpen = null;
		capturedUploadModalOnResponse = null;
		capturedUploadModalOnOfflinePDF = null;
		capturedSetIsRequestSignModal = null;
		capturedSetIsViewModal = null;
		capturedSetIsS3Link = null;
		capturedSetIsSignNow = null;
		capturedSetIsModalOpen = null;
		resolveDetailsApi();
		(hasPermission as any).mockReturnValue(true);
		(useOptionsStore as ReturnType<typeof vi.fn>).mockReturnValue({
			brandInfo: {
				completed_onboarding_steps: [],
				show_clipit_captions: false,
				type: 1,
				traffic: 'high',
			},
			role: 'user',
		});
		(agreementDetailsAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
			data: { url: 'https://sign.example.com', status: 'pending' },
		});
	});

	// ─── Loading state ────────────────────────────────────────────────────────
	describe('Loading state', () => {
		it('renders spinner before status API resolves', () => {
			pendingStatusApi();
			render(<ServicesAgreement brandName='Test Brand' />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('does not render ContractCard during initial load', () => {
			pendingStatusApi();
			render(<ServicesAgreement brandName='Test Brand' />);
			expect(screen.queryByTestId('contract-card')).not.toBeInTheDocument();
		});

		it('does not render PlanCard during initial load', () => {
			pendingStatusApi();
			render(<ServicesAgreement brandName='Test Brand' />);
			expect(screen.queryByTestId('plan-card')).not.toBeInTheDocument();
		});

		it('passes isLoading=true to HeaderBar during initial load', () => {
			pendingStatusApi();
			render(<ServicesAgreement brandName='Test Brand' />);
			expect(screen.getByTestId('header-bar')).toHaveAttribute('data-is-loading', 'true');
		});
	});

	// ─── After data loads ─────────────────────────────────────────────────────
	describe('After data loads', () => {
		it('renders ContractCard after status API resolves', async () => {
			await renderWithPendingStatus();
			expect(screen.getByTestId('contract-card')).toBeInTheDocument();
		});

		it('renders PlanCard after status API resolves', async () => {
			await renderWithPendingStatus();
			expect(screen.getByTestId('plan-card')).toBeInTheDocument();
		});

		it('hides spinner after data loads', async () => {
			await renderWithPendingStatus();
			expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
		});

		it('passes isLoading=false to HeaderBar after load', async () => {
			await renderWithPendingStatus();
			expect(screen.getByTestId('header-bar')).toHaveAttribute('data-is-loading', 'false');
		});

		it('calls getAgreementStatusAPI on mount', async () => {
			await renderWithPendingStatus();
			expect(getAgreementStatusAPI).toHaveBeenCalled();
		});

		it('calls getAgreementDetailsAPI on mount', async () => {
			await renderWithPendingStatus();
			expect(getAgreementDetailsAPI).toHaveBeenCalled();
		});

		it('passes brandName prop to PlanCard', async () => {
			resolveStatusWith('pending');
			render(<ServicesAgreement brandName='My Brand' />);
			await waitFor(() =>
				expect(screen.getByTestId('plan-card')).toHaveAttribute(
					'data-brand-name',
					'My Brand',
				),
			);
		});
	});

	// ─── Status: completed ────────────────────────────────────────────────────
	describe('Status: completed', () => {
		it('shows success alert when status is completed', async () => {
			resolveStatusWith('completed');
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() => expect(screen.getByTestId('alert-success')).toBeInTheDocument());
		});

		it('shows signer email in success alert', async () => {
			resolveStatusWith('completed');
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() =>
				expect(screen.getByTestId('alert-success')).toHaveTextContent('signer@example.com'),
			);
		});

		it('does not show warning alert when status is completed', async () => {
			resolveStatusWith('completed');
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() => screen.getByTestId('alert-success'));
			expect(screen.queryByTestId('alert-warning')).not.toBeInTheDocument();
		});

		it('passes completed status to ContractCard', async () => {
			resolveStatusWith('completed');
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() =>
				expect(screen.getByTestId('contract-card')).toHaveAttribute(
					'data-status',
					'completed',
				),
			);
		});

		it('passes completed status to HeaderBar', async () => {
			resolveStatusWith('completed');
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() =>
				expect(screen.getByTestId('header-bar')).toHaveAttribute(
					'data-status',
					'completed',
				),
			);
		});
	});

	// ─── Status: sent ─────────────────────────────────────────────────────────
	describe('Status: sent', () => {
		it('shows warning alert when status is sent', async () => {
			resolveStatusWith('sent');
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() => expect(screen.getByTestId('alert-warning')).toBeInTheDocument());
		});

		it('shows receivedBy email in warning alert', async () => {
			resolveStatusWith('sent');
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() =>
				expect(screen.getByTestId('alert-warning')).toHaveTextContent('signer@example.com'),
			);
		});

		it('does not show success alert when status is sent', async () => {
			resolveStatusWith('sent');
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() => screen.getByTestId('alert-warning'));
			expect(screen.queryByTestId('alert-success')).not.toBeInTheDocument();
		});
	});

	// ─── Status: delivered ────────────────────────────────────────────────────
	describe('Status: delivered', () => {
		it('shows warning alert when status is delivered', async () => {
			resolveStatusWith('delivered');
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() => expect(screen.getByTestId('alert-warning')).toBeInTheDocument());
		});

		it('does not show success alert when status is delivered', async () => {
			resolveStatusWith('delivered');
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() => screen.getByTestId('alert-warning'));
			expect(screen.queryByTestId('alert-success')).not.toBeInTheDocument();
		});
	});

	// ─── Offline agreement ────────────────────────────────────────────────────
	describe('Offline agreement', () => {
		it('shows success alert when offline agreement signer_details exist', async () => {
			resolveStatusWithOffline();
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() => expect(screen.getByTestId('alert-success')).toBeInTheDocument());
		});

		it('shows offline signer email in success alert', async () => {
			resolveStatusWithOffline();
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() =>
				expect(screen.getByTestId('alert-success')).toHaveTextContent(
					'offline@example.com',
				),
			);
		});

		it('passes completed status to ContractCard for offline agreement', async () => {
			resolveStatusWithOffline();
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() =>
				expect(screen.getByTestId('contract-card')).toHaveAttribute(
					'data-status',
					'completed',
				),
			);
		});
	});

	// ─── isInSettings prop ────────────────────────────────────────────────────
	describe('isInSettings prop', () => {
		it('hides Continue button when isInSettings is true', async () => {
			resolveStatusWith('pending');
			render(<ServicesAgreement brandName='Test Brand' isInSettings />);
			await waitFor(() => screen.getByTestId('contract-card'));
			expect(screen.queryByTestId('continue-btn')).not.toBeInTheDocument();
		});

		it('shows Continue button when isInSettings is not set', async () => {
			await renderWithPendingStatus();
			expect(screen.getByTestId('continue-btn')).toBeInTheDocument();
		});

		it('passes isInSettings=true to HeaderBar', async () => {
			resolveStatusWith('pending');
			render(<ServicesAgreement brandName='Test Brand' isInSettings />);
			await waitFor(() =>
				expect(screen.getByTestId('header-bar')).toHaveAttribute(
					'data-is-in-settings',
					'true',
				),
			);
		});

		it('passes isInSettings=false to HeaderBar by default', async () => {
			await renderWithPendingStatus();
			expect(screen.getByTestId('header-bar')).toHaveAttribute(
				'data-is-in-settings',
				'false',
			);
		});
	});

	// ─── Continue button ──────────────────────────────────────────────────────
	describe('Continue button', () => {
		it('calls onSuccessStep when Continue is clicked', async () => {
			const mockOnSuccessStep = vi.fn();
			resolveStatusWith('pending');
			render(<ServicesAgreement brandName='Test Brand' onSuccessStep={mockOnSuccessStep} />);
			await waitFor(() => screen.getByTestId('continue-btn'));
			await userEvent.click(screen.getByTestId('continue-btn'));
			expect(mockOnSuccessStep).toHaveBeenCalledTimes(1);
		});

		it('does not throw when Continue clicked without onSuccessStep prop', async () => {
			await renderWithPendingStatus();
			await userEvent.click(screen.getByTestId('continue-btn'));
		});

		it('disables Continue when status is pending and permission is denied', async () => {
			(hasPermission as any).mockReturnValue(false);
			resolveStatusWith('pending');
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() => screen.getByTestId('continue-btn'));
			expect(screen.getByTestId('continue-btn')).toBeDisabled();
		});

		it('enables Continue when status is pending and permission is granted', async () => {
			(hasPermission as any).mockReturnValue(true);
			resolveStatusWith('pending');
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() => screen.getByTestId('continue-btn'));
			expect(screen.getByTestId('continue-btn')).not.toBeDisabled();
		});

		it('enables Continue when status is completed regardless of permission', async () => {
			(hasPermission as any).mockReturnValue(false);
			resolveStatusWith('completed');
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() => screen.getByTestId('continue-btn'));
			expect(screen.getByTestId('continue-btn')).not.toBeDisabled();
		});

		it('checks term_sheet permission for the Continue disable condition', async () => {
			resolveStatusWith('pending');
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() => screen.getByTestId('continue-btn'));
			expect(hasPermission).toHaveBeenCalledWith('term_sheet', ['create', 'edit'], true);
		});
	});

	// ─── User role ────────────────────────────────────────────────────────────
	describe('User role', () => {
		it('passes isSuperAdmin=true to ContractCard when role is superadmin', async () => {
			(useOptionsStore as ReturnType<typeof vi.fn>).mockReturnValue({
				brandInfo: {
					completed_onboarding_steps: [],
					show_clipit_captions: false,
					type: 1,
					traffic: 'high',
				},
				role: 'superadmin',
			});
			resolveStatusWith('pending');
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() =>
				expect(screen.getByTestId('contract-card')).toHaveAttribute(
					'data-is-super-admin',
					'true',
				),
			);
		});

		it('passes isSuperAdmin=false to ContractCard when role is not superadmin', async () => {
			await renderWithPendingStatus();
			expect(screen.getByTestId('contract-card')).toHaveAttribute(
				'data-is-super-admin',
				'false',
			);
		});

		it('passes isSuperAdmin=true to PlanCard when role is superadmin', async () => {
			(useOptionsStore as ReturnType<typeof vi.fn>).mockReturnValue({
				brandInfo: {
					completed_onboarding_steps: [],
					show_clipit_captions: false,
					type: 1,
					traffic: 'high',
				},
				role: 'superadmin',
			});
			resolveStatusWith('pending');
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() =>
				expect(screen.getByTestId('plan-card')).toHaveAttribute(
					'data-is-super-admin',
					'true',
				),
			);
		});
	});

	// ─── showShareComponent prop ──────────────────────────────────────────────
	describe('showShareComponent prop', () => {
		it('passes showShareComponent=true to PlanCard by default', async () => {
			await renderWithPendingStatus();
			expect(screen.getByTestId('plan-card')).toHaveAttribute('data-show-share', 'true');
		});

		it('passes showShareComponent=false to PlanCard when explicitly set', async () => {
			resolveStatusWith('pending');
			render(<ServicesAgreement brandName='Test Brand' showShareComponent={false} />);
			await waitFor(() =>
				expect(screen.getByTestId('plan-card')).toHaveAttribute('data-show-share', 'false'),
			);
		});
	});

	// ─── Modal initial states ─────────────────────────────────────────────────
	describe('Modal initial states', () => {
		it('renders SignContract modal closed initially', async () => {
			await renderWithPendingStatus();
			expect(screen.getByTestId('sign-contract')).toHaveAttribute('data-open', 'false');
		});

		it('renders DocSignModal closed initially', async () => {
			await renderWithPendingStatus();
			expect(screen.getByTestId('doc-sign-modal')).toHaveAttribute('data-open', 'false');
		});

		it('renders UploadContractModal closed initially', async () => {
			await renderWithPendingStatus();
			expect(screen.getByTestId('upload-contract-modal')).toHaveAttribute(
				'data-open',
				'false',
			);
		});
	});

	// ─── setIsRequestSignModal behavior ──────────────────────────────────────
	describe('setIsRequestSignModal behavior', () => {
		it('opens SignContract modal when setIsRequestSignModal(true) is called', async () => {
			await renderWithPendingStatus();
			await act(async () => {
				capturedSetIsRequestSignModal!(true);
			});
			expect(screen.getByTestId('sign-contract')).toHaveAttribute('data-open', 'true');
		});

		it('closes SignContract modal when setIsRequestSignModal(false) is called', async () => {
			await renderWithPendingStatus();
			await act(async () => {
				capturedSetIsRequestSignModal!(true);
			});
			await act(async () => {
				capturedSetIsRequestSignModal!(false);
			});
			expect(screen.getByTestId('sign-contract')).toHaveAttribute('data-open', 'false');
		});

		it('re-fetches status when SignContract modal closes via setIsRequestSignModal', async () => {
			resolveStatusWith('pending');
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() => screen.getByTestId('contract-card'));

			resolveStatusWith('completed');
			await act(async () => {
				capturedSetIsRequestSignModal!(false);
			});

			await waitFor(() => expect(getAgreementStatusAPI).toHaveBeenCalledTimes(2));
		});
	});

	// ─── setIsViewModal behavior ──────────────────────────────────────────────
	describe('setIsViewModal behavior', () => {
		it('opens DocSignModal when setIsViewModal(true) is called', async () => {
			await renderWithPendingStatus();
			await act(async () => {
				capturedSetIsViewModal!(true);
			});
			expect(screen.getByTestId('doc-sign-modal')).toHaveAttribute('data-open', 'true');
		});

		it('closes DocSignModal when setIsViewModal(false) is called', async () => {
			await renderWithPendingStatus();
			await act(async () => {
				capturedSetIsViewModal!(true);
			});
			await act(async () => {
				capturedSetIsViewModal!(false);
			});
			expect(screen.getByTestId('doc-sign-modal')).toHaveAttribute('data-open', 'false');
		});

		it('re-fetches status when DocSignModal closes via setIsViewModal', async () => {
			resolveStatusWith('pending');
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() => screen.getByTestId('contract-card'));

			resolveStatusWith('completed');
			await act(async () => {
				capturedSetIsViewModal!(false);
			});

			await waitFor(() => expect(getAgreementStatusAPI).toHaveBeenCalledTimes(2));
		});
	});

	// ─── setIsS3Link behavior ─────────────────────────────────────────────────
	describe('setIsS3Link behavior', () => {
		it('opens DocSignModal when setIsS3Link is called', async () => {
			await renderWithPendingStatus();
			await act(async () => {
				capturedSetIsS3Link!();
			});
			expect(screen.getByTestId('doc-sign-modal')).toHaveAttribute('data-open', 'true');
		});
	});

	// ─── setIsSignNow behavior ────────────────────────────────────────────────
	describe('setIsSignNow behavior', () => {
		it('passes isSignNow=true to SignContract when setIsSignNow(true) is called', async () => {
			await renderWithPendingStatus();
			await act(async () => {
				capturedSetIsSignNow!(true);
			});
			expect(screen.getByTestId('sign-contract')).toHaveAttribute('data-is-sign-now', 'true');
		});

		it('passes isSignNow=false to SignContract when setIsSignNow(false) is called', async () => {
			await renderWithPendingStatus();
			await act(async () => {
				capturedSetIsSignNow!(true);
			});
			await act(async () => {
				capturedSetIsSignNow!(false);
			});
			expect(screen.getByTestId('sign-contract')).toHaveAttribute(
				'data-is-sign-now',
				'false',
			);
		});
	});

	// ─── UploadContractModal callbacks ────────────────────────────────────────
	describe('UploadContractModal callbacks', () => {
		it('sets status to completed when onResponse fires', async () => {
			await renderWithPendingStatus();
			resolveStatusWith('completed');
			await act(async () => {
				capturedUploadModalOnResponse!();
			});
			await waitFor(() => expect(screen.getByTestId('alert-success')).toBeInTheDocument());
		});

		it('re-fetches agreement status when UploadContractModal onResponse fires', async () => {
			resolveStatusWith('pending');
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() => screen.getByTestId('contract-card'));

			resolveStatusWith('completed');
			await act(async () => {
				capturedUploadModalOnResponse!();
			});

			await waitFor(() => expect(getAgreementStatusAPI).toHaveBeenCalledTimes(2));
		});

		it('stores offlinePDF when onOfflinePDF callback fires', async () => {
			await renderWithPendingStatus();
			const pdfLink = 'https://s3.example.com/agreement.pdf';

			await act(async () => {
				capturedUploadModalOnOfflinePDF!(pdfLink);
			});

			// ContractCard should receive the updated offlinePDF
			expect(screen.getByTestId('contract-card')).toHaveAttribute(
				'data-offline-pdf',
				pdfLink,
			);
		});
	});

	// ─── setIsModalOpen behavior ──────────────────────────────────────────────
	describe('setIsModalOpen behavior', () => {
		it('opens UploadContractModal when setIsModalOpen(true) is called', async () => {
			await renderWithPendingStatus();
			await act(async () => {
				capturedSetIsModalOpen!(true);
			});
			expect(screen.getByTestId('upload-contract-modal')).toHaveAttribute(
				'data-open',
				'true',
			);
		});

		it('re-fetches status when UploadContractModal closes via setIsModalOpen(false)', async () => {
			resolveStatusWith('pending');
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() => screen.getByTestId('contract-card'));

			resolveStatusWith('completed');
			await act(async () => {
				capturedSetIsModalOpen!(false);
			});

			await waitFor(() => expect(getAgreementStatusAPI).toHaveBeenCalledTimes(2));
		});
	});

	// ─── Polling indicator ────────────────────────────────────────────────────
	describe('Polling indicator', () => {
		it('passes isPolling=false to ContractCard on initial load', async () => {
			await renderWithPendingStatus();
			expect(screen.getByTestId('contract-card')).toHaveAttribute('data-is-polling', 'false');
		});

		it('passes isPolling=false to HeaderBar on initial load', async () => {
			await renderWithPendingStatus();
			expect(screen.getByTestId('header-bar')).toHaveAttribute('data-is-polling', 'false');
		});
	});

	// ─── Error handling ───────────────────────────────────────────────────────
	describe('Error handling', () => {
		it('hides spinner when getAgreementStatusAPI rejects', async () => {
			rejectStatusApi();
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() => expect(screen.queryByTestId('spinner')).not.toBeInTheDocument());
		});

		it('renders ContractCard after status API error', async () => {
			rejectStatusApi();
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() => expect(screen.getByTestId('contract-card')).toBeInTheDocument());
		});

		it('does not show any status alert when API errors occur', async () => {
			rejectStatusApi();
			render(<ServicesAgreement brandName='Test Brand' />);
			await waitFor(() => screen.getByTestId('contract-card'));
			expect(screen.queryByTestId('alert-success')).not.toBeInTheDocument();
			expect(screen.queryByTestId('alert-warning')).not.toBeInTheDocument();
		});
	});
});
