import React, { FC, useState } from 'react';
import { usePathname } from 'next/navigation';
import PropTypes from 'prop-types';
import Modal, { ModalBody, ModalHeader, ModalTitle } from '@components/bootstrap/Modal';
import showNotification from '@components/extras/showNotification';
import { createBrandAPI, registrationAPI } from '@lib/api/onbording';
import SetupBrandProfile from './SetupBrandProfile';
import BrandUsername from './BrandUsername';
import LinkNumber from './LinkNumber';
import SuccessScreen from '../SignUp/SuccessScreen';
import { errorMessages } from '../../../public/locales/errors';

type TSelectNewlyCreatedBrand = {
	user_id: string;
	email: string;
	is_email_verified: boolean;
	created_at: number;
	brands: any[];
	token: string;
};

interface ICreateBrandModel {
	authToken?: string;
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	selectNewlyCreatedBrand?: (arg: TSelectNewlyCreatedBrand | null) => void;
}

const CreateBrandModel: FC<ICreateBrandModel> = ({
	authToken,
	isOpen,
	setIsOpen,
	selectNewlyCreatedBrand,
}) => {
	const pathname = usePathname();
	const [step, setStep] = useState(2);
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [brandProfileDetails, setBrandProfileDetails] = useState<any>({});
	const [brandProfileUserName, setBrandProfileUserName] = useState<any>({});
	const [newBrandDetails, setNewBrandDetails] = useState<TSelectNewlyCreatedBrand | null>(null);

	// Todo: Verify this flow, because userName not set from any where in code
	const isLoginUser: string | null = localStorage.getItem('userName');

	const handleFormSubmit = (phoneNumber?: string) => {
		const formData = new FormData();
		const appendIfExists = (key: string, value: any) => {
			if (value) formData.append(key, value);
		};

		const { name, subdomain, logo } = brandProfileDetails;
		const { username } = brandProfileUserName;

		formData.append('name', name);
		formData.append('subdomain', subdomain);
		appendIfExists('brand_profile_phone_number', phoneNumber);
		appendIfExists('from_username', isLoginUser);
		appendIfExists('brand_profile_username', username);
		appendIfExists('logo', logo);

		setIsLoading(true);
		if (pathname === '/login') {
			createBrandAPI(formData, authToken)
				.then(({ data: response }) => {
					if (response) {
						setStep(6);
						setNewBrandDetails({ ...response?.data, token: response?.token });
					}
				})
				.catch((error: any) => {
					showNotification(
						'Oops, something went wrong!',
						errorMessages[error?.response?.data?.code],
					);
				})
				.finally(() => setIsLoading(false));
		} else {
			registrationAPI(formData)
				.then(({ data: response }) => {
					if (response) {
						setStep(6);
						setNewBrandDetails({ ...response.data, token: response.token });
					}
				})
				.catch((error: any) => {
					showNotification(
						'Oops, something went wrong!',
						errorMessages[error?.response?.data?.code],
					);
				})
				.finally(() => setIsLoading(false));
		}
	};

	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			titleId='create-brand'
			isCentered
			isAnimation={false}>
			<ModalHeader
				setIsOpen={() => {
					setIsOpen(false);
					setStep(2);
				}}>
				<ModalTitle id='create-brand'>Create a new brand</ModalTitle>
			</ModalHeader>
			<ModalBody className='overflow-hidden'>
				<div className='row'>
					{step === 2 && (
						<SetupBrandProfile
							onSetStep={(next: number) => setStep(next)}
							onFormDetails={(details: object) => setBrandProfileDetails(details)}
						/>
					)}
					{step === 3 && (
						<BrandUsername
							onSetStep={(next: number) => setStep(next)}
							onFormDetails={(details: object) => setBrandProfileUserName(details)}
						/>
					)}

					{step === 4 && (
						<LinkNumber
							brandProfileUserName={brandProfileUserName?.username}
							onSubmitForm={(phoneNumber: string) => handleFormSubmit(phoneNumber)}
							isLoading={isLoading}
						/>
					)}

					{step === 6 && (
						<SuccessScreen
							onSetStep={(next: number) => {
								setStep(next);

								// Select the newly created brand in the dashboard after successful creation
								if (selectNewlyCreatedBrand) {
									selectNewlyCreatedBrand(newBrandDetails);
								}
							}}
							setIsOpen={setIsOpen}
							kind='modal'
						/>
					)}
				</div>
			</ModalBody>
		</Modal>
	);
};

CreateBrandModel.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
};

export default CreateBrandModel;
