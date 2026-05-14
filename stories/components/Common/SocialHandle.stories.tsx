import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import classNames from 'classnames';
import YouTube from '@assets/icons/youtube.svg';
import TikTok from '@assets/icons/tiktok.svg';
import Instagram from '@assets/icons/instagram.svg';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import Label from '@components/bootstrap/forms/Label';
import Tooltips from '@components/bootstrap/Tooltips';
import Input from '@components/bootstrap/forms/Input';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import { Frame, Stack } from '../../_utils';

// ── Types ─────────────────────────────────────────────────────────────────────

type Platform = 'youtube' | 'tiktok' | 'instagram';

interface HandleItem {
	uid: number;
	platform: Platform;
	inputValue: string;
	disabled: boolean;
}

interface PlatformOption {
	value: Platform;
	icon: string;
	placeholder: string;
}

// ── Fixtures ──────────────────────────────────────────────────────────────────

const PLATFORMS: PlatformOption[] = [
	{ value: 'youtube', icon: YouTube, placeholder: 'YouTube handle' },
	{ value: 'tiktok', icon: TikTok, placeholder: 'TikTok handle' },
	{ value: 'instagram', icon: Instagram, placeholder: 'Instagram handle' },
];

const MAX_HANDLES = 20;
let uidCounter = 0;
const uid = () => {
	uidCounter += 1;
	return uidCounter;
};

const makeHandle = (
	platform: Platform = 'youtube',
	inputValue = '',
	disabled = false,
): HandleItem => ({
	uid: uid(),
	platform,
	inputValue,
	disabled,
});

// ── CustomSelect (platform dropdown) ─────────────────────────────────────────

interface CustomSelectProps {
	selected: Platform;
	isOpen: boolean;
	onToggle: () => void;
	onChange: (platform: Platform) => void;
	disabled?: boolean;
}

const CustomSelect = ({ selected, isOpen, onToggle, onChange, disabled }: CustomSelectProps) => {
	const selectedOption = PLATFORMS.find((p) => p.value === selected)!;
	const otherOptions = PLATFORMS.filter((p) => p.value !== selected);

	return (
		<div className='custom-select'>
			<Dropdown direction='start'>
				<DropdownToggle hasIcon={false}>
					<Button
						className='bg-gray-100 px-3 py-2 border-0 d-flex align-items-center pe-2 h-34px'
						style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0 }}
						onClick={onToggle}
						aria-label='Select social media'
						isDisable={disabled}>
						<img
							src={selectedOption.icon}
							alt={selectedOption.value}
							className='w-20px h-20px'
						/>
						<Icon icon='KeyboardArrowDown' className='ms-2' />
					</Button>
				</DropdownToggle>
				<DropdownMenu className='py-2 z-2' isOpen={isOpen}>
					{otherOptions.map((option) => (
						<DropdownItem className='px-2' onClick={() => {}} key={option.value}>
							<Button
								className='select-option bg-white border-0 d-flex'
								onClick={() => {
									onChange(option.value);
									onToggle();
								}}>
								<img
									src={option.icon}
									alt={option.value}
									className='w-20px h-20px'
								/>
								<span className='text-gray-600 fw-normal text-capitalize ms-3'>
									{option.value}
								</span>
							</Button>
						</DropdownItem>
					))}
				</DropdownMenu>
			</Dropdown>
		</div>
	);
};

// ── SocialMediaForm ───────────────────────────────────────────────────────────

interface SocialMediaFormProps {
	initialHandles?: HandleItem[];
	entireDisabled?: boolean;
}

const SocialMediaForm = ({
	initialHandles = [makeHandle('youtube')],
	entireDisabled = false,
}: SocialMediaFormProps) => {
	const [handles, setHandles] = useState<HandleItem[]>(initialHandles);
	const [openDropdownUid, setOpenDropdownUid] = useState<number | null>(null);

	const updateHandle = (targetUid: number, patch: Partial<HandleItem>) =>
		setHandles((prev) => prev.map((h) => (h.uid === targetUid ? { ...h, ...patch } : h)));

	const removeHandle = (targetUid: number) =>
		setHandles((prev) => prev.filter((h) => h.uid !== targetUid));

	const addHandle = () => {
		if (handles.length < MAX_HANDLES) {
			setHandles((prev) => [...prev, makeHandle('youtube')]);
		}
	};

	const isDuplicate = (h: HandleItem) =>
		handles.some(
			(other) =>
				other.uid !== h.uid &&
				other.platform === h.platform &&
				other.inputValue !== '' &&
				other.inputValue === h.inputValue,
		);

	return (
		<>
			<Label htmlFor='social-handles'>
				Social Media Handles
				<span className='text-danger'>
					{' '}
					*
					<Tooltips
						className='ms-3'
						placement='right'
						title='Social Media Handles will be used to import from and curate content for brands'>
						<Icon icon='Info' className='ms-2 fs-5 text-gray-600' />
					</Tooltips>
				</span>
			</Label>

			{handles.map((handle) => {
				const option = PLATFORMS.find((p) => p.value === handle.platform)!;
				const duplicate = isDuplicate(handle);

				return (
					<div
						key={handle.uid}
						className='position-relative mb-0 d-flex align-items-start mb-2'>
						<CustomSelect
							selected={handle.platform}
							isOpen={openDropdownUid === handle.uid}
							onToggle={() =>
								setOpenDropdownUid((prev) =>
									prev === handle.uid ? null : handle.uid,
								)
							}
							onChange={(platform) => updateHandle(handle.uid, { platform })}
							disabled={entireDisabled || handle.disabled}
						/>

						<div className='w-100 z-1 position-relative'>
							<Input
								id={`handle-${handle.uid}`}
								type='text'
								value={handle.inputValue}
								placeholder={option.placeholder}
								onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
									updateHandle(handle.uid, { inputValue: e.target.value })
								}
								style={{
									paddingLeft: '10px',
									borderTopLeftRadius: 0,
									borderBottomLeftRadius: 0,
								}}
								disabled={entireDisabled || handle.disabled}
								className={classNames({ 'border-danger shadow-none': duplicate })}
							/>
							{duplicate && (
								<p className='small text-danger mb-0 margin-top-4'>
									Social media handle exists. Please try another one
								</p>
							)}
						</div>

						{handles.length > 1 && (
							<Button
								className='btn bg-gray-100 border-radius-8 ms-2 border-0'
								onClick={() => removeHandle(handle.uid)}
								isDisable={entireDisabled}
								aria-label='Delete'>
								<Icon icon='Delete' size='lg' className='text-gray-600' />
							</Button>
						)}
					</div>
				);
			})}

			<Button
				type='button'
				color='primary'
				className='px-3'
				isLink
				icon='Add'
				onClick={addHandle}
				isDisable={entireDisabled || handles.length >= MAX_HANDLES}>
				Add Social Handle
			</Button>

			{handles.length >= MAX_HANDLES && (
				<p className='text-danger small'>
					You cannot add more than 20 social media handles.
				</p>
			)}
		</>
	);
};

// ── Meta ──────────────────────────────────────────────────────────────────────

const meta: Meta<typeof SocialMediaForm> = {
	title: 'Components/Common/SocialHandle',
	component: SocialMediaForm,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof SocialMediaForm>;

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => (
		<Frame width={560}>
			<SocialMediaForm initialHandles={[makeHandle('youtube')]} />
		</Frame>
	),
};

export const AllPlatforms: Story = {
	render: () => (
		<Frame width={560}>
			<SocialMediaForm
				initialHandles={[
					makeHandle('youtube', 'MyBrandYT'),
					makeHandle('tiktok', 'MyBrandTK'),
					makeHandle('instagram', 'MyBrandIG'),
				]}
			/>
		</Frame>
	),
};

export const ExistingHandles: Story = {
	render: () => (
		<Frame width={560}>
			<SocialMediaForm
				initialHandles={[
					makeHandle('youtube', 'MyBrandYT', true),
					makeHandle('instagram', 'MyBrandIG', true),
				]}
			/>
		</Frame>
	),
};

export const MixedHandles: Story = {
	render: () => (
		<Frame width={560}>
			<SocialMediaForm
				initialHandles={[
					makeHandle('youtube', 'ExistingChannel', true),
					makeHandle('tiktok', ''),
				]}
			/>
		</Frame>
	),
};

export const Disabled: Story = {
	render: () => (
		<Frame width={560}>
			<SocialMediaForm
				entireDisabled
				initialHandles={[
					makeHandle('youtube', 'MyBrandYT', true),
					makeHandle('instagram', 'MyBrandIG', true),
				]}
			/>
		</Frame>
	),
};

export const MaxHandles: Story = {
	render: () => (
		<Frame width={560}>
			<SocialMediaForm
				initialHandles={Array.from({ length: 20 }, (_, i) =>
					makeHandle(
						(['youtube', 'tiktok', 'instagram'] as const)[i % 3],
						`handle_${i + 1}`,
					),
				)}
			/>
		</Frame>
	),
};

export const SingleNonRemovable: Story = {
	render: () => (
		<Stack width={560} gap='0.5rem'>
			<p style={{ fontSize: 13, color: '#6c757d', margin: 0 }}>
				One handle — delete button hidden when only one row exists
			</p>
			<SocialMediaForm initialHandles={[makeHandle('instagram', 'OnlyHandle')]} />
		</Stack>
	),
};

export const DuplicateDetection: Story = {
	render: () => (
		<Frame width={560}>
			<SocialMediaForm
				initialHandles={[
					makeHandle('youtube', 'SameHandle'),
					makeHandle('youtube', 'SameHandle'),
				]}
			/>
		</Frame>
	),
};
