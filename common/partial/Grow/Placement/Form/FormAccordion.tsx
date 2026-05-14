'use client';

import React, { useRef } from 'react';
import { createUseStyles } from 'react-jss';
import { useFormikContext } from 'formik';
import classNames from 'classnames';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import Spinner from '@components/bootstrap/Spinner';
import Card, { CardBody } from '@components/bootstrap/Card';
import StyleOptions from '@common/partial/Grow/Placement/StyleOptions';
import ClipboardCopyIcon from '@components/ClipboardCopyIcon';
import showNotification from '@components/extras/showNotification';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import { VariableInput } from './VariableInput';
import { SubtitleToggle } from './SubtitleToggle';
import ActionButton from '../AccordionAction';
import { TConsumerData } from '../types';
import { Option } from '../DropDown';
import { StyleFormValues } from './types';
import { SectionList } from './SectionList';

const useStyles = createUseStyles({
	isDisable: {
		pointerEvents: 'none',
		opacity: 0.4,
	},
});

interface IFormAccordion {
	index: number;
	styleId: string;
	title: string;
	sectionsCount: number;
	consumerData: TConsumerData[];
	// defaultConsumerIds: string[];
	selectedConsumer: (option: Option | Option[]) => void;
	categories: any;
	onDeleteStyle: () => void; // delete style
	onSaveOne: () => void; // save only for single style
	isLoading: boolean;
	isSave: boolean;
	styles: StyleFormValues[];
	onBeforeOpen?: (index: string) => Promise<boolean>;
	activeIndex: number | null;
	setActiveIndex: (index: number | null) => void;
	loadingMap: boolean;
	onResponse: (styleId: string) => void;
	consumerError: boolean;
	categoriesError: boolean;
	fetchCategories: boolean;
	onDeleteSection: (payload: { title: string; id: string; index: number }) => void;
	onDirtyCat: (status: boolean) => void;
}

export const FormAccordion: React.FC<IFormAccordion> = ({
	index,
	styleId,
	title,
	sectionsCount,
	consumerData,
	// defaultConsumerIds,
	selectedConsumer,
	categories,
	onDeleteStyle,
	onSaveOne,
	isLoading = false,
	isSave,
	styles,
	onBeforeOpen,
	activeIndex,
	setActiveIndex,
	loadingMap,
	onResponse,
	consumerError,
	categoriesError,
	fetchCategories,
	onDeleteSection,
	onDirtyCat,
}) => {
	const classes = useStyles();
	const accordionRef = useRef<HTMLDivElement>(null);
	const open = activeIndex === index;
	const { values, touched, errors } = useFormikContext<StyleFormValues>();

	const handleToggle = async () => {
		if (!open) {
			// only call API when index > 0
			if (index > 0 && onBeforeOpen) {
				const success = await onBeforeOpen(styleId.toString());
				if (!success) return;
			}
			setActiveIndex(index); // open this accordion
			accordionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		} else {
			setActiveIndex(null); // close this accordion
		}
	};

	return (
		<div ref={accordionRef} className='border-gray-300 overflow-hidden rounded-2 mb-3 border'>
			{/* Header */}
			<Button
				type='button'
				onClick={handleToggle}
				className={classNames(
					'w-100 py-3 px-4 border-0 text-start cursor-pointer d-flex align-items-center justify-content-between',
					((styles.some((style: any) => !style.id) && styleId) ||
						!hasPermission('placement', ['create', 'edit'], true)) &&
						classes.isDisable,
				)}>
				<div className='d-flex align-items-center gap-2 col-8 overflow-hidden'>
					<div>
						<span className='text-gray-900 fs-16px fw-medium text-truncate'>
							{title || 'New Style'}
						</span>
						{styleId && (
							<p className='text-gray-600 fs-12px fw-medium small mb-0'>
								{sectionsCount} section{sectionsCount > 1 && 's'}
							</p>
						)}
					</div>
					{loadingMap && <Spinner isSmall color='primary' />}
				</div>
				<div className='d-flex align-items-center justify-content-end gap-3 col-4'>
					{styleId && (
						<Button
							className='bg-light-100 d-flex align-items-center border-radius-8 px-3 py-2 gap-2 border-0'
							onClick={(e: any) => {
								e.preventDefault();
								e.stopPropagation();
							}}>
							<small className='fw-medium'>{styleId}</small>
							<Button
								className='p-0 border-0'
								onClick={() =>
									showNotification(
										<>
											<Icon
												icon='Check'
												color='success'
												size='lg'
												className='me-2'
											/>{' '}
											Style ID copied
										</>,
										'',
									)
								}>
								<ClipboardCopyIcon content={styleId} />
							</Button>
						</Button>
					)}
					{open && isSave && (
						<Button
							type='submit'
							color='primary'
							isLight
							isDisable={isLoading}
							className='flex-shrink-0'
							onClick={(e: any) => {
								e.preventDefault();
								e.stopPropagation();
								onSaveOne();
							}}>
							{isLoading && <Spinner isSmall inButton />}
							Save
						</Button>
					)}

					{!styleId && styles.length > 1 ? ( // if no id → new style
						<Button
							type='button'
							className='border-0 bg-transparent px-1 py-1'
							onClick={(e: any) => {
								e.preventDefault();
								e.stopPropagation();
								onDeleteStyle();
							}}>
							<Icon icon='Close' className='fs-5 text-gray-600' />
						</Button>
					) : (
						<>
							{styles?.filter((s: any) => s?.id).length > 1 && (
								<ActionButton variant='style' onDelete={onDeleteStyle} />
							)}
							<Icon
								icon={open ? 'KeyboardArrowUp' : 'KeyboardArrowDown'}
								className='text-gray-600 fs-3'
							/>
						</>
					)}
				</div>
			</Button>

			{/* Body */}
			{open && (
				<div className='row' style={{ height: '60vh', borderTop: '1px solid #DEE2E6' }}>
					<div className='col-8'>
						<Card stretch className='rounded-0 m-0 h-100 shadow-none'>
							<CardBody isScrollable className='d-flex flex-column gap-3 p-4 pe-2'>
								<VariableInput
									index={index}
									lable='Title'
									charLength={50}
									name={`styles[${index}].title`}
									value={values.styles?.[index]?.title || ''}
									touched={touched.styles?.[index]?.title}
									inputProps={{ disabled: isReadOnlyField('placement') }}
									// @ts-ignore
									error={errors.styles?.[index]?.title as string}
									placeholder='Enter @ to add variables or describe the style'
								/>

								<SubtitleToggle
									index={index}
									disabled={isReadOnlyField('placement')}
								/>

								{values.styles?.[index]?.subTitleToggle && (
									<div className=''>
										<VariableInput
											index={index}
											lable='Sub Title'
											charLength={20}
											name={`styles[${index}].subTitle`}
											value={values.styles?.[index]?.subTitle || ''}
											touched={touched.styles?.[index]?.subTitle}
											inputProps={{ disabled: isReadOnlyField('placement') }}
											// @ts-ignore
											error={errors.styles?.[index]?.subTitle as string}
											placeholder='Enter @ to add variables or describe the style'
										/>
									</div>
								)}

								{/* SECTION */}
								<SectionList index={index} onDeleteSection={onDeleteSection} />
							</CardBody>
						</Card>
					</div>
					<div className='col-4 border-start ps-0'>
						<StyleOptions
							index={index}
							consumerData={consumerData}
							selectedConsumer={selectedConsumer}
							categories={categories}
							onResponse={() => onResponse(styleId)}
							consumerError={consumerError}
							categoriesError={categoriesError}
							fetchCategories={fetchCategories}
							onDirtyCat={onDirtyCat}
						/>
					</div>
				</div>
			)}
		</div>
	);
};
