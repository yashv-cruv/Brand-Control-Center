import { useState, useRef, useCallback } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import classNames from 'classnames';
// @ts-ignore
import TagsInput from 'react-tagsinput';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import { sanitizeInput } from '@components/bootstrap/utils';
import { Frame, Stack } from '../../_utils';

// ── Types ─────────────────────────────────────────────────────────────────────

interface InputWithBadgeProps {
	label: string;
	placeholder?: string;
	charLength?: number;
	initialTags?: string[];
	disabled?: boolean;
	error?: string;
}

// ── Component ─────────────────────────────────────────────────────────────────

const InputWithBadge = ({
	label,
	placeholder = 'Type and press Enter to add a tag',
	charLength = 500,
	initialTags = [],
	disabled = false,
	error,
}: InputWithBadgeProps) => {
	const [tags, setTags] = useState<string[]>(initialTags);
	const inputRef = useRef<any>(null);

	const renderInput = useCallback(
		(props: {
			onChange: React.ChangeEventHandler<HTMLInputElement>;
			value: string;
			[key: string]: any;
		}) => {
			const { onChange, value, ...other } = props;
			const handleChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
				const sanitized = sanitizeInput(e.target.value);
				onChange({ ...e, target: { ...e.target, value: sanitized } });
			};
			return (
				<input
					id='tags'
					type='text'
					placeholder={placeholder}
					onChange={handleChange}
					value={value}
					{...other}
				/>
			);
		},
		[placeholder],
	);

	const onChangeInput = (tag: string) => {
		if (tag.endsWith('::') && inputRef.current) {
			inputRef.current.accept();
		}
	};

	const pasteSplit = (data: string): string[] =>
		data
			.split(/::/)
			.map((d) => d.trim())
			.filter(Boolean);

	const handleChange = (newTags: string[]) => {
		const sanitized = newTags.filter((t) => t.trim() !== '').map((t) => sanitizeInput(t));
		setTags(sanitized);
	};

	const hasError = error !== undefined && tags.length === 0;
	const currentCharLength = tags.join('').length;

	return (
		<div
			className={classNames('col-12 mb-3 react-tagsinput-textarea', {
				disabled,
			})}>
			<FormGroup
				className={hasError ? 'error' : 'no-error'}
				id='inputWithBadge'
				label={label}
				currentCharLength={currentCharLength}
				charLength={charLength}
				isRequired>
				<TagsInput
					ref={inputRef}
					value={tags}
					onChange={handleChange}
					addOnPaste
					onChangeInput={(tag: string) => onChangeInput(sanitizeInput(tag))}
					renderInput={renderInput}
					disabled={disabled}
					pasteSplit={(data: string) => pasteSplit(sanitizeInput(data))}
				/>
				<small className='text-gray-600'>
					Press Enter after each keyword to add multiple keywords
				</small>
				{/* {hasError && (
					<div className='error mt-1 small text-danger'>{error}</div>
				)} */}
			</FormGroup>
		</div>
	);
};

// ── Meta ──────────────────────────────────────────────────────────────────────

const meta: Meta<typeof InputWithBadge> = {
	title: 'Components/Common/InputWithBadge',
	component: InputWithBadge,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof InputWithBadge>;

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => (
		<Frame width={600}>
			<InputWithBadge
				label='Values'
				placeholder="List the principles that guide your brand's actions and decisions."
				charLength={500}
			/>
		</Frame>
	),
};

export const WithTags: Story = {
	render: () => (
		<Frame width={600}>
			<InputWithBadge
				label='Values'
				placeholder="List the principles that guide your brand's actions and decisions."
				charLength={500}
				initialTags={['Integrity', 'Innovation', 'Transparency', 'Customer First']}
			/>
		</Frame>
	),
};

export const Interactive: Story = {
	render: () => {
		const [tags, setTags] = useState<string[]>([]);
		const inputRef = useRef<any>(null);

		const renderInput = (props: any) => {
			const { onChange, value, ...other } = props;
			const handleChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
				const sanitized = sanitizeInput(e.target.value);
				onChange({ ...e, target: { ...e.target, value: sanitized } });
			};
			return (
				<input
					id='tags-interactive'
					type='text'
					placeholder="List the principles that guide your brand's actions and decisions."
					onChange={handleChange}
					value={value}
					{...other}
				/>
			);
		};

		const handleChange = (newTags: string[]) => {
			const sanitized = newTags.filter((t) => t.trim() !== '').map((t) => sanitizeInput(t));
			setTags(sanitized);
		};

		const currentLength = tags.join('').length;
		const isNearLimit = currentLength > 450;

		return (
			<Frame width={600}>
				<div className={classNames('col-12 mb-3 react-tagsinput-textarea')}>
					<FormGroup
						id='values-interactive'
						label='Values'
						currentCharLength={currentLength}
						charLength={500}
						isRequired>
						<TagsInput
							ref={inputRef}
							value={tags}
							onChange={handleChange}
							addOnPaste
							onChangeInput={(tag: string) => {
								if (tag.endsWith('::') && inputRef.current)
									inputRef.current.accept();
							}}
							renderInput={renderInput}
							pasteSplit={(data: string) =>
								data
									.split(/::/)
									.map((d: string) => d.trim())
									.filter(Boolean)
							}
						/>
						<small className='text-gray-600'>
							Press Enter after each keyword to add multiple keywords
						</small>
					</FormGroup>
				</div>
				<p
					style={{
						fontSize: 13,
						color: isNearLimit ? '#dc3545' : '#6c757d',
						marginTop: '-0.5rem',
					}}>
					{currentLength} / 500 chars used &mdash; {tags.length} tag
					{tags.length !== 1 ? 's' : ''} added
				</p>
			</Frame>
		);
	},
};

export const WithError: Story = {
	render: () => (
		<Frame width={600}>
			<InputWithBadge
				label='Values'
				placeholder="List the principles that guide your brand's actions and decisions."
				charLength={500}
				error='Required'
			/>
		</Frame>
	),
};

export const Disabled: Story = {
	render: () => (
		<Frame width={600}>
			<InputWithBadge
				label='Values'
				placeholder="List the principles that guide your brand's actions and decisions."
				charLength={500}
				initialTags={['Integrity', 'Innovation', 'Transparency']}
				disabled
			/>
		</Frame>
	),
};

export const AllVariants: Story = {
	render: () => (
		<Stack width={600} gap='1.5rem'>
			<div>
				<p style={{ fontWeight: 600, fontSize: 13, marginBottom: '0.5rem' }}>
					Empty (default)
				</p>
				<InputWithBadge label="Do's" placeholder="Enter Do's" charLength={1000} />
			</div>
			<div>
				<p style={{ fontWeight: 600, fontSize: 13, marginBottom: '0.5rem' }}>
					With pre-filled tags
				</p>
				<InputWithBadge
					label="Don't"
					placeholder="Enter Don'ts"
					charLength={1000}
					initialTags={['No spam', 'No misleading content', 'No off-brand language']}
				/>
			</div>
			<div>
				<p style={{ fontWeight: 600, fontSize: 13, marginBottom: '0.5rem' }}>Error state</p>
				<InputWithBadge label='Values' charLength={500} error='Required' />
			</div>
			<div>
				<p style={{ fontWeight: 600, fontSize: 13, marginBottom: '0.5rem' }}>
					Disabled (read-only)
				</p>
				<InputWithBadge
					label='Values'
					charLength={500}
					initialTags={['Integrity', 'Innovation']}
					disabled
				/>
			</div>
		</Stack>
	),
};
