'use client';

import { FC, useEffect, useState, useMemo, useRef } from 'react';
import { useFormik } from 'formik';
import { createUseStyles } from 'react-jss';
import * as Yup from 'yup';
import Alert from '@components/bootstrap/Alert';
import Button from '@components/bootstrap/Button';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import Icon from '@components/icon/Icon';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';

import { createListAPI, editListAPI, getListDetailsAPI } from '@lib/api/manage-links';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { AssignLinkout, ImportCSV, ImportURLList } from './Forms';
import { LINKS_UPLOAD_PATH } from './constants';
import { uploadCSVFile } from './utils';
import { getLinksConditionalValidation } from './validation';
import { useFormButtonValidation } from './hooks/useFormButtonValidation';

interface IListFormDrawer {
	mode: 'create' | 'edit';
	initialData?: any;
	open: boolean;
	setOpen: (open: boolean) => void;
	callback: (status: 'success' | 'failed') => Promise<void> | void;
}

type TAssignToItem = { value: string; label: string };
type TFormValues = {
	name: string;
	importSource: 'csv' | 'url';
	csvFile: File | null;
	links: string[];
	communities?: TAssignToItem[];
	groups?: TAssignToItem[];
};

/**
 * Maps community data into a community → groups lookup
 * Returns an object where each community ID maps to its group options
 */
const mapCommunityGroups = (data: any[]): Record<string, TAssignToItem[]> => {
	const transformed: Record<string, TAssignToItem[]> = {};

	data.forEach((community: any) => {
		if (community.groups && community.groups.length > 0) {
			transformed[community.id] = community.groups.map((group: any) => ({
				label: group.name,
				value: group.id,
			}));
		}
	});

	return transformed;
};

/**
 * Extracts flat community and group option arrays from data
 * Useful for initializing form selections
 */
const extractCommunityGroups = (data: any[]) => {
	return {
		communities:
			data
				.filter((community: any) => community.groups?.length)
				.map((community: any) => ({
					label: community.name,
					value: community.id,
				})) ?? [],
		groups: data.flatMap(
			(community: any) =>
				community.groups?.map((group: any) => ({
					label: group.name,
					value: group.id,
				})) ?? [],
		),
	};
};

const useStyles = createUseStyles({
	radioButton: {
		'& label': {
			lineHeight: '24px',
			cursor: 'pointer',
			marginLeft: '2px',
		},
	},
});

const ListFormDrawer: FC<IListFormDrawer> = ({ mode, initialData, open, setOpen, callback }) => {
	const { track } = useRudderEvents();
	const classes = useStyles();
	const [isValidURL, setIsValidURL] = useState(true);
	const [communityGroups, setCommunityGroups] = useState([]);
	const [isLoadingDetails, setIsLoadingDetails] = useState(false);
	const hasSyncedInitialRef = useRef(false);
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const [initialCommunityGroupValues, setInitialCommunityGroupValues] = useState<{
		communities: TAssignToItem[];
		groups: TAssignToItem[];
	}>({ communities: [], groups: [] });

	const validationSchema = Yup.object({
		name: Yup.string()
			.required('Required')
			.min(3, 'Name must be at least 3 characters long')
			.max(40, 'Name is too long')
			.test('not-only-spaces', 'Invalid name', (value: string) => value?.trim() !== ''),
		links: getLinksConditionalValidation(),
	});

	const handleCSVUpload = async (values: TFormValues): Promise<string> => {
		if (!values.csvFile) {
			showNotification('Error', 'CSV file is required');
			throw new Error('CSV file is required');
		}

		return uploadCSVFile(values.csvFile, LINKS_UPLOAD_PATH);
	};

	const formik = useFormik<TFormValues>({
		initialValues: {
			name: initialData?.name ?? '',
			importSource: 'csv',
			csvFile: null,
			links: [''],
			communities: [],
			groups: [],
		},
		validationSchema,
		validateOnMount: false,
		validateOnChange: true,
		validateOnBlur: true,
		enableReinitialize: true,
		onSubmit: async (values, { setSubmitting }) => {
			try {
				setSubmitting(true);

				if (mode === 'create') {
					// eslint-disable-next-line @typescript-eslint/no-use-before-define
					await handleCreateMode(values);
				}

				if (mode === 'edit') {
					// eslint-disable-next-line @typescript-eslint/no-use-before-define
					await handleEditMode(values);
				}
			} catch (error) {
				console.error('Failed to create or edit list:', error);
			} finally {
				setSubmitting(false);
			}
		},
	});

	const handleSuccess = (title: string, message: string) => {
		showNotification(title, message);
		// Reset form before closing modal
		// eslint-disable-next-line @typescript-eslint/no-use-before-define
		formik.resetForm();
		setIsValidURL(true);
		hasSyncedInitialRef.current = false;
		setCommunityGroups([]);
		setOpen(false);
		callback('success');
	};

	const handleError = (message: string) => {
		showNotification(message, '');
		callback('failed');
	};

	/* ----- Event Helpers Start ----- */
	const linkListCreateEvent = (eventName: string, values: TFormValues) => {
		track(eventName, {
			list_name: values.name,
			assigned_community_count: values?.communities?.length || 0,
			assigned_group_count: values?.groups?.length || 0,
			source_type: values.importSource === 'csv' ? 'csv_import' : 'manual',
			...(values.importSource === 'url' && { link_count: values.links.length }),
		});
	};

	const linkListUpdateEvent = (eventName: string, listId: string, values: TFormValues) => {
		track(eventName, {
			list_id: listId,
			assigned_community_count: values?.communities?.length || 0,
			assigned_group_count: values?.groups?.length || 0,
			...(formik.initialValues.name !== formik.values.name && {
				previous_list_name: formik.initialValues.name,
				updated_list_name: formik.values.name,
			}),
		});
	};
	/* ----- Event Helpers End ----- */

	const handleCreateMode = async (values: TFormValues) => {
		let csvFileName: string | undefined;

		if (values.importSource === 'csv') {
			csvFileName = await handleCSVUpload(values);
		}

		const payload: Record<string, any> = {
			title: values.name,
			...(values.importSource === 'csv'
				? { csv_presigned_url: csvFileName }
				: { links: values.links }),
			...(values?.communities?.length &&
				values?.groups?.length && {
					group_uuids: values.groups.map((item) => item.value),
				}),
		};

		await createListAPI(payload)
			.then(({ code }) => {
				if (code === 200) {
					handleSuccess(
						'List created successfully. Links are being processed — we’ll notify you when it’s complete.',
						'',
					);
					// Track successful creation event
					linkListCreateEvent('LinkListCreated', values);
				} else {
					linkListCreateEvent('LinkListCreationFailed', values);
					handleError(`We couldn’t add ${values.name} — please try again`);
				}
			})
			.catch((error) => {
				linkListCreateEvent('LinkListCreationFailed', values);
				handleError(
					error?.response?.data?.data?.err_msg ||
						`We couldn’t add ${values.name} — please try again`,
				);
				console.error('Error creating links:', error);
			});
	};

	const handleEditMode = async (values: TFormValues) => {
		const payload: Record<string, any> = {
			title: values.name,
			list_uuid: initialData?.id,
			...(values?.communities?.length &&
				values?.groups?.length && {
					group_uuids: values.groups.map((item) => item.value),
				}),
		};

		editListAPI(payload as any)
			.then(({ code }) => {
				if (code === 200) {
					handleSuccess(
						'List updated successfully',
						'Your changes have been saved successfully.',
					);
					// Track successful updation event
					linkListUpdateEvent('LinkListUpdated', payload.list_uuid, values);
				} else {
					linkListUpdateEvent('LinkListUpdatedFailed', payload.list_uuid, values);
					handleError(`We couldn’t update ${values.name} — please try again`);
				}
			})
			.catch((error) => {
				linkListUpdateEvent('LinkListUpdatedFailed', payload.list_uuid, values);
				handleError(`We couldn’t update ${values.name} — please try again`);
				console.error('Error editing list:', error);
			});
	};

	// Fetch list details when in edit mode
	useEffect(() => {
		if (mode === 'edit' && open && initialData?.id) {
			setIsLoadingDetails(true);
			getListDetailsAPI({ id: initialData.id })
				.then(({ code, data }) => {
					if (code !== 200) {
						setCommunityGroups([]);
						return;
					}
					setCommunityGroups(data);
				})
				.catch((error) => {
					console.error('Error fetching list details:', error);
					showNotification('Error', 'Failed to load list details');
				})
				.finally(() => {
					setIsLoadingDetails(false);
				});
		}
	}, [mode, open, initialData?.id]);

	// Reset form when modal opens in create mode
	useEffect(() => {
		if (mode === 'create' && open) {
			// eslint-disable-next-line @typescript-eslint/no-use-before-define
			formik.resetForm();
			setIsValidURL(true);
			setCommunityGroups([]);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [mode, open]);

	const handleModalClose = () => {
		// Reset form to initial state
		formik.resetForm({
			values: {
				name: mode === 'edit' ? (initialData?.name ?? '') : '',
				importSource: 'csv',
				csvFile: null,
				links: [''],
				communities: [],
				groups: [],
			},
		});
		setIsValidURL(true);
		hasSyncedInitialRef.current = false;
		setCommunityGroups([]);
		setIsLoadingDetails(false);
		setOpen(false);
		// resetSelection();
	};

	const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		formik.handleSubmit();
	};

	const { isButtonDisabled: isButtonDisabledBase } = useFormButtonValidation({
		formik,
		isValidURL,
		mode,
		initialValues: {
			name: initialData?.name ?? '',
			communities: extractCommunityGroups(communityGroups).communities ?? [],
			groups: extractCommunityGroups(communityGroups).groups ?? [],
		},
	});

	// Extended validation for list creation with group assignment
	const isButtonDisabled = useMemo(() => {
		// Base validation from hook
		if (isButtonDisabledBase) return true;

		// Additional validation: if communities selected, must have groups
		if (
			(formik.values.communities?.length ?? 0) > 0 &&
			(!formik.values.groups || formik.values.groups?.length === 0)
		) {
			return true;
		}

		return false;
	}, [isButtonDisabledBase, formik.values.communities, formik.values.groups]);

	return (
		<OffCanvas
			isOpen={open}
			setOpen={handleModalClose}
			customWidth='600px'
			tag='form'
			onSubmit={handleFormSubmit}>
			<OffCanvasHeader setOpen={handleModalClose}>
				<OffCanvasTitle className='fs-18px fw-semibold' id={`${mode}ListForm`}>
					{mode === 'create' ? 'Create a New List' : 'Edit List'}
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody>
				<div className='row g-4'>
					<div className='col-12'>
						<FormGroup
							id='name'
							label='List Title'
							currentCharLength={formik.values.name.length}
							charLength={40}
							isRequired>
							<Input
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								value={formik.values.name}
								isValid={formik.isValid}
								isTouched={formik.touched.name}
								invalidFeedback={formik.errors.name}
								placeholder='Enter list title'
							/>
						</FormGroup>
					</div>

					{mode === 'create' && (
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
												label='URL'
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
											selectedTab='links'
										/>
									)}

									{/* Add URLs Form */}
									{formik.values.importSource === 'url' && (
										<ImportURLList
											formik={formik as any}
											variant='create'
											onIsValid={(status: boolean) => {
												setIsValidURL(status);
											}}
											isNewList
										/>
									)}
								</div>
							</div>
						</div>
					)}
					{/* <div className='col-12'>
						<label className='form-label'>Assign linkouts to (Optional)</label>
						<CommunityGroupDropdown
							communities={communities}
							selectedCommunityIds={selectedCommunityIds}
							setSelectedCommunityIds={setSelectedCommunityIds}
							selectedGroupIds={selectedGroupIds}
							setSelectedGroupIds={setSelectedGroupIds}
							communityGroupMapping={communityGroupMapping}
							setSelectedCommunityGroups={setSelectedCommunityGroups}
							onCommunitySearch={onCommunitySearch}
							loadNextPage={loadNextPage}
							noOfCummunities={noOfCommunities}
							isInitialLoading={isInitialLoading}
							isSearching={isSearching}
							loadingMore={loadingMore}
						/>
					</div> */}

					<div className='col-12'>
						{mode === 'edit' && isLoadingDetails ? (
							<div className='text-center d-flex justify-content-center align-items-center h-100 py-4'>
								<Spinner color='primary' />
							</div>
						) : (
							<AssignLinkout
								initialSelectedItems={
									mode === 'edit' ? mapCommunityGroups(communityGroups) : {}
								}
								handleSelectCommunity={(communities) => {
									formik.setFieldValue('communities', communities);
									if (mode === 'edit' && !hasSyncedInitialRef.current) {
										setInitialCommunityGroupValues((prev) => ({
											...prev,
											communities,
										}));
									}
								}}
								handleSelectGroup={(groups) => {
									formik.setFieldValue('groups', groups);
									if (mode === 'edit' && !hasSyncedInitialRef.current) {
										hasSyncedInitialRef.current = true;
										setInitialCommunityGroupValues((prev) => ({
											...prev,
											groups,
										}));
									}
								}}
							/>
						)}
					</div>
				</div>
			</OffCanvasBody>
			{mode === 'edit' && (
				<div className='row m-0'>
					<div className='col-12'>
						<Alert className='border-radius-8 small mb-4 bg-l10-warning d-flex align-items-start gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 py-2'>
							<Icon icon='Info' color='warning' className='flex-shrink-0 fs-4' />
							Group/community settings will apply to future videos. No changes will be
							made to videos already uploaded.
						</Alert>
					</div>
				</div>
			)}
			<div className='d-flex flex-column gap-2 p-3'>
				{mode === 'create' && (
					<Alert className='border-radius-8 small mb-4 bg-l10-warning d-flex align-items-start gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 py-2'>
						<Icon icon='Info' color='warning' className='flex-shrink-0 fs-4' />
						CSV URLs will be processed in the background. It may take a few minutes.
						You’ll be notified once the results are ready and reflected in the list.
					</Alert>
				)}

				<div className='d-flex align-items-center gap-3'>
					{mode === 'create' && (
						<Button color='primary' type='submit' isDisable={isButtonDisabled}>
							{formik.isSubmitting && <Spinner inButton isSmall />}
							Create
						</Button>
					)}
					{mode === 'edit' && (
						<Button color='primary' type='submit' isDisable={isButtonDisabled}>
							{formik.isSubmitting && <Spinner inButton isSmall />}
							Save
						</Button>
					)}
					<Button
						color='primary'
						isLink
						onClick={() => handleModalClose()}
						isDisable={formik.isSubmitting}>
						Cancel
					</Button>
				</div>
			</div>
		</OffCanvas>
	);
};

export default ListFormDrawer;
