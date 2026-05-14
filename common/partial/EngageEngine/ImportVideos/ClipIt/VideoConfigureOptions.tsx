import React, { useEffect, useState } from 'react';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import Tooltips from '@components/bootstrap/Tooltips';
import Icon from '@components/icon/Icon';
import { isReadOnlyField } from '@common/function/permissionUtils';

type TOption = {
	id: string;
	label: string;
	category: 'in-video-features' | 'metadata-features' | 'settings' | 'advanced';
};
type TCaptionData = { type: 'bestFit' | 'custom'; style: null | string };
type TCaptionStyle = { id: string; url: string };

/* Caption option component */
const CaptionType = ({
	captionData,
	setCaptionData,
	defaultCaptionStyleId,
}: {
	captionData: TCaptionData;
	setCaptionData: (data: TCaptionData) => void;
	defaultCaptionStyleId: string;
}) => {
	const captionOptions = [
		{ id: 'bestFit', label: 'Best fit' },
		{ id: 'custom', label: 'Custom' },
	];

	const onTypeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const type = e.target.value;
		setCaptionData({
			type: type as TCaptionData['type'],
			style: type === 'bestFit' ? null : defaultCaptionStyleId,
		});
	};

	return captionOptions.map((option) => (
		<label
			className='d-block bg-white border border-radius-8 p-2 px-3 text-nowrap'
			htmlFor={option.id}
			key={option.id}>
			<Checks
				type='radio'
				id={option.id}
				label={option.label}
				name={option.id}
				value={option.id}
				onChange={onTypeChange}
				checked={captionData.type}
				className='w-14px h-14px'
			/>
		</label>
	));
};

/* Text style component */
const TextStyleSelector = ({
	captionStyles,
	selectedTextStyle,
	onSelectTextStyle,
}: {
	captionStyles: TCaptionStyle[];
	selectedTextStyle: TCaptionData['style'];
	onSelectTextStyle: (id: TCaptionData['style']) => void;
}) => {
	return captionStyles.map((item: TCaptionStyle) => (
		<label className='d-flex align-items-center text-nowrap' htmlFor={item.id} key={item.id}>
			<Checks
				type='radio'
				id={item.id}
				name={item.id}
				value={item.id}
				onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
					onSelectTextStyle(e.target.value)
				}
				isInline
				checked={selectedTextStyle || ''}
				className='w-16px h-16px'
			/>
			<span className='border border-2 border-radius-8 user-select-none'>
				{/* eslint-disable-next-line @next/next/no-img-element */}
				<img
					className='border-radius-6 bg-black object-fit-contain'
					alt={item?.id}
					src={item?.url}
					style={{ width: '120px', height: '40px' }}
				/>
			</span>
		</label>
	));
};

const VideoConfigureOptions = ({
	videoConfigOptions,
	onChangeOption,
	showCaptionStyle,
	kind,
}: {
	videoConfigOptions: any;
	onChangeOption: any;
	showCaptionStyle: boolean;
	kind?: 'upload' | 'clipit';
}) => {
	const [captionStyles, setCaptionStyles] = useState<TCaptionStyle[]>([]);
	const [captionData, setCaptionData] = useState<TCaptionData>({
		type: 'bestFit',
		style: null,
	});

	const configureOptions: TOption[] = [
		{ id: 'title', label: 'Show Title on Video', category: 'in-video-features' },
		{ id: 'bg_music', label: 'Add background music', category: 'in-video-features' },
		{ id: 'caption', label: 'Show captions', category: 'in-video-features' },
		...(kind !== 'upload'
			? ([
					{ id: 'ai_image', label: 'AI Image', category: 'in-video-features' },
					{ id: 'gif', label: 'GIFs', category: 'in-video-features' },
					{ id: 'transition', label: 'Transitions', category: 'in-video-features' },
			  ] as TOption[])
			: []),
		{ id: 'description', label: 'Add description', category: 'metadata-features' },
		{ id: 'smart_crop', label: 'Smart crop', category: 'advanced' },
		{ id: 'clickbait_thumbnail', label: 'Add clickbait thumbnail', category: 'advanced' },
		{ id: 'merge_clip', label: 'Merge videos into clips', category: 'advanced' },
	];

	const handleOptionChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const { value, checked } = event.target;
		if (value === 'caption' && !checked) {
			onChangeOption((prev: { [key: string]: boolean }) => ({
				...prev,
				[value]: checked,
				custom_caption_style: null,
			}));
		} else if (value === 'caption' && checked) {
			onChangeOption((prev: { [key: string]: boolean }) => ({ ...prev, [value]: checked }));
			setCaptionData((prev) => ({ ...prev, type: 'bestFit' }));
		} else {
			onChangeOption((prev: { [key: string]: boolean }) => ({ ...prev, [value]: checked }));
		}
	};

	const handleCaptionChange = (props: TCaptionData) => {
		setCaptionData(props);
		onChangeOption((prev: { [key: string]: boolean | string | null }) => ({
			...prev,
			// eslint-disable-next-line react/prop-types
			custom_caption_style: props?.style,
		}));
	};

	const tooltipContents: { [key: string]: string | JSX.Element } = {
		title: 'Add a title to highlight your video’s key message.',
		bg_music: 'Enhance your video with background music.',
		caption: 'Automatically generate captions for your video.',
		description: 'Add additional context to the generated video',
		ai_image: 'Add AI-generated images for better engagement.',
		gif: 'Add dynamic GIFs to make your clips more engaging and fun.',
		transition: 'Add transitions for seamless video cuts',
		smart_crop: 'Automatically centres and focuses on the person speaking in the video.',
		clickbait_thumbnail: 'Create an eye-catching thumbnail to boost views.',
		merge_clip: 'Coming soon',
	};

	const renderTooltips = (optionId: string) => (
		<Tooltips className='mb-2' title={tooltipContents[optionId] ?? ''}>
			<Icon icon='InfoOutline' size='lg' className='text-gray-600' />
		</Tooltips>
	);

	const renderCheckboxes = (options: TOption[], category: TOption['category']) =>
		options.map((option: TOption, index) => {
			if (option.category === category) {
				return (
					<div className='' key={option.id}>
						<label
							className='d-inline-flex bg-white border border-radius-8 p-2 px-3 text-nowrap'
							htmlFor={`${category}-option-${index}`}>
							<Checks
								type='checkbox'
								id={`${category}-option-${index}`}
								label={option.label}
								name='videoOptions'
								value={option.id}
								onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
									handleOptionChange(e)
								}
								checked={videoConfigOptions[option.id]}
								isInline
								disabled={
									option.label === 'Merge videos into clips' ||
									isReadOnlyField('import')
								}
							/>
							{renderTooltips(option.id)}
						</label>
					</div>
				);
			}
			return null;
		});

	const fetchCaptionStyles = async () => {
		try {
			const response = await fetch(process.env.NEXT_PUBLIC_DS_CAPTIONS_API_URL);
			const data = await response.json();
			setCaptionStyles(data);
		} catch (error) {
			console.error('Error fetching caption styles:', error);
		}
	};

	useEffect(() => {
		fetchCaptionStyles();
	}, []);

	return (
		<ChecksGroup>
			<div className='row g-4'>
				{/* In-Video Features */}
				<div className='col-12'>
					<p className='fw-semibold text-gray-800 mb-2'>In-Video Features</p>
					<div className='d-flex flex-shrink-0 flex-wrap gap-3'>
						{renderCheckboxes(configureOptions, 'in-video-features')}
					</div>
				</div>

				{/* Metadata Features */}
				<div className='col-12'>
					<p className='fw-semibold text-gray-800 mb-2'>Metadata Features</p>
					<div className='d-flex flex-shrink-0 flex-wrap gap-3'>
						{renderCheckboxes(configureOptions, 'metadata-features')}
					</div>
				</div>

				{/* Caption Styles */}
				{showCaptionStyle && (
					<>
						<div className='col-12'>
							<p className='fw-semibold text-gray-800 mb-2'>Caption style</p>
							<div className='d-flex flex-shrink-0 flex-wrap gap-3'>
								<CaptionType
									captionData={captionData}
									setCaptionData={handleCaptionChange}
									defaultCaptionStyleId={captionStyles[0]?.id}
								/>
							</div>
						</div>
						{captionData?.type === 'custom' && (
							<>
								<div className='col-12'>
									<small className='text-gray-600'>
										Select a style to be applied in all the clips
									</small>
								</div>
								<div className='col-12 mt-3'>
									<div className='d-flex flex-shrink-0 flex-wrap gap-3'>
										<TextStyleSelector
											captionStyles={captionStyles}
											selectedTextStyle={captionData.style}
											onSelectTextStyle={(style) =>
												handleCaptionChange({ ...captionData, style })
											}
										/>
									</div>
								</div>
							</>
						)}
					</>
				)}

				{/* Advanced Features */}
				<div className='col-12'>
					<p className='fw-semibold text-gray-800 mb-2'>Advanced</p>
					<div className='d-flex flex-shrink-0 flex-wrap gap-3'>
						{renderCheckboxes(configureOptions, 'advanced')}
					</div>
				</div>
			</div>
		</ChecksGroup>
	);
};

export default VideoConfigureOptions;
