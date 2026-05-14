import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/onbordingstep', () => ({
	agreementAPI: vi.fn(),
}));

vi.mock('@providers/store', () => ({
	useOptionsStore: vi.fn(() => ({
		user: { email: 'test@example.com' },
	})),
}));

vi.mock('@components/extras/showNotification', () => ({
	default: vi.fn(),
}));

vi.mock('../../../../../../public/locales/errors', () => ({
	errorMessages: {
		'1013': 'Agreement is already sent to your mail please check that',
		'1015': 'Agreement is already sent to your mail please check that',
	},
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/OffCanvas', () => {
	const OffCanvas = ({ children, isOpen }: any) => (
		<div data-testid='offcanvas' data-open={String(isOpen)}>
			{children}
		</div>
	);
	const OffCanvasHeader = ({ children }: any) => (
		<div data-testid='offcanvas-header'>{children}</div>
	);
	const OffCanvasTitle = ({ children }: any) => <h5 data-testid='offcanvas-title'>{children}</h5>;
	const OffCanvasBody = ({ children }: any) => <div data-testid='offcanvas-body'>{children}</div>;
	return { default: OffCanvas, OffCanvasHeader, OffCanvasTitle, OffCanvasBody };
});

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, isDisable, type, isOutline }: any) => (
		<button
			onClick={onClick}
			disabled={!!isDisable}
			data-testid={type === 'submit' ? 'submit-btn' : 'cancel-btn'}
			type={type ?? 'button'}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	default: ({ isSmall }: any) => <div data-testid={isSmall ? 'spinner-small' : 'spinner'} />,
}));

vi.mock('@components/bootstrap/Alert', () => ({
	default: ({ children }: any) => <div data-testid='form-alert'>{children}</div>,
}));

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon }: any) => <span data-testid={`icon-${icon}`} />,
}));

// ─── Child component mocks ────────────────────────────────────────────────────
vi.mock('../PrimaryContactField', async () => {
	const { useField } = await import('formik');
	return {
		default: ({ index, isSignNow }: any) => {
			const [nameField] = useField(`msa[${index}].signerName`);
			const [emailField] = useField(`msa[${index}].signerEmail`);
			return (
				<div data-testid='primary-contact-field'>
					<input
						data-testid='signer-name'
						data-is-sign-now={String(isSignNow)}
						{...nameField}
					/>
					<input data-testid='signer-email' {...emailField} />
				</div>
			);
		},
	};
});

vi.mock('../legalTeamCC', () => ({
	default: ({ index }: any) => <div data-testid='legal-team-form' data-index={index} />,
}));

vi.mock('../legalNotificationCC', () => ({
	default: ({ index }: any) => <div data-testid='legal-notification-form' data-index={index} />,
}));

// ─── Lazy imports (after mocks) ───────────────────────────────────────────────
import SignContract from '../index';
import { agreementAPI } from '@lib/api/onbordingstep';
import showNotification from '@components/extras/showNotification';
import { useOptionsStore } from '@providers/store';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const defaultProps = {
	isOpen: true,
	setIsOpen: vi.fn(),
	setDocURL: vi.fn(),
	onResponse: vi.fn(),
	isSignNow: false,
	status: '',
	docURL: '',
};

const renderSignContract = (props: Partial<typeof defaultProps> & { params?: string } = {}) =>
	render(<SignContract {...defaultProps} {...props} />);

const resolveAgreementApiWith = (url = 'https://sign.example.com') =>
	(agreementAPI as ReturnType<typeof vi.fn>).mockResolvedValue({ data: { url } });

const rejectAgreementApi = (code: string) =>
	(agreementAPI as ReturnType<typeof vi.fn>).mockRejectedValue({
		response: { data: { code } },
	});

const fillAndSubmitForm = async (name = 'John Doe', email = 'john@example.com') => {
	await userEvent.type(screen.getByTestId('signer-name'), name);
	await userEvent.type(screen.getByTestId('signer-email'), email);
	await waitFor(() => expect(screen.getByTestId('submit-btn')).not.toBeDisabled());
	await userEvent.click(screen.getByTestId('submit-btn'));
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('SignContract', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		(useOptionsStore as ReturnType<typeof vi.fn>).mockReturnValue({
			user: { email: 'test@example.com' },
		});
	});

	// ─── OffCanvas state ──────────────────────────────────────────────────────
	describe('OffCanvas state', () => {
		it('passes isOpen=true to OffCanvas when open', () => {
			renderSignContract({ isOpen: true });
			expect(screen.getByTestId('offcanvas')).toHaveAttribute('data-open', 'true');
		});

		it('passes isOpen=false to OffCanvas when closed', () => {
			renderSignContract({ isOpen: false });
			expect(screen.getByTestId('offcanvas')).toHaveAttribute('data-open', 'false');
		});
	});

	// ─── Title rendering ──────────────────────────────────────────────────────
	describe('Title rendering', () => {
		it('renders "Sign Now" title when isSignNow is true', () => {
			renderSignContract({ isSignNow: true });
			expect(screen.getByTestId('offcanvas-title')).toHaveTextContent('Sign Now');
		});

		it('renders "Request to Sign" title when isSignNow is false', () => {
			renderSignContract({ isSignNow: false });
			expect(screen.getByTestId('offcanvas-title')).toHaveTextContent('Request to Sign');
		});
	});

	// ─── Form view (status = '') ──────────────────────────────────────────────
	describe('Form view (status = "")', () => {
		it('renders PrimaryContactField when status is empty', () => {
			renderSignContract({ status: '' });
			expect(screen.getByTestId('primary-contact-field')).toBeInTheDocument();
		});

		it('does not render iframe when status is empty', () => {
			renderSignContract({ status: '' });
			expect(document.querySelector('iframe')).not.toBeInTheDocument();
		});

		it('passes isSignNow to PrimaryContactField', () => {
			renderSignContract({ isSignNow: true, status: '' });
			expect(screen.getByTestId('signer-name')).toHaveAttribute('data-is-sign-now', 'true');
		});

		it('signerEmail starts empty when isSignNow is false', () => {
			renderSignContract({ isSignNow: false, status: '' });
			expect(screen.getByTestId('signer-email')).toHaveValue('');
		});

		it('prefills signerEmail with user email when isSignNow is true', () => {
			renderSignContract({ isSignNow: true, status: '' });
			expect(screen.getByTestId('signer-email')).toHaveValue('test@example.com');
		});
	});

	// ─── Request to Sign mode (isSignNow = false) ─────────────────────────────
	describe('Request to Sign mode (isSignNow = false)', () => {
		it('renders LegalTeamFormArray when isSignNow is false', () => {
			renderSignContract({ isSignNow: false, status: '' });
			expect(screen.getByTestId('legal-team-form')).toBeInTheDocument();
		});

		it('renders LegalNotificationFormArray when isSignNow is false', () => {
			renderSignContract({ isSignNow: false, status: '' });
			expect(screen.getByTestId('legal-notification-form')).toBeInTheDocument();
		});

		it('renders info alert note when isSignNow is false', () => {
			renderSignContract({ isSignNow: false, status: '' });
			expect(screen.getByTestId('form-alert')).toBeInTheDocument();
		});
	});

	// ─── Sign Now mode (isSignNow = true) ─────────────────────────────────────
	describe('Sign Now mode (isSignNow = true)', () => {
		it('hides LegalTeamFormArray when isSignNow is true', () => {
			renderSignContract({ isSignNow: true, status: '' });
			expect(screen.queryByTestId('legal-team-form')).not.toBeInTheDocument();
		});

		it('hides LegalNotificationFormArray when isSignNow is true', () => {
			renderSignContract({ isSignNow: true, status: '' });
			expect(screen.queryByTestId('legal-notification-form')).not.toBeInTheDocument();
		});

		it('hides info alert note when isSignNow is true', () => {
			renderSignContract({ isSignNow: true, status: '' });
			expect(screen.queryByTestId('form-alert')).not.toBeInTheDocument();
		});
	});

	// ─── Submit button disabled states ────────────────────────────────────────
	describe('Submit button disabled states', () => {
		it('is disabled initially when both fields are empty', () => {
			renderSignContract({ status: '' });
			expect(screen.getByTestId('submit-btn')).toBeDisabled();
		});

		it('is disabled when signerName is empty even if signerEmail has a value', async () => {
			renderSignContract({ status: '' });
			await userEvent.type(screen.getByTestId('signer-email'), 'john@example.com');
			await waitFor(() =>
				expect(screen.getByTestId('signer-email')).toHaveValue('john@example.com'),
			);
			expect(screen.getByTestId('submit-btn')).toBeDisabled();
		});

		it('is disabled when signerEmail is empty even if signerName has a value', async () => {
			renderSignContract({ status: '' });
			await userEvent.type(screen.getByTestId('signer-name'), 'John Doe');
			await waitFor(() => expect(screen.getByTestId('signer-name')).toHaveValue('John Doe'));
			expect(screen.getByTestId('submit-btn')).toBeDisabled();
		});

		it('is enabled when both fields are filled with valid values', async () => {
			renderSignContract({ status: '' });
			await userEvent.type(screen.getByTestId('signer-name'), 'John Doe');
			await userEvent.type(screen.getByTestId('signer-email'), 'john@example.com');
			await waitFor(() => expect(screen.getByTestId('submit-btn')).not.toBeDisabled());
		});

		it('is disabled while API request is pending', async () => {
			(agreementAPI as ReturnType<typeof vi.fn>).mockReturnValue(new Promise(() => {}));
			renderSignContract({ status: '' });
			await userEvent.type(screen.getByTestId('signer-name'), 'John Doe');
			await userEvent.type(screen.getByTestId('signer-email'), 'john@example.com');
			await waitFor(() => expect(screen.getByTestId('submit-btn')).not.toBeDisabled());
			await userEvent.click(screen.getByTestId('submit-btn'));
			await waitFor(() => expect(screen.getByTestId('submit-btn')).toBeDisabled());
		});

		it('shows loading spinner in submit button while API is pending', async () => {
			(agreementAPI as ReturnType<typeof vi.fn>).mockReturnValue(new Promise(() => {}));
			renderSignContract({ status: '' });
			await userEvent.type(screen.getByTestId('signer-name'), 'John Doe');
			await userEvent.type(screen.getByTestId('signer-email'), 'john@example.com');
			await waitFor(() => expect(screen.getByTestId('submit-btn')).not.toBeDisabled());
			await userEvent.click(screen.getByTestId('submit-btn'));
			await waitFor(() => expect(screen.getByTestId('spinner-small')).toBeInTheDocument());
		});
	});

	// ─── Form submission — success ────────────────────────────────────────────
	describe('Form submission — success', () => {
		it('calls agreementAPI with signer_name and signer_email', async () => {
			resolveAgreementApiWith();
			renderSignContract({ status: '' });
			await fillAndSubmitForm('John Doe', 'john@example.com');
			await waitFor(() =>
				expect(agreementAPI).toHaveBeenCalledWith(
					expect.objectContaining({
						signer_name: 'John Doe',
						signer_email: 'john@example.com',
					}),
				),
			);
		});

		it('calls agreementAPI with return_url from env', async () => {
			resolveAgreementApiWith();
			renderSignContract({ status: '' });
			await fillAndSubmitForm();
			await waitFor(() =>
				expect(agreementAPI).toHaveBeenCalledWith(
					expect.objectContaining({
						return_url: process.env.NEXT_PUBLIC_DOC_SIGN_RETURN_URL,
					}),
				),
			);
		});

		it('includes agreement_type in payload when params is rmn_term_sheet', async () => {
			resolveAgreementApiWith();
			renderSignContract({ status: '', params: 'rmn_term_sheet' });
			await fillAndSubmitForm();
			await waitFor(() =>
				expect(agreementAPI).toHaveBeenCalledWith(
					expect.objectContaining({ agreement_type: 'rmn_term_sheet' }),
				),
			);
		});

		it('omits agreement_type from payload when params is not rmn_term_sheet', async () => {
			resolveAgreementApiWith();
			renderSignContract({ status: '', params: 'other' });
			await fillAndSubmitForm();
			await waitFor(() => expect(agreementAPI).toHaveBeenCalled());
			const callArg = (agreementAPI as ReturnType<typeof vi.fn>).mock.calls[0][0];
			expect(callArg).not.toHaveProperty('agreement_type');
		});

		it('calls setDocURL with the URL from API response', async () => {
			const setDocURL = vi.fn();
			resolveAgreementApiWith('https://docusign.example.com/sign');
			renderSignContract({ status: '', setDocURL });
			await fillAndSubmitForm();
			await waitFor(() =>
				expect(setDocURL).toHaveBeenCalledWith('https://docusign.example.com/sign'),
			);
		});

		it('calls onResponse after successful API call', async () => {
			const onResponse = vi.fn();
			resolveAgreementApiWith();
			renderSignContract({ status: '', onResponse });
			await fillAndSubmitForm();
			await waitFor(() => expect(onResponse).toHaveBeenCalledTimes(1));
		});

		it('calls setIsOpen(false) on success when isSignNow is false', async () => {
			const setIsOpen = vi.fn();
			resolveAgreementApiWith();
			renderSignContract({ status: '', isSignNow: false, setIsOpen });
			await fillAndSubmitForm();
			await waitFor(() => expect(setIsOpen).toHaveBeenCalledWith(false));
		});

		it('does not call setIsOpen(false) on success when isSignNow is true', async () => {
			const setIsOpen = vi.fn();
			resolveAgreementApiWith();
			renderSignContract({ status: '', isSignNow: true, setIsOpen });
			await userEvent.type(screen.getByTestId('signer-name'), 'John Doe');
			await waitFor(() => expect(screen.getByTestId('submit-btn')).not.toBeDisabled());
			await userEvent.click(screen.getByTestId('submit-btn'));
			await waitFor(() => expect(agreementAPI).toHaveBeenCalled());
			expect(setIsOpen).not.toHaveBeenCalledWith(false);
		});

		it('calls showNotification on success', async () => {
			resolveAgreementApiWith();
			renderSignContract({ status: '' });
			await fillAndSubmitForm();
			await waitFor(() => expect(showNotification).toHaveBeenCalledTimes(1));
		});
	});

	// ─── Form submission — error handling ─────────────────────────────────────
	describe('Form submission — error handling', () => {
		it('shows notification for error code 1011 using message 1013', async () => {
			rejectAgreementApi('1011');
			renderSignContract({ status: '' });
			await fillAndSubmitForm();
			await waitFor(() =>
				expect(showNotification).toHaveBeenCalledWith(
					'Oops, something went wrong!',
					'Agreement is already sent to your mail please check that',
				),
			);
		});

		it('shows notification for error code 1015', async () => {
			rejectAgreementApi('1015');
			renderSignContract({ status: '' });
			await fillAndSubmitForm();
			await waitFor(() =>
				expect(showNotification).toHaveBeenCalledWith(
					'Oops, something went wrong!',
					'Agreement is already sent to your mail please check that',
				),
			);
		});

		it('does not call setIsOpen on API error', async () => {
			const setIsOpen = vi.fn();
			rejectAgreementApi('1011');
			renderSignContract({ status: '', setIsOpen });
			await fillAndSubmitForm();
			await waitFor(() => expect(agreementAPI).toHaveBeenCalled());
			await waitFor(() => expect(showNotification).toHaveBeenCalled());
			expect(setIsOpen).not.toHaveBeenCalled();
		});

		it('does not call onResponse on API error', async () => {
			const onResponse = vi.fn();
			rejectAgreementApi('1011');
			renderSignContract({ status: '', onResponse });
			await fillAndSubmitForm();
			await waitFor(() => expect(showNotification).toHaveBeenCalled());
			expect(onResponse).not.toHaveBeenCalled();
		});

		it('re-enables submit button after API error', async () => {
			rejectAgreementApi('1015');
			renderSignContract({ status: '' });
			await fillAndSubmitForm();
			await waitFor(() => expect(screen.getByTestId('submit-btn')).not.toBeDisabled());
		});
	});

	// ─── Cancel button (form view) ────────────────────────────────────────────
	describe('Cancel button (form view)', () => {
		it('calls setIsOpen(false) when Cancel is clicked', async () => {
			const setIsOpen = vi.fn();
			renderSignContract({ status: '', setIsOpen });
			await userEvent.click(screen.getByTestId('cancel-btn'));
			expect(setIsOpen).toHaveBeenCalledWith(false);
		});
	});

	// ─── Iframe view (status !== '') ──────────────────────────────────────────
	describe('Iframe view (status !== "")', () => {
		it('renders iframe when status is non-empty', () => {
			renderSignContract({ status: 'pending', docURL: 'https://sign.example.com' });
			expect(document.querySelector('iframe')).toBeInTheDocument();
		});

		it('sets iframe src to docURL', () => {
			renderSignContract({ status: 'pending', docURL: 'https://sign.example.com' });
			expect(document.querySelector('iframe')).toHaveAttribute(
				'src',
				'https://sign.example.com',
			);
		});

		it('does not render form when status is non-empty', () => {
			renderSignContract({ status: 'pending', docURL: 'https://sign.example.com' });
			expect(screen.queryByTestId('primary-contact-field')).not.toBeInTheDocument();
			expect(screen.queryByTestId('submit-btn')).not.toBeInTheDocument();
		});

		it('shows spinner while iframe is loading', () => {
			renderSignContract({ status: 'pending', docURL: 'https://sign.example.com' });
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('hides spinner after iframe fires onLoad', async () => {
			renderSignContract({ status: 'pending', docURL: 'https://sign.example.com' });
			const iframe = document.querySelector('iframe')!;
			await act(async () => {
				fireEvent.load(iframe);
			});
			expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
		});

		it('resets iframeLoaded when isOpen changes', async () => {
			const { rerender } = renderSignContract({
				status: 'pending',
				docURL: 'https://sign.example.com',
			});
			const iframe = document.querySelector('iframe')!;
			await act(async () => {
				fireEvent.load(iframe);
			});
			expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();

			rerender(
				<SignContract
					{...defaultProps}
					status='pending'
					docURL='https://sign.example.com'
					isOpen={false}
				/>,
			);
			rerender(
				<SignContract
					{...defaultProps}
					status='pending'
					docURL='https://sign.example.com'
					isOpen={true}
				/>,
			);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});
	});

	// ─── Cancel button (iframe view) ──────────────────────────────────────────
	describe('Cancel button (iframe view)', () => {
		it('calls onResponse when Cancel is clicked in iframe view', async () => {
			const onResponse = vi.fn();
			renderSignContract({
				status: 'pending',
				docURL: 'https://sign.example.com',
				onResponse,
			});
			await userEvent.click(screen.getByTestId('cancel-btn'));
			expect(onResponse).toHaveBeenCalledTimes(1);
		});

		it('calls setIsOpen(false) when Cancel is clicked in iframe view', async () => {
			const setIsOpen = vi.fn();
			renderSignContract({
				status: 'pending',
				docURL: 'https://sign.example.com',
				setIsOpen,
			});
			await userEvent.click(screen.getByTestId('cancel-btn'));
			expect(setIsOpen).toHaveBeenCalledWith(false);
		});
	});

	// ─── Window message listener ──────────────────────────────────────────────
	describe('Window message listener', () => {
		it('calls setIsOpen(false) when window receives "DOC Screen" message', () => {
			const setIsOpen = vi.fn();
			renderSignContract({ setIsOpen });
			act(() => {
				window.dispatchEvent(new MessageEvent('message', { data: 'DOC Screen' }));
			});
			expect(setIsOpen).toHaveBeenCalledWith(false);
		});

		it('does not call setIsOpen for unrelated window messages', () => {
			const setIsOpen = vi.fn();
			renderSignContract({ setIsOpen });
			act(() => {
				window.dispatchEvent(new MessageEvent('message', { data: 'OTHER Message' }));
			});
			expect(setIsOpen).not.toHaveBeenCalled();
		});
	});
});
