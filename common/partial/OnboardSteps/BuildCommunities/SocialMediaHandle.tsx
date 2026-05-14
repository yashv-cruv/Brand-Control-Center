import React, { FC } from 'react';
import { FormikProps } from 'formik';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Tooltips from '@components/bootstrap/Tooltips';
import { EXTERNAL_LINKS } from '@common/data/externalLinks';

type TFormValues = {
	socialMedia: string;
	handle: string;
};

interface SocialMediaHandleProps {
	formik: FormikProps<TFormValues>;
	isSubmitted: boolean;
	isFieldDisable?: boolean;
}

const SocialMediaHandleFields: FC<SocialMediaHandleProps> = ({
	formik,
	isSubmitted,
	isFieldDisable = false,
}) => {
	const socialMediaURL: any = {
		youtube: `${EXTERNAL_LINKS.SOCIAL.YOUTUBE}/@`,
		instagram: `${EXTERNAL_LINKS.SOCIAL.INSTAGRAM}/`,
		tiktok: `${EXTERNAL_LINKS.SOCIAL.TIKTOK}/@`,
	};

	const socialMediaURLPlaceholder: any = {
		youtube: 'Youtube handle',
		instagram: 'Instagram handle',
		tiktok: 'Tiktok handle',
	};

	return (
		<>
			<div className='col-12 mb-3'>
				<ChecksGroup
					className='d-flex gap-3'
					isValid={formik.isValid}
					invalidFeedback={formik.errors.socialMedia}>
					<Checks
						type='radio'
						id='youtube'
						label='Youtube'
						name='socialMedia'
						value='youtube'
						onChange={formik.handleChange}
						checked={formik.values.socialMedia}
						isInline
						disabled={isSubmitted}
					/>

					<Checks
						type='radio'
						id='instagram'
						label='Instagram'
						name='socialMedia'
						value='instagram'
						onChange={formik.handleChange}
						checked={formik.values.socialMedia}
						isInline
						disabled={isSubmitted}
					/>

					<Checks
						type='radio'
						id='tiktok'
						label='Tiktok'
						name='socialMedia'
						value='tiktok'
						onChange={formik.handleChange}
						checked={formik.values.socialMedia}
						isInline
						disabled={isSubmitted}
					/>

					<>
						{isFieldDisable && (
							<Tooltips title='Coming Soon' className='mb-2' flip={['top']}>
								<div className='z-1'>
									<Checks
										type='radio'
										id='webURL'
										label='Web URL'
										name='socialMedia'
										value='webURL'
										onChange={formik.handleChange}
										checked={formik.values.socialMedia === 'webURL'}
										isInline
										disabled
									/>
								</div>
							</Tooltips>
						)}

						{isFieldDisable && (
							<Tooltips title='Coming Soon' className='mb-2' flip={['top']}>
								<div className='z-1'>
									<Checks
										type='radio'
										id='uploadVideos'
										label='Upload Videos'
										name='socialMedia'
										value='uploadVideos'
										onChange={formik.handleChange}
										checked={formik.values.socialMedia === 'uploadVideos'}
										isInline
										disabled
									/>
								</div>
							</Tooltips>
						)}
					</>
				</ChecksGroup>
			</div>

			<FormGroup className='col' id='handle'>
				<InputGroup>
					<InputGroupText className='text-black-50'>
						{socialMediaURL[formik.values.socialMedia]}
					</InputGroupText>
					<Input
						id='handle'
						onChange={formik.handleChange}
						value={formik.values.handle}
						isValid={formik.isValid}
						isTouched={formik.touched.handle}
						invalidFeedback={formik.errors.handle}
						validFeedback='Looks good!'
						placeholder={socialMediaURLPlaceholder[formik.values.socialMedia]}
						disabled={isSubmitted}
					/>
				</InputGroup>
			</FormGroup>
		</>
	);
};

export default SocialMediaHandleFields;
