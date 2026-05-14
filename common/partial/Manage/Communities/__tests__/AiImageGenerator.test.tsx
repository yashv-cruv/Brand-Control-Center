import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import AiImageGenerator from '../AiImageGenerator';

// ─── Axios middleware mock ────────────────────────────────────────────────────
vi.mock('@lib/axios-middleware', () => ({
	__esModule: true,
	default: {
		get: vi.fn(),
	},
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Modal', () => ({
	__esModule: true,
	default: ({
		children,
		isOpen,
	}: {
		children: React.ReactNode;
		isOpen: boolean;
		setIsOpen?: (v: boolean) => void;
	}) => (isOpen ? <div data-testid='modal'>{children}</div> : null),
	ModalBody: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='modal-body'>{children}</div>
	),
	ModalFooter: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='modal-footer'>{children}</div>
	),
	ModalHeader: ({ children }: { children: React.ReactNode }) => (
		<div data-testid='modal-header'>{children}</div>
	),
	ModalTitle: ({ children, id }: { children: React.ReactNode; id?: string }) => (
		<h4 data-testid='modal-title'>{children}</h4>
	),
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isDisable,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
		color?: string;
		isLink?: boolean;
	}) => {
		const label = Array.isArray(children)
			? ((children.find((c) => typeof c === 'string') as string | undefined)?.trim() ??
				'default')
			: typeof children === 'string'
				? children.trim()
				: 'default';
		return (
			<button data-testid={`button-${label}`} disabled={isDisable} onClick={onClick}>
				{children}
			</button>
		);
	},
}));

vi.mock('@components/bootstrap/forms/Textarea', () => ({
	__esModule: true,
	default: (
		props: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { className?: string },
	) => <textarea data-testid='prompt-textarea' {...props} />,
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon, size, color }: { icon: string; size?: string; color?: string }) => (
		<span data-testid={`icon-${icon}`} />
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: ({
		color,
		inButton,
		isSmall,
		className,
	}: {
		color?: string;
		inButton?: boolean;
		isSmall?: boolean;
		className?: string;
	}) => <span data-testid='spinner' />,
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import api from '@lib/axios-middleware';

const mockApiGet = (api as any).get as ReturnType<typeof vi.fn>;

const makeBlob = () => new Blob(['fake-image-data'], { type: 'image/png' });

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('AiImageGenerator', () => {
	const defaultProps = {
		height: 512,
		width: 512,
		onImageGenerated: vi.fn(),
		btnId: 'test-ai-btn',
	};

	beforeEach(() => {
		vi.clearAllMocks();
	});

	// ─── AI trigger button ────────────────────────────────────────────────────
	describe('AI trigger button', () => {
		it('renders AI trigger button when not disabled', () => {
			render(<AiImageGenerator {...defaultProps} />);
			expect(screen.getByRole('button', { name: 'test-ai-btn' })).toBeInTheDocument();
		});

		it('does not render AI trigger button when isDisabled=true', () => {
			render(<AiImageGenerator {...defaultProps} isDisabled={true} />);
			expect(screen.queryByRole('button', { name: 'test-ai-btn' })).not.toBeInTheDocument();
		});

		it('renders AutoFixHigh icon in trigger button', () => {
			render(<AiImageGenerator {...defaultProps} />);
			expect(screen.getByTestId('icon-AutoFixHigh')).toBeInTheDocument();
		});
	});

	// ─── Modal open / close ───────────────────────────────────────────────────
	describe('Modal open/close', () => {
		it('modal is not visible on initial render', () => {
			render(<AiImageGenerator {...defaultProps} />);
			expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
		});

		it('opens modal when trigger button is clicked', () => {
			render(<AiImageGenerator {...defaultProps} />);
			fireEvent.click(screen.getByRole('button', { name: 'test-ai-btn' }));
			expect(screen.getByTestId('modal')).toBeInTheDocument();
		});

		it('shows "Generate AI Image" title in modal', () => {
			render(<AiImageGenerator {...defaultProps} />);
			fireEvent.click(screen.getByRole('button', { name: 'test-ai-btn' }));
			expect(screen.getByTestId('modal-title').textContent).toBe('Generate AI Image');
		});

		it('closes modal when Cancel is clicked', async () => {
			render(<AiImageGenerator {...defaultProps} />);
			fireEvent.click(screen.getByRole('button', { name: 'test-ai-btn' }));
			expect(screen.getByTestId('modal')).toBeInTheDocument();

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Cancel'));
			});

			expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
		});

		it('resets prompt after Cancel', async () => {
			render(<AiImageGenerator {...defaultProps} />);
			fireEvent.click(screen.getByRole('button', { name: 'test-ai-btn' }));

			fireEvent.change(screen.getByTestId('prompt-textarea'), {
				target: { value: 'A beautiful sunset' },
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Cancel'));
			});

			// Re-open modal to verify reset
			fireEvent.click(screen.getByRole('button', { name: 'test-ai-btn' }));
			expect((screen.getByTestId('prompt-textarea') as HTMLTextAreaElement).value).toBe('');
		});
	});

	// ─── Prompt input ─────────────────────────────────────────────────────────
	describe('Prompt input', () => {
		it('renders prompt textarea', () => {
			render(<AiImageGenerator {...defaultProps} />);
			fireEvent.click(screen.getByRole('button', { name: 'test-ai-btn' }));
			expect(screen.getByTestId('prompt-textarea')).toBeInTheDocument();
		});

		it('updates prompt value when typing', () => {
			render(<AiImageGenerator {...defaultProps} />);
			fireEvent.click(screen.getByRole('button', { name: 'test-ai-btn' }));

			fireEvent.change(screen.getByTestId('prompt-textarea'), {
				target: { value: 'A robot painting' },
			});

			expect((screen.getByTestId('prompt-textarea') as HTMLTextAreaElement).value).toBe(
				'A robot painting',
			);
		});
	});

	// ─── Generate button state ────────────────────────────────────────────────
	describe('Generate button state', () => {
		it('Generate button is disabled when prompt is empty', () => {
			render(<AiImageGenerator {...defaultProps} />);
			fireEvent.click(screen.getByRole('button', { name: 'test-ai-btn' }));
			expect(screen.getByTestId('button-Generate')).toBeDisabled();
		});

		it('Generate button is disabled when prompt is only whitespace', () => {
			render(<AiImageGenerator {...defaultProps} />);
			fireEvent.click(screen.getByRole('button', { name: 'test-ai-btn' }));
			fireEvent.change(screen.getByTestId('prompt-textarea'), {
				target: { value: '   ' },
			});
			expect(screen.getByTestId('button-Generate')).toBeDisabled();
		});

		it('Generate button is enabled when prompt has content', () => {
			render(<AiImageGenerator {...defaultProps} />);
			fireEvent.click(screen.getByRole('button', { name: 'test-ai-btn' }));
			fireEvent.change(screen.getByTestId('prompt-textarea'), {
				target: { value: 'A sunset scene' },
			});
			expect(screen.getByTestId('button-Generate')).not.toBeDisabled();
		});
	});

	// ─── Accept button state ──────────────────────────────────────────────────
	describe('Accept button state', () => {
		it('Accept button is disabled when no image has been generated', () => {
			render(<AiImageGenerator {...defaultProps} />);
			fireEvent.click(screen.getByRole('button', { name: 'test-ai-btn' }));
			expect(screen.getByTestId('button-Accept')).toBeDisabled();
		});
	});

	// ─── Image generation ─────────────────────────────────────────────────────
	describe('Image generation', () => {
		it('calls API with correct params when Generate is clicked', async () => {
			mockApiGet.mockResolvedValue({ data: makeBlob() });

			render(<AiImageGenerator {...defaultProps} height={256} width={384} />);
			fireEvent.click(screen.getByRole('button', { name: 'test-ai-btn' }));
			fireEvent.change(screen.getByTestId('prompt-textarea'), {
				target: { value: 'Mountain landscape' },
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Generate'));
			});

			expect(mockApiGet).toHaveBeenCalledWith(
				'/ds/ds-backend/genai/generate-image',
				expect.objectContaining({
					params: expect.objectContaining({
						prompt: 'Mountain landscape',
						height: 256,
						width: 384,
						num_inference_steps: 20,
					}),
					responseType: 'blob',
					timeout: 60000,
				}),
			);
		});

		it('shows "Generate Again" label after successful generation', async () => {
			mockApiGet.mockResolvedValue({ data: makeBlob() });

			render(<AiImageGenerator {...defaultProps} />);
			fireEvent.click(screen.getByRole('button', { name: 'test-ai-btn' }));
			fireEvent.change(screen.getByTestId('prompt-textarea'), {
				target: { value: 'A sunset' },
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Generate'));
			});

			await waitFor(() => {
				expect(screen.getByText('Generate Again')).toBeInTheDocument();
			});
		});

		it('enables Accept button after successful generation', async () => {
			mockApiGet.mockResolvedValue({ data: makeBlob() });

			render(<AiImageGenerator {...defaultProps} />);
			fireEvent.click(screen.getByRole('button', { name: 'test-ai-btn' }));
			fireEvent.change(screen.getByTestId('prompt-textarea'), {
				target: { value: 'A sunset' },
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Generate'));
			});

			await waitFor(() => {
				expect(screen.getByTestId('button-Accept')).not.toBeDisabled();
			});
		});
	});

	// ─── Accept image ─────────────────────────────────────────────────────────
	describe('Accept image', () => {
		const setupWithGeneratedImage = async () => {
			mockApiGet.mockResolvedValue({ data: makeBlob() });
			const mockOnImageGenerated = vi.fn().mockResolvedValue(undefined);

			render(<AiImageGenerator {...defaultProps} onImageGenerated={mockOnImageGenerated} />);
			fireEvent.click(screen.getByRole('button', { name: 'test-ai-btn' }));
			fireEvent.change(screen.getByTestId('prompt-textarea'), {
				target: { value: 'Test prompt' },
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Generate'));
			});

			await waitFor(() => screen.getByTestId('button-Accept'));
			return mockOnImageGenerated;
		};

		it('calls onImageGenerated with generated file when Accept is clicked', async () => {
			const mockOnImageGenerated = await setupWithGeneratedImage();

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Accept'));
			});

			await waitFor(() => {
				expect(mockOnImageGenerated).toHaveBeenCalledWith(expect.any(File));
			});
		});

		it('closes modal after Accept', async () => {
			await setupWithGeneratedImage();

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Accept'));
			});

			await waitFor(() => {
				expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
			});
		});
	});
});
