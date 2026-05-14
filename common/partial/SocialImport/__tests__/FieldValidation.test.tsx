import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('@components/CustomSelect', () => ({
	default: ({ options, value, onChange, placeholder, className }: any) => (
		<select
			data-testid='field-select'
			value={value ?? ''}
			onChange={(e) => onChange(e.target.value)}
			className={className}>
			<option value=''>-- {placeholder} --</option>
			{options?.map((opt: any) => (
				<option key={opt.value} value={opt.value}>
					{opt.label}
				</option>
			))}
		</select>
	),
}));

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, className }: any) => (
		<button onClick={onClick} className={className}>
			{children}
		</button>
	),
}));

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon, className }: any) => (
		<span data-testid={`icon-${icon}`} className={className} />
	),
}));

vi.mock('@lib/api/rssFeed', () => ({
	getMapVideoFieldsAPI: vi.fn(),
}));

vi.mock('@assets/GIF/gathering-high.gif', () => ({
	default: '/mock-octo.gif',
}));

import FieldValidation from '../FieldValidation';
import { getMapVideoFieldsAPI } from '@lib/api/rssFeed';

const mockGetMapVideoFieldsAPI = vi.mocked(getMapVideoFieldsAPI);

const REQUIRED_FIELD_KEYS = ['video_id', 'video_url', 'video_description'];
const OPTIONAL_FIELD_KEYS = ['duration', 'thumbnail', 'published_at'];
const ALL_FIELD_LABELS = [
	'video_id',
	'video_url',
	'video_description',
	'Duration',
	'Thumbnail',
	'Published At',
];

describe('FieldValidation', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	// ─── initial render ───────────────────────────────────────────────────────
	it('renders all field labels', () => {
		render(<FieldValidation />);
		ALL_FIELD_LABELS.forEach((label) => {
			expect(screen.getByText(label)).toBeInTheDocument();
		});
	});

	it('renders a CustomSelect dropdown for each field', () => {
		render(<FieldValidation />);
		const selects = screen.getAllByTestId('field-select');
		expect(selects).toHaveLength(6);
	});

	it('shows "Required" badge for required fields', () => {
		render(<FieldValidation />);
		const requiredBadges = screen.getAllByText('Required');
		expect(requiredBadges).toHaveLength(REQUIRED_FIELD_KEYS.length);
	});

	it('shows "Optional" badge for optional fields', () => {
		render(<FieldValidation />);
		const optionalBadges = screen.getAllByText('Optional');
		expect(optionalBadges).toHaveLength(OPTIONAL_FIELD_KEYS.length);
	});

	it('renders the JSON heading by default (urlType not json)', () => {
		render(<FieldValidation />);
		expect(screen.getByText(/Field Validation/)).toBeInTheDocument();
	});

	it('renders JSON Field Validation heading when urlType is json', () => {
		render(<FieldValidation urlType='json' />);
		expect(screen.getByText(/JSON Field Validation/)).toBeInTheDocument();
	});

	it('renders XML Field Validation heading when urlType is xml', () => {
		render(<FieldValidation urlType='xml' />);
		expect(screen.getByText(/XML Field Validation/)).toBeInTheDocument();
	});

	it('does not show the "Fields matched" badge when tempMapping is empty', () => {
		render(<FieldValidation />);
		expect(screen.queryByText('Fields matched')).not.toBeInTheDocument();
	});

	it('does not show loading GIF initially', () => {
		render(<FieldValidation />);
		expect(screen.queryByAltText('OCTO')).not.toBeInTheDocument();
	});

	// ─── initialValue prop ────────────────────────────────────────────────────
	it('sets dropdown values from initialValue when provided', async () => {
		const initialValue = {
			video_id: 'data.id',
			video_url: 'data.url',
			video_description: 'data.desc',
		};
		render(<FieldValidation initialValue={initialValue} />);
		await waitFor(() => {
			const selects = screen.getAllByTestId('field-select') as HTMLSelectElement[];
			const values = selects.map((s) => s.value);
			expect(values).toContain('data.id');
			expect(values).toContain('data.url');
		});
	});

	it('calls onMappingChange with formatted mapping when initialValue is provided', async () => {
		const onMappingChange = vi.fn();
		const initialValue = {
			video_id: 'data.id',
			video_url: 'data.url',
			video_description: 'data.desc',
		};
		render(<FieldValidation initialValue={initialValue} onMappingChange={onMappingChange} />);
		await waitFor(() => expect(onMappingChange).toHaveBeenCalled());
		const mapping = onMappingChange.mock.calls[0][0];
		expect(mapping.video_id).toBe('data.id');
		expect(mapping.video_url).toBe('data.url');
	});

	it('calls onRequiredFieldError when required fields are not mapped via initialValue', async () => {
		const onRequiredFieldError = vi.fn();
		const initialValue = { duration: 'data.dur' };
		render(
			<FieldValidation
				initialValue={initialValue}
				onRequiredFieldError={onRequiredFieldError}
			/>,
		);
		await waitFor(() => expect(onRequiredFieldError).toHaveBeenCalled());
		const errorMsg =
			onRequiredFieldError.mock.calls[onRequiredFieldError.mock.calls.length - 1][0];
		expect(errorMsg).toContain('video_id');
		expect(errorMsg).toContain('video_url');
	});

	it('calls onRequiredFieldError with empty string when all required fields are mapped', async () => {
		const onRequiredFieldError = vi.fn();
		const initialValue = {
			video_id: 'data.id',
			video_url: 'data.url',
			video_description: 'data.desc',
		};
		render(
			<FieldValidation
				initialValue={initialValue}
				onRequiredFieldError={onRequiredFieldError}
			/>,
		);
		await waitFor(() => {
			const calls = onRequiredFieldError.mock.calls;
			const lastCall = calls[calls.length - 1][0];
			expect(lastCall).toBe('');
		});
	});

	// ─── API call triggered ───────────────────────────────────────────────────
	it('does not call getMapVideoFieldsAPI when urlIsExist is false', () => {
		render(<FieldValidation urlIsExist={false} fieldValue='http://example.com/feed' />);
		expect(mockGetMapVideoFieldsAPI).not.toHaveBeenCalled();
	});

	it('does not call getMapVideoFieldsAPI when fieldValue is empty', () => {
		render(<FieldValidation urlIsExist={true} fieldValue='' />);
		expect(mockGetMapVideoFieldsAPI).not.toHaveBeenCalled();
	});

	it('calls getMapVideoFieldsAPI with correct payload when urlIsExist and fieldValue are set', async () => {
		mockGetMapVideoFieldsAPI.mockResolvedValue({
			code: 200,
			data: {
				predictions: [
					{
						og_key: 'video_id',
						match_result: [{ json_path: 'items.id', confidence_score: 0.9 }],
					},
				],
				availabe_paths: ['items.id', 'items.url'],
			},
		} as any);

		render(
			<FieldValidation
				urlIsExist={true}
				fieldValue='http://example.com/feed'
				urlType='json'
			/>,
		);
		await waitFor(() => {
			expect(mockGetMapVideoFieldsAPI).toHaveBeenCalledWith(
				expect.objectContaining({ url: 'http://example.com/feed', source: 'uploads_json' }),
			);
		});
	});

	it('shows loading GIF while API call is in progress', async () => {
		let resolveApi: (v: any) => void;
		mockGetMapVideoFieldsAPI.mockReturnValue(
			new Promise((res) => {
				resolveApi = res;
			}),
		);

		render(
			<FieldValidation
				urlIsExist={true}
				fieldValue='http://example.com/feed'
				urlType='rss'
			/>,
		);
		await waitFor(() => {
			expect(screen.getByAltText('OCTO')).toBeInTheDocument();
		});
		resolveApi!({ code: 200, data: { predictions: [], availabe_paths: [] } });
	});

	it('shows "AI is mapping" text while loading', async () => {
		let resolveApi: (v: any) => void;
		mockGetMapVideoFieldsAPI.mockReturnValue(
			new Promise((res) => {
				resolveApi = res;
			}),
		);

		render(
			<FieldValidation
				urlIsExist={true}
				fieldValue='http://example.com/feed'
				urlType='rss'
			/>,
		);
		await waitFor(() => {
			expect(screen.getByText(/AI is mapping the required fields/i)).toBeInTheDocument();
		});
		resolveApi!({ code: 200, data: { predictions: [], availabe_paths: [] } });
	});

	// ─── manual selection change ──────────────────────────────────────────────
	it('calls onMappingChange again when a dropdown value is changed', async () => {
		const onMappingChange = vi.fn();
		const initialValue = {
			video_id: 'data.id',
			video_url: 'data.url',
			video_description: 'data.desc',
		};
		render(<FieldValidation initialValue={initialValue} onMappingChange={onMappingChange} />);
		// Wait for the initial call from initialValue setup
		await waitFor(() => expect(onMappingChange).toHaveBeenCalled());
		const callsAfterInit = onMappingChange.mock.calls.length;

		const selects = screen.getAllByTestId('field-select');
		await userEvent.selectOptions(selects[0], 'data.url');

		await waitFor(() => {
			expect(onMappingChange.mock.calls.length).toBeGreaterThan(callsAfterInit);
		});
	});

	// ─── auth validation ──────────────────────────────────────────────────────
	it('skips API call when auth is enabled but username/password missing', () => {
		render(
			<FieldValidation
				urlIsExist={true}
				fieldValue='http://example.com/feed'
				authorisationValues={{
					is_authorisation_available: true,
					authorization: { type: 'basic', username: '', password: '' },
				}}
			/>,
		);
		expect(mockGetMapVideoFieldsAPI).not.toHaveBeenCalled();
	});

	it('skips API call when bearer token is missing', () => {
		render(
			<FieldValidation
				urlIsExist={true}
				fieldValue='http://example.com/feed'
				authorisationValues={{
					is_authorisation_available: true,
					authorization: { type: 'bearer', token: '' },
				}}
			/>,
		);
		expect(mockGetMapVideoFieldsAPI).not.toHaveBeenCalled();
	});

	// ─── clear button for optional fields ────────────────────────────────────
	it('does not show clear button for optional fields with no value', async () => {
		render(<FieldValidation />);
		expect(screen.queryByTestId('icon-Close')).not.toBeInTheDocument();
	});

	it('shows clear button for optional fields that have a value', async () => {
		const initialValue = {
			video_id: 'data.id',
			video_url: 'data.url',
			video_description: 'data.desc',
			duration: 'data.duration',
		};
		render(<FieldValidation initialValue={initialValue} />);
		await waitFor(() => {
			expect(screen.getAllByTestId('icon-Close')).toHaveLength(1);
		});
	});

	it('shows one clear button per optional field that has a value', async () => {
		const initialValue = {
			video_id: 'data.id',
			video_url: 'data.url',
			video_description: 'data.desc',
			duration: 'data.duration',
			thumbnail: 'data.thumbnail',
			published_at: 'data.published_at',
		};
		render(<FieldValidation initialValue={initialValue} />);
		await waitFor(() => {
			expect(screen.getAllByTestId('icon-Close')).toHaveLength(3);
		});
	});

	it('does not show clear button for required fields even when they have a value', async () => {
		const initialValue = {
			video_id: 'data.id',
			video_url: 'data.url',
			video_description: 'data.desc',
		};
		render(<FieldValidation initialValue={initialValue} />);
		await waitFor(() => {
			expect(screen.queryByTestId('icon-Close')).not.toBeInTheDocument();
		});
	});

	it('removes optional field from mapping when clear button is clicked', async () => {
		const onMappingChange = vi.fn();
		const initialValue = {
			video_id: 'data.id',
			video_url: 'data.url',
			video_description: 'data.desc',
			duration: 'data.duration',
		};
		render(<FieldValidation initialValue={initialValue} onMappingChange={onMappingChange} />);

		await waitFor(() => expect(screen.getByTestId('icon-Close')).toBeInTheDocument());

		const clearButton = screen.getByTestId('icon-Close').closest('button')!;
		await userEvent.click(clearButton);

		await waitFor(() => {
			const lastCall = onMappingChange.mock.calls[onMappingChange.mock.calls.length - 1][0];
			expect(lastCall.duration).toBeUndefined();
		});
	});

	it('hides clear button after optional field is cleared', async () => {
		const initialValue = {
			video_id: 'data.id',
			video_url: 'data.url',
			video_description: 'data.desc',
			duration: 'data.duration',
		};
		render(<FieldValidation initialValue={initialValue} />);

		await waitFor(() => expect(screen.getByTestId('icon-Close')).toBeInTheDocument());

		const clearButton = screen.getByTestId('icon-Close').closest('button')!;
		await userEvent.click(clearButton);

		await waitFor(() => {
			expect(screen.queryByTestId('icon-Close')).not.toBeInTheDocument();
		});
	});

	it('clearing an optional field does not affect required field mappings', async () => {
		const onMappingChange = vi.fn();
		const initialValue = {
			video_id: 'data.id',
			video_url: 'data.url',
			video_description: 'data.desc',
			duration: 'data.duration',
		};
		render(<FieldValidation initialValue={initialValue} onMappingChange={onMappingChange} />);

		await waitFor(() => expect(screen.getByTestId('icon-Close')).toBeInTheDocument());

		const clearButton = screen.getByTestId('icon-Close').closest('button')!;
		await userEvent.click(clearButton);

		await waitFor(() => {
			const lastCall = onMappingChange.mock.calls[onMappingChange.mock.calls.length - 1][0];
			expect(lastCall.video_id).toBe('data.id');
			expect(lastCall.video_url).toBe('data.url');
			expect(lastCall.video_description).toBe('data.desc');
		});
	});
});
