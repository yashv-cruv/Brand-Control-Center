'use client';

import { useState, type FC } from 'react';
import { createUseStyles } from 'react-jss';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';
import { blockLinksAPI, createListAPI } from '@lib/api/manage-links';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { ImportCSV, ImportURLList } from './Forms';
import { TListVariant } from './types';
import { LINKS_UPLOAD_PATH, BLOCK_LINKS_UPLOAD_PATH } from './constants';
import { uploadCSVFile } from './utils';
import { getLinksConditionalValidation } from './validation';
import { useFormButtonValidation } from './hooks/useFormButtonValidation';

type TImportSource = 'csv' | 'url';

type TFormValues = { importSource: TImportSource; links: string[]; csvFile: File | null };

interface IAddLinksFormDrawer {
	mode: 'create';
	variant: TListVariant;
	open: boolean;
	setOpen: (open: boolean) => void;
	onResponse: (res: any, importSource: TImportSource) => void;
	onFailure?: (importSource: TImportSource) => void;
	listId?: string;
	selectedBlockedTab?: 'blocked-links' | 'blocked-domains';
}

const useStyles = createUseStyles({
	radioButton: {
		'& label': {
			lineHeight: '24px',
			cursor: 'pointer',
			marginLeft: '2px',
		},
	},
});

const AddLinksFormDrawer: FC<IAddLinksFormDrawer> = ({
	mode,
	variant,
	open,
	setOpen,
	onResponse,
	onFailure,
	listId,
	selectedBlockedTab,
}) => {
	const { track } = useRudderEvents();
	const classes = useStyles();
	const [isValidURL, setIsValidURL] = useState(true);

	const validationSchema = Yup.object({
		links: getLinksConditionalValidation(),
	});

	const formik = useFormik<TFormValues>({
		initialValues: {
			importSource: 'csv',
			links: [''],
			csvFile: null,
		},
		validationSchema,
		validateOnMount: false,
		validateOnChange: true,
		validateOnBlur: true,
		enableReinitialize: true,
		onSubmit: async (values, { setSubmitting }) => {
			try {
				let csvFileName: string | undefined;

				// CSV FLOW
				if (values.importSource === 'csv') {
					if (!values.csvFile) {
						showNotification('Error', 'CSV file is required');
						setSubmitting(false);
						return;
					}

					try {
						const uploadPath =
							variant === 'blocked' ? BLOCK_LINKS_UPLOAD_PATH : LINKS_UPLOAD_PATH;
						csvFileName = await uploadCSVFile(values.csvFile, uploadPath);
					} catch (error) {
						setSubmitting(false);
						return;
					}
				}

				// Tracking the source of upload for analytics
				track('LinkAddCompleted', {
					source_type: values.importSource === 'csv' ? 'csv_import' : 'manual',
				});

				const mappedLinks = values.links.map((link) => {
					return {
						url: link.trim(),
						is_blocked: false,
					};
				});

				const isDomainBlocked =
					variant === 'blocked' && selectedBlockedTab === 'blocked-domains';

				const payload: Record<string, any> = {
					...(values.importSource === 'csv'
						? { csv_presigned_url: csvFileName }
						: { links: variant === 'blocked' ? mappedLinks : values.links }),
					...(variant === 'custom' && listId && { list_uuid: listId }),
					...(variant === 'blocked' && { is_domain_block: isDomainBlocked }),
				};

				const res =
					variant === 'blocked'
						? await blockLinksAPI(payload)
						: await createListAPI(payload);

				onResponse(res.data, values.importSource);
				showNotification(
					'This may take a moment. We’ll notify you once the process is complete.',
					'', //
				);
			} catch (error: any) {
				// const message =
				// 	error.response?.data?.message ||
				// 	error.response?.data?.error ||
				// 	'Request failed';

				showNotification('We couldn’t process the link(s). Please try again.', '');
				onFailure?.(values.importSource);
			} finally {
				setSubmitting(false);
				setOpen(false);
				formik.resetForm();
			}
		},
	});

	const handleModalClose = () => {
		formik.resetForm();
		setOpen(false);
	};

	const { isButtonDisabled } = useFormButtonValidation({
		formik,
		isValidURL,
		variant: variant as 'blocked' | 'custom' | 'global',
	});

	return (
		<OffCanvas
			isOpen={open}
			setOpen={(isOpen) => {
				if (!isOpen) handleModalClose();
			}}
			titleId='addLink'
			placement='end'>
			<OffCanvasHeader
				setOpen={(e: boolean) => {
					if (!e) handleModalClose();
				}}>
				<OffCanvasTitle className='fs-18px fw-semibold' id={`${mode}LinkForm`}>
					{(() => {
						if (variant === 'blocked') {
							return selectedBlockedTab === 'blocked-domains'
								? 'Add Domain to Block List'
								: 'Add Link to Block List';
						}
						return 'Add Link';
					})()}
					<p className='fs-12px fw-normal m-0 text-gray-600'>
						{(() => {
							if (variant === 'blocked') {
								return selectedBlockedTab === 'blocked-domains'
									? `Domain(s) added here are blocked and won't appear in suggestions or future linkouts.`
									: `Link(s) added here are blocked and won't appear in suggestions or future linkouts.`;
							}
							return 'Link(s) added here appear in suggestions for future linkouts.';
						})()}
					</p>
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody>
				<div className='row g-4'>
					<div className='col-12'>
						<div className='row g-3'>
							<div className='col-12'>
								<FormGroup label='Import URLs' isRequired>
									<ChecksGroup
										className={`d-flex gap-4 ${classes.radioButton}`}
										isValid={formik.isValid}
										isTouched={formik.touched.importSource}
										invalidFeedback={formik.errors.importSource}>
										<Checks
											className='w-16px h-16px cursor-pointer'
											type='radio'
											id='csv'
											label='Import CSV'
											name='importSource'
											value='csv'
											onChange={formik.handleChange}
											checked={formik.values.importSource}
											isInline
										/>
										<Checks
											className='w-16px h-16px cursor-pointer'
											type='radio'
											id='url'
											label={
												selectedBlockedTab === 'blocked-domains'
													? 'Domain'
													: 'URL'
											}
											name='importSource'
											value='url'
											onChange={formik.handleChange}
											checked={formik.values.importSource}
											isInline
										/>
									</ChecksGroup>
								</FormGroup>
							</div>

							<div className='col-12'>
								{/* Import CSV */}
								{formik.values.importSource === 'csv' && (
									<ImportCSV
										onSetFile={(file) => {
											formik.setFieldValue('csvFile', file);
										}}
										selectedTab={
											variant === 'blocked' &&
											selectedBlockedTab === 'blocked-domains'
												? 'domains'
												: 'links'
										}
									/>
								)}

								{/* Add URLs Form */}
								{formik.values.importSource === 'url' && (
									<ImportURLList
										formik={formik as any}
										variant={variant}
										onIsValid={(status: boolean) => {
											setIsValidURL(status);
										}}
										listUuid={listId}
										selectedBlockedTab={selectedBlockedTab}
									/>
								)}
							</div>
						</div>
					</div>
				</div>
			</OffCanvasBody>
			<div className='p-3'>
				<Alert className='border-radius-8 bg-l10-warning d-flex gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 p-2 small'>
					<Icon color='warning' icon='info' size='2x' className='flex-shrink-0 fs-4' />
					Once you click Add, we’ll fetch the URL metadata in the background. It will
					update shortly and be visible when you edit the link.
				</Alert>
				<div className='d-flex flex align-items-center gap-3'>
					<Button
						color='primary'
						isDisable={isButtonDisabled}
						onClick={formik.handleSubmit}>
						{formik.isSubmitting && <Spinner inButton isSmall />}
						Add
					</Button>
					<Button
						isLink
						color='primary'
						isDisable={formik.isSubmitting}
						onClick={() => handleModalClose()}>
						Cancel
					</Button>
				</div>
			</div>
		</OffCanvas>
	);
};

export default AddLinksFormDrawer;
