import React, { useCallback } from 'react';
import classNames from 'classnames';
import { MentionsInput as MentionInputBox, Mention } from 'react-mentions';
import Avatar from '@components/Avatar';
import { getMentionsAPI } from '@lib/api/post';
import { validateAvatar } from '@common/function/validation/validateAvatar';
import { newParseString, convertToSimpleString } from './stringsFunctions';
import { debounce } from '../../../helpers/helpers';

const RenderSuggestion = (option: any, highlightedDisplay: any) => {
	return (
		<div {...highlightedDisplay?.props}>
			<Avatar
				src={validateAvatar(
					option?.is_avatar ?? false,
					option?.profile_image ?? option?.dp,
				)}
				size={24}
				color='light'
				border={1}
			/>
			<div className='d-flex flex-column min-width-0'>
				<span
					className='fw-medium text-gray-800 text-overflow-clamp-1 fs-10px'
					style={{ lineHeight: '14px' }}>
					{option?.name}
				</span>
				<span className='text-gray-500 fs-10px' style={{ lineHeight: '14px' }}>
					{option?.nickname ?? option?.handle}
				</span>
			</div>
		</div>
	);
};

const mapDataToEntity = (data: any) => {
	return data.map((item: any) => {
		if (item.type === 2 && item.user) {
			return {
				...item.user,
				id: `${item.user.member_id}-member`,
				display: item.user.nickname,
			};
			// eslint-disable-next-line no-else-return
		} else if (item.type === 3 && item.community) {
			return {
				...item.community,
				id: `${item.community.community_id}-community`,
				display: item.community.handle,
			};
		}
		return item; // In case there's no user or community data
	});
};

const MentionsInput = ({
	label,
	postId,
	formik,
	maxLength,
	mentionInputVal,
	setMentionInputVal,
	onChange,
	disabled,
}: {
	label: string;
	postId: string;
	formik: any;
	maxLength: number;
	mentionInputVal: string;
	setMentionInputVal: (arg: any) => void;
	onChange: (arg: string) => void;
	disabled?: boolean;
}) => {
	const handleOnChange = (e: any) => {
		const inputStr = e.target.value;
		setMentionInputVal(inputStr);

		// CONVERT SIMPLE STRING TO OBJECT FORMAT FOR MENTIONS AND PASS TO PARENT COMPONENT
		onChange(JSON.stringify(newParseString(inputStr)));

		// SET ERROR INTO FORMIK FORM
		formik?.setFieldError(
			'description',
			convertToSimpleString(JSON.stringify(newParseString(inputStr)))?.length > maxLength
				? 'Description is too long'
				: undefined,
		);
	};

	const characterLength =
		convertToSimpleString(JSON.stringify(newParseString(mentionInputVal)))?.length ?? 0;

	// eslint-disable-next-line react-hooks/exhaustive-deps
	const renderSuggestionsMenu = useCallback(
		// @ts-ignore
		// eslint-disable-next-line consistent-return
		debounce(async (query: string, callback: any) => {
			// Handle loading state here if you want

			// Avoid making an API call if the query is empty
			if (!query) {
				return callback([]);
			}

			try {
				const data = await getMentionsAPI({ chatId: postId, query });

				if (data.code === 200) {
					const mappedMentions = mapDataToEntity(data.data) ?? [];
					callback(mappedMentions); // Return the new suggestions from API
				} else {
					callback([]); // Handle non-200 status codes
				}
			} catch (error) {
				callback([]); // In case of an error, return an empty list
			}
		}, 300), // Debounce delay of 300ms
		[postId],
	);

	return (
		<div>
			<div className='d-flex align-items-center justify-content-between'>
				<label className='form-label fs-14px text-gray-800 fw-medium' htmlFor={label}>
					{label}
				</label>

				<label
					className='form-label fw-normal'
					htmlFor={label}
					style={{
						color: '#999999',
					}}>
					{characterLength}/{maxLength}
				</label>
			</div>

			<div className='mentions-input'>
				<MentionInputBox
					className={classNames('mentions__input', {
						'input-error': formik.errors.description,
					})}
					value={mentionInputVal}
					rows={4}
					onChange={handleOnChange}
					disabled={disabled}
					// allowSpaceInQuery
					placeholder='Enter post description'>
					<Mention
						markup='{id: __id__, display: @__display__}'
						trigger='@'
						data={renderSuggestionsMenu}
						renderSuggestion={(option: any, search: any, highlightedDisplay: any) =>
							RenderSuggestion(option, highlightedDisplay)
						}
						displayTransform={(id: string, display: any) => `@${display}`}
						className='mentions__suggestion'
						appendSpaceOnAdd
					/>
				</MentionInputBox>
				{formik.errors.description && (
					<small className='text-danger'>{formik.errors.description}</small>
				)}
			</div>
		</div>
	);
};

export default MentionsInput;
