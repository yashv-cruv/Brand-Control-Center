import { useState, useRef } from 'react';
import { FormikProps, getIn } from 'formik';
import Checks from '@components/bootstrap/forms/Checks';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import { useManagePostsStore } from '@providers/stores/Manage/posts';
import { hasPermission } from '@common/function/permissionUtils';
import showNotification from '@components/extras/showNotification';
import { curateLinkoutSuggestionAPI } from '@lib/api/curate-post';
import { validateURLAPI } from '@lib/api/onbordingstep';
import { flexibleUrlRegex } from '@lib/regex';
import Spinner from '@components/bootstrap/Spinner';
import { debounce } from '../../../helpers/helpers';
import UrlSuggestionsDropdown, { TUrlSuggestion } from './LinkoutsModify/UrlSuggestions';

const URL_ERROR_MESSAGES = {
	invalid_url: 'Invalid URL',
	global_domain_blocked: 'This link has been blocked. Please add a different link',
	brand_linkout_link_blocked: 'This link has been blocked. Please add a different link',
	brand_linkout_domain_blocked: 'This link has been blocked. Please add a different link',
} as const;

type TFormValues = {
	activeStatus: boolean;
	description: string;
	ctaLink: string;
	ctaText: string;
	[key: string]: any;
};

type TFieldsConfig = {
	toggleButtonFieldName: string;
	ctaLinkFieldName: string;
	ctaTextFieldName: string;
};

const AddToggleButton = ({
	formik,
	ctaLink,
	onChangeAddButton,
	suggestions,
	onChangeValues,
	videoId,
	linkouts,
	onSuggestionsUpdate,
	existingLinkoutUrls,
	brandId,
	fieldsConfig,
	containerClassName,
	permissionId = 'posts',
}: {
	formik: FormikProps<TFormValues>;
	ctaLink: string;
	onChangeAddButton?: (
		newActiveStatus: boolean,
		currentCtaLink?: string,
		currentCtaText?: string,
	) => void;
	suggestions?: TUrlSuggestion[];
	onChangeValues?: () => void;
	videoId?: string;
	linkouts?: any;
	onSuggestionsUpdate?: (suggestions: TUrlSuggestion[]) => void;
	existingLinkoutUrls?: string[];
	brandId?: number;
	fieldsConfig?: Partial<TFieldsConfig>;
	containerClassName?: string;
	permissionId?: string;
}) => {
	const canCreateOrEdit = hasPermission(permissionId, ['create', 'edit'], true);

	const { showCtaButton, setShowCtaButton, isCtaCardView, setIsCtaCardView } =
		useManagePostsStore((state) => ({
			showCtaButton: state.showCtaButton,
			setShowCtaButton: state.setShowCtaButton,
			isCtaCardView: state.isCtaCardView,
			setIsCtaCardView: state.setIsCtaCardView,
		}));
	const [showSuggestions, setShowSuggestions] = useState(false);
	const [isResyncingLinks, setIsResyncingLinks] = useState(false);
	const isSelectingSuggestionRef = useRef(false);
	const [serverValidationError, setServerValidationError] = useState<string>('');
	const [isFetching, setIsFetching] = useState(false);

	const fieldsNameMapping = {
		activeStatus: fieldsConfig?.toggleButtonFieldName || 'activeStatus',
		ctaLink: fieldsConfig?.ctaLinkFieldName || 'ctaLink',
		ctaText: fieldsConfig?.ctaTextFieldName || 'ctaText',
	};

	const validateURLDebounce = useRef(
		debounce(async (url: string) => {
			if (!url || !flexibleUrlRegex.test(url)) {
				setIsFetching(false);
				return;
			}

			setIsFetching(true);
			try {
				const res: any = await validateURLAPI({
					url,
					is_linkout: true,
					...(brandId && { brand_id: brandId }),
				});

				if (res.data.valid_url) {
					setServerValidationError('');
					formik.setFieldError(fieldsNameMapping.ctaLink, undefined);
				} else {
					const { reason } = res.data;
					const errorMessage =
						reason && URL_ERROR_MESSAGES[reason as keyof typeof URL_ERROR_MESSAGES]
							? URL_ERROR_MESSAGES[reason as keyof typeof URL_ERROR_MESSAGES]
							: 'Invalid URL';
					setServerValidationError(errorMessage);
					formik.setFieldError(fieldsNameMapping.ctaLink, errorMessage);
					formik.setFieldTouched(fieldsNameMapping.ctaLink, true, false);
				}
			} catch (error) {
				console.error('Error validating URL:', error);
			} finally {
				setIsFetching(false);
			}
		}, 500),
	).current;

	const handleURLChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const newValue = e.target.value;
		formik.handleChange(e);
		setServerValidationError('');
		setIsFetching(true);

		if (showCtaButton.isShow) {
			setShowCtaButton({
				...showCtaButton,
				ctaLink: newValue,
			});
		}
		if (onChangeAddButton)
			// onChangeAddButton(formik.values.activeStatus, newValue, formik.values.ctaText);
			onChangeAddButton(
				getIn(formik.values, fieldsNameMapping.activeStatus),
				newValue,
				getIn(formik.values, fieldsNameMapping.ctaText),
			);
		if (onChangeValues) onChangeValues();

		validateURLDebounce(newValue);
	};

	const handleResyncLinks = async () => {
		if (!videoId || !onSuggestionsUpdate) {
			console.warn('Cannot resync: videoId or onSuggestionsUpdate not provided');
			return;
		}

		setIsResyncingLinks(true);
		try {
			// Ensure linkouts payload includes all required fields
			const linkoutsPayload =
				linkouts && linkouts[0]
					? [
							{
								cta_link: linkouts[0].cta_link || '',
								cta_text: linkouts[0].cta_text || '',
								cta_metadata: linkouts[0].cta_metadata || null,
								style: linkouts[0].style || 1,
								links: linkouts[0].links || [],
							},
						]
					: linkouts;

			const res: any = await curateLinkoutSuggestionAPI(videoId, linkoutsPayload, true);
			if (res?.code === 200) {
				onSuggestionsUpdate(res.data.suggestions);
				showNotification('Success', 'Link suggestions refreshed successfully');
			} else {
				showNotification('Error', 'Failed to refresh link suggestions');
			}
		} catch (error) {
			console.error('Error resyncing link suggestions:', error);
			showNotification('Error', 'Failed to refresh link suggestions');
		} finally {
			setIsResyncingLinks(false);
		}
	};

	// const [clickEdit, setClickEdit] = useState(false);
	// const showFormView = formik.values.activeStatus && (!ctaLink || !isCtaCardView);
	// const showCardView = (formik.values.activeStatus && ctaLink) || isCtaCardView;

	// Filter suggestions to exclude already selected linkout URLs
	const filteredSuggestions = suggestions?.filter(
		(suggestion) => !existingLinkoutUrls?.includes(suggestion.url),
	);

	return (
		<div className={`row ${containerClassName}`}>
			<div className='col-12 d-flex align-items-center gap-2 mb-4'>
				<FormGroup id={fieldsNameMapping.activeStatus}>
					<Checks
						type='switch'
						className='w-36px h-20px'
						onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
							if (!canCreateOrEdit) return;
							formik.handleChange(e);

							if (e.target.checked) {
								setIsCtaCardView(true);
								// Update showCtaButton to enable preview
								setShowCtaButton({
									isShow: true,
									ctaLink: getIn(formik.values, fieldsNameMapping.ctaLink),
									ctaText: getIn(formik.values, fieldsNameMapping.ctaText),
								});
							} else {
								setIsCtaCardView(false);
								// Disable CTA preview when toggle is OFF
								setShowCtaButton({ isShow: false, ctaLink: '', ctaText: '' });
							}
							if (onChangeAddButton) onChangeAddButton(e.target.checked);
						}}
						checked={getIn(formik.values, fieldsNameMapping.activeStatus)}
						disabled={!canCreateOrEdit}
					/>
				</FormGroup>
				<label className='form-label m-0 text-gray-800' htmlFor='addToggleButton'>
					Add Button
				</label>
			</div>

			{getIn(formik.values, fieldsNameMapping.activeStatus) && ctaLink && !isCtaCardView && (
				<div className='d-flex align-items-center justify-content-between border border-radius-8 gap-3 py-2 pe-3 w-100 bg-body'>
					<div className='d-flex flex-column gap-2 overflow-scroll flex-grow-1 w-100'>
						<span className='fw-medium text-truncate flex-grow-1'>
							{getIn(formik.values, fieldsNameMapping.ctaText)}
						</span>
						<small className='text-gray-600 text-truncate d-block flex-grow-1'>
							{getIn(formik.values, fieldsNameMapping.ctaLink)}
						</small>
					</div>
					<div className='d-flex align-items-center flex-shrink-0'>
						<Button
							icon='Edit'
							color='light'
							isLink
							className='p-0'
							isDisable={!canCreateOrEdit}
							onClick={() => {
								if (!canCreateOrEdit) return;
								// setClickEdit(true)
								setIsCtaCardView(true);
								if (onChangeAddButton)
									onChangeAddButton(
										getIn(formik.values, fieldsNameMapping.activeStatus),
									);
							}}
						/>
					</div>
				</div>
			)}

			{getIn(formik.values, fieldsNameMapping.activeStatus) && isCtaCardView && (
				<>
					<div className='col-12 mb-4'>
						<FormGroup label='Button URL' isRequired>
							<div className='position-relative'>
								<InputGroup>
									<InputGroupText>
										<Icon icon='Link' size='lg' className='text-gray-600' />
									</InputGroupText>
									<Input
										id={fieldsNameMapping.ctaLink}
										onChange={handleURLChange}
										onClick={() => {
											if (suggestions && suggestions.length > 0) {
												setShowSuggestions(true);
											}
										}}
										onFocus={() => {
											if (suggestions && suggestions.length > 0) {
												setShowSuggestions(true);
											}
										}}
										onBlur={(e) => {
											if (!isSelectingSuggestionRef.current) {
												formik.handleBlur(e);
											}
										}}
										value={getIn(formik.values, fieldsNameMapping.ctaLink)}
										isValid={formik.isValid && !serverValidationError}
										isTouched={
											(getIn(
												formik.touched,
												fieldsNameMapping.ctaLink,
											) as boolean) || !!serverValidationError
										}
										invalidFeedback={
											serverValidationError ||
											(getIn(formik.errors, fieldsNameMapping.ctaLink) as
												| string
												| undefined)
										}
										// validFeedback='Looks good!'
										placeholder='Enter URL'
										autoCorrect='Off'
										autoComplete='Off'
										autoCapitalize='Off'
									/>
								</InputGroup>
								<span
									className='position-absolute end-0 z-5'
									style={{ top: '8px' }}>
									{isFetching && <Spinner isSmall inButton color='primary' />}
								</span>
								<UrlSuggestionsDropdown
									items={filteredSuggestions}
									isVisible={showSuggestions}
									isResyncLoading={isResyncingLinks}
									onMouseDown={() => {
										isSelectingSuggestionRef.current = true;
									}}
									onSelect={(item) => {
										isSelectingSuggestionRef.current = true;
										formik.setFieldValue(fieldsNameMapping.ctaLink, item.url);
										setServerValidationError('');
										if (showCtaButton.isShow) {
											setShowCtaButton({
												...showCtaButton,
												ctaLink: item.url,
											});
										}
										setShowSuggestions(false);
										if (onChangeAddButton)
											onChangeAddButton(
												getIn(
													formik.values,
													fieldsNameMapping.activeStatus,
												),
												item.url,
												getIn(formik.values, fieldsNameMapping.ctaText),
											);
										if (onChangeValues) onChangeValues();

										// Trigger validation for selected suggestion
										validateURLDebounce(item.url);

										setTimeout(() => {
											isSelectingSuggestionRef.current = false;
										}, 100);
									}}
									onClose={() => {
										setShowSuggestions(false);
										isSelectingSuggestionRef.current = false;
									}}
									onResync={handleResyncLinks}
								/>
							</div>
						</FormGroup>
					</div>

					<div className='col-12 mb-4'>
						<FormGroup
							id={fieldsNameMapping.ctaText}
							label='Button text'
							className='col-12'
							charLength={24}
							currentCharLength={
								(getIn(formik?.values, fieldsNameMapping.ctaText) || '')?.length
							}
							isRequired>
							<Input
								onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
									const newValue = e.target.value;
									formik.handleChange(e);
									if (showCtaButton.isShow) {
										setShowCtaButton({
											...showCtaButton,
											ctaText: newValue,
										});
									}
									if (onChangeAddButton)
										onChangeAddButton(
											getIn(formik.values, fieldsNameMapping.activeStatus),
											getIn(formik.values, fieldsNameMapping.ctaLink),
											newValue,
										);
									if (onChangeValues) onChangeValues();
								}}
								onBlur={formik.handleBlur}
								value={getIn(formik.values, fieldsNameMapping.ctaText)}
								isValid={formik.isValid}
								isTouched={
									getIn(formik.touched, fieldsNameMapping.ctaText) as boolean
								}
								invalidFeedback={
									getIn(formik.errors, fieldsNameMapping.ctaText) as
										| string
										| undefined
								}
								// validFeedback='Looks good!'
								placeholder='Enter Button Text'
							/>
						</FormGroup>
					</div>
				</>
			)}
		</div>
	);
};

export default AddToggleButton;
