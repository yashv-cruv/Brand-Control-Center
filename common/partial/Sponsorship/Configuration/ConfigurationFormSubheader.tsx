import React, { useRef, useState } from 'react';
import { useDebounce } from 'react-use';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import CustomSelect from '@components/CustomSelect';
import Spinner from '@components/bootstrap/Spinner';
import { validateSponsorshipTitleAPI } from '@lib/api/v2/sponsorship';
import { errorMessages } from '../../../../public/locales/errors';
import { SPONSORSHIP_TYPE_OPTIONS } from '../constants';
import { TFormik } from '../Forms';

interface IProps {
	sponsorshipId: string;
	formik: TFormik;
	type: string;
	setType: (type: string) => void;
	canCreateOrEdit: boolean;
	isLive: boolean;
}

const ConfigurationFormSubheader = ({
	sponsorshipId,
	formik,
	type,
	setType,
	canCreateOrEdit,
	isLive,
}: IProps) => {
	const [sponsorshipTitle, setSponsorshipTitle] = useState('');
	const [isValidating, setIsValidating] = useState(false);
	const abortControllerRef = useRef<AbortController | null>(null);

	const validateTitle = (title: string) => {
		if (!title) return;

		abortControllerRef.current?.abort();
		abortControllerRef.current = new AbortController();
		const { signal } = abortControllerRef.current;

		setIsValidating(true);
		formik.setFieldTouched('title', true);
		validateSponsorshipTitleAPI(
			title,
			sponsorshipId === 'new' ? undefined : sponsorshipId,
			signal,
		)
			.then(({ code, data }) => {
				if (code !== 200) {
					formik.setFieldError('title', errorMessages.server);
					return;
				}

				if (data.is_available) {
					formik.setFieldError('title', undefined);
				} else {
					formik.setFieldError('title', 'Sponsorship Title already exists');
				}
			})
			.catch((error) => {
				if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') return;
				formik.setFieldError('title', errorMessages.server);
			})
			.finally(() => setIsValidating(false));
	};

	// Debounce the API call by 500ms to avoid excessive calls while the user is typing
	useDebounce(
		() => {
			const trimmed = sponsorshipTitle.trim();

			if (trimmed) {
				validateTitle(trimmed);
			} else {
				validateTitle(undefined as unknown as string);
			}
		},
		500,
		[sponsorshipTitle],
	);

	return (
		<div className='d-flex shadow-sm rounded-1 p-2 px-4'>
			<div className='row flex-fill'>
				<div className='col-8'>
					<FormGroup className='position-relative'>
						<InputGroup>
							<InputGroupText className='fs-14px fw-medium text-gray-600'>
								<>
									Sponsorship Title
									<span className='text-danger ms-1'>*</span>
								</>
							</InputGroupText>
							<Input
								id='title'
								placeholder='Enter Sponsorship Title'
								isValid={formik.isValid}
								isTouched={formik.touched.title}
								invalidFeedback={formik.errors.title}
								value={formik.values.title}
								onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
									formik.handleChange(event);
									setSponsorshipTitle(event.target.value);
								}}
								disabled={!canCreateOrEdit}
							/>
						</InputGroup>
						{isValidating ? (
							<div className='position-absolute top-0 margin-top-8 end-0 margin-right-8 z-5'>
								<Spinner isSmall color='primary' />
							</div>
						) : (
							// eslint-disable-next-line react/jsx-no-useless-fragment
							<></>
						)}
					</FormGroup>
				</div>

				<div className='col-4'>
					<div className='d-flex align-items-center gap-3 bg-gray-100 ps-3 border-radius-13'>
						<span className='fs-14px fw-medium text-gray-600 text-nowrap'>
							Sponsorship Type
							<span className='text-danger ms-1'>*</span>
						</span>
						<CustomSelect
							options={SPONSORSHIP_TYPE_OPTIONS}
							placeholder='Select Type'
							value={type}
							onChange={(value) => setType(value as string)}
							borderRadius='0px 13px 13px 0px'
							showSelected
							height='36'
							className='w-100'
							disabled={!canCreateOrEdit || isLive}
						/>
					</div>
				</div>
			</div>
		</div>
	);
};

export { ConfigurationFormSubheader };
