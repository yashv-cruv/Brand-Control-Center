import React, { useEffect, useState } from 'react';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Textarea from '@components/bootstrap/forms/Textarea';
import Icon from '@components/icon/Icon';
import {
	convertToSimpleString,
	newParseString,
} from '@components/forms/MentionsInput/stringsFunctions';
import { updateVideoDescriptionCurateAPI } from '@lib/api/curate-post';
import useDebounce from '../../../../hooks/useDebounce';

interface IDescriptionInput {
	description: string;
	descriptionData: string;
	maxCharLength: number;
	videoId: string;
	onUpdateSuccess?: ({
		description,
		descriptionData,
	}: {
		description: string;
		descriptionData: string;
	}) => void;
	inputLabelClassName?: string;
}

const DescriptionInput = ({
	description,
	descriptionData,
	maxCharLength,
	videoId,
	onUpdateSuccess,
	inputLabelClassName,
}: IDescriptionInput) => {
	const [inputValue, setInputValue] = useState(description);
	const [inputValueData, setInputValueData] = useState(descriptionData);
	const [error, setError] = useState<string | undefined>(undefined);
	const [activeController, setActiveController] = useState<AbortController | null>(null);
	const [saved, setSaved] = useState(false);

	const validateString = (val: string) => {
		if (val && val?.trim() === '') {
			return 'Invalid description';
		}

		if (convertToSimpleString(JSON.stringify(newParseString(val)))?.length > maxCharLength) {
			return 'Description is too long';
		}
		return undefined;
	};

	const handleOnChange = (e: any) => {
		if (saved) setSaved(false);

		const inputStr = e.target.value;
		setInputValue(inputStr);

		/* Convert the input string into an object format for mentions and update the state */
		setInputValueData(JSON.stringify(newParseString(inputStr)));

		/* Validate the input string and update the error state */
		setError(validateString(inputStr));
	};

	const charCount =
		convertToSimpleString(JSON.stringify(newParseString(inputValue)))?.length ?? 0;

	const autoSaveDescription = () => {
		const controller = new AbortController();
		const { signal } = controller;
		const payload = {
			videoId,
			description: inputValue,
			descriptionData: inputValueData,
		};

		/* Check if the new input value is the same as the previous one. If no changes are detected, return early. */
		if (JSON.stringify(inputValue) === JSON.stringify(description) || error) {
			setSaved(false);
			return controller;
		}

		updateVideoDescriptionCurateAPI({ payload, signal })
			.then((data) => {
				if (data?.status === 200) {
					setSaved(true);
					onUpdateSuccess?.({
						description: payload?.description,
						descriptionData: payload?.descriptionData,
					});
				}
			})
			// eslint-disable-next-line no-console
			.catch((e) => console.log('Error updating description::', e));

		return controller;
	};

	const debouncedApiCall = useDebounce((setController: (controller: AbortController) => void) => {
		const newController = autoSaveDescription();
		setController(newController);
	}, 500);

	useEffect(() => {
		if (activeController) {
			activeController.abort();
		}
		if (inputValue || inputValue === '') {
			debouncedApiCall(setActiveController);
		} else {
			setInputValue('');
			setInputValueData('');
		}

		return () => {
			if (activeController) {
				activeController.abort();
			}
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [inputValue, debouncedApiCall]);

	useEffect(() => {
		if (description) {
			setInputValue(description);
			setInputValueData(descriptionData);
		}
	}, [description, descriptionData]);

	return (
		<div className='d-flex flex-column'>
			<FormGroup
				id='description'
				label='Description'
				labelClassName={inputLabelClassName}
				currentCharLength={charCount}
				charLength={maxCharLength}>
				<Textarea
					className='fw-medium'
					onChange={handleOnChange}
					value={inputValue}
					isValid={typeof error !== 'string'}
					isTouched
					invalidFeedback={error}
					placeholder='Enter post description'
					// @ts-ignore
					maxLength={2000}
				/>
			</FormGroup>

			{saved && (
				<span className='d-flex align-items-center justify-content-end gap-1 mt-2'>
					<Icon icon='CheckCircleFilled' color='info' />
					<small className='text-info'>Saved</small>
				</span>
			)}
		</div>
	);
};

export default DescriptionInput;
