import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/onbordingstep', () => ({
	signedUrlAPI: vi.fn(),
}));

vi.mock('@lib/api/v2/agreement', () => ({
	postOfflineAgreementAPI: vi.fn(),
}));

vi.mock('@providers/store', () => ({
	useOptionsStore: vi.fn(() => ({
		brand: { brand_id: 'brand-123' },
	})),
}));

vi.mock('@common/function/dateFormat', () => ({
	formatToFullISOWithOffset: vi.fn((val: string) => val),
}));

vi.mock('@components/extras/showNotification', () => ({
	default: vi.fn(),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Modal', () => {
	const Modal = ({ children, isOpen }: any) => (
		<div data-testid='modal' data-open={String(isOpen)}>
			{children}
		</div>
	);
	const ModalHeader = ({ children }: any) => <div data-testid='modal-header'>{children}</div>;
	const ModalTitle = ({ children }: any) => <h4 data-testid='modal-title'>{children}</h4>;
	const ModalBody = ({ children }: any) => <div data-testid='modal-body'>{children}</div>;
	const ModalFooter = ({ children }: any) => <div data-testid='modal-footer'>{children}</div>;
	return { default: Modal, ModalHeader, ModalTitle, ModalBody, ModalFooter };
});

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, isDisable, isLink, color }: any) => {
		let testId = 'remove-btn';
		if (isLink) testId = 'cancel-btn';
		else if (color === 'primary') testId = 'upload-btn';
		return (
			<button onClick={onClick} disabled={!!isDisable} data-testid={testId}>
				{children}
			</button>
		);
	},
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	default: ({ isSmall }: any) => <div data-testid={isSmall ? 'spinner-small' : 'spinner'} />,
}));

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon }: any) => <span data-testid={`icon-${icon}`} />,
}));

vi.mock('@components/bootstrap/forms/Input', () => ({
	default: ({
		id,
		name,
		type,
		onChange,
		onBlur,
		onFocus,
		value,
		placeholder,
		max,
		isTouched,
		invalidFeedback,
	}: any) => (
		<>
			<input
				data-testid={`input-${id ?? name}`}
				id={id}
				name={name ?? id}
				type={type ?? 'text'}
				onChange={onChange}
				onBlur={onBlur}
				onFocus={onFocus}
				value={value ?? ''}
				placeholder={placeholder}
				max={max}
			/>
			{isTouched && invalidFeedback && (
				<div data-testid={`error-${id ?? name}`}>{invalidFeedback}</div>
			)}
		</>
	),
}));

vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	default: ({ children }: any) => <div>{children}</div>,
}));

vi.mock('@components/bootstrap/forms/Label', () => ({
	default: ({ children }: any) => <label>{children}</label>,
}));

vi.mock('@components/bootstrap/Tooltips', () => ({
	default: ({ children }: any) => <span>{children}</span>,
}));

// ─── FileUploader mock ────────────────────────────────────────────────────────
let capturedHandleChange: ((file: File) => void) | null = null;
let capturedOnTypeError: ((err: string) => void) | null = null;
let capturedOnSizeError: (() => void) | null = null;

vi.mock('react-drag-drop-files', () => ({
	FileUploader: ({ handleChange, onTypeError, onSizeError, children }: any) => {
		capturedHandleChange = handleChange;
		capturedOnTypeError = onTypeError;
		capturedOnSizeError = onSizeError;
		return <div data-testid='file-uploader'>{children}</div>;
	},
}));

// ─── Lazy imports (after mocks) ───────────────────────────────────────────────
import UploadContractModal from '../UploadContract';
import { signedUrlAPI } from '@lib/api/onbordingstep';
import { postOfflineAgreementAPI } from '@lib/api/v2/agreement';
import showNotification from '@components/extras/showNotification';
import { useOptionsStore } from '@providers/store';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const defaultProps = {
	isOpen: true,
	setIsOpen: vi.fn(),
	onResponse: vi.fn(),
	onOfflinePDF: vi.fn(),
};

const renderUploadContract = (props: Partial<typeof defaultProps> = {}) =>
	render(<UploadContractModal {...defaultProps} {...props} />);

const mockFile = new File(['contract content'], 'contract.pdf', { type: 'application/pdf' });

const triggerFileUpload = async (file = mockFile) => {
	await act(async () => {
		capturedHandleChange!(file);
	});
};

const resolvePostOfflineAgreement = (
	pdfLink = 'uploads/brands/offline_aggrement/contract_brand-123_123.pdf',
) =>
	(postOfflineAgreementAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
		code: 200,
		data: { pdf_link: pdfLink },
	});

const fillValidForm = async () => {
	await userEvent.type(screen.getByTestId('input-name'), 'John Doe');
	await userEvent.type(screen.getByTestId('input-signedBy'), 'john@example.com');
	fireEvent.change(screen.getByTestId('input-timestamp'), {
		target: { value: '2024-01-01T10:00' },
	});
	await waitFor(() => expect(screen.getByTestId('upload-btn')).not.toBeDisabled());
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('UploadContractModal', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedHandleChange = null;
		capturedOnTypeError = null;
		capturedOnSizeError = null;
		(useOptionsStore as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
			brand: { brand_id: 'brand-123' },
		});
		(signedUrlAPI as ReturnType<typeof vi.fn>).mockResolvedValue({});
	});

	// ─── Modal visibility ─────────────────────────────────────────────────────
	describe('Modal visibility', () => {
		it('passes isOpen=true to Modal when open', () => {
			renderUploadContract({ isOpen: true });
			expect(screen.getByTestId('modal')).toHaveAttribute('data-open', 'true');
		});

		it('passes isOpen=false to Modal when closed', () => {
			renderUploadContract({ isOpen: false });
			expect(screen.getByTestId('modal')).toHaveAttribute('data-open', 'false');
		});

		it('renders "Upload Contract" as the modal title', () => {
			renderUploadContract();
			expect(screen.getByTestId('modal-title')).toHaveTextContent('Upload Contract');
		});
	});

	// ─── File uploader display ────────────────────────────────────────────────
	describe('File uploader display', () => {
		it('shows file uploader when no file is uploaded', () => {
			renderUploadContract();
			expect(screen.getByTestId('file-uploader')).toBeInTheDocument();
		});

		it('hides file uploader after a file is selected', async () => {
			renderUploadContract();
			await triggerFileUpload();
			expect(screen.queryByTestId('file-uploader')).not.toBeInTheDocument();
		});

		it('shows supported file info text below uploader', () => {
			renderUploadContract();
			expect(
				screen.getByText(/Supported file : .pdf file \| 50 MB max/i),
			).toBeInTheDocument();
		});
	});

	// ─── Uploaded file info ───────────────────────────────────────────────────
	describe('Uploaded file info', () => {
		it('shows uploaded file name after file is selected', async () => {
			renderUploadContract();
			await triggerFileUpload();
			expect(screen.getByText('contract.pdf')).toBeInTheDocument();
		});

		it('shows formatted file size after file is selected', async () => {
			renderUploadContract();
			await triggerFileUpload();
			expect(screen.getByText(/KB|MB/i)).toBeInTheDocument();
		});

		it('shows Description icon next to uploaded file', async () => {
			renderUploadContract();
			await triggerFileUpload();
			expect(screen.getAllByTestId('icon-Description').length).toBeGreaterThan(0);
		});

		it('shows Remove button when file is uploaded', async () => {
			renderUploadContract();
			await triggerFileUpload();
			expect(screen.getByText(/Remove/i)).toBeInTheDocument();
		});

		it('removes file and shows uploader again when Remove is clicked', async () => {
			renderUploadContract();
			await triggerFileUpload();
			expect(screen.queryByTestId('file-uploader')).not.toBeInTheDocument();
			await userEvent.click(screen.getByText(/Remove/i));
			expect(screen.getByTestId('file-uploader')).toBeInTheDocument();
		});
	});

	// ─── File uploader error handling ─────────────────────────────────────────
	describe('File uploader error handling', () => {
		it('shows type error message returned from FileUploader', async () => {
			renderUploadContract();
			await act(async () => {
				capturedOnTypeError!('File type is not allowed');
			});
			expect(screen.getByText('File type is not allowed')).toBeInTheDocument();
		});

		it('shows fallback "Invalid file type" when error message is empty', async () => {
			renderUploadContract();
			await act(async () => {
				capturedOnTypeError!('');
			});
			expect(screen.getByText('Invalid file type')).toBeInTheDocument();
		});

		it('shows size error when file exceeds 50 MB', async () => {
			renderUploadContract();
			await act(async () => {
				capturedOnSizeError!();
			});
			expect(screen.getByText('File size should not exceed 50 MB')).toBeInTheDocument();
		});

		it('clears file error when a valid file is subsequently selected', async () => {
			renderUploadContract();
			await act(async () => {
				capturedOnTypeError!('File type is not allowed');
			});
			expect(screen.getByText('File type is not allowed')).toBeInTheDocument();
			await triggerFileUpload();
			expect(screen.queryByText('File type is not allowed')).not.toBeInTheDocument();
		});
	});

	// ─── Form fields ──────────────────────────────────────────────────────────
	describe('Form fields', () => {
		it('renders the Name input field', () => {
			renderUploadContract();
			expect(screen.getByTestId('input-name')).toBeInTheDocument();
		});

		it('renders the Email input field', () => {
			renderUploadContract();
			expect(screen.getByTestId('input-signedBy')).toBeInTheDocument();
		});

		it('renders the Timestamp input field', () => {
			renderUploadContract();
			expect(screen.getByTestId('input-timestamp')).toBeInTheDocument();
		});

		it('Name field starts empty', () => {
			renderUploadContract();
			expect(screen.getByTestId('input-name')).toHaveValue('');
		});

		it('Email field starts empty', () => {
			renderUploadContract();
			expect(screen.getByTestId('input-signedBy')).toHaveValue('');
		});
	});

	// ─── Form validation ──────────────────────────────────────────────────────
	describe('Form validation', () => {
		it('shows name error when name is shorter than 3 characters', async () => {
			renderUploadContract();
			await userEvent.type(screen.getByTestId('input-name'), 'Jo');
			fireEvent.blur(screen.getByTestId('input-name'));
			await waitFor(() =>
				expect(screen.getByTestId('error-name')).toHaveTextContent(
					'Name must be between 3 to 50 characters.',
				),
			);
		});

		it('shows name error when name exceeds 50 characters', async () => {
			renderUploadContract();
			await userEvent.type(screen.getByTestId('input-name'), 'A'.repeat(51));
			fireEvent.blur(screen.getByTestId('input-name'));
			await waitFor(() =>
				expect(screen.getByTestId('error-name')).toHaveTextContent(
					'Name must be between 3 to 50 characters.',
				),
			);
		});

		it('shows email error for an invalid email format', async () => {
			renderUploadContract();
			await userEvent.type(screen.getByTestId('input-signedBy'), 'not-an-email');
			fireEvent.blur(screen.getByTestId('input-signedBy'));
			await waitFor(() =>
				expect(screen.getByTestId('error-signedBy')).toHaveTextContent(
					'Invalid email address',
				),
			);
		});

		it('upload button is disabled when timestamp is a future date', async () => {
			renderUploadContract();
			await triggerFileUpload();
			await userEvent.type(screen.getByTestId('input-name'), 'John Doe');
			await userEvent.type(screen.getByTestId('input-signedBy'), 'john@example.com');
			fireEvent.change(screen.getByTestId('input-timestamp'), {
				target: { value: '2099-01-01T10:00' },
			});
			await waitFor(() => expect(screen.getByTestId('upload-btn')).toBeDisabled());
		});
	});

	// ─── Upload button disabled states ────────────────────────────────────────
	describe('Upload button disabled states', () => {
		it('is disabled when no file is uploaded', () => {
			renderUploadContract();
			expect(screen.getByTestId('upload-btn')).toBeDisabled();
		});

		it('is disabled when file is uploaded but email is invalid', async () => {
			renderUploadContract();
			await triggerFileUpload();
			await userEvent.type(screen.getByTestId('input-name'), 'John Doe');
			await userEvent.type(screen.getByTestId('input-signedBy'), 'invalid-email');
			await waitFor(() => expect(screen.getByTestId('upload-btn')).toBeDisabled());
		});

		it('is enabled when file is uploaded and all form fields are valid', async () => {
			renderUploadContract();
			await triggerFileUpload();
			await fillValidForm();
			expect(screen.getByTestId('upload-btn')).not.toBeDisabled();
		});

		it('shows loading spinner in upload button while API is pending', async () => {
			(postOfflineAgreementAPI as ReturnType<typeof vi.fn>).mockReturnValue(
				new Promise(() => {}),
			);
			renderUploadContract();
			await triggerFileUpload();
			await fillValidForm();
			await userEvent.click(screen.getByTestId('upload-btn'));
			await waitFor(() => expect(screen.getByTestId('spinner-small')).toBeInTheDocument());
		});
	});

	// ─── signedUrlAPI on file selection ──────────────────────────────────────
	describe('signedUrlAPI on file selection', () => {
		it('calls signedUrlAPI when a file is selected', async () => {
			renderUploadContract();
			await triggerFileUpload();
			await waitFor(() => expect(signedUrlAPI).toHaveBeenCalledTimes(1));
		});

		it('calls signedUrlAPI with the correct upload path containing brand_id', async () => {
			renderUploadContract();
			await triggerFileUpload();
			await waitFor(() =>
				expect(signedUrlAPI).toHaveBeenCalledWith(
					expect.stringContaining('uploads/brands/offline_aggrement/'),
					mockFile,
					expect.stringContaining('brand-123'),
				),
			);
		});
	});

	// ─── Form submission — success ────────────────────────────────────────────
	describe('Form submission — success', () => {
		it('calls postOfflineAgreementAPI with signer_name and signer_email', async () => {
			resolvePostOfflineAgreement();
			renderUploadContract();
			await triggerFileUpload();
			await fillValidForm();
			await userEvent.click(screen.getByTestId('upload-btn'));
			await waitFor(() =>
				expect(postOfflineAgreementAPI).toHaveBeenCalledWith(
					expect.objectContaining({
						signer_name: 'John Doe',
						signer_email: 'john@example.com',
					}),
				),
			);
		});

		it('calls postOfflineAgreementAPI with pdf_link derived from the uploaded file name', async () => {
			resolvePostOfflineAgreement();
			renderUploadContract();
			await triggerFileUpload();
			await fillValidForm();
			await userEvent.click(screen.getByTestId('upload-btn'));
			await waitFor(() =>
				expect(postOfflineAgreementAPI).toHaveBeenCalledWith(
					expect.objectContaining({
						pdf_link: expect.stringContaining('contract'),
					}),
				),
			);
		});

		it('calls postOfflineAgreementAPI with the signed_at timestamp', async () => {
			resolvePostOfflineAgreement();
			renderUploadContract();
			await triggerFileUpload();
			await fillValidForm();
			await userEvent.click(screen.getByTestId('upload-btn'));
			await waitFor(() =>
				expect(postOfflineAgreementAPI).toHaveBeenCalledWith(
					expect.objectContaining({
						signed_at: '2024-01-01T10:00',
					}),
				),
			);
		});

		it('calls onResponse after successful submission', async () => {
			const onResponse = vi.fn();
			resolvePostOfflineAgreement();
			renderUploadContract({ onResponse });
			await triggerFileUpload();
			await fillValidForm();
			await userEvent.click(screen.getByTestId('upload-btn'));
			await waitFor(() => expect(onResponse).toHaveBeenCalledTimes(1));
		});

		it('calls onOfflinePDF with the pdf_link from API response', async () => {
			const onOfflinePDF = vi.fn();
			const pdfLink = 'uploads/brands/offline_aggrement/contract_brand-123_456.pdf';
			resolvePostOfflineAgreement(pdfLink);
			renderUploadContract({ onOfflinePDF });
			await triggerFileUpload();
			await fillValidForm();
			await userEvent.click(screen.getByTestId('upload-btn'));
			await waitFor(() => expect(onOfflinePDF).toHaveBeenCalledWith(pdfLink));
		});

		it('calls setIsOpen(false) after successful submission', async () => {
			const setIsOpen = vi.fn();
			resolvePostOfflineAgreement();
			renderUploadContract({ setIsOpen });
			await triggerFileUpload();
			await fillValidForm();
			await userEvent.click(screen.getByTestId('upload-btn'));
			await waitFor(() => expect(setIsOpen).toHaveBeenCalledWith(false));
		});

		it('calls showNotification after successful submission', async () => {
			resolvePostOfflineAgreement();
			renderUploadContract();
			await triggerFileUpload();
			await fillValidForm();
			await userEvent.click(screen.getByTestId('upload-btn'));
			await waitFor(() => expect(showNotification).toHaveBeenCalledTimes(1));
		});

		it('resets form and shows file uploader again after successful submission', async () => {
			resolvePostOfflineAgreement();
			renderUploadContract();
			await triggerFileUpload();
			await fillValidForm();
			await userEvent.click(screen.getByTestId('upload-btn'));
			await waitFor(() => {
				expect(screen.getByTestId('input-name')).toHaveValue('');
				expect(screen.getByTestId('input-signedBy')).toHaveValue('');
				expect(screen.getByTestId('file-uploader')).toBeInTheDocument();
			});
		});
	});

	// ─── Form submission — API error ──────────────────────────────────────────
	describe('Form submission — API error', () => {
		it('does not call onResponse when API call fails', async () => {
			const onResponse = vi.fn();
			(postOfflineAgreementAPI as ReturnType<typeof vi.fn>).mockRejectedValue(
				new Error('Network error'),
			);
			renderUploadContract({ onResponse });
			await triggerFileUpload();
			await fillValidForm();
			await userEvent.click(screen.getByTestId('upload-btn'));
			await waitFor(() => expect(postOfflineAgreementAPI).toHaveBeenCalled());
			expect(onResponse).not.toHaveBeenCalled();
		});

		it('does not call setIsOpen when API call fails', async () => {
			const setIsOpen = vi.fn();
			(postOfflineAgreementAPI as ReturnType<typeof vi.fn>).mockRejectedValue(
				new Error('Network error'),
			);
			renderUploadContract({ setIsOpen });
			await triggerFileUpload();
			await fillValidForm();
			await userEvent.click(screen.getByTestId('upload-btn'));
			await waitFor(() => expect(postOfflineAgreementAPI).toHaveBeenCalled());
			expect(setIsOpen).not.toHaveBeenCalled();
		});

		it('re-enables upload button after API error', async () => {
			(postOfflineAgreementAPI as ReturnType<typeof vi.fn>).mockRejectedValue(
				new Error('Network error'),
			);
			renderUploadContract();
			await triggerFileUpload();
			await fillValidForm();
			await userEvent.click(screen.getByTestId('upload-btn'));
			await waitFor(() => expect(screen.getByTestId('upload-btn')).not.toBeDisabled());
		});
	});

	// ─── Cancel button ────────────────────────────────────────────────────────
	describe('Cancel button', () => {
		it('calls setIsOpen(false) when Cancel is clicked', async () => {
			const setIsOpen = vi.fn();
			renderUploadContract({ setIsOpen });
			await userEvent.click(screen.getByTestId('cancel-btn'));
			expect(setIsOpen).toHaveBeenCalledWith(false);
		});

		it('resets uploaded file and shows file uploader when Cancel is clicked', async () => {
			renderUploadContract();
			await triggerFileUpload();
			expect(screen.queryByTestId('file-uploader')).not.toBeInTheDocument();
			await userEvent.click(screen.getByTestId('cancel-btn'));
			expect(screen.getByTestId('file-uploader')).toBeInTheDocument();
		});

		it('resets form fields when Cancel is clicked', async () => {
			renderUploadContract();
			await userEvent.type(screen.getByTestId('input-name'), 'John Doe');
			await userEvent.click(screen.getByTestId('cancel-btn'));
			await waitFor(() => expect(screen.getByTestId('input-name')).toHaveValue(''));
		});
	});
});
