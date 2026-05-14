import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import { validateUsernameAPI } from '@lib/api/onbording';
import { updateBrandProfileAPI } from '@lib/api/brand';
import { isReadOnlyField, hasPermission } from '@common/function/permissionUtils';
import showNotification from '@components/extras/showNotification';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import BrandProfile from '../BrandProfile';

// ─── Bootstrap component mocks ────────────────────────────────────────────────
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
	}) => (
		<button onClick={onClick} disabled={isDisable}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Card', () => {
	const Card = ({ children }: { children?: React.ReactNode }) => <div>{children}</div>;
	return {
		__esModule: true,
		default: Card,
		CardBody: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
		CardFooter: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
		CardFooterRight: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
		CardHeader: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
		CardLabel: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
		CardTitle: ({ children }: { children?: React.ReactNode }) => <h4>{children}</h4>,
	};
});

// Mirrors FormGroup's cloneElement(child, { id }) behavior so Formik's handleChange
// can resolve field names via e.target.id and getByLabelText works in tests.
vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	__esModule: true,
	default: ({
		children,
		label,
		id,
	}: {
		children?: React.ReactElement | React.ReactElement[];
		label?: string;
		id?: string;
	}) => {
		const child =
			id && !Array.isArray(children)
				? React.cloneElement(children as React.ReactElement, { id })
				: children;
		return (
			<div>
				{label && <label htmlFor={id}>{label}</label>}
				{child}
			</div>
		);
	},
}));

// Strip bootstrap-specific props that are invalid on native <input>.
vi.mock('@components/bootstrap/forms/Input', () => ({
	__esModule: true,
	default: ({ isValid, isTouched, invalidFeedback, isSmall, inButton, ...props }: any) => (
		<input {...props} />
	),
}));

vi.mock('@components/bootstrap/forms/InputGroup', () => ({
	__esModule: true,
	default: ({ children, id }: { children?: React.ReactNode; id?: string }) => (
		<div id={id}>{children}</div>
	),
	InputGroupText: ({ children }: { children?: React.ReactNode }) => <span>{children}</span>,
}));

// Strip bootstrap-specific props that are invalid on native <textarea>.
vi.mock('@components/bootstrap/forms/Textarea', () => ({
	__esModule: true,
	default: ({ isValid, isTouched, invalidFeedback, ...props }: any) => <textarea {...props} />,
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: () => <div data-testid='spinner' />,
}));

// ─── Icon mocks ───────────────────────────────────────────────────────────────
vi.mock('@components/icon/svg-icons', () => ({
	__esModule: true,
	CustomInstagram: () => <svg data-testid='instagram-icon' />,
	CustomLinkedIn: () => <svg data-testid='linkedin-icon' />,
	CustomTiktok: () => <svg data-testid='tiktok-icon' />,
	CustomTwitter: () => <svg data-testid='twitter-icon' />,
	CustomUrl: () => <svg data-testid='url-icon' />,
	CustomYoutube: () => <svg data-testid='youtube-icon' />,
}));

// ─── Utility / API mocks ──────────────────────────────────────────────────────
vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

vi.mock('@components/ClipboardCopyIcon', () => ({
	__esModule: true,
	default: () => <button data-testid='clipboard-copy' />,
}));

vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
	isReadOnlyField: vi.fn(() => false),
}));

vi.mock('@lib/api/onbording', () => ({
	__esModule: true,
	validateUsernameAPI: vi.fn(),
}));

vi.mock('@lib/api/brand', () => ({
	__esModule: true,
	updateBrandProfileAPI: vi.fn(),
}));

vi.mock('@providers/store', () => {
	const mockBrand = { brand_id: 'brand-123', subdomain: 'mybrandsubdomain' };
	const useOptionsStore: any = vi.fn(() => ({
		brand: mockBrand,
		updateBrandInfoGlobally: vi.fn(),
	}));
	useOptionsStore.getState = vi.fn(() => ({ brand: mockBrand }));
	return { __esModule: true, useOptionsStore };
});

vi.mock('@providers/useRudderAnalytics', () => ({
	__esModule: true,
	useRudderEvents: vi.fn(() => ({ track: vi.fn() })),
}));

vi.mock('@common/function/socialMediaRegex', () => ({
	__esModule: true,
	extractUsername: vi.fn((url: string) => url),
	isValidInstagram: vi.fn(() => true),
	isValidLinkedIn: vi.fn(() => true),
	isValidTiktok: vi.fn(() => true),
	isValidTwitter: vi.fn(() => true),
	isValidYoutube: vi.fn(() => true),
}));

vi.mock('@common/function/phoneNumber', () => ({
	__esModule: true,
	formatAndParsePhoneNumber: vi.fn((phone: string) => ({
		number: phone || '',
		country: 'US',
	})),
}));

vi.mock('@common/function/validation/validateHandle', () => ({
	__esModule: true,
	getHandleChanges: vi.fn(() => ({ addedHandles: [], deletedHandles: [] })),
	validateHandle: vi.fn(() => true),
}));

vi.mock('@common/partial/ImageProcessing/ImagePreviewAndUploader', () => ({
	__esModule: true,
	default: ({
		imgPath,
		onUploadUrlCreate,
		onRemoveImage,
		isDisabled,
	}: {
		imgPath?: string | null;
		onUploadUrlCreate: (args: { fileName: string; fileUrl: string }) => void;
		onRemoveImage: () => void;
		isDisabled?: boolean;
	}) => (
		<div data-testid='image-uploader'>
			{imgPath && <img src={imgPath} alt='profile' data-testid='profile-image' />}
			<button
				data-testid='upload-btn'
				disabled={isDisabled}
				onClick={() =>
					onUploadUrlCreate({
						fileName: 'new-logo.png',
						fileUrl: 'https://cdn.example.com/new-logo.png',
					})
				}>
				Upload
			</button>
			<button data-testid='remove-image-btn' onClick={onRemoveImage}>
				Remove
			</button>
		</div>
	),
}));

vi.mock('@common/partial/OnboardSteps/ConsumerBrands/SocialMedia', () => ({
	__esModule: true,
	default: ({ onValidationChange }: { onValidationChange: (isInvalid: boolean) => void }) => (
		<div data-testid='social-media'>
			<button data-testid='trigger-invalid' onClick={() => onValidationChange(true)}>
				Trigger Invalid
			</button>
			<button data-testid='trigger-valid' onClick={() => onValidationChange(false)}>
				Trigger Valid
			</button>
		</div>
	),
}));

vi.mock('react-phone-number-input', () => ({
	__esModule: true,
	default: ({
		value,
		onChange,
		disabled,
	}: {
		value?: string;
		onChange: (val: string) => void;
		disabled?: boolean;
	}) => (
		<input
			data-testid='phone-input'
			value={value || ''}
			onChange={(e) => onChange(e.target.value)}
			disabled={disabled}
		/>
	),
}));

vi.mock('react-jss', () => ({
	__esModule: true,
	createUseStyles: () => () => ({ fieldLoader: 'fieldLoader' }),
}));

vi.mock('@common/data/externalLinks', () => ({
	__esModule: true,
	EXTERNAL_LINKS: {
		SOCIAL: {
			LINKEDIN: 'https://www.linkedin.com',
		},
	},
}));

// ─── Test helpers ─────────────────────────────────────────────────────────────
const mockValidateUsernameAPI = validateUsernameAPI as ReturnType<typeof vi.fn>;
const mockUpdateBrandProfileAPI = updateBrandProfileAPI as ReturnType<typeof vi.fn>;
const mockIsReadOnlyField = isReadOnlyField as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;
const mockShowNotification = showNotification as ReturnType<typeof vi.fn>;
const mockUseRudderEvents = useRudderEvents as ReturnType<typeof vi.fn>;

const makeBrandProfileData = (overrides = {}) => ({
	name: 'Test Brand',
	bio: 'Test brand bio',
	nickname: 'testbrand',
	profile_image: 'https://example.com/logo.png',
	email: 'test@brand.com',
	phone: '+12345678901',
	twitter_id: '@testtwitter',
	linkedin_id: 'https://www.linkedin.com/company/testbrand',
	insta_id: '@testinsta',
	tiktok_id: '@testtiktok',
	youtube_id: '@testyoutube',
	socials: [],
	...overrides,
});

const defaultProps = {
	brandProfileData: makeBrandProfileData(),
	brandWebsite: 'https://testbrand.com',
	handleUpdate: vi.fn(),
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('BrandProfile', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockHasPermission.mockReturnValue(true);
		mockIsReadOnlyField.mockReturnValue(false);
		mockUseRudderEvents.mockReturnValue({ track: vi.fn() });
	});

	describe('Rendering', () => {
		it('renders Brand Profile heading', () => {
			render(<BrandProfile {...defaultProps} />);
			expect(screen.getByText('Brand Profile')).toBeInTheDocument();
		});

		it('renders brand ID in the header', () => {
			render(<BrandProfile {...defaultProps} />);
			expect(screen.getByText(/Brand ID/)).toBeInTheDocument();
			expect(screen.getByText(/brand-123/)).toBeInTheDocument();
		});

		it('renders clipboard copy button for brand ID', () => {
			render(<BrandProfile {...defaultProps} />);
			expect(screen.getByTestId('clipboard-copy')).toBeInTheDocument();
		});

		it('renders all form field labels', () => {
			render(<BrandProfile {...defaultProps} />);
			expect(screen.getByText('Brand name')).toBeInTheDocument();
			expect(screen.getByText('Bio')).toBeInTheDocument();
			expect(screen.getByText('Preferred URL')).toBeInTheDocument();
			expect(screen.getByText('Brand username')).toBeInTheDocument();
			expect(screen.getByText('Brand email')).toBeInTheDocument();
			expect(screen.getByText('Phone number')).toBeInTheDocument();
		});

		it('renders Links section heading', () => {
			render(<BrandProfile {...defaultProps} />);
			expect(screen.getByText('Links')).toBeInTheDocument();
		});

		it('renders all social media link field labels', () => {
			render(<BrandProfile {...defaultProps} />);
			expect(screen.getByText('Tiktok')).toBeInTheDocument();
			expect(screen.getByText('Instagram')).toBeInTheDocument();
			expect(screen.getByText('X')).toBeInTheDocument();
			expect(screen.getByText('LinkedIn profile')).toBeInTheDocument();
			expect(screen.getByText('Youtube')).toBeInTheDocument();
		});

		it('renders Brand Media section heading', () => {
			render(<BrandProfile {...defaultProps} />);
			expect(screen.getByText('Brand Media')).toBeInTheDocument();
		});

		it('renders the image uploader component', () => {
			render(<BrandProfile {...defaultProps} />);
			expect(screen.getByTestId('image-uploader')).toBeInTheDocument();
		});

		it('renders the SocialMedia component', () => {
			render(<BrandProfile {...defaultProps} />);
			expect(screen.getByTestId('social-media')).toBeInTheDocument();
		});

		it('renders the phone number input', () => {
			render(<BrandProfile {...defaultProps} />);
			expect(screen.getByTestId('phone-input')).toBeInTheDocument();
		});

		it('renders Save button', () => {
			render(<BrandProfile {...defaultProps} />);
			expect(screen.getByText('Save')).toBeInTheDocument();
		});

		it('shows spinner when brandProfileData is empty object', () => {
			render(
				<BrandProfile
					brandProfileData={{} as any}
					brandWebsite=''
					handleUpdate={vi.fn()}
				/>,
			);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('renders SVG icons for each social media field', () => {
			render(<BrandProfile {...defaultProps} />);
			expect(screen.getByTestId('tiktok-icon')).toBeInTheDocument();
			expect(screen.getByTestId('instagram-icon')).toBeInTheDocument();
			expect(screen.getByTestId('twitter-icon')).toBeInTheDocument();
			expect(screen.getByTestId('linkedin-icon')).toBeInTheDocument();
			expect(screen.getByTestId('youtube-icon')).toBeInTheDocument();
			expect(screen.getByTestId('url-icon')).toBeInTheDocument();
		});
	});

	describe('Initial values', () => {
		it('populates name field with brandProfileData name', () => {
			render(<BrandProfile {...defaultProps} />);
			const nameInput = screen.getByLabelText('Brand name') as HTMLInputElement;
			expect(nameInput.value).toBe('Test Brand');
		});

		it('populates bio field with brandProfileData bio', () => {
			render(<BrandProfile {...defaultProps} />);
			const bioTextarea = screen.getByLabelText('Bio') as HTMLTextAreaElement;
			expect(bioTextarea.value).toBe('Test brand bio');
		});

		it('populates brand username field with nickname', () => {
			render(<BrandProfile {...defaultProps} />);
			const usernameInput = screen.getByLabelText('Brand username') as HTMLInputElement;
			expect(usernameInput.value).toBe('testbrand');
		});

		it('populates email field with brandProfileData email', () => {
			render(<BrandProfile {...defaultProps} />);
			const emailInput = screen.getByLabelText('Brand email') as HTMLInputElement;
			expect(emailInput.value).toBe('test@brand.com');
		});

		it('populates tiktok field with tiktok_id', () => {
			render(<BrandProfile {...defaultProps} />);
			const tiktokInput = document.getElementById('tiktok') as HTMLInputElement;
			expect(tiktokInput?.value).toBe('@testtiktok');
		});

		it('populates instagram field with insta_id', () => {
			render(<BrandProfile {...defaultProps} />);
			const instagramInput = document.getElementById('instagram') as HTMLInputElement;
			expect(instagramInput?.value).toBe('@testinsta');
		});

		it('populates twitter field with twitter_id', () => {
			render(<BrandProfile {...defaultProps} />);
			const twitterInput = document.getElementById('twitter') as HTMLInputElement;
			expect(twitterInput?.value).toBe('@testtwitter');
		});

		it('populates linkedin field with linkedin_id', () => {
			render(<BrandProfile {...defaultProps} />);
			const linkedinInput = document.getElementById('linkedin') as HTMLInputElement;
			expect(linkedinInput?.value).toBe('https://www.linkedin.com/company/testbrand');
		});

		it('populates youtube field with youtube_id', () => {
			render(<BrandProfile {...defaultProps} />);
			const youtubeInput = document.getElementById('youtube') as HTMLInputElement;
			expect(youtubeInput?.value).toBe('@testyoutube');
		});

		it('populates brand website field with brandWebsite prop', () => {
			render(<BrandProfile {...defaultProps} />);
			const websiteInput = document.getElementById('brandWebsite') as HTMLInputElement;
			expect(websiteInput?.value).toBe('https://testbrand.com');
		});

		it('renders profile image in uploader from brandProfileData', () => {
			render(<BrandProfile {...defaultProps} />);
			const profileImg = screen.getByTestId('profile-image') as HTMLImageElement;
			expect(profileImg.src).toContain('example.com/logo.png');
		});

		it('handles empty social fields gracefully', () => {
			render(
				<BrandProfile
					{...defaultProps}
					brandProfileData={makeBrandProfileData({
						tiktok_id: '',
						insta_id: '',
						twitter_id: '',
						linkedin_id: '',
						youtube_id: '',
					})}
				/>,
			);
			expect(screen.getByTestId('social-media')).toBeInTheDocument();
		});

		it('initializes handles from socials array in brandProfileData', () => {
			const brandDataWithSocials = makeBrandProfileData({
				socials: [
					{
						social_id: 'social-1',
						handle: 'mybrand_yt',
						limit: 100,
						platform: 'youtube',
						status: 'active',
						error: null,
						editable: true,
					},
				],
			});
			render(<BrandProfile {...defaultProps} brandProfileData={brandDataWithSocials} />);
			expect(screen.getByTestId('social-media')).toBeInTheDocument();
		});
	});

	describe('Permissions', () => {
		it('disables editable fields when isReadOnlyField returns true', () => {
			mockIsReadOnlyField.mockReturnValue(true);
			render(<BrandProfile {...defaultProps} />);
			const nameInput = screen.getByLabelText('Brand name') as HTMLInputElement;
			expect(nameInput.disabled).toBe(true);
		});

		it('enables editable fields when isReadOnlyField returns false', () => {
			mockIsReadOnlyField.mockReturnValue(false);
			render(<BrandProfile {...defaultProps} />);
			const nameInput = screen.getByLabelText('Brand name') as HTMLInputElement;
			expect(nameInput.disabled).toBe(false);
		});

		it('email field is always disabled regardless of permissions', () => {
			mockIsReadOnlyField.mockReturnValue(false);
			render(<BrandProfile {...defaultProps} />);
			const emailInput = screen.getByLabelText('Brand email') as HTMLInputElement;
			expect(emailInput.disabled).toBe(true);
		});

		it('brand website field is always disabled regardless of permissions', () => {
			render(<BrandProfile {...defaultProps} />);
			const websiteInput = document.getElementById('brandWebsite') as HTMLInputElement;
			expect(websiteInput?.disabled).toBe(true);
		});

		it('phone input is disabled when isReadOnlyField returns true', () => {
			mockIsReadOnlyField.mockReturnValue(true);
			render(<BrandProfile {...defaultProps} />);
			expect(screen.getByTestId('phone-input')).toBeDisabled();
		});

		it('phone input is enabled when isReadOnlyField returns false', () => {
			mockIsReadOnlyField.mockReturnValue(false);
			render(<BrandProfile {...defaultProps} />);
			expect(screen.getByTestId('phone-input')).not.toBeDisabled();
		});

		it('upload button is disabled when isReadOnlyField returns true', () => {
			mockIsReadOnlyField.mockReturnValue(true);
			render(<BrandProfile {...defaultProps} />);
			expect(screen.getByTestId('upload-btn')).toBeDisabled();
		});

		it('upload button is enabled when isReadOnlyField returns false', () => {
			mockIsReadOnlyField.mockReturnValue(false);
			render(<BrandProfile {...defaultProps} />);
			expect(screen.getByTestId('upload-btn')).not.toBeDisabled();
		});

		it('social media fields are disabled when isReadOnlyField returns true', () => {
			mockIsReadOnlyField.mockReturnValue(true);
			render(<BrandProfile {...defaultProps} />);
			const tiktokInput = document.getElementById('tiktok') as HTMLInputElement;
			expect(tiktokInput?.disabled).toBe(true);
		});

		it('social media fields are enabled when isReadOnlyField returns false', () => {
			mockIsReadOnlyField.mockReturnValue(false);
			render(<BrandProfile {...defaultProps} />);
			const tiktokInput = document.getElementById('tiktok') as HTMLInputElement;
			expect(tiktokInput?.disabled).toBe(false);
		});
	});

	describe('Save button state', () => {
		it('Save button is enabled when hasPermission returns true', () => {
			mockHasPermission.mockReturnValue(true);
			render(<BrandProfile {...defaultProps} />);
			const saveBtn = screen.getByText('Save').closest('button');
			expect(saveBtn).not.toBeDisabled();
		});

		it('Save button is disabled when hasPermission returns false and form is not dirty', () => {
			mockHasPermission.mockReturnValue(false);
			render(<BrandProfile {...defaultProps} />);
			const saveBtn = screen.getByText('Save').closest('button');
			expect(saveBtn).toBeDisabled();
		});

		it('Save button is enabled after making form dirty when hasPermission is false', async () => {
			mockHasPermission.mockReturnValue(false);
			render(<BrandProfile {...defaultProps} />);
			await act(async () => {
				fireEvent.change(screen.getByLabelText('Brand name'), {
					target: { value: 'Updated Brand Name' },
				});
			});
			await waitFor(() => {
				expect(screen.getByText('Save').closest('button')).not.toBeDisabled();
			});
		});

		it('Save button is disabled when SocialMedia validation fails', async () => {
			mockHasPermission.mockReturnValue(false);
			render(<BrandProfile {...defaultProps} />);
			await act(async () => {
				fireEvent.change(screen.getByLabelText('Brand name'), {
					target: { value: 'Updated Brand Name' },
				});
			});
			fireEvent.click(screen.getByTestId('trigger-invalid'));
			await waitFor(() => {
				expect(screen.getByText('Save').closest('button')).toBeDisabled();
			});
		});

		it('Save button is re-enabled when SocialMedia validation passes again', async () => {
			mockHasPermission.mockReturnValue(false);
			render(<BrandProfile {...defaultProps} />);
			await act(async () => {
				fireEvent.change(screen.getByLabelText('Brand name'), {
					target: { value: 'Updated Brand Name' },
				});
			});
			fireEvent.click(screen.getByTestId('trigger-invalid'));
			fireEvent.click(screen.getByTestId('trigger-valid'));
			await waitFor(() => {
				expect(screen.getByText('Save').closest('button')).not.toBeDisabled();
			});
		});
	});

	describe('Brand username validation', () => {
		it('calls validateUsernameAPI on blur when value has 3+ characters', async () => {
			mockValidateUsernameAPI.mockResolvedValue({
				data: { is_valid: true, username: 'testbrand' },
			});
			render(<BrandProfile {...defaultProps} />);

			await act(async () => {
				fireEvent.blur(screen.getByLabelText('Brand username'));
			});

			await waitFor(() => {
				expect(mockValidateUsernameAPI).toHaveBeenCalledWith({
					params: { username: 'testbrand' },
				});
			});
		});

		it('does NOT call validateUsernameAPI when value has fewer than 3 characters', async () => {
			render(<BrandProfile {...defaultProps} />);

			const usernameInput = screen.getByLabelText('Brand username');
			await act(async () => {
				fireEvent.change(usernameInput, { target: { value: 'ab' } });
				fireEvent.blur(usernameInput);
			});

			expect(mockValidateUsernameAPI).not.toHaveBeenCalled();
		});

		it('shows spinner while username is being validated', async () => {
			let resolvePromise!: (value: any) => void;
			const pendingPromise = new Promise((r) => {
				resolvePromise = r;
			});
			mockValidateUsernameAPI.mockReturnValue(pendingPromise);

			render(<BrandProfile {...defaultProps} />);
			fireEvent.blur(screen.getByLabelText('Brand username'));

			await waitFor(() => {
				expect(screen.getByTestId('spinner')).toBeInTheDocument();
			});

			await act(async () => {
				resolvePromise({ data: { is_valid: true, username: 'testbrand' } });
			});
		});

		it('hides spinner after username validation completes', async () => {
			mockValidateUsernameAPI.mockResolvedValue({
				data: { is_valid: true, username: 'testbrand' },
			});
			render(<BrandProfile {...defaultProps} />);

			await act(async () => {
				fireEvent.blur(screen.getByLabelText('Brand username'));
			});

			await waitFor(() => {
				expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
			});
		});

		it('updates username value in form when API returns a valid username', async () => {
			mockValidateUsernameAPI.mockResolvedValue({
				data: { is_valid: true, username: 'testbrand_valid' },
			});
			render(<BrandProfile {...defaultProps} />);

			await act(async () => {
				fireEvent.blur(screen.getByLabelText('Brand username'));
			});

			await waitFor(() => {
				const usernameInput = screen.getByLabelText('Brand username') as HTMLInputElement;
				expect(usernameInput.value).toBe('testbrand_valid');
			});
		});

		it('does not call updateBrandProfileAPI when brandUsername is empty (fails required validation)', async () => {
			mockUpdateBrandProfileAPI.mockResolvedValue({ code: 200 });

			render(
				<BrandProfile
					{...defaultProps}
					brandProfileData={makeBrandProfileData({ nickname: '' })}
				/>,
			);

			// Changing name triggers Yup validation, which catches the empty brandUsername
			await act(async () => {
				fireEvent.change(screen.getByLabelText('Brand name'), {
					target: { value: 'Updated Brand' },
				});
			});

			await act(async () => {
				fireEvent.click(screen.getByText('Save').closest('button')!);
			});

			// Yup required validation on brandUsername blocks the onSubmit handler
			await waitFor(() => {
				expect(mockUpdateBrandProfileAPI).not.toHaveBeenCalled();
			});
		});
	});

	describe('Form submission', () => {
		it('calls updateBrandProfileAPI when Save is clicked with a valid form', async () => {
			mockUpdateBrandProfileAPI.mockResolvedValue({ code: 200 });
			render(<BrandProfile {...defaultProps} />);

			await act(async () => {
				fireEvent.change(screen.getByLabelText('Brand name'), {
					target: { value: 'Updated Brand' },
				});
			});

			await act(async () => {
				fireEvent.click(screen.getByText('Save').closest('button')!);
			});

			await waitFor(() => {
				expect(mockUpdateBrandProfileAPI).toHaveBeenCalled();
			});
		});

		it('includes the updated name in the API payload', async () => {
			mockUpdateBrandProfileAPI.mockResolvedValue({ code: 200 });
			render(<BrandProfile {...defaultProps} />);

			await act(async () => {
				fireEvent.change(screen.getByLabelText('Brand name'), {
					target: { value: 'Updated Brand' },
				});
			});
			await act(async () => {
				fireEvent.click(screen.getByText('Save').closest('button')!);
			});

			await waitFor(() => {
				const [payload] = mockUpdateBrandProfileAPI.mock.calls[0];
				expect(payload.name).toBe('Updated Brand');
			});
		});

		it('shows success notification after successful update', async () => {
			mockUpdateBrandProfileAPI.mockResolvedValue({ code: 200 });
			render(<BrandProfile {...defaultProps} />);

			await act(async () => {
				fireEvent.change(screen.getByLabelText('Brand name'), {
					target: { value: 'Updated Brand' },
				});
			});
			await act(async () => {
				fireEvent.click(screen.getByText('Save').closest('button')!);
			});

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Success',
					'Brand profile updated successfully',
				);
			});
		});

		it('calls handleUpdate after successful update', async () => {
			const handleUpdate = vi.fn();
			mockUpdateBrandProfileAPI.mockResolvedValue({ code: 200 });
			render(<BrandProfile {...defaultProps} handleUpdate={handleUpdate} />);

			await act(async () => {
				fireEvent.change(screen.getByLabelText('Brand name'), {
					target: { value: 'Updated Brand' },
				});
			});
			await act(async () => {
				fireEvent.click(screen.getByText('Save').closest('button')!);
			});

			await waitFor(() => {
				expect(handleUpdate).toHaveBeenCalled();
			});
		});

		it('does not show success notification when API returns non-200 code', async () => {
			mockUpdateBrandProfileAPI.mockResolvedValue({ code: 400 });
			render(<BrandProfile {...defaultProps} />);

			await act(async () => {
				fireEvent.change(screen.getByLabelText('Brand name'), {
					target: { value: 'Updated Brand' },
				});
			});
			await act(async () => {
				fireEvent.click(screen.getByText('Save').closest('button')!);
			});

			await waitFor(() => {
				expect(mockShowNotification).not.toHaveBeenCalled();
			});
		});

		it('does not call handleUpdate when API returns non-200 code', async () => {
			const handleUpdate = vi.fn();
			mockUpdateBrandProfileAPI.mockResolvedValue({ code: 400 });
			render(<BrandProfile {...defaultProps} handleUpdate={handleUpdate} />);

			await act(async () => {
				fireEvent.change(screen.getByLabelText('Brand name'), {
					target: { value: 'Updated Brand' },
				});
			});
			await act(async () => {
				fireEvent.click(screen.getByText('Save').closest('button')!);
			});

			await waitFor(() => {
				expect(handleUpdate).not.toHaveBeenCalled();
			});
		});

		it('calls track analytics event after successful update', async () => {
			const mockTrack = vi.fn();
			mockUseRudderEvents.mockReturnValue({ track: mockTrack });
			mockUpdateBrandProfileAPI.mockResolvedValue({ code: 200 });

			render(<BrandProfile {...defaultProps} />);

			await act(async () => {
				fireEvent.change(screen.getByLabelText('Brand name'), {
					target: { value: 'Updated Brand' },
				});
			});
			await act(async () => {
				fireEvent.click(screen.getByText('Save').closest('button')!);
			});

			await waitFor(() => {
				expect(mockTrack).toHaveBeenCalledWith('BrandProfileUpdated', expect.any(Object));
			});
		});

		it('sends null bio in API payload when bio field is empty', async () => {
			mockUpdateBrandProfileAPI.mockResolvedValue({ code: 200 });
			render(
				<BrandProfile
					{...defaultProps}
					brandProfileData={makeBrandProfileData({ bio: '' })}
				/>,
			);

			await act(async () => {
				fireEvent.change(screen.getByLabelText('Brand name'), {
					target: { value: 'Updated Brand' },
				});
			});
			await act(async () => {
				fireEvent.click(screen.getByText('Save').closest('button')!);
			});

			await waitFor(() => {
				const [payload] = mockUpdateBrandProfileAPI.mock.calls[0];
				expect(payload.bio).toBeNull();
			});
		});

		it('includes profile_logo in API payload when image has been uploaded', async () => {
			mockUpdateBrandProfileAPI.mockResolvedValue({ code: 200 });
			render(<BrandProfile {...defaultProps} />);

			fireEvent.click(screen.getByTestId('upload-btn'));

			await act(async () => {
				fireEvent.change(screen.getByLabelText('Brand name'), {
					target: { value: 'Updated Brand' },
				});
			});
			await act(async () => {
				fireEvent.click(screen.getByText('Save').closest('button')!);
			});

			await waitFor(() => {
				const [payload] = mockUpdateBrandProfileAPI.mock.calls[0];
				expect(payload.profile_logo).toBe('new-logo.png');
			});
		});
	});

	describe('Image upload', () => {
		it('shows profile image initially when brandProfileData has profile_image', () => {
			render(<BrandProfile {...defaultProps} />);
			const profileImg = screen.getByTestId('profile-image') as HTMLImageElement;
			expect(profileImg.src).toContain('example.com/logo.png');
		});

		it('updates displayed profile image when upload callback is fired', async () => {
			render(<BrandProfile {...defaultProps} />);
			fireEvent.click(screen.getByTestId('upload-btn'));

			await waitFor(() => {
				const profileImg = screen.getByTestId('profile-image') as HTMLImageElement;
				expect(profileImg.src).toContain('cdn.example.com/new-logo.png');
			});
		});

		it('hides profile image element when remove is triggered', async () => {
			render(<BrandProfile {...defaultProps} />);
			expect(screen.getByTestId('profile-image')).toBeInTheDocument();

			fireEvent.click(screen.getByTestId('remove-image-btn'));

			await waitFor(() => {
				expect(screen.queryByTestId('profile-image')).not.toBeInTheDocument();
			});
		});
	});

	describe('Phone number', () => {
		it('renders phone input with initial value from brandProfileData', () => {
			render(<BrandProfile {...defaultProps} />);
			const phoneInput = screen.getByTestId('phone-input') as HTMLInputElement;
			expect(phoneInput.value).toBe('+12345678901');
		});

		it('updates phone value when phone input changes', () => {
			render(<BrandProfile {...defaultProps} />);
			const phoneInput = screen.getByTestId('phone-input');
			fireEvent.change(phoneInput, { target: { value: '+19876543210' } });
			expect((phoneInput as HTMLInputElement).value).toBe('+19876543210');
		});
	});

	describe('Social media field placeholders', () => {
		it('renders @username placeholder for tiktok field', () => {
			render(<BrandProfile {...defaultProps} />);
			expect(document.getElementById('tiktok')?.getAttribute('placeholder')).toBe(
				'@username',
			);
		});

		it('renders @username placeholder for instagram field', () => {
			render(<BrandProfile {...defaultProps} />);
			expect(document.getElementById('instagram')?.getAttribute('placeholder')).toBe(
				'@username',
			);
		});

		it('renders @username placeholder for twitter field', () => {
			render(<BrandProfile {...defaultProps} />);
			expect(document.getElementById('twitter')?.getAttribute('placeholder')).toBe(
				'@username',
			);
		});

		it('renders @username placeholder for youtube field', () => {
			render(<BrandProfile {...defaultProps} />);
			expect(document.getElementById('youtube')?.getAttribute('placeholder')).toBe(
				'@username',
			);
		});
	});
});
