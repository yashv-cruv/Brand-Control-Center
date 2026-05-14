/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable react/prop-types */
import { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import classNames from 'classnames';
// @ts-ignore
import TagsInput from 'react-tagsinput';
import Button from '@components/bootstrap/Button';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
} from '@components/bootstrap/Card';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Textarea from '@components/bootstrap/forms/Textarea';
import Icon from '@components/icon/Icon';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { getBrandPersonaAPI, patchBrandPersonaAPI } from '@lib/api/v2/brand';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import { sanitizeInput } from '@components/bootstrap/utils';
import MultipleFilesUpload from '../../../../components/MultipleFileUpload';

interface IBrandPersona {
	kind?: string;
	onStepCompleted?: (step: string, grp: string) => void;
	onSuccessStep?: () => void;
}

const BrandPersona: FC<IBrandPersona> = ({ kind, onStepCompleted, onSuccessStep }) => {
	const { track } = useRudderEvents();

	const [isLoading, setIsLoading] = useState(false);
	const [isLoadingApi, setIsLoadingApi] = useState(false);
	const [uploadedFiles, setUploadedFiles] = useState<any>([]);
	const [removeFile, setRemoveFile] = useState(false);

	const valuesRef = useRef<any>(null);
	const dosRef = useRef<any>(null);
	const dontsRef = useRef<any>(null);
	const formikRef = useRef<any>(null);

	const isReadOnly = isReadOnlyField('brand_persona');

	const pasteSplit = useCallback((data: string): string[] => {
		return data.split(/::/).map((d) => d.trim());
	}, []);

	const renderInput = useCallback(
		(props: {
			onChange: React.ChangeEventHandler<HTMLInputElement>;
			value: string;
			placeholder?: string;
			[key: string]: any;
		}): JSX.Element => {
			const { onChange, value, placeholder, ...other } = props;

			const handleSanitizedChange: React.ChangeEventHandler<HTMLInputElement> = (event) => {
				const sanitizedValue = sanitizeInput(event.target.value);
				const newEvent = {
					...event,
					target: { ...event.target, value: sanitizedValue },
				};
				onChange(newEvent);
			};

			return (
				<input
					id='tags'
					type='text'
					placeholder={placeholder}
					onChange={handleSanitizedChange}
					value={value}
					{...other}
				/>
			);
		},
		[],
	);

	const onChangeInput = useCallback(
		(ref: React.RefObject<any>) =>
			(tag: string): void => {
				if (tag.endsWith('::')) {
					if (ref.current) {
						ref.current.accept();
					}
				}
			},
		[],
	);

	const initialValues = {
		mission: '',
		vision: '',
		values: [] as string[],
		policies: '',
		procedures: '',
		working_conditions: '',
		code_of_conduct: '',
		dos: [] as string[],
		donts: [] as string[],
		knowledge_base_files: '',
	};

	// Define the form validations
	const validationSchema = useMemo(
		() =>
			Yup.object({
				mission: Yup.string()
					.required('Required')
					.max(300, 'Mission is too long')
					.test(
						'not-only-spaces',
						'Mission must not contain only spaces',
						(value: string) => value?.trim() !== '',
					),
				vision: Yup.string()
					.required('Required')
					.max(300, 'Vision is too long')
					.test(
						'not-only-spaces',
						'Vision must not contain only spaces',
						(value: string) => value?.trim() !== '',
					),
				values: Yup.array()
					.of(Yup.string().required('Each value is required'))
					.min(1, 'Required')
					.test('max-length', 'Total length of values exceeds 500 characters', (value) =>
						value ? value.join('').length <= 500 : true,
					)
					.required('Required'),
				policies: Yup.string()
					.required('Required')
					.max(1000, 'Policies is too long')
					.test(
						'not-only-spaces',
						'Policies must not contain only spaces',
						(value: string) => value?.trim() !== '',
					),
				procedures: Yup.string()
					.required('Required')
					.max(1000, 'Procedures is too long')
					.test(
						'not-only-spaces',
						'Procedures must not contain only spaces',
						(value: string) => value?.trim() !== '',
					),
				working_conditions: Yup.string()
					.required('Required')
					.max(500, 'Working Conditions is too long')
					.test(
						'not-only-spaces',
						'Working Conditions must not contain only spaces',
						(value: string) => value?.trim() !== '',
					),
				code_of_conduct: Yup.string()
					.required('Required')
					.max(1000, 'Code of conduct/behavioral expectations is too long')
					.test(
						'not-only-spaces',
						'Code of conduct/behavioral expectations must not contain only spaces',
						(value: string) => value?.trim() !== '',
					),
				dos: Yup.array()
					.of(Yup.string().required('Each value is required'))
					.min(1, 'Required')
					.test(
						'max-length',
						'Total length of values exceeds 1000 characters',
						(value) => (value ? value.join('').length <= 1000 : true),
					)
					.required('Required'),
				donts: Yup.array()
					.of(Yup.string().required('Each value is required'))
					.min(1, 'Required')
					.test(
						'max-length',
						'Total length of values exceeds 1000 characters',
						(value) => (value ? value.join('').length <= 1000 : true),
					)
					.required('Required'),
				knowledge_base_files: Yup.mixed()
					// .required('A file is required')
					.test('fileSize', 'File size should not exceed 200MB', (value) => {
						if (value instanceof File) {
							// Check if value is of type File
							return value.size <= 200 * 1024 * 1024; // 200MB in bytes
						}
						return true; // Accept non-File values (like null)
					}),
			}),
		[],
	);

	// Define the form submit
	const formik: any = useFormik({
		initialValues,
		validationSchema,
		validateOnChange: true,
		validateOnMount: false,
		validateOnBlur: true,
		onSubmit: ({ knowledge_base_files, ...values }: any) => {
			const fileNames =
				uploadedFiles.length > 0
					? uploadedFiles.map(
							(item: { timeStampName: any; file: { name: string } }) =>
								item.timeStampName,
						)
					: [];
			const payload = {
				is_onboarding_step: true,
				persona: {
					...values,
					knowledge_base_files: fileNames,
				},
			};
			setIsLoadingApi(true);
			patchBrandPersonaAPI(payload)
				.then((res) => {
					if (res.code === 200) {
						if (onStepCompleted) onStepCompleted('TAB_BRAND_TYPE', 'COMMUNITY_MEDIA');
						if (onSuccessStep) onSuccessStep();
						showNotification('Success!', 'Brand Persona Saved Successfully');
						track('BrandPersonaUpdated', payload?.persona);
					}
				})
				.catch((err) => {
					console.log('Error in patch brand persona v2 api::', err);
				})
				.finally(() => setIsLoadingApi(false));
		},
	});

	formikRef.current = formik;

	const makeTagsChangeHandler = useCallback(
		(field: string) => (newTags: string[]) => {
			const sanitizedTags = newTags
				.filter((tag) => tag.trim() !== '')
				.map((tag) => sanitizeInput(tag));
			formik.setFieldValue(field, sanitizedTags);
		},
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[],
	);

	useEffect(() => {
		setIsLoading(true);
		getBrandPersonaAPI()
			.then((res) => {
				if (res.code === 200) {
					const { persona } = res.data;
					formikRef.current.resetForm({
						values: {
							mission: persona?.mission || '',
							vision: persona?.vision || '',
							values: Array.isArray(persona?.values) ? persona.values : [],
							policies: persona?.policies || '',
							procedures: persona?.procedures || '',
							working_conditions: persona?.working_conditions || '',
							code_of_conduct: persona?.code_of_conduct || '',
							dos: Array.isArray(persona?.dos) ? persona.dos : [],
							donts: Array.isArray(persona?.donts) ? persona.donts : [],
							knowledge_base_files: '',
						},
					});
					const files = persona?.knowledge_base_files;
					if (Array.isArray(files) && files.length > 0) {
						const parsed = files.map((fileUrl: string) => {
							const name = fileUrl.substring(fileUrl.lastIndexOf('/') + 1);
							return { timeStampName: name, file: { name } };
						});
						setUploadedFiles(parsed);
					}
				}
			})
			.catch((err) => {
				console.log('Error in get brand persona v2 api::', err);
			})
			.finally(() => setIsLoading(false));
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<Card stretch className='mb-0 rounded-4'>
			{kind === 'setting' ? (
				<CardHeader className='pb-0'>
					<div className='border-bottom fw-semibold w-100 pb-3 d-flex gap-3'>
						<div>
							<h4 className='fw-semibold text-gray-900'>Brand Persona</h4>
							<p className='mb-0 fw-lighter text-gray-700'>
								This will help Genuin AI create a consistent brand persona across
								all communities. Enter your brand details or upload relevant
								documents.
							</p>
						</div>
					</div>
				</CardHeader>
			) : (
				<CardHeader className='pb-0'>
					<div className='border-bottom fw-semibold w-100 pb-3 d-flex gap-3'>
						<Icon icon='AssignmentInd' color='primary' size='3x' className='fs-1' />
						<div>
							<p className='small text-gray-600 fw-lighter mb-2'>Step 4 of 4</p>
							<h4 className='fw-semibold text-gray-900'>
								Describe your brand identity
							</h4>
							<p className='mb-0 fw-lighter text-gray-700'>
								This will help Genuin AI create a consistent brand persona across
								all communities. Enter your brand details or upload relevant
								documents.
							</p>
						</div>
					</div>
				</CardHeader>
			)}

			{isLoading ? (
				<CardBody isScrollable>
					<div className='align-items-center d-flex h-100 justify-content-center'>
						<Spinner color='primary' />
					</div>
				</CardBody>
			) : (
				<CardBody isScrollable className='persona-details'>
					<h5 className='mb-4 mt-3 fw-semibold'>Describe details</h5>
					<div className='col-12 mb-3'>
						<FormGroup
							id='mission'
							label='Mission'
							currentCharLength={formik?.values?.mission?.length}
							charLength={300}
							isRequired>
							<Textarea
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								value={formik.values.mission}
								isValid={formik.isValid}
								isTouched={formik.touched.mission}
								invalidFeedback={formik.errors.mission}
								validFeedback='Looks good!'
								placeholder='Describe your core purpose and goals.'
								disabled={isReadOnly}
							/>
						</FormGroup>
					</div>
					<div className='col-12 mb-3'>
						<FormGroup
							id='vision'
							label='Vision'
							currentCharLength={formik?.values?.vision?.length}
							charLength={300}
							isRequired>
							<Textarea
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								value={formik.values.vision}
								isValid={formik.isValid}
								isTouched={formik.touched.vision}
								invalidFeedback={formik.errors.vision}
								validFeedback='Looks good!'
								placeholder='Share your long-term aspirations and the future you envision.'
								disabled={isReadOnly}
							/>
						</FormGroup>
					</div>
					<div
						className={classNames('col-12 mb-3 react-tagsinput-textarea', {
							disabled: isReadOnly,
						})}>
						<FormGroup
							className={
								formik.errors.values && !formik?.values?.values.length
									? 'error'
									: 'no-error'
							}
							id='values'
							label='Values'
							currentCharLength={formik?.values?.values.join('').length || 0}
							charLength={500}
							isRequired>
							<TagsInput
								ref={valuesRef}
								value={formik.values.values}
								onChange={makeTagsChangeHandler('values')}
								addOnPaste
								onChangeInput={(tag: string) =>
									onChangeInput(valuesRef)(sanitizeInput(tag))
								}
								renderInput={(inputProps: any) =>
									renderInput({
										...inputProps,
										placeholder: `List the principles that guide your brand's actions and decisions.`,
									})
								}
								disabled={isReadOnly}
								pasteSplit={(data: string) => pasteSplit(sanitizeInput(data))}
							/>
							<small className='text-gray-600'>
								Press Enter after each keyword to add multiple keywords
							</small>
							{formik.errors.values && !formik?.values?.values.length && (
								<div className='error mt-1 small text-danger'>
									{formik.errors.values}
								</div>
							)}
						</FormGroup>
					</div>
					<div className='col-12 mb-3'>
						<FormGroup
							id='policies'
							label='Policies'
							currentCharLength={formik?.values?.policies?.length}
							charLength={1000}
							isRequired>
							<Textarea
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								value={formik.values.policies}
								isValid={formik.isValid}
								isTouched={formik.touched.policies}
								invalidFeedback={formik.errors.policies}
								validFeedback='Looks good!'
								placeholder='Enter Policies'
								disabled={isReadOnly}
							/>
						</FormGroup>
					</div>
					<div className='col-12 mb-3'>
						<FormGroup
							id='procedures'
							label='Procedures'
							currentCharLength={formik?.values?.procedures?.length}
							charLength={1000}
							isRequired>
							<Textarea
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								value={formik.values.procedures}
								isValid={formik.isValid}
								isTouched={formik.touched.procedures}
								invalidFeedback={formik.errors.procedures}
								validFeedback='Looks good!'
								placeholder='Enter Procedures'
								disabled={isReadOnly}
							/>
						</FormGroup>
					</div>
					<div className='col-12 mb-3'>
						<FormGroup
							id='working_conditions'
							label='Working conditions'
							currentCharLength={formik?.values?.working_conditions?.length}
							charLength={500}
							isRequired>
							<Textarea
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								value={formik.values.working_conditions}
								isValid={formik.isValid}
								isTouched={formik.touched.working_conditions}
								invalidFeedback={formik.errors.working_conditions}
								validFeedback='Looks good!'
								placeholder='Enter Working Conditions'
								disabled={isReadOnly}
							/>
						</FormGroup>
					</div>
					<div className='col-12 mb-3'>
						<FormGroup
							id='code_of_conduct'
							label='Code of conduct/behavioral expectations'
							currentCharLength={formik?.values?.code_of_conduct?.length}
							charLength={1000}
							isRequired>
							<Textarea
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								value={formik.values.code_of_conduct}
								isValid={formik.isValid}
								isTouched={formik.touched.code_of_conduct}
								invalidFeedback={formik.errors.code_of_conduct}
								validFeedback='Looks good!'
								placeholder='Enter Code of conduct/behavioral expectations'
								disabled={isReadOnly}
							/>
						</FormGroup>
					</div>
					<div
						className={classNames('col-12 mb-3 react-tagsinput-textarea', {
							disabled: isReadOnly,
						})}>
						<FormGroup
							className={
								formik.errors.dos && !formik?.values?.dos.length
									? 'error'
									: 'no-error'
							}
							id='dos'
							label={`Do's`}
							currentCharLength={formik?.values?.dos?.join('').length || 0}
							charLength={1000}
							isRequired>
							<TagsInput
								ref={dosRef}
								value={formik.values.dos}
								onChange={makeTagsChangeHandler('dos')}
								addOnPaste
								onChangeInput={(tag: string) =>
									onChangeInput(dosRef)(sanitizeInput(tag))
								}
								renderInput={(inputProps: any) =>
									renderInput({
										...inputProps,
										placeholder: `Enter Do's`,
									})
								}
								disabled={isReadOnly}
								pasteSplit={(data: string) => pasteSplit(sanitizeInput(data))}
							/>
							<small className='text-gray-600'>
								Press Enter after each keyword to add multiple keywords
							</small>
							{formik.errors.dos && !formik?.values?.dos.length && (
								<div className='error mt-1 small text-danger'>
									{formik.errors.dos}
								</div>
							)}
						</FormGroup>
					</div>
					<div
						className={classNames('col-12 mb-3 react-tagsinput-textarea', {
							disabled: isReadOnly,
						})}>
						<FormGroup
							className={
								formik.errors.donts && !formik?.values?.donts.length
									? 'error'
									: 'no-error'
							}
							id='donts'
							label={`Don't`}
							currentCharLength={formik?.values?.donts?.join('').length || 0}
							charLength={1000}
							isRequired>
							<TagsInput
								ref={dontsRef}
								value={formik.values.donts}
								onChange={makeTagsChangeHandler('donts')}
								addOnPaste
								onChangeInput={(tag: string) =>
									onChangeInput(dontsRef)(sanitizeInput(tag))
								}
								renderInput={(inputProps: any) =>
									renderInput({
										...inputProps,
										placeholder: `Enter Don't`,
									})
								}
								disabled={isReadOnly}
								pasteSplit={(data: string) => pasteSplit(sanitizeInput(data))}
							/>
							<small className='text-gray-600'>
								Press Enter after each keyword to add multiple keywords
							</small>
							{formik.errors.donts && !formik?.values?.donts.length && (
								<div className='error mt-1 small text-danger'>
									{formik.errors.donts}
								</div>
							)}
						</FormGroup>
					</div>
					<div className='border border-top border-0 mt-4'>&nbsp;</div>
					<h5 className='mb-3 fw-semibold'>Upload docs</h5>
					<div className='col-12 mb-3'>
						<MultipleFilesUpload
							types={['csv']}
							allowedMimeTypes={['text/csv']}
							onFileAdd={setUploadedFiles}
							uploadedFiles={uploadedFiles}
							maxFileSize={25}
							uploadPath='uploads/brands/knowledge_base/'
							showSampleFile={false}
							onRemoveFile={(status) => setRemoveFile(status)}
							isDisabled={isReadOnly}
						/>
					</div>
				</CardBody>
			)}
			<div className='px-4'>
				<hr className='my-0 text-gray-300 opacity-50' />
			</div>
			<CardFooter className='min-h-auto'>
				<CardFooterRight>
					<Button
						type='submit'
						color='primary'
						onClick={() => formik.handleSubmit()}
						isDisable={
							!hasPermission('brand_persona', ['create', 'edit'], true) ||
							(kind === 'setting' && !formik.dirty && !removeFile) ||
							isLoading ||
							isLoadingApi ||
							Object.keys(formik.errors).length > 0 ||
							formik.values.values.length === 0 ||
							formik.values.donts.length === 0 ||
							formik.values.dos.length === 0
						}>
						{isLoadingApi && <Spinner isSmall className='me-2' />}
						{kind === 'setting' ? 'Save' : 'Continue'}
					</Button>
				</CardFooterRight>
			</CardFooter>
		</Card>
	);
};

export default BrandPersona;
