'use client';

import { HTMLAttributes, useEffect, useState } from 'react';
import { useFormikContext } from 'formik';
import Icon from '@components/icon/Icon';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import Modal, { ModalBody, ModalHeader, ModalTitle } from '@components/bootstrap/Modal';
import ImageCropperAndUploader from '@common/partial/ImageProcessing/ImageCropperAndUploader';
import { defaultImg, onImageError } from '@common/function/onImageError';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import Button from '@components/bootstrap/Button';
import Tooltips from '@components/bootstrap/Tooltips';
import { SectionItemMetaDescription } from './SectionItemMetaDescription';
import { StyleFormValues } from './types';
import ActionButton from '../AccordionAction';
import { VariableInput } from './VariableInput';

interface SectionItemProps extends HTMLAttributes<HTMLDivElement> {
	parentIndex: number;
	index: number;
	onDeleteSection: () => void;
}

export const SectionItem = ({
	parentIndex,
	index,
	className,
	onDeleteSection,
}: SectionItemProps) => {
	const { values, touched, errors, handleChange, setFieldValue } =
		useFormikContext<StyleFormValues>();
	const [imageSource, setImageSource] = useState<string>('');
	const [isCropperModalOpen, setIsCropperModalOpen] = useState(false);
	const [selectedImageType, setSelectedImageType] = useState<'thumbnail' | 'cover' | null>(null);
	const [fileSizes, setFileSizes] = useState<{ cover?: number; thumbnail?: number }>({});

	const handleInputImage = (
		e: React.ChangeEvent<HTMLInputElement>,
		type: 'thumbnail' | 'cover',
	) => {
		e.preventDefault();

		// eslint-disable-next-line prefer-destructuring
		const files = e.target.files;
		if (files && files.length > 0) {
			const file = files[0];
			const maxSize = 1 * 1024 * 1024; // 1 MB

			if (file.size > maxSize) {
				console.warn('File too large. Max size is 1MB.');
				return;
			}

			setSelectedImageType(type); // ✅ store type (thumbnail / cover)
			setIsCropperModalOpen(true);

			const reader = new FileReader();
			reader.onload = () => setImageSource(reader.result as string);
			reader.readAsDataURL(file);
		}

		e.target.value = ''; // reset input
	};

	const handleOnCancel = () => {
		setImageSource('');
		setIsCropperModalOpen(false);
	};

	const coverUrl = values.styles?.[parentIndex].sections?.[index]?.cover;
	const thumbnailUrl = values.styles?.[parentIndex].sections?.[index]?.thumbnail;

	useEffect(() => {
		const fetchSize = async (url: string) => {
			try {
				const res = await fetch(url, { method: 'HEAD' });
				const size = res.headers.get('Content-Length');
				return size ? Number(size) : undefined;
			} catch (err) {
				console.error('Error fetching file size for', url, err);
				return undefined;
			}
		};

		(async () => {
			const [coverSize, thumbnailSize] = await Promise.all([
				coverUrl ? fetchSize(coverUrl) : undefined,
				thumbnailUrl ? fetchSize(thumbnailUrl) : undefined,
			]);
			setFileSizes({ cover: coverSize, thumbnail: thumbnailSize });
		})();
	}, [coverUrl, thumbnailUrl]);

	const formatBytes = (bytes?: number) => {
		if (!bytes) return '';
		if (bytes < 1024) return `${bytes} B`;
		if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
		return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
	};

	const handleDeleteImage = (type: 'thumbnail' | 'cover') => {
		if (type === 'thumbnail') {
			setFieldValue(`styles[${parentIndex}].sections[${index}].thumbnail`, null);
		} else {
			setFieldValue(`styles[${parentIndex}].sections[${index}].cover`, null);
		}

		// Optionally clear file size from state
		setFileSizes((prev) => ({
			...prev,
			[type]: undefined,
		}));
	};

	const renderImagePreview = (
		type: 'thumbnail' | 'cover',
		label: string,
		url: string | null | undefined,
		size?: number,
		disabled?: boolean,
	) => {
		if (!url) return null;

		return (
			<div className='col-6'>
				<p className='mb-1 text-gray-800 fw-medium'>{label}</p>
				<div className='bg-gray-100 p-3 border-radius-12 d-flex align-items-center gap-3'>
					<div className='d-flex align-items-center gap-3 w-100'>
						<img
							src={url || defaultImg('postCard')}
							width={40}
							height={40}
							className='border-radius-8 flex-shrink-0'
							alt={label}
							placeholder={defaultImg('postCard')}
							onError={(e) => onImageError(e, 'postCard')}
						/>
						<div className='d-flex flex-column'>
							<Tooltips title={url.split('/').pop()} placement='top' className='mb-3'>
								<span className='small text-gray-900 wb-break-all text-overflow-clamp-2'>
									{url.split('/').pop()}
								</span>
							</Tooltips>
							{size && (
								<span className='text-gray-600 small'>{formatBytes(size)}</span>
							)}
						</div>
					</div>
					<Button
						isLink
						className='p-0'
						isDisable={disabled}
						onClick={() => handleDeleteImage(type)}>
						<Icon icon='Delete' size='lg' className='text-gray-600 flex-shrink-0' />
					</Button>
				</div>
			</div>
		);
	};

	const [showGenerativeCover, setShowGenerativeCover] = useState(false);
	const [showGenerativeThumbnail, setShowGenerativeThumbnail] = useState(false);

	const handleAddGenerative = (type: 'cover' | 'thumbnail') => {
		if (type === 'cover') {
			setShowGenerativeCover(true);
			setFieldValue(`styles[${parentIndex}].sections[${index}].cover`, '');
		} else {
			setShowGenerativeThumbnail(true);
			setFieldValue(`styles[${parentIndex}].sections[${index}].thumbnail`, '');
		}
	};

	const section = values.styles?.[parentIndex].sections?.[index];

	const isValidThumbnailUrl = section?.thumbnail?.startsWith(process.env.NEXT_PUBLIC_MEDIA_URL);
	const isValidThumbnailVariable = section?.thumbnail?.startsWith('@');
	const isValidCoverUrl = section?.cover?.startsWith(process.env.NEXT_PUBLIC_MEDIA_URL);
	const isValidCoverVariable = section?.cover?.startsWith('@');

	// Check if field has been interacted with (has a value or was explicitly set to empty string)
	const hasThumbnailValue = section?.thumbnail !== null && section?.thumbnail !== undefined;
	const hasCoverValue = section?.cover !== null && section?.cover !== undefined;

	return (
		<>
			<Modal
				isOpen={isCropperModalOpen}
				setIsOpen={handleOnCancel}
				isCentered
				size='lg'
				isAnimation={false}>
				<ModalHeader setIsOpen={handleOnCancel} className='p-4'>
					<ModalTitle id='cropImage' className='fw-semibold text-center'>
						Add Section {selectedImageType === 'cover' ? 'Cover' : 'Thumbnail'}
					</ModalTitle>
				</ModalHeader>
				<ModalBody className='p-0'>
					<ImageCropperAndUploader
						imageSource={imageSource}
						aspectRatio={selectedImageType === 'cover' ? 9 / 16 : 1 / 1}
						targetFileName={
							selectedImageType === 'cover'
								? 'uploads/placement/cover/placementCover'
								: 'uploads/placement/thumbnail/placementThumbnail'
						}
						maxFileSizeMB={10}
						onModalClose={() => setIsCropperModalOpen(false)}
						onUploadUrlCreate={({ fileUrl }) => {
							if (selectedImageType === 'cover') {
								setFieldValue(
									`styles[${parentIndex}].sections[${index}].cover`,
									fileUrl,
								);
							} else {
								setFieldValue(
									`styles[${parentIndex}].sections[${index}].thumbnail`,
									fileUrl,
								);
							}
						}}
						onCancel={handleOnCancel}
					/>
				</ModalBody>
			</Modal>
			<div className={`w-100 rounded-4 p-3 ${className}`}>
				<div className='d-flex align-items-center w-100 gap-3'>
					<Icon
						icon='DragIndicator'
						size='2x'
						data-name='DragIndicator'
						className='text-black-50'
					/>
					<div className='w-100 d-flex flex-column gap-2'>
						<div className='align-items-end d-flex gap-3'>
							<VariableInput
								index={index}
								lable='Section Title'
								charLength={20}
								name={`styles[${parentIndex}]sections[${index}].title`}
								value={values.styles?.[parentIndex].sections?.[index]?.title || ''}
								touched={touched?.styles?.[parentIndex]?.sections?.[index]?.title}
								inputProps={{ disabled: isReadOnlyField('placement') }}
								error={
									// @ts-ignore
									errors?.styles?.[parentIndex]?.sections?.[index]
										?.title as string
								}
								placeholder='Enter @ to add variables or describe the style'
							/>
							{/* ACTION MENU */}
							<ActionButton
								onDelete={onDeleteSection}
								variant='sectionTitle'
								onInputImage={handleInputImage}
								onAddGenerative={handleAddGenerative}
							/>
						</div>

						<ChecksGroup className='d-flex align-items-center gap-2 my-2'>
							<Checks
								id={`styles[${parentIndex}]sections[${index}].subTitleToggle`}
								type='switch'
								onChange={handleChange}
								checked={values.styles[parentIndex].sections[index].subTitleToggle}
								isTouched={
									touched?.styles?.[parentIndex]?.sections?.[index]
										?.subTitleToggle
								}
								className='w-40px h-24px cursor-pointer'
								disabled={!hasPermission('placement', ['create', 'edit'], true)}
							/>

							<span className='text-gray-900 fw-medium'>Add Subtitle</span>
						</ChecksGroup>

						{values.styles[parentIndex].sections[index].subTitleToggle && (
							<div className='align-items-end d-flex gap-3'>
								<VariableInput
									index={index}
									lable='Section Subtitle'
									charLength={20}
									name={`styles[${parentIndex}]sections[${index}].sub_title`}
									value={
										values.styles?.[parentIndex].sections?.[index]?.sub_title ||
										''
									}
									touched={
										touched?.styles?.[parentIndex]?.sections?.[index]?.sub_title
									}
									inputProps={{ disabled: isReadOnlyField('placement') }}
									error={
										// @ts-ignore
										errors?.styles?.[parentIndex]?.sections?.[index]
											?.sub_title as string
									}
									placeholder='Enter @ to add variables or describe the style'
								/>
							</div>
						)}

						{/* GENERATIVE & VARIABLE INPUTS */}
						{(showGenerativeThumbnail ||
							isValidThumbnailVariable ||
							showGenerativeCover ||
							isValidCoverVariable ||
							(hasThumbnailValue && !isValidThumbnailUrl) ||
							(hasCoverValue && !isValidCoverUrl)) && (
							<div className='row my-2 gap-2'>
								{/* THUMBNAIL INPUT */}
								{(showGenerativeThumbnail ||
									isValidThumbnailVariable ||
									(hasThumbnailValue && !isValidThumbnailUrl)) && (
									<div className='col-12'>
										<VariableInput
											index={index}
											lable='Thumbnail'
											isRequired={false}
											name={`styles[${parentIndex}].sections[${index}].thumbnail`}
											value={section?.thumbnail || ''}
											touched={
												touched?.styles?.[parentIndex]?.sections?.[index]
													?.thumbnail
											}
											inputProps={{
												disabled: isReadOnlyField('placement'),
											}}
											error={
												// @ts-ignore
												errors?.styles?.[parentIndex]?.sections?.[index]
													?.thumbnail as string
											}
											placeholder='Enter @ to add variables or describe the style'
										/>
									</div>
								)}

								{/* COVER INPUT */}
								{(showGenerativeCover ||
									isValidCoverVariable ||
									(hasCoverValue && !isValidCoverUrl)) && (
									<div className='col-12'>
										<VariableInput
											index={index}
											lable='Cover'
											isRequired={false}
											name={`styles[${parentIndex}].sections[${index}].cover`}
											value={section?.cover || ''}
											touched={
												touched?.styles?.[parentIndex]?.sections?.[index]
													?.cover
											}
											inputProps={{
												disabled: isReadOnlyField('placement'),
											}}
											error={
												// @ts-ignore
												errors?.styles?.[parentIndex]?.sections?.[index]
													?.cover as string
											}
											placeholder='Enter @ to add variables or describe the style'
										/>
									</div>
								)}
							</div>
						)}

						{/* IMAGE PREVIEW */}
						{(isValidThumbnailUrl || isValidCoverUrl) && (
							<div className='row'>
								{isValidThumbnailUrl &&
									renderImagePreview(
										'thumbnail',
										'Thumbnail',
										section?.thumbnail,
										fileSizes.thumbnail,
										!hasPermission('placement', ['create', 'edit'], true),
									)}
								{isValidCoverUrl &&
									renderImagePreview(
										'cover',
										'Cover',
										section?.cover,
										fileSizes.cover,
										!hasPermission('placement', ['create', 'edit'], true),
									)}
							</div>
						)}

						<SectionItemMetaDescription
							parentIndex={parentIndex}
							index={index}
							disabled={isReadOnlyField('placement')}
						/>
					</div>
				</div>
			</div>
		</>
	);
};
