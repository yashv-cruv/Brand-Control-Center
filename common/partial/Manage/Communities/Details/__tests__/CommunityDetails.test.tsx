import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import CommunityDetails from '../CommunityDetails';

// ─── Analytics mock ───────────────────────────────────────────────────────────
const mockTrack = vi.fn();

vi.mock('@providers/useRudderAnalytics', () => ({
	__esModule: true,
	useRudderEvents: () => ({ track: mockTrack }),
}));

// ─── Store mock ───────────────────────────────────────────────────────────────
const mockSetCommunity = vi.fn();

let mockCommunity: any = {
	community_id: 'com-1',
	handle: 'test-handle',
	name: 'Test Community',
	description: 'Test description for community',
	dp: 'https://example.com/dp.jpg',
	banner: 'https://example.com/banner.jpg',
	social_links: {
		reddit_id: { id: null },
		discord_url: null,
		linkedin: { id: null, url: null },
		insta: { id: null, url: null },
		social_web_url: null,
	},
};

vi.mock('@providers/stores/Manage/communities', () => ({
	__esModule: true,
	useManageCommunitiesStore: vi.fn(() => ({
		community: mockCommunity,
		setCommunity: mockSetCommunity,
	})),
}));

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/community', () => ({
	__esModule: true,
	updateCommunityAPI: vi.fn(),
}));

vi.mock('@lib/api/onbordingstep', () => ({
	__esModule: true,
	uploadFileWithSignedUrl: vi.fn(),
}));

// ─── Utility mocks ────────────────────────────────────────────────────────────
vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
	isReadOnlyField: vi.fn(() => false),
}));

vi.mock('@common/function/socialMediaRegex', () => ({
	__esModule: true,
	extractUsername: vi.fn((val: string) => val),
	isValidInstagram: vi.fn(() => true),
	isValidLinkedIn: vi.fn(() => true),
	isValidReddit: vi.fn(() => true),
}));

vi.mock('../../../../../helpers/helpers', () => ({
	__esModule: true,
	splitStringByHash: vi.fn((s: string) => [s]),
}));

vi.mock('@common/partial/ImageProcessing/getUploadPathForFile', () => ({
	__esModule: true,
	getUploadPathForFile: vi.fn((name: string, type: string) => `${type}/${name}`),
}));

// ─── Component mocks ──────────────────────────────────────────────────────────
vi.mock('@common/partial/ImageProcessing/ImagePreviewAndUploader', () => ({
	__esModule: true,
	default: ({ onUploadUrlCreate, onRemoveImage, targetFileName }: any) => (
		<div data-testid={`image-uploader-${targetFileName}`}>
			<button
				data-testid={`uploader-upload-${targetFileName}`}
				onClick={() =>
					onUploadUrlCreate({
						fileName: 'test.jpg',
						fileUrl: 'https://example.com/test.jpg',
					})
				}>
				Upload
			</button>
			<button data-testid={`uploader-remove-${targetFileName}`} onClick={onRemoveImage}>
				Remove
			</button>
		</div>
	),
}));

vi.mock('@common/partial/Manage/Communities/AiImageGenerator', () => ({
	__esModule: true,
	default: ({ btnId }: any) => <div data-testid={`ai-generator-${btnId}`} />,
}));

vi.mock('@common/partial/CommonLinksFields', () => ({
	__esModule: true,
	default: () => <div data-testid='social-links-fields' />,
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Card', () => ({
	__esModule: true,
	default: ({ children, tag, onSubmit }: any) => {
		const Tag = tag ?? 'div';
		return (
			<Tag data-testid='community-details-form' onSubmit={onSubmit}>
				{children}
			</Tag>
		);
	},
	CardBody: ({ children }: any) => <div>{children}</div>,
	CardFooter: ({ children }: any) => <div>{children}</div>,
	CardFooterRight: ({ children }: any) => <div>{children}</div>,
	CardHeader: ({ children }: any) => <div>{children}</div>,
	CardLabel: ({ children }: any) => <div>{children}</div>,
	CardTitle: ({ children }: any) => <h4>{children}</h4>,
}));

vi.mock('@components/bootstrap/forms/Input', () => ({
	__esModule: true,
	default: ({ value, onChange, placeholder, disabled, id }: any) => (
		<input
			data-testid={`input-${placeholder ?? id ?? 'unknown'}`}
			placeholder={placeholder}
			value={value ?? ''}
			onChange={onChange}
			disabled={disabled}
		/>
	),
}));

vi.mock('@components/bootstrap/forms/Textarea', () => ({
	__esModule: true,
	default: ({ value, onChange, placeholder, disabled }: any) => (
		<textarea
			data-testid={`textarea-${placeholder}`}
			placeholder={placeholder}
			value={value ?? ''}
			onChange={onChange}
			disabled={disabled}
		/>
	),
}));

vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	__esModule: true,
	default: ({ children }: any) => <div>{children}</div>,
}));

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({ children, onClick, isDisable, type, icon }: any) => {
		const label = Array.isArray(children)
			? children
					.filter((c: any) => typeof c === 'string')
					.join('')
					.trim() ||
				(icon ?? 'icon-btn')
			: typeof children === 'string'
				? children.trim()
				: (icon ?? 'icon-btn');
		return (
			<button
				data-testid={`button-${label}`}
				disabled={isDisable}
				onClick={onClick}
				type={type}>
				{children}
			</button>
		);
	},
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: () => <span data-testid='spinner' />,
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { updateCommunityAPI } from '@lib/api/community';
import { hasPermission } from '@common/function/permissionUtils';
import showNotification from '@components/extras/showNotification';

const mockUpdateCommunityAPI = updateCommunityAPI as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('CommunityDetails', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockCommunity = {
			community_id: 'com-1',
			handle: 'test-handle',
			name: 'Test Community',
			description: 'Test description for community',
			dp: 'https://example.com/dp.jpg',
			banner: 'https://example.com/banner.jpg',
			social_links: {
				reddit_id: { id: null },
				discord_url: null,
				linkedin: { id: null, url: null },
				insta: { id: null, url: null },
				social_web_url: null,
			},
		};
		mockHasPermission.mockReturnValue(true);
	});

	// ─── Rendering ───────────────────────────────────────────────────────────
	describe('Rendering', () => {
		it('renders Details title', () => {
			render(<CommunityDetails />);
			expect(screen.getByText('Details')).toBeInTheDocument();
		});

		it('renders handle input as disabled', () => {
			render(<CommunityDetails />);
			expect(screen.getByTestId('input-Enter community handle')).toBeDisabled();
		});

		it('renders name input', () => {
			render(<CommunityDetails />);
			expect(screen.getByTestId('input-Enter community name')).toBeInTheDocument();
		});

		it('renders description textarea', () => {
			render(<CommunityDetails />);
			expect(
				screen.getByTestId('textarea-Enter purpose of this community'),
			).toBeInTheDocument();
		});

		it('renders Save button', () => {
			render(<CommunityDetails />);
			expect(screen.getByTestId('button-Save')).toBeInTheDocument();
		});

		it('renders community logo image uploader', () => {
			render(<CommunityDetails />);
			expect(screen.getByTestId('image-uploader-communityProfile')).toBeInTheDocument();
		});

		it('renders community banner image uploader', () => {
			render(<CommunityDetails />);
			expect(screen.getByTestId('image-uploader-communityBanner')).toBeInTheDocument();
		});

		it('renders AI image generators for dp and banner', () => {
			render(<CommunityDetails />);
			expect(screen.getByTestId('ai-generator-gen-comm-dp-btn')).toBeInTheDocument();
			expect(screen.getByTestId('ai-generator-gen-comm-banner-btn')).toBeInTheDocument();
		});

		it('renders social links fields', () => {
			render(<CommunityDetails />);
			expect(screen.getByTestId('social-links-fields')).toBeInTheDocument();
		});
	});

	// ─── Initial values ───────────────────────────────────────────────────────
	describe('Initial values', () => {
		it('shows community handle as initial value', () => {
			render(<CommunityDetails />);
			expect(screen.getByTestId('input-Enter community handle')).toHaveValue('test-handle');
		});

		it('shows community name as initial value', () => {
			render(<CommunityDetails />);
			expect(screen.getByTestId('input-Enter community name')).toHaveValue('Test Community');
		});

		it('shows community description as initial value', () => {
			render(<CommunityDetails />);
			expect(screen.getByTestId('textarea-Enter purpose of this community')).toHaveValue(
				'Test description for community',
			);
		});
	});

	// ─── Save button state ────────────────────────────────────────────────────
	describe('Save button state', () => {
		it('Save button is disabled when form is not dirty', () => {
			render(<CommunityDetails />);
			expect(screen.getByTestId('button-Save')).toBeDisabled();
		});

		it('Save button is disabled without edit permission', () => {
			mockHasPermission.mockReturnValue(false);
			render(<CommunityDetails />);
			expect(screen.getByTestId('button-Save')).toBeDisabled();
		});

		it('Save button is enabled after changing community name', async () => {
			render(<CommunityDetails />);
			fireEvent.change(screen.getByTestId('input-Enter community name'), {
				target: { value: 'New Community Name', name: 'name' },
			});
			await waitFor(() => {
				expect(screen.getByTestId('button-Save')).not.toBeDisabled();
			});
		});
	});

	// ─── Form submission ──────────────────────────────────────────────────────
	describe('Form submission', () => {
		it('calls updateCommunityAPI with community_id on submit', async () => {
			mockUpdateCommunityAPI.mockResolvedValue({ code: 200, data: {} });
			render(<CommunityDetails />);

			await act(async () => {
				fireEvent.submit(screen.getByTestId('community-details-form'));
			});

			expect(mockUpdateCommunityAPI).toHaveBeenCalledWith(
				expect.objectContaining({ community_id: 'com-1' }),
			);
		});

		it('includes changed name in payload', async () => {
			mockUpdateCommunityAPI.mockResolvedValue({ code: 200, data: {} });
			render(<CommunityDetails />);

			fireEvent.change(screen.getByTestId('input-Enter community name'), {
				target: { value: 'Updated Community', name: 'name' },
			});

			await act(async () => {
				fireEvent.submit(screen.getByTestId('community-details-form'));
			});

			expect(mockUpdateCommunityAPI).toHaveBeenCalledWith(
				expect.objectContaining({ name: 'Updated Community' }),
			);
		});

		it('includes changed description in payload', async () => {
			mockUpdateCommunityAPI.mockResolvedValue({ code: 200, data: {} });
			render(<CommunityDetails />);

			fireEvent.change(screen.getByTestId('textarea-Enter purpose of this community'), {
				target: { value: 'Updated description text here', name: 'description' },
			});

			await act(async () => {
				fireEvent.submit(screen.getByTestId('community-details-form'));
			});

			expect(mockUpdateCommunityAPI).toHaveBeenCalledWith(
				expect.objectContaining({ description: 'Updated description text here' }),
			);
		});

		it('tracks CommunityDetailsSaved event on submit', async () => {
			mockUpdateCommunityAPI.mockResolvedValue({ code: 200, data: {} });
			render(<CommunityDetails />);

			await act(async () => {
				fireEvent.submit(screen.getByTestId('community-details-form'));
			});

			expect(mockTrack).toHaveBeenCalledWith('CommunityDetailsSaved', expect.any(Object));
		});

		it('shows success notification after update', async () => {
			mockUpdateCommunityAPI.mockResolvedValue({
				code: 200,
				data: {
					dp: 'https://example.com/dp.jpg',
					banner: 'https://example.com/banner.jpg',
				},
			});
			render(<CommunityDetails />);

			await act(async () => {
				fireEvent.submit(screen.getByTestId('community-details-form'));
			});

			await waitFor(() => {
				expect(showNotification).toHaveBeenCalledWith(
					'Success!',
					'Community has been updated successfully.',
				);
			});
		});

		it('calls setCommunity after successful update', async () => {
			mockUpdateCommunityAPI.mockResolvedValue({
				code: 200,
				data: { dp: 'new-dp.jpg', banner: 'new-banner.jpg' },
			});
			render(<CommunityDetails />);

			await act(async () => {
				fireEvent.submit(screen.getByTestId('community-details-form'));
			});

			await waitFor(() => {
				expect(mockSetCommunity).toHaveBeenCalled();
			});
		});

		it('shows error notification when update fails', async () => {
			mockUpdateCommunityAPI.mockRejectedValue(new Error('Network error'));
			render(<CommunityDetails />);

			await act(async () => {
				fireEvent.submit(screen.getByTestId('community-details-form'));
			});

			await waitFor(() => {
				expect(showNotification).toHaveBeenCalledWith(
					'Error',
					'Oops, Something went wrong!',
				);
			});
		});
	});
});
