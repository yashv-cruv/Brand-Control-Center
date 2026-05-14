import { EXTERNAL_LINKS } from '@common/data/externalLinks';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import {
	CustomDiscord,
	CustomInstagram,
	CustomLinkedIn,
	CustomReddit,
	CustomUrl,
} from '@components/icon/svg-icons';
import classNames from 'classnames';
import { FormikProps } from 'formik';
import React from 'react';

export type TSocialLinksFields = {
	reddit: string;
	discord: string;
	linkedin: string;
	instagram: string;
	customURL: string;
};

interface ICommonSocialLinksFields {
	formik: FormikProps<TSocialLinksFields>;
	isSmall?: boolean;
	isReadOnly?: boolean;
}

const CommonSocialLinksFields = ({ formik, isSmall, isReadOnly }: ICommonSocialLinksFields) => {
	return (
		<>
			<FormGroup
				className={classNames('col-12 mb-3', { small: isSmall })}
				label='Community on Reddit'>
				<InputGroup>
					<InputGroupText>
						<CustomReddit className='text-black-50' />
					</InputGroupText>
					<Input
						id='reddit'
						onChange={formik.handleChange}
						value={formik.values.reddit ?? ''}
						isValid={formik.isValid}
						isTouched={formik.touched.reddit && (formik.values.reddit?.length ?? 0) > 0}
						invalidFeedback={formik.errors.reddit}
						disabled={isReadOnly}
						placeholder={EXTERNAL_LINKS.SOCIAL.REDDIT}
					/>
				</InputGroup>
			</FormGroup>

			<FormGroup
				className={classNames('col-12 mb-3', { small: isSmall })}
				label='Community on Discord'>
				<InputGroup>
					<InputGroupText>
						<CustomDiscord className='text-black-50' />
					</InputGroupText>
					<Input
						id='discord'
						onChange={formik.handleChange}
						value={formik.values.discord ?? ''}
						isValid={formik.isValid}
						isTouched={
							formik.touched.discord && (formik.values.discord?.length ?? 0) > 0
						}
						invalidFeedback={formik.errors.discord}
						disabled={isReadOnly}
						placeholder={EXTERNAL_LINKS.SOCIAL.DISCORD}
					/>
				</InputGroup>
			</FormGroup>

			<FormGroup
				className={classNames('col-12 mb-3', { small: isSmall })}
				label='LinkedIn profile'>
				<InputGroup>
					<InputGroupText>
						<CustomLinkedIn className='text-black-50' />
					</InputGroupText>
					<Input
						id='linkedin'
						onChange={formik.handleChange}
						value={formik.values.linkedin ?? ''}
						isValid={formik.isValid}
						isTouched={
							formik.touched.linkedin && (formik.values.linkedin?.length ?? 0) > 0
						}
						invalidFeedback={formik.errors.linkedin}
						disabled={isReadOnly}
						placeholder={`${EXTERNAL_LINKS.SOCIAL.LINKEDIN}/profile/username`}
					/>
				</InputGroup>
			</FormGroup>

			<FormGroup
				className={classNames('col-12 mb-3', { small: isSmall })}
				label='Instagram profile'>
				<InputGroup>
					<InputGroupText>
						<CustomInstagram className='text-black-50' />
					</InputGroupText>
					<Input
						id='instagram'
						onChange={formik.handleChange}
						value={formik.values.instagram ?? ''}
						isValid={formik.isValid}
						isTouched={
							formik.touched.instagram && (formik.values.instagram?.length ?? 0) > 0
						}
						invalidFeedback={formik.errors.instagram}
						disabled={isReadOnly}
						placeholder='@username'
					/>
				</InputGroup>
			</FormGroup>

			<FormGroup className={classNames('col-12', { small: isSmall })} label='Custom URL'>
				<InputGroup>
					<InputGroupText>
						<CustomUrl className='text-black-50' />
					</InputGroupText>
					<Input
						id='customURL'
						onChange={formik.handleChange}
						value={formik.values.customURL ?? ''}
						isValid={formik.isValid}
						isTouched={
							formik.touched.customURL && (formik.values.customURL?.length ?? 0) > 0
						}
						invalidFeedback={formik.errors.customURL}
						disabled={isReadOnly}
						placeholder='https://website.com'
					/>
				</InputGroup>
			</FormGroup>
		</>
	);
};

export default CommonSocialLinksFields;
