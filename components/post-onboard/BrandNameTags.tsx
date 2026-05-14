import React, { FC, useEffect, useState } from 'react';
import { ReactTags } from 'react-tag-autocomplete';
// import Icon from '@components/icon/Icon';
import { searchBrandsAPI } from '@lib/api/brandsConsumer';
import UserPlaceholderImg from '@assets/images/user-placeholder.png';
import { sanitizeInput } from '@components/bootstrap/utils';
import { debounce } from '../../helpers/helpers';

interface IBrandNameTagsProps {
	chips: any;
	onChipAdd(list: any): void;
	required(req: boolean): void;
}

type UserProfile = {
	user_id: string;
	nickname: string;
	name: string;
	bio: string;
	phone: string;
	is_avatar: boolean;
	profile_image: string;
	profile_image_s: string;
	profile_image_m: string;
	profile_image_l: string;
};

const validateAvatarURL = (url: string) => {
	try {
		// eslint-disable-next-line no-new
		new URL(url);
		return url;
	} catch (err) {
		return `https://media.qa.begenuin.com/webapp_assets/assets/avatar/${url}.gif`;
	}
};

const onImageError = (e: any) => {
	e.target.onerror = null;
	e.target.src = UserPlaceholderImg;
};

const BrandNameTags: FC<IBrandNameTagsProps> = ({ chips, onChipAdd, required }) => {
	const [tags, setTags] = useState<any>([]);
	const [suggestions, setSuggestions] = useState([]);
	const [inputValue, setInputValue] = useState('');
	const [isFetching, setIsFetching] = useState(false);

	const handleAddition = (newTag: any) => {
		const sanitizedTag = {
			...newTag,
			label: sanitizeInput(newTag.label),
			value: sanitizeInput(newTag.value),
		};
		setTags([...tags, sanitizedTag]);
		onChipAdd((prev: any) => [...prev, sanitizedTag]);
	};

	const handleDelete = (i: any) => {
		setTags(tags.filter((tag: any, index: any) => index !== i));
		onChipAdd(tags.filter((tag: any, index: any) => index !== i));
	};

	useEffect(() => {
		setSuggestions(
			chips.filter((el: any) => !tags?.some((el2: any) => el.value === el2.value)),
		);
	}, [chips, tags]);

	const renderOption = ({ children, classNames, option, ...optionProps }: any) => {
		const classes = [
			classNames.option,
			option.active ? 'is-active' : '',
			option.selected ? 'is-selected' : '',
		];

		const avatar = validateAvatarURL(option?.profile_image_s || option?.profile_image);

		return (
			<div className={classes.join(' ')} {...optionProps}>
				{option?.profile_image && (
					<>
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							src={avatar || UserPlaceholderImg}
							alt='profile'
							className='w-18px h-18px margin-right-8 rounded-circle'
							onError={onImageError}
						/>
					</>
				)}
				{isFetching && <span>Finding...</span>}
				{children}
			</div>
		);
	};

	const customTag = ({ classNames: newClass, tag, title, onClick, ...tagProps }: any) => {
		return (
			<span
				className={newClass.tag}
				title={tag.label}
				style={{
					padding: '6px 8px',
					border: '1px solid #d1d1d1',
					borderRadius: '20px',
				}}
				// eslint-disable-next-line react/jsx-props-no-spreading
				{...tagProps}>
				{tag.label}
			</span>
		);
	};

	const handleOnChange = (val: string) => {
		const sanitizedValue = sanitizeInput(val);
		setInputValue(sanitizedValue);
		required(false);
		setSuggestions([]);
	};

	useEffect(() => {
		if (inputValue.length >= 3) {
			setIsFetching(true);
			const payload = {
				params: {
					query_string: sanitizeInput(inputValue),
				},
			};
			debounce(
				() =>
					searchBrandsAPI(payload)
						.then((data) => {
							console.log('data', data);
							const modifiedArr = data.data.nicknames.map((profile: UserProfile) => {
								return {
									label: profile.nickname,
									value: profile.nickname,
									...profile,
								};
							});

							const removeDuplicate = modifiedArr.filter((itemOne: any) => {
								return !tags.some(
									(itemTwo: any) => itemOne.value === itemTwo.value,
								);
							});

							if (data.data.nicknames) {
								setSuggestions(removeDuplicate);
							}
						})
						.then((error: any) => {
							if (error) {
								console.error('GET USERNAME SUGGESTION ERROR::', error);
							}
						})
						.finally(() => setIsFetching(false)),
				300,
			)();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [inputValue]);

	useEffect(() => {
		setTags(chips);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<div className={sanitizeInput(inputValue)?.length >= 3 ? '' : 'react-tag-hide-listbox'}>
			<label htmlFor='label' className='form-label small mb-0'>
				Genuin id<span className='text-danger'> *</span>
			</label>
			<div className='w-100'>
				<ReactTags
					labelText=''
					selected={tags}
					suggestions={suggestions}
					onAdd={handleAddition}
					onDelete={handleDelete}
					newOptionText='%value%'
					noOptionsText={!isFetching ? 'No Match Found' : ''}
					placeholderText='Search by ID'
					renderOption={renderOption}
					renderTag={customTag}
					onInput={handleOnChange}
					delimiterKeys={['Enter', 'Tab']}
					activateFirstOption
				/>
			</div>
		</div>
	);
};

export default BrandNameTags;
