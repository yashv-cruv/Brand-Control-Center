import React, { useState, ChangeEvent, KeyboardEvent, FC, useEffect } from 'react';
import classNames from 'classnames';
import { createUseStyles } from 'react-jss';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import { checkUserExistsAPI, searchBrandsAPI } from '@lib/api/brandsConsumer';
import Label from '@components/bootstrap/forms/Label';
import Tooltips from '@components/bootstrap/Tooltips';
import NotificationModal from '@common/partial/NotificationTemplate/Modal';
import { useOptionsStore } from '@providers/store';
import { emailRegex } from '@lib/regex';
import { COLORS } from '@styles/colors';
import { IinitialEmails } from './type';

const useStyles = createUseStyles({
	tagContainer: {
		minHeight: '100px',
		height: 'auto',
		padding: '5px 8px 15px',
		borderRadius: '12px',
		border: `1px solid ${COLORS.gray100}`,
		boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.08) inset',
		backgroundColor: COLORS.gray100,
	},
	inputFocused: {
		backgroundColor: COLORS.gray100,
		borderColor: '#a6b4fd',
		outline: 0,
		boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.075), 0 0 0 0.25rem rgba(77, 105, 250, 0.25)',
	},
	errorClass: {
		borderColor: '#f35421',
		boxShadow: '0 0 0 0.25rem rgba(var(--bs-danger-rgb), 0.25)',
	},
	submittingWithoutEmails: {
		border: '1px solid red',
	},
});

interface EmailTagInputProps {
	initialEmails?: IinitialEmails[];
	onEmailsChange: (emails: string[]) => void;
	onSetResponse?: any;
	suggestedEmail?: string;
	suggestedId?: number;
	onSetByEmailStatus?: (status: boolean) => void;
	brandHandle?: string;
	kind?: string;
	onSetBrandHandle?: (status: boolean) => void;
	isSubmitting: boolean;
}

const EmailTagInput: FC<EmailTagInputProps> = ({
	initialEmails = [],
	onEmailsChange,
	onSetResponse,
	suggestedEmail,
	suggestedId,
	onSetByEmailStatus,
	brandHandle,
	kind,
	onSetBrandHandle,
	isSubmitting,
}) => {
	const classes = useStyles();
	const [emails, setEmails] = useState<any>(initialEmails ?? []);
	const [input, setInput] = useState<string>('');
	const [isValidEmail, setIsValidEmail] = useState<boolean>(false);
	const [showButton, setShowButton] = useState<boolean>(false);
	const [buttonConfig, setButtonConfig] = useState({ key: '', email: '' });
	const [isFocused, setIsFocused] = useState(false);
	const [isBlur, setIsBlur] = useState(false);
	const [userExistError, setUserExistError] = useState<{ error: boolean; email?: string }>({
		error: false,
		email: undefined,
	});
	const [isModalOpen, setIsModalOpen] = useState(false);

	// Handlers for input focus and blur
	const handleFocus = () => setIsFocused(true);
	const handleBlur = () => {
		setIsFocused(false);
		setIsBlur(true);
	};

	// set suggested email if found from genuine id
	useEffect(() => {
		if (suggestedEmail) {
			setShowButton(true);
			setEmails([suggestedEmail]);
			setButtonConfig({ key: 'suggestedInvite', email: suggestedEmail });
		} else {
			if (kind === 'add') setEmails([]);
			setShowButton(false);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [suggestedEmail]);

	// set action event
	useEffect(() => {
		const email = input.trim();
		if (email) {
			setShowButton(true);
			if (emailRegex.test(email)) {
				setIsValidEmail(true);
				setButtonConfig({ key: 'validInvite', email });
			} else {
				setIsValidEmail(false);
				setButtonConfig({ key: 'invalidInvite', email });
			}
		} else {
			setShowButton(false);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [input]);

	// if band handle empty while set empty state
	useEffect(() => {
		if (brandHandle === '') {
			setButtonConfig({ key: '', email: '' });
			setShowButton(false);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [brandHandle]);

	// search brand
	const handleSearchBrand = (value: string, remove: boolean = false) => {
		const payload = {
			params: {
				query_string: value,
				is_brand_profile_email: true,
			},
		};
		if ((remove === true && isValidEmail) || isValidEmail) {
			searchBrandsAPI(payload)
				.then((res) => {
					if (res.code === 200) {
						onSetResponse(res.data);
						if (onSetByEmailStatus) onSetByEmailStatus(true);
					}
				})
				.catch((err) => {
					console.log('err', err);
				});
		}
	};

	// handle email already exist or not
	const handleExistEmail = (value: string) => {
		const payload = {
			params: {
				email: value,
				brand_id: suggestedId,
			},
		};
		if (isValidEmail && suggestedId) {
			checkUserExistsAPI(payload)
				.then((res) => {
					if (res.data.is_user_exists) {
						setUserExistError({ error: true, email: value });
					} else {
						setUserExistError({ error: false, email: undefined });
					}
				})
				.catch((err) => {
					console.log('err', err);
				});
		}
	};

	// add email with validation
	const [alertMessage, setAlertMessage] = useState<string | null>(null);
	const addEmail = (): void => {
		const email = input.trim();
		if (!emailRegex.test(email)) {
			setAlertMessage('Invalid email format.');
			return;
		}

		if (emails.includes(email)) {
			setAlertMessage('A brand associated with this email already exists.');
			return;
		}

		const updatedEmails = [...emails, email];
		setEmails(updatedEmails);
		setInput('');
		setShowButton(false);
		setAlertMessage(null);
		handleExistEmail(input);
		handleSearchBrand(input);
		onEmailsChange(updatedEmails); // Notify parent component
	};

	// handle enter key
	const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
		if (e.key === 'Enter' && input) {
			e.preventDefault();
			addEmail();
		}
	};

	// handle remove email
	const removeEmail = (index: number): void => {
		// @ts-ignore
		const updatedEmails = emails.filter((_, i) => i !== index);
		setEmails(updatedEmails);
		onEmailsChange(updatedEmails); // Notify parent component
		if (!suggestedId) handleSearchBrand(updatedEmails[0]);
	};

	// set msg and icon while type email
	const getButtonConfig = (key: string, email: string) => {
		switch (key) {
			case 'suggestedInvite':
				return {
					message: [<strong key='invited'>Invited</strong>, ` ${email}`],
					icon: 'Check',
				};
			case 'validInvite':
				return {
					message: [<strong key='invite'>Invite</strong>, ` ${email}`],
					icon: 'Send',
				};
			case 'invalidInvite':
				return { message: 'Enter complete email', icon: undefined };
			default:
				return { message: '', icon: undefined };
		}
	};

	return (
		<>
			<NotificationModal
				isOpen={isModalOpen}
				setIsOpen={setIsModalOpen}
				workflowName='invite-to-join-brand-network-as-consumer-brand'
				brand={{
					name: useOptionsStore.getState()?.brand?.name,
					logo: useOptionsStore.getState()?.brand?.logo,
				}}
			/>
			<div className='align-items-center d-flex justify-content-between'>
				<Label htmlFor='website url'>
					Contact Emails
					<span className='text-danger'>
						{' '}
						*
						<Tooltips
							placement='right'
							className='ms-3'
							title='Invitation to join your network will be sent to these email addresses.'>
							<Icon icon='Info' className='ms-2 fs-5 text-gray-600' />
						</Tooltips>
					</span>
				</Label>
				<Label
					htmlFor='Preview Template'
					className='form-label small text-primary cursor-pointer'
					onClick={() => setIsModalOpen(true)}>
					Preview Template
				</Label>
			</div>
			<div
				className={`${classes.tagContainer} ${isFocused ? classes.inputFocused : ''} ${
					(isSubmitting && !emails.length) || (isBlur && !emails.length)
						? classes.submittingWithoutEmails
						: ''
				}`}>
				<div className='tag-list d-flex flex-wrap'>
					{emails.map((email: any, index: number) => {
						// Determine if this email should have an error style
						const isError = userExistError.error && userExistError.email === email;

						return (
							<div
								key={email}
								className={classNames(
									'align-items-center d-flex px-2 m-1 rounded fw-medium tag bg-l10-info',
									{ 'border border-danger': isError },
								)}>
								{email.editEmailAddress ?? email}
								{!suggestedId && index === 0 && !email.removeIcon && (
									<Icon
										icon='close'
										className='ms-1 cursor-pointer'
										onClick={() => removeEmail(index)}
									/>
								)}

								{index > 0 && !email.removeIcon && (
									<Icon
										icon='close'
										className='ms-1 cursor-pointer'
										onClick={() => removeEmail(index)}
									/>
								)}
							</div>
						);
					})}
				</div>
				<FormGroup>
					<Input
						type='email'
						onFocus={handleFocus}
						onBlur={handleBlur}
						onChange={(e: ChangeEvent<HTMLInputElement>) => setInput(e.target.value)}
						onKeyDown={handleInputKeyDown}
						value={input}
						validFeedback='Looks good!'
						placeholder='name@work-email.com'
						className='border-0 form-control outline-0 px-1 py-1 shadow-none'
					/>
				</FormGroup>
			</div>
			{showButton && (
				<Button
					type='button'
					onClick={addEmail}
					className={classNames('w-100 text-start border border-radius-8 text-gray-700', {
						'bg-primary-subtle': isValidEmail,
						'bg-l10-dark': !isValidEmail,
					})}
					isLight
					style={{ marginTop: '-15px' }}>
					{buttonConfig.key &&
						getButtonConfig(buttonConfig.key, buttonConfig.email).icon && (
							<Icon
								icon={getButtonConfig(buttonConfig.key, buttonConfig.email).icon}
								color='primary'
								className='me-1 cursor-pointer fs-5'
							/>
						)}

					<small className='text-gray-900 fw-normal'>
						{getButtonConfig(buttonConfig.key, buttonConfig.email).message}
					</small>
				</Button>
			)}
			{alertMessage && emails.length > 0 ? (
				<p className='small text-danger mb-0 mt-2'>
					{alertMessage}{' '}
					{alertMessage === 'A brand associated with this email already exists.' && (
						<Button
							className='border-transparent fw-normal p-0 text-decoration-underline text-primary'
							isLink
							onClick={() => {
								if (onSetBrandHandle) onSetBrandHandle(true);
							}}>
							Add using Brand Handle
						</Button>
					)}
				</p>
			) : null}
			{((isSubmitting && !emails.length) || (isBlur && !emails.length)) && (
				<p className='text-danger small mt-1'>Contact Emails is required</p>
			)}
		</>
	);
};

export default EmailTagInput;
