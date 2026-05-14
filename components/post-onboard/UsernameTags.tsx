import React, { FC, useEffect, useState } from 'react';
import { ReactTags } from 'react-tag-autocomplete';
import { createUseStyles } from 'react-jss';
import classNames from 'classnames';
import Icon from '@components/icon/Icon';
import { getUsernameSuggestionAPI } from '@lib/api/onbordingstep';
import UserPlaceholderImg from '@assets/images/user-placeholder.png';
import { COLORS } from '@styles/colors';
import { sanitizeInput } from '@components/bootstrap/utils';
import { debounce } from '../../helpers/helpers';

interface IUsernameTagsProps {
	chips: any;
	metadata?: any;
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

const useStyles = createUseStyles({
	reactTagsContainer: {
		'& .react-tags__combobox': {
			top: '-5px',
		},
	},
});

const UsernameTags: FC<IUsernameTagsProps> = ({ metadata, chips, onChipAdd, required }) => {
	const styles = useStyles();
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

	const renderOption = ({ children, classNames: newClass, option, ...optionProps }: any) => {
		const classes = [
			newClass.option,
			option.active ? 'is-active' : '',
			option.selected ? 'is-selected' : '',
			'text-truncate',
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
							className='w-18px h-18px margin-left-8 rounded-circle bg-white'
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
		const classes = [newClass.tag, 'text-gray-900 fw-medium'];

		const avatar = validateAvatarURL(tag?.profile_image_s || tag?.profile_image);
		return (
			<span
				className={classes.join(' ')}
				title={tag.label}
				style={{
					display: 'flex',
					alignItems: 'center',
					padding: '0px 8px',
					borderRadius: '20px',
					minHeight: '25px',
					backgroundColor: COLORS.blue200,
				}}
				// eslint-disable-next-line react/jsx-props-no-spreading
				{...tagProps}>
				{tag?.profile_image && (
					<>
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							src={avatar || UserPlaceholderImg}
							alt='profile'
							className='w-18px h-18px margin-right-8 bg-white rounded-circle'
							onError={onImageError}
						/>
					</>
				)}
				{tag.label}
				<Icon
					title='Remove'
					icon='Close'
					onClick={onClick}
					className='text-gray-600 fs-18px margin-left-4 cursor-pointer'
				/>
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
					nickname: sanitizeInput(inputValue),
					...(metadata && { ...metadata }),
				},
			};
			debounce(
				() =>
					getUsernameSuggestionAPI(payload)
						.then((data) => {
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
		<div
			className={classNames({
				'react-tag-hide-listbox': inputValue?.length <= 2,
				[styles.reactTagsContainer]: tags.length > 0,
			})}>
			<ReactTags
				labelText=''
				selected={tags}
				suggestions={suggestions}
				onAdd={handleAddition}
				onDelete={handleDelete}
				newOptionText='%value%'
				noOptionsText={!isFetching ? 'No results found.' : ''}
				placeholderText={chips.length < 1 ? 'Type genuin id' : ''}
				renderOption={renderOption}
				renderTag={customTag}
				onInput={handleOnChange}
				delimiterKeys={['Enter', 'Tab']}
				activateFirstOption
			/>
			<small className='text-black-50 d-block'>Press enter to add</small>
		</div>
	);
};

export default UsernameTags;
