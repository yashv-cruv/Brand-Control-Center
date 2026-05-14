import React, { useEffect, useRef, useState } from 'react';
import Icon from '@components/icon/Icon';
import { searchBrandsAPI } from '@lib/api/brandsConsumer';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Avatar from '@components/Avatar';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Button from '@components/bootstrap/Button';
import Label from '@components/bootstrap/forms/Label';
import Tooltips from '@components/bootstrap/Tooltips';
import PlaceholderImg from '@assets/images/user-placeholder.png';
import { onImageError } from '@common/function/onImageError';
import CreateNewBrand from './CreateNewBrand';
import { IEditDetails, Suggestion } from './type';

interface ISearchBrand {
	editData?: IEditDetails;
	formik?: any;
	suggestionsByEmail?: any;
	emails?: string[];
	onSetSearchHandle?(val: string): void;
	onSetNewBrand?: (value: boolean) => void;
	onSuggestionId: (id: number) => void;
	kind?: string;
}

const SearchBrand: React.FC<ISearchBrand> = ({
	editData,
	formik,
	suggestionsByEmail,
	emails = [],
	onSetSearchHandle,
	onSetNewBrand,
	onSuggestionId,
	kind,
}) => {
	const [filteredSuggestions, setFilteredSuggestions] = useState<Suggestion[]>([]);
	const [suggestionsBrand, setSuggestionsBrand] = useState<Suggestion[]>([]);
	const [inputValue, setInputValue] = useState('');
	const [isFetching, setIsFetching] = useState(false);
	const [newBrand, setNewBrand] = useState(false);
	const [newViewBrand, setViewNewBrand] = useState(false);
	const [isSuggestionBoxVisible, setSuggestionBoxVisible] = useState(false);
	const suggestionBoxRef = useRef(null);

	// Toggle the visibility of the suggestion box
	const toggleSuggestionBox = () => {
		setSuggestionBoxVisible((prev) => !prev);
	};

	useEffect(() => {
		// Function to handle clicks outside the suggestion box
		const handleClickOutside = (event: any) => {
			// @ts-ignore
			if (suggestionBoxRef.current && !suggestionBoxRef.current.contains(event.target)) {
				setSuggestionBoxVisible(false);
			}
		};

		// Attach the event listener
		document.addEventListener('mousedown', handleClickOutside);

		// Cleanup the event listener
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, []);

	// set value of genuin id
	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { value } = e.target;

		const noLeadingTrailingSpaces = value.trim() === value;
		const noMultipleSpaces = !/\s{2,}/.test(value);

		// set error
		if (!noLeadingTrailingSpaces || !noMultipleSpaces) {
			formik.setFieldError(
				'genuin_id',
				'Brand handle should not contain spaces before or after letters, and no multiple spaces between words.',
			);
			setInputValue(value);
			return;
		}

		// Clear any existing error
		formik.setFieldError('genuin_id', '');

		setInputValue(value);
		if (onSetSearchHandle) onSetSearchHandle(value);

		// Set up the debounce
		const debounceDelay = 500;
		const handler = setTimeout(() => {
			if (value.length >= 3) {
				const payload = {
					params: {
						query_string: value,
					},
				};
				setIsFetching(true);
				searchBrandsAPI(payload)
					.then((res) => {
						setFilteredSuggestions(res.data);
						setSuggestionsBrand(res.data);
						if (res.data.length === 0) {
							setViewNewBrand(true);
						}
					})
					.catch((err) => {
						console.log('err', err);
					})
					.finally(() => {
						setIsFetching(false);
					});
			}
		}, debounceDelay);

		// Clean up the timeout when inputValue changes or component unmounts
		// eslint-disable-next-line consistent-return
		return () => {
			clearTimeout(handler);
		};
	};

	// if Genuine id empty than empty state
	useEffect(() => {
		if (inputValue === '') {
			setFilteredSuggestions([]);
			setSuggestionsBrand([]);
			setSuggestionBoxVisible(false);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [inputValue]);

	useEffect(() => {
		if (suggestionsByEmail?.length > 0 && emails.length > 0 && !inputValue) {
			// @ts-ignore
			setInputValue(suggestionsByEmail[0]?.name);
			setFilteredSuggestions(suggestionsByEmail);
		} else {
			setFilteredSuggestions([]);
		}
		if (!emails.length) {
			setInputValue('');
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [suggestionsByEmail, emails]);

	// Show the suggestion box when there are filtered suggestions
	useEffect(() => {
		if (filteredSuggestions && filteredSuggestions?.length > 0) {
			setSuggestionBoxVisible(true);
		}
	}, [filteredSuggestions]);

	// handle dropdown on search id
	const handleSuggestionsUpdate = () => {
		if (suggestionsByEmail && suggestionsByEmail.length > 0) {
			setFilteredSuggestions(suggestionsByEmail);
		} else if (suggestionsBrand && suggestionsBrand.length > 0) {
			setFilteredSuggestions(suggestionsBrand);
		} else {
			setFilteredSuggestions([]);
		}
	};

	return (
		<div>
			{!newBrand && (
				<div className='col-12 mb-4 position-relative'>
					<FormGroup>
						<Label htmlFor='website url'>
							Brand Handle
							<span className='text-danger'>
								{' '}
								*
								<Tooltips
									className='ms-3'
									placement='right'
									title='A brand handle gives your brand a unique ID, making it easy to find and connect with your content.'>
									<Icon icon='Info' className='ms-2 fs-5 text-gray-600' />
								</Tooltips>
							</span>
						</Label>
						<InputGroup
							className='cursor-pointer'
							onKeyPress={(e) => {
								if (e.key === 'Enter' || e.key === ' ') {
									handleSuggestionsUpdate();
								}
							}}
							tabIndex={0}
							role='button'
							onClick={() => {
								handleSuggestionsUpdate();
								toggleSuggestionBox();
							}}>
							<InputGroupText id='addon1' className='py-1 px-2'>
								<Icon icon='Search' className='text-body-tertiary fs-3' size='lg' />
							</InputGroupText>
							<Input
								id='genuin_id'
								type='search'
								onChange={handleInputChange}
								onBlur={formik.handleBlur}
								value={kind === 'add' ? inputValue : `@${editData?.brand_handle}`}
								isValid={formik.touched.genuin_id && !formik.errors.genuin_id}
								isTouched={formik.touched.genuin_id}
								invalidFeedback={inputValue ? '' : formik.errors.genuin_id}
								validFeedback='Looks good!'
								placeholder='Search by brand handle'
								disabled={kind === 'edit'}
							/>
						</InputGroup>
					</FormGroup>

					{/* Fetching brands */}
					{isFetching ? (
						<div className='border p-3 rounded-1 shadow mt-2'>
							<p className='loading-msg mb-0'>Fetching brands...</p>
						</div>
					) : (
						<div>
							{isSuggestionBoxVisible && (
								<div
									className={
										filteredSuggestions?.length > 0
											? 'border px-2 pt-2 rounded-1 shadow mt-2 overflow-y-auto position-relative'
											: ''
									}
									style={{ maxHeight: 230 }}
									ref={suggestionBoxRef}>
									{filteredSuggestions?.map((suggestion) => (
										<Button
											isLink
											key={suggestion.brand_id}
											onClick={() => {
												setInputValue(suggestion.name);
												setFilteredSuggestions([]);
												formik.setFieldValue('genuin_id', suggestion.name);
												if (suggestion.brand_id) {
													onSuggestionId(suggestion.brand_id);
												}
											}}
											className='brand-list'>
											<div className='d-flex gap-2'>
												<Avatar
													src={suggestion.logo ?? PlaceholderImg}
													size={34}
													placeholder={PlaceholderImg}
													onError={(e) => onImageError(e, 'user')}
												/>
												<div className='align-items-start d-flex flex-column'>
													<p className='mb-0 small fw-semibold text-gray-900'>
														{suggestion?.name}{' '}
														<Icon
															icon='Verified'
															size='sm'
															color='primary'
														/>
													</p>
													<small className='text-gray-600'>
														{suggestion.nickname}
													</small>
												</div>
											</div>
										</Button>
									))}
									{filteredSuggestions?.length > 0 && (
										<CreateNewBrand
											onClick={() => {
												setNewBrand(true);
												formik.setFieldValue('isNewBrand', true);
												if (onSetNewBrand) onSetNewBrand(true);
											}}
											message='Couldn’t find what you were looking for?'
											className='bg-white bottom-0 position-sticky py-2'
										/>
									)}
								</div>
							)}
							{newViewBrand && !formik.values.brand_name && (
								<CreateNewBrand
									onClick={() => {
										setNewBrand(true);
										formik.setFieldValue('isNewBrand', true);
										if (onSetNewBrand) onSetNewBrand(true);
									}}
									message='Couldn’t find what you were looking for?'
									className='border p-2 rounded-1 shadow mt-2 overflow-y-auto'
								/>
							)}
						</div>
					)}
				</div>
			)}
		</div>
	);
};

export default SearchBrand;
