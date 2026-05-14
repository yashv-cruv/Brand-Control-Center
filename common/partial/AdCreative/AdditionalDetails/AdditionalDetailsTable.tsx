// eslint-disable-next-line eslint-comments/disable-enable-pair
/* eslint-disable jsx-a11y/control-has-associated-label */
import React, { useState } from 'react';
import classNames from 'classnames';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Checks from '@components/bootstrap/forms/Checks';
import { DragDropContext, Draggable, Droppable, OnDragEndResponder } from '@hello-pangea/dnd';
import Icon from '@components/icon/Icon';
import Textarea from '@components/bootstrap/forms/Textarea';
import { FormikProps } from 'formik';
import { createUseStyles } from 'react-jss';
import Tooltips from '@components/bootstrap/Tooltips';
import { VideoPostType } from '@common/partial/AdCreative/type';
import EditVideoSettings from './EditVideoSettings';

const useStyles = createUseStyles({
	imageContainer: {
		height: '112px',
		aspectRatio: 9 / 16,
	},
	imageBackground: {
		backgroundColor: 'rgba(0, 0, 0, 0.5)',
		opacity: 0,
		transition: 'opacity 0.3s, visibility 0.3s',
	},
	imageContainerHover: {
		'&:hover $imageBackground': {
			opacity: 1,
			visibility: 'visible',
		},
	},
});

interface FormValues {
	posts: VideoPostType[];
}

const columns = [
	{ key: 'Posts', label: 'Posts', isSort: true, style: { width: '10%' }, tooltipText: '' },
	{ key: 'Ad Copy', label: 'Ad Copy', isSort: true, style: { width: '20%' }, tooltipText: '' },
	{
		key: 'Call-to-Action',
		label: 'Call-to-Action',
		isSort: true,
		style: { width: '20%' },
		tooltipText: '',
	},
	{
		key: 'Fetch Metadata',
		label: 'Fetch Metadata',
		isSort: true,
		style: { width: '10%' },
		tooltipText: `Turning this on will replace your ad copy with the title from the link's metadata in the output`,
	},
	{ key: 'Hashtags', label: 'Hashtags', action: true, style: { width: '20%' }, tooltipText: '' },
	{
		key: 'Pixel URL',
		label: 'Pixel URL',
		action: true,
		style: { width: '20%' },
		tooltipText: 'Pixel URL tracks user interactions and conversions from your ad',
	},
];

const AdditionalDetailsTable = ({ formik }: { formik: FormikProps<FormValues> }) => {
	const styles = useStyles();
	const [videoModal, setVideoModal] = useState<boolean>(false);
	const [currentVideoIndex, setCurrentVideoIndex] = useState<number>(0);

	const handleOnDragEnd: OnDragEndResponder = (result) => {
		const { destination, source } = result;

		if (!destination || destination.index === source.index) return;

		const reorderedPosts = Array.from(formik.values.posts);
		const [movedPost] = reorderedPosts.splice(source.index, 1);
		reorderedPosts.splice(destination.index, 0, movedPost);

		formik.setFieldValue('posts', reorderedPosts);
	};

	function validateCta(cta: any) {
		const hasText = cta.text?.length !== 0;
		const hasLink = !!cta.link;

		if ((hasText && !hasLink) || (!hasText && hasLink)) {
			return (
				<small className='text-danger'>
					Either both text and link must be provided, or neither.
				</small>
			);
		}

		return null;
	}

	return (
		<div>
			<EditVideoSettings
				isOpen={videoModal}
				setIsOpen={setVideoModal}
				currentVideoIndex={currentVideoIndex}
				formik={formik}
			/>
			<form>
				<table className='table table-custom'>
					<thead>
						<tr>
							{columns.map((column) => (
								<th
									key={column.key}
									style={{ ...column.style, minWidth: '8px' }}
									aria-label={column.action ? 'action-col' : `${column.key}-col`}
									className={classNames('bg-gray-200 py-3 px-3 text-gray-800', {
										'cursor-pointer': column.isSort,
									})}
									scope='col'>
									<div className='d-flex gap-1 align-items-center'>
										{column.tooltipText ? (
											<Tooltips
												title={column.tooltipText}
												placement='top'
												className='mb-3'>
												{column.label}
											</Tooltips>
										) : (
											column.label
										)}
									</div>
								</th>
							))}
						</tr>
					</thead>
					<DragDropContext onDragEnd={handleOnDragEnd}>
						<Droppable droppableId='postsTable' type='CARD'>
							{(provided: any) => (
								<tbody ref={provided.innerRef} {...provided.droppableProps}>
									{formik.values.posts.map((post: any, index) => (
										<Draggable
											key={post.video_id}
											draggableId={post.video_id}
											index={index}>
											{(dprovided, snapshot) => (
												<tr
													ref={(ref) => {
														dprovided.innerRef(ref);

														if (snapshot.isDragging && ref) {
															ref.style.width = `${ref.clientWidth}px`;
														} else if (!snapshot.isDragging && ref) {
															ref.style.width = '';
														}
													}}
													{...dprovided.draggableProps}
													{...dprovided.dragHandleProps}
													style={{
														...dprovided.draggableProps.style,
														userSelect: 'none',
														background: snapshot.isDragging
															? 'lightgrey'
															: '',
														display: snapshot.isDragging ? 'table' : '',
													}}
													className='cursor-pointer'>
													<td className='w-10'>
														<div className='d-flex align-items-center gap-2'>
															<Icon
																icon='DragIndicator'
																size='2x'
																className='text-gray-400'
															/>
															{/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
															<div
																onClick={() => {
																	setCurrentVideoIndex(index);
																	setVideoModal(true);
																}}
																className={`position-relative border-radius-6 ${styles.imageContainer} ${styles.imageContainerHover}`}>
																<img
																	src={post.video_thumbnail_url}
																	className='h-100 w-100 border-radius-6'
																	alt='Profile'
																/>

																<div
																	className={`align-items-center border-radius-6 d-flex h-100 imageBackground-0-2-46 justify-content-center left-0 overflow-hidden position-absolute text-white top-0 w-100 ${styles.imageBackground}`}>
																	<div className='text-center'>
																		<span className='fw-medium'>
																			Edit
																		</span>
																	</div>
																</div>
															</div>
														</div>
													</td>
													<td className='w-20'>
														<FormGroup
															id={`posts.${index}.cta.ad_copy`}>
															<Textarea
																className='resize-none'
																onChange={formik.handleChange}
																onBlur={formik.handleBlur}
																value={
																	// @ts-ignore
																	formik.values.posts[index].cta
																		.ad_copy ?? ''
																}
																rows={3}
																draggable={false}
																isTouched={
																	formik.touched.posts?.[index]
																		?.cta?.ad_copy &&
																	(formik.values.posts?.[index]
																		?.cta?.ad_copy?.length ??
																		0) > 0
																}
																invalidFeedback={
																	typeof formik.errors.posts?.[
																		index
																	] === 'object'
																		? formik.errors.posts?.[
																				index
																				// @ts-ignore
																		  ]?.cta?.ad_copy
																		: undefined
																}
																isValid={formik.isValid}
																placeholder='Enter ad content to engage your users on a deeper level'
															/>
														</FormGroup>
													</td>
													<td className='w-20'>
														<span className='d-flex flex-column gap-2'>
															<FormGroup
																id={`posts.${index}.cta.text`}>
																<Input
																	type='text'
																	name={`posts.${index}.cta.text`}
																	onChange={formik.handleChange}
																	onBlur={formik.handleBlur}
																	value={
																		formik.values.posts[index]
																			.cta.text ?? ''
																	}
																	isTouched={
																		formik.touched.posts?.[
																			index
																		]?.cta?.text &&
																		(formik.values.posts?.[
																			index
																		]?.cta?.text?.length ?? 0) >
																			0
																	}
																	invalidFeedback={
																		typeof formik.errors
																			.posts?.[index] ===
																		'object'
																			? formik.errors.posts?.[
																					index
																					// @ts-ignore
																			  ]?.cta?.text
																			: undefined
																	}
																	isValid={formik.isValid}
																	placeholder='Text'
																	maxLength={24}
																/>
															</FormGroup>
															<FormGroup
																id={`posts.${index}.cta.link`}>
																<Input
																	type='text'
																	name={`posts.${index}.cta.link`}
																	onChange={formik.handleChange}
																	onBlur={formik.handleBlur}
																	value={
																		formik.values.posts[index]
																			.cta?.link ?? ''
																	}
																	isTouched={
																		formik.touched.posts?.[
																			index
																		]?.cta?.link &&
																		(formik.values.posts?.[
																			index
																		]?.cta?.link?.length ?? 0) >
																			0
																	}
																	invalidFeedback={
																		typeof formik.errors
																			.posts?.[index] ===
																		'object'
																			? formik.errors.posts?.[
																					index
																					// @ts-ignore
																			  ]?.cta?.link
																			: undefined
																	}
																	isValid={formik.isValid}
																	placeholder='Link'
																/>
															</FormGroup>
															{!formik?.errors?.posts?.[index] &&
																validateCta(
																	formik.values.posts[index].cta,
																)}
														</span>
													</td>
													<td className='text-center w-10'>
														<Checks
															type='checkbox'
															id={`posts.${index}.cta.show_url_meta`}
															name={`posts.${index}.cta.show_url_meta`}
															className='z-3 border-gray-500 w-16px h-16px'
															checked={
																formik.values.posts[index].cta
																	.show_url_meta ?? ''
															}
															onChange={formik.handleChange}
															isInline
														/>
													</td>
													<td className='w-20'>
														<FormGroup
															id={`posts.${index}.cta.hashtags`}>
															<Textarea
																className='resize-none'
																onChange={formik.handleChange}
																onBlur={formik.handleBlur}
																value={
																	formik.values.posts[index].cta
																		.hashtags ?? ''
																}
																isTouched={
																	formik.touched.posts?.[index]
																		?.cta?.hashtags &&
																	(formik.values.posts?.[index]
																		?.cta?.hashtags?.length ??
																		0) > 0
																}
																invalidFeedback={
																	typeof formik.errors.posts?.[
																		index
																	] === 'object'
																		? formik.errors.posts?.[
																				index
																				// @ts-ignore
																		  ]?.cta?.hashtags
																		: undefined
																}
																isValid={formik.isValid}
																placeholder='Add up to 3 hashtags'
															/>
														</FormGroup>
													</td>
													<td className='w-20'>
														<FormGroup
															id={`posts.${index}.cta.pixel_url`}>
															<Textarea
																className='resize-none'
																onChange={formik.handleChange}
																onBlur={formik.handleBlur}
																value={
																	formik.values.posts[index].cta
																		.pixel_url ?? ''
																}
																isTouched={
																	formik.touched.posts?.[index]
																		?.cta?.pixel_url &&
																	(formik.values.posts?.[index]
																		?.cta?.pixel_url?.length ??
																		0) > 0
																}
																invalidFeedback={
																	typeof formik.errors.posts?.[
																		index
																	] === 'object'
																		? formik.errors.posts?.[
																				index
																				// @ts-ignore
																		  ]?.cta?.pixel_url
																		: undefined
																}
																isValid={formik.isValid}
																placeholder='Enter pixel URL'
															/>
														</FormGroup>
													</td>
												</tr>
											)}
										</Draggable>
									))}
									{provided.placeholder}
								</tbody>
							)}
						</Droppable>
					</DragDropContext>
				</table>
			</form>
		</div>
	);
};

export default AdditionalDetailsTable;
