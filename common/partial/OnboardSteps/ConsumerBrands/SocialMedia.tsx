/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable @typescript-eslint/no-shadow */
import React, { useEffect, useState } from 'react';
import { FieldArray, FormikProvider } from 'formik';
import YouTube from '@assets/icons/youtube.svg';
import TikTok from '@assets/icons/tiktok.svg';
import Instagram from '@assets/icons/instagram.svg';
import classNames from 'classnames';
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
import Spinner from '@components/bootstrap/Spinner';
import { useOptionsStore } from '@providers/store';
import { validateSocialAPI } from '@lib/api/validation';
import { hasPermission } from '@common/function/permissionUtils';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import useDebounce from '../../../../hooks/useDebounce';
import { SocialOptions } from './type';
// import DeleteSocialMedia from './DeleteSocialMedia';

interface CustomSelectProps {
	ariaLabel: string;
	list: SocialOptions[];
	onChange: (value: string) => void;
	selectedValue: string;
	selectedFieldDisabled: boolean;
	isOpen: boolean;
	toggleOpen: () => void;
	isEntireSocialDisabled?: boolean;
}

const CustomSelect: React.FC<CustomSelectProps> = ({
	ariaLabel,
	list,
	onChange,
	selectedValue,
	selectedFieldDisabled = false,
	isOpen,
	toggleOpen,
	isEntireSocialDisabled,
}) => {
	const handleSelect = (value: string) => {
		onChange(value);
		toggleOpen();
	};

	const selectedOption = list.find((option) => option.value === selectedValue);
	const filteredList = list.filter((option) => option.value !== selectedValue);

	return (
		<div className='custom-select'>
			<Dropdown direction='start'>
				<DropdownToggle hasIcon={false}>
					<Button
						className='bg-gray-100 px-3 py-2 border-0 d-flex align-items-center pe-2 h-34px'
						style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0 }}
						onClick={toggleOpen}
						aria-label={ariaLabel}
						tabIndex={0}
						isDisable={isEntireSocialDisabled || selectedFieldDisabled}>
						<img src={selectedOption?.icon} alt='Selected' className='w-20px h-20px' />
						<Icon icon='KeyboardArrowDown' className='ms-2' />
					</Button>
				</DropdownToggle>
				<DropdownMenu className='py-2 z-2' isOpen={isOpen}>
					{filteredList.map((option, index: number) => (
						<DropdownItem className='px-2' onClick={() => {}} key={index?.toString()}>
							<Button
								key={option.value}
								className={classNames('select-option bg-white border-0 d-flex', {
									selected: option.value === selectedValue,
								})}
								onClick={() => handleSelect(option.value)}>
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

interface SocialMediaProps {
	formik: any;
	kind?: string;
	onSetDeleteSocialIds?: (ids: string[]) => void;
	isEntireSocialDisabled?: boolean;
	onHandleAddedChange?: (newHandleAdded: boolean) => void;
	newBrand?: boolean;
	onValidationChange?: (isDisable: boolean) => void;
	permissions?: string | '';
}

const SocialMedia: React.FC<SocialMediaProps> = ({
	formik,
	kind,
	onSetDeleteSocialIds,
	isEntireSocialDisabled = false,
	onHandleAddedChange,
	newBrand,
	onValidationChange,
	permissions,
}) => {
	const brandId = useOptionsStore.getState().brand?.brand_id;

	const [openDropdownIndex, setOpenDropdownIndex] = useState<number | null>(null);

	const options: SocialOptions[] = [
		{ value: 'youtube', icon: YouTube, placeholder: 'YouTube handle' },
		{ value: 'tiktok', icon: TikTok, placeholder: 'TikTok handle' },
		{ value: 'instagram', icon: Instagram, placeholder: 'Instagram handle' },
	];

	const handleInputFocus = (index: number) => {
		if (formik.values.handles[index].isOpen) {
			formik.setFieldValue(`handles[${index}].isOpen`, false);
		}
	};

	// delete social items
	const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
	const [removeFunction, setRemoveFunction] = useState<((index: number) => void) | null>(null);
	const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
	const [deleteSocialIds, setDeleteSocialIds] = useState<string[]>([]);
	const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
	const [loadingHandles, setLoadingHandles] = useState<boolean[]>(
		new Array(formik?.values?.handles?.length || 0).fill(false),
	);
	const [inputDetails, setInputDetails] = useState<{
		value: string;
		selectedValue: string;
		index: number;
	} | null>(null);
	const [activeController, setActiveController] = useState<AbortController | null>(null);
	const [customErrors, setCustomErrors] = useState<any>({});
	const [handleAdded, setHandleAdded] = useState(false);

	const handleDeleteSocialMedia = (
		index: number,
		remove: (index: number) => void,
		id: string,
	) => {
		setDeleteIndex(index); // Store the index of the social handle to delete
		setRemoveFunction(() => remove); // Store the remove function
		setIsDeleteModalOpen(true);
		setPendingDeleteId(id);
	};

	const confirmDelete = () => {
		if (deleteIndex !== null && removeFunction && pendingDeleteId) {
			removeFunction(deleteIndex); // Call remove function with the stored index
			setDeleteSocialIds((prevIds) => [...prevIds, pendingDeleteId]); // Store the deleted ID
			setPendingDeleteId(null); // Clear the pending delete ID
		}
		setIsDeleteModalOpen(false);
	};

	const handleValidation1 = (value: string, selectedValue: string, index: number) => {
		const controller = new AbortController();
		const { signal } = controller;

		const payload = {
			main_brand_id: brandId,
			socials: [
				{
					handle: value,
					platform: selectedValue,
				},
			],
		};

		setLoadingHandles((prev) => {
			const updated = [...prev];
			updated[index] = true;
			return updated;
		});
		formik.setFieldTouched(`handles[${index}].inputValue`, true);
		validateSocialAPI(payload, { signal })
			.then((res) => {
				if (res.code === 200) {
					formik.setFieldError(`handles[${index}].inputValue`, undefined);
					setCustomErrors((prev: any) => ({
						...prev,
						[index]: undefined,
					}));
					setHandleAdded(false);
					const newValue = !handleAdded;
					if (onHandleAddedChange) onHandleAddedChange(newValue);
				}
			})
			.catch((err) => {
				if (err.response?.data?.code === 1411) {
					formik.setFieldError(
						`handles[${index}].inputValue`,
						'Social Media Handle Exists. Please Try Another One',
					);
					setCustomErrors((prev: any) => ({
						...prev,
						[index]: 'Social media handle exists. Please try another one',
					}));
				}
			})
			.finally(() => {
				setLoadingHandles((prev) => {
					const updated = [...prev];
					updated[index] = false;
					return updated;
				});
			});

		return controller;
	};

	const debouncedApiCall = useDebounce((value: string, selectedValue: string, index: number) => {
		if (value.length >= 3 && value?.trim() !== '') {
			if (activeController) {
				activeController.abort(); // Abort the previous API call
			}

			const newController = handleValidation1(value, selectedValue, index);
			setActiveController(newController);
		} else if (value.length < 3) {
			setCustomErrors((prev: any) => ({
				...prev,
				[index]: undefined,
			}));
		}
	}, 500);

	useEffect(() => {
		if (inputDetails) {
			const { value, selectedValue, index } = inputDetails;
			debouncedApiCall(value, selectedValue, index);
		}
	}, [inputDetails, debouncedApiCall]);

	useEffect(() => {
		if (deleteSocialIds) {
			if (onSetDeleteSocialIds) onSetDeleteSocialIds(deleteSocialIds);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [deleteSocialIds]);

	// @ts-ignore
	const checkForDuplicatesSocialHandle = (
		formik: any,
		customErrors: { [key: number]: string },
	) => {
		const hasDuplicates = formik.values.handles.some(
			(handle: any, index: number, arr: any) =>
				arr.findIndex(
					(item: any) =>
						item.value === handle.value && item.inputValue === handle.inputValue,
				) !== index,
		);

		// Additional check for errors
		const hasError = Object.values(customErrors).some((error) => error);

		return hasDuplicates || hasError;
	};

	const [isDisable, setIsDisable] = useState(false);
	useEffect(() => {
		const validation =
			handleAdded ||
			formik?.values?.handles?.[0]?.inputValue === '' ||
			(checkForDuplicatesSocialHandle(formik, customErrors) && newBrand);

		setIsDisable(validation);
		if (onValidationChange) onValidationChange(validation); // Notify parent about the state
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [formik?.values?.handles, customErrors, newBrand]);

	return (
		<>
			{/* <DeleteSocialMedia
				isOpen={isDeleteModalOpen}
				setIsOpen={setIsDeleteModalOpen}
				onDelete={confirmDelete}
			/> */}

			<GenericModal
				isOpen={isDeleteModalOpen}
				config={modalConfigs.deleteSocialHandle}
				onClose={() => setIsDeleteModalOpen(false)}
				onProceed={() => confirmDelete()}
			/>

			<FormikProvider value={formik}>
				<form onSubmit={formik.handleSubmit}>
					<Label htmlFor='website url'>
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
					<FieldArray name='handles'>
						{({ remove, push }) => (
							<>
								{formik?.values?.handles?.map((handle: any, index: any) => {
									const selectedOption = options.find(
										(option) => option.value === handle.value,
									);
									return (
										<div
											// eslint-disable-next-line react/no-array-index-key
											key={index}
											className='position-relative mb-0 d-flex align-items-start mb-2'>
											<CustomSelect
												ariaLabel='Select social media'
												list={options}
												onChange={(value) =>
													formik.setFieldValue(
														`handles[${index}].value`,
														value,
													)
												}
												selectedValue={handle.value}
												selectedFieldDisabled={handle.isDisable}
												isOpen={openDropdownIndex === index}
												toggleOpen={() => {
													if (openDropdownIndex === index) {
														setOpenDropdownIndex(null);
													} else {
														setOpenDropdownIndex(index);
													}
												}}
												isEntireSocialDisabled={isEntireSocialDisabled}
											/>
											<div className='w-100 z-1 position-relative'>
												<Input
													id={`handles[${index}].inputValue`}
													type='text'
													onChange={(
														e: React.ChangeEvent<HTMLInputElement>,
													) => {
														formik.handleChange(e);
														setInputDetails({
															value: e.target.value,
															selectedValue:
																formik.values.handles[index].value,
															index,
														});
														setHandleAdded(true);
													}}
													onBlur={formik.handleBlur}
													value={formik.values.handles[index].inputValue}
													isValid={
														!customErrors[index] &&
														formik.touched.handles?.[index]
															?.inputValue &&
														!formik.errors.handles?.[index]?.inputValue
													}
													isTouched={
														formik.touched.handles?.[index]?.inputValue
													}
													invalidFeedback={
														!customErrors[index] &&
														formik.errors.handles?.[index]?.inputValue
													}
													placeholder={selectedOption?.placeholder}
													onFocus={() => handleInputFocus(index)}
													style={{
														paddingLeft: '10px',
														borderTopLeftRadius: 0,
														borderBottomLeftRadius: 0,
													}}
													disabled={
														handle.isDisable || isEntireSocialDisabled
													}
													className={
														customErrors[index] &&
														'border-danger shadow-none'
													}
												/>
												{loadingHandles[index] && (
													<div
														className='position-absolute'
														style={{
															right: '8px',
															top: '8px',
														}}>
														<Spinner isSmall />
													</div>
												)}
												<p className='small text-danger mb-0 margin-top-4'>
													{customErrors[index]}
												</p>
											</div>
											{formik.values.handles?.length > 1 && (
												<Button
													className={classNames(
														'btn bg-gray-100 border-radius-8 ms-2 border-0',
														{
															'd-none': kind === 'edit' && handle.id,
														},
													)}
													onClick={() => {
														setHandleAdded(false);
														if (kind === 'add') {
															remove(index);
														} else if (handle.id) {
															handleDeleteSocialMedia(
																index,
																remove,
																handle.id,
															);
														} else {
															remove(index);
														}
														setHandleAdded(false);
														setCustomErrors({});
													}}
													isDisable={
														isEntireSocialDisabled ||
														!hasPermission(
															permissions ?? '',
															['create', 'delete', 'edit'],
															true,
														)
													}
													aria-label='Delete'>
													<Icon
														icon='Delete'
														size='lg'
														className='text-gray-600'
													/>
												</Button>
											)}
										</div>
									);
								})}
								{formik.values.handles.some(
									(handle: any, index: number, arr: any) =>
										arr.findIndex(
											(item: any) =>
												item.value === handle.value &&
												item.inputValue === handle.inputValue,
										) !== index,
								) &&
									newBrand && (
										<p className='text-danger small'>
											Social media handle is duplicate. Please try another one
										</p>
									)}
								<Button
									type='button'
									color='primary'
									className='px-3'
									isLink
									icon='Add'
									onClick={() => {
										if (formik.values.handles?.length < 21) {
											push({ value: 'youtube', inputValue: '' });
											setHandleAdded(true);
										}
									}}
									isDisable={
										isDisable || !hasPermission(permissions ?? '', 'create')
									}>
									Add Social Handle
								</Button>
								{formik.values.handles?.length >= 20 && (
									<p className='text-danger small'>
										You cannot add more than 20 social media handles.
									</p>
								)}
							</>
						)}
					</FieldArray>
				</form>
			</FormikProvider>
		</>
	);
};

export default SocialMedia;
