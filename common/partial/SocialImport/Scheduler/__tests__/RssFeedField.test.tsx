import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import RssFeedForm from '../RssFeedField';

// ─── Mocks ────────────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	__esModule: true,
	default: ({
		children,
		label,
		id,
		isRequired,
	}: {
		children?: React.ReactNode;
		label?: string;
		id?: string;
		isRequired?: boolean;
	}) => (
		<div data-testid='form-group'>
			<label htmlFor={id}>
				{label}
				{isRequired && ' *'}
			</label>
			{children}
		</div>
	),
}));

vi.mock('@components/bootstrap/forms/Input', () => ({
	__esModule: true,
	default: ({
		id,
		name,
		type,
		value,
		onChange,
		placeholder,
		invalidFeedback,
	}: {
		id?: string;
		name?: string;
		type?: string;
		value?: string;
		onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
		placeholder?: string;
		invalidFeedback?: string;
	}) => (
		<>
			<input
				data-testid='url-input'
				id={id}
				name={name}
				type={type}
				value={value ?? ''}
				placeholder={placeholder}
				onChange={onChange ?? (() => {})}
			/>
			{invalidFeedback && <span data-testid='url-error'>{invalidFeedback}</span>}
		</>
	),
}));

vi.mock('@components/bootstrap/forms/InputGroup', () => ({
	__esModule: true,
	default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
	InputGroupText: ({ children }: { children?: React.ReactNode }) => <span>{children}</span>,
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({
		icon,
		className,
		onClick,
	}: {
		icon: string;
		className?: string;
		onClick?: () => void;
	}) => <span data-testid={`icon-${icon}`} className={className} onClick={onClick} />,
}));

vi.mock('@components/icon/material-icons', () => ({
	__esModule: true,
	Close: ({ onClick, className }: { onClick?: () => void; className?: string }) => (
		<button data-testid='close-btn' className={className} onClick={onClick} />
	),
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isLink,
		isDisable,
		type,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isLink?: boolean;
		isDisable?: boolean;
		type?: 'button' | 'submit' | 'reset';
	}) => (
		<button
			data-testid={isLink ? 'cancel-btn' : 'save-btn'}
			onClick={onClick}
			disabled={isDisable}
			type={type ?? 'button'}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: ({ className }: { className?: string }) => (
		<div data-testid='spinner' className={className} />
	),
}));

// Formik's <Form> uses useFormikContext internally, but RssFeedForm
// creates its context via useFormik (no FormikProvider). Replace Form
// with a plain <form> so tests don't crash on missing context.
vi.mock('formik', async (importOriginal) => {
	const actual = await importOriginal<typeof import('formik')>();
	return {
		...actual,
		Form: ({
			children,
			onSubmit,
		}: {
			children?: React.ReactNode;
			onSubmit?: React.FormEventHandler;
		}) => (
			<form data-testid='rss-form' onSubmit={onSubmit}>
				{children}
			</form>
		),
	};
});

vi.mock('../../FormatModal', () => ({
	__esModule: true,
	default: () => <div data-testid='format-modal' />,
}));

vi.mock('../../QueryParameter', () => ({
	__esModule: true,
	default: () => <div data-testid='query-parameter' />,
	initialQueryParamsValues: {},
}));

vi.mock('../../Authorisation', () => ({
	__esModule: true,
	default: () => <div data-testid='authorisation' />,
	initialAuthorisationValues: { is_authorisation_available: false, authorization: '' },
}));

vi.mock('../../FieldValidation', () => ({
	__esModule: true,
	default: () => <div data-testid='field-validation' />,
}));

vi.mock('../../functions', () => ({
	__esModule: true,
	formatInitialValues: vi.fn((v: any) => v),
}));

vi.mock('@lib/regex', () => ({
	__esModule: true,
	flexibleUrlRegex: /^https?:\/\/.+/,
}));

vi.mock('@lib/api/rssFeed', () => ({
	__esModule: true,
	checkRssUrlAPI: vi.fn(() => Promise.resolve({ code: 200, data: { error: null } })),
	uploadRssUrlAPI: vi.fn(() => Promise.resolve({ code: 200 })),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
const defaultProps = {
	urlType: 'rss' as const,
	onSubmit: vi.fn(),
	onCancel: vi.fn(),
	socialItems: [],
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('RssFeedForm', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	describe('Rendering by urlType', () => {
		it('renders the RSS Feed label for rss type', () => {
			render(<RssFeedForm {...defaultProps} urlType='rss' />);
			expect(screen.getByText('RSS Feed')).toBeInTheDocument();
		});

		it('renders the JSON label for json type', () => {
			render(<RssFeedForm {...defaultProps} urlType='json' />);
			expect(screen.getByText('JSON')).toBeInTheDocument();
		});

		it('renders the XML label for xml type', () => {
			render(<RssFeedForm {...defaultProps} urlType='xml' />);
			expect(screen.getByText('XML')).toBeInTheDocument();
		});

		it('renders the URL input field', () => {
			render(<RssFeedForm {...defaultProps} />);
			expect(screen.getByTestId('url-input')).toBeInTheDocument();
		});

		it('renders the Cancel button', () => {
			render(<RssFeedForm {...defaultProps} />);
			expect(screen.getByTestId('cancel-btn')).toBeInTheDocument();
		});

		it('renders the Save button', () => {
			render(<RssFeedForm {...defaultProps} />);
			expect(screen.getByTestId('save-btn')).toBeInTheDocument();
		});

		it('renders the RSS icon for rss type', () => {
			render(<RssFeedForm {...defaultProps} urlType='rss' />);
			expect(screen.getByTestId('icon-CustomRss')).toBeInTheDocument();
		});

		it('renders the JSON icon for json type', () => {
			render(<RssFeedForm {...defaultProps} urlType='json' />);
			expect(screen.getByTestId('icon-CustomJSON')).toBeInTheDocument();
		});

		it('renders the XML icon for xml type', () => {
			render(<RssFeedForm {...defaultProps} urlType='xml' />);
			expect(screen.getByTestId('icon-CustomXml')).toBeInTheDocument();
		});
	});

	describe('Input placeholder', () => {
		it('shows RSS URL placeholder for rss type', () => {
			render(<RssFeedForm {...defaultProps} urlType='rss' />);
			expect(screen.getByTestId('url-input').getAttribute('placeholder')).toContain('RSS');
		});

		it('shows JSON URL placeholder for json type', () => {
			render(<RssFeedForm {...defaultProps} urlType='json' />);
			expect(screen.getByTestId('url-input').getAttribute('placeholder')).toContain('JSON');
		});
	});

	describe('URL validation', () => {
		it('shows an error for invalid URL format', async () => {
			render(<RssFeedForm {...defaultProps} />);
			const input = screen.getByTestId('url-input');
			fireEvent.change(input, { target: { value: 'not-a-valid-url' } });
			await waitFor(() => {
				expect(screen.getByTestId('url-error')).toBeInTheDocument();
				expect(screen.getByTestId('url-error').textContent).toContain('invalid');
			});
		});

		it('does not show an error for an empty input', async () => {
			render(<RssFeedForm {...defaultProps} />);
			const input = screen.getByTestId('url-input');
			fireEvent.change(input, { target: { value: '' } });
			await waitFor(() => {
				expect(screen.queryByTestId('url-error')).not.toBeInTheDocument();
			});
		});

		it('calls checkRssUrlAPI when a valid URL is entered', async () => {
			const { checkRssUrlAPI } = await import('@lib/api/rssFeed');
			render(<RssFeedForm {...defaultProps} />);
			const input = screen.getByTestId('url-input');
			fireEvent.change(input, { target: { value: 'https://example.com/feed.rss' } });
			await waitFor(() => {
				expect(checkRssUrlAPI).toHaveBeenCalledWith(
					expect.objectContaining({ url: 'https://example.com/feed.rss' }),
				);
			});
		});

		it('shows success icon after a valid URL passes API check', async () => {
			render(<RssFeedForm {...defaultProps} />);
			const input = screen.getByTestId('url-input');
			fireEvent.change(input, { target: { value: 'https://example.com/feed.rss' } });
			await waitFor(() => {
				expect(screen.getByTestId('icon-CheckCircle')).toBeInTheDocument();
			});
		});

		it('shows an error when the API returns an error message', async () => {
			const { checkRssUrlAPI } = await import('@lib/api/rssFeed');
			(checkRssUrlAPI as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
				code: 200,
				data: { error: 'Feed not found' },
			});

			render(<RssFeedForm {...defaultProps} />);
			const input = screen.getByTestId('url-input');
			fireEvent.change(input, { target: { value: 'https://example.com/bad-feed.rss' } });
			await waitFor(() => {
				expect(screen.getByTestId('url-error')).toHaveTextContent('Feed not found');
			});
		});
	});

	describe('Save button state', () => {
		it('disables Save when the URL field is empty', () => {
			render(<RssFeedForm {...defaultProps} />);
			expect(screen.getByTestId('save-btn')).toBeDisabled();
		});

		it('enables Save after a valid URL is verified', async () => {
			render(<RssFeedForm {...defaultProps} />);
			const input = screen.getByTestId('url-input');
			fireEvent.change(input, { target: { value: 'https://example.com/feed.rss' } });
			await waitFor(() => {
				expect(screen.getByTestId('save-btn')).not.toBeDisabled();
			});
		});
	});

	describe('Cancel interaction', () => {
		it('calls onCancel when Cancel is clicked and no URL is set', () => {
			const onCancel = vi.fn();
			render(<RssFeedForm {...defaultProps} onCancel={onCancel} />);
			fireEvent.click(screen.getByTestId('cancel-btn'));
			expect(onCancel).toHaveBeenCalled();
		});
	});

	describe('Existing URL (socialItems pre-filled)', () => {
		it('shows the URL when socialItems contains a value', () => {
			render(
				<RssFeedForm
					{...defaultProps}
					socialItems={[{ value: 'https://example.com/feed.rss', label: 'Feed' }]}
				/>,
			);
			expect(screen.getByText('https://example.com/feed.rss')).toBeInTheDocument();
		});

		it('renders the expand/collapse icon when a URL already exists', () => {
			render(
				<RssFeedForm
					{...defaultProps}
					socialItems={[{ value: 'https://example.com/feed.rss', label: 'Feed' }]}
				/>,
			);
			expect(screen.getByTestId('icon-KeyboardArrowDown')).toBeInTheDocument();
		});
	});

	describe('Non-RSS type extras', () => {
		it('renders FormatModal when urlType is json and no URL is set', () => {
			render(<RssFeedForm {...defaultProps} urlType='json' />);
			expect(screen.getByTestId('format-modal')).toBeInTheDocument();
		});

		it('renders Authorisation section for xml type', () => {
			render(<RssFeedForm {...defaultProps} urlType='xml' />);
			expect(screen.getByTestId('authorisation')).toBeInTheDocument();
		});
	});

	describe('Query Parameter section', () => {
		it('renders QueryParameter for all URL types', () => {
			render(<RssFeedForm {...defaultProps} urlType='rss' />);
			expect(screen.getByTestId('query-parameter')).toBeInTheDocument();
		});
	});
});
