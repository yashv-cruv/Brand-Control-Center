import { FC } from 'react';
import Link from 'next/link';
import Button from '@components/bootstrap/Button';
import { CardLabel, CardSubTitle, CardTitle } from '@components/bootstrap/Card';
import PlaceholderImg from '@assets/images/user-placeholder.png';
import { onImageError } from '@common/function/onImageError';
import Avatar from '@components/Avatar';
import { TInviteBrandDetails } from '@common/partial/UserInvitation/type';
import showNotification from '@components/extras/showNotification';
import { acceptUserInvitationAPI } from '@lib/api/userInvitation';
import { errorMessages } from '../../../public/locales/errors';

interface IJoinAsBrand {
	invitationsDetails: TInviteBrandDetails;
	encryptedToken: any;
	setOnStep: (step: string) => void;
}

const JoinAsBrand: FC<IJoinAsBrand> = ({ setOnStep, invitationsDetails, encryptedToken }) => {
	const handleAcceptInvitation = (token: string, details: TInviteBrandDetails) => {
		acceptUserInvitationAPI({ headers: { 'x-encrypted-token': token } })
			.then((res) => {
				if (res.code === 200) {
					showNotification('Successful!', `${details?.role?.role} invitation accepted`);
					if (details?.user?.is_password_set) {
						setOnStep('ENTER_PASSWORD');
					} else {
						setOnStep('SETUP_PASSWORD');
					}
				}
			})
			.catch((error) => {
				showNotification(
					'Error',
					errorMessages[error.response.data.code] ||
						'Something went wrong. Please try again later.',
				);
			});
	};

	const USER_ROLES: { [key: string]: { title: string; description: string } } = {
		Admin: {
			title: 'Brand Admin',
			description:
				'As an Admin, you’ll help maintain our brand by managing posts, users, groups, and communities. Your role is essential in maintaining a vibrant and positive space for all of our members.',
		},
		'Content Manager': {
			title: 'Content Manager',
			description:
				'As a Content Manager, you’ll play a key role in shaping our brand’s voice by uploading videos, managing content across communities, and fostering engagement. Your role supports storytelling, creativity, and meaningful interaction within the community.',
		},
		Viewer: {
			title: 'Viewer',
			description:
				'As a Viewer, you’ll stay informed and connected by exploring content and activity within the Brand Control Centre. While you won’t be able to make changes, your presence helps drive awareness and participation across the platform.',
		},
	};

	const getRoleInfo = (role: string | undefined) => {
		let title = '';
		let description = '';
		if (role && USER_ROLES[role]) {
			title = USER_ROLES[role].title;
			description = USER_ROLES[role].description;
			return {
				title: `Join as ${title || invitationsDetails?.role?.role}`,
				description: description || invitationsDetails?.role?.role,
			};
		}
		return {
			title: `Join as ${title || invitationsDetails?.role?.role}`,
			description: description || invitationsDetails?.role?.description,
		};
	};

	return (
		<>
			<div className='col-lg-12 mb-4'>
				<CardLabel className='justify-content-center'>
					<CardTitle tag='h4' className='text-gray-900 fw-semibold text-center mb-3'>
						{getRoleInfo(invitationsDetails?.role?.role).title || ''}
					</CardTitle>
					<CardSubTitle
						tag='p'
						className='text-gray-700 fw-normal text-center wb-break-all'>
						{getRoleInfo(invitationsDetails?.role?.role).description || ''}
					</CardSubTitle>
				</CardLabel>
			</div>

			<div className='col-12 text-center mt-3'>
				<p>
					Log in with{' '}
					<span className='fw-semibold'> {invitationsDetails?.user?.email}</span>
				</p>
			</div>

			<div className='col-12 mb-4'>
				<div className='choose-brand-card d-flex align-items-center justify-content-between'>
					<div className='choose-brand-col d-flex align-items-center'>
						<Avatar
							src={invitationsDetails?.brand?.logo ?? PlaceholderImg}
							size={40}
							placeholder={PlaceholderImg}
							onError={(e) => onImageError(e, 'user')}
						/>
						<div>
							<h6 className='h6 text-capitalize fw-semibold text-gray-600'>
								{invitationsDetails?.brand?.name}
							</h6>
							<p className='m-0 small'>
								{invitationsDetails?.brand?.no_of_community} Communities{' '}
							</p>
						</div>
					</div>
				</div>
			</div>

			<div className='col-lg-12 mb-2'>
				<Button
					color='dark'
					type='submit'
					className='w-100 border-radius-12'
					onClick={() => {
						handleAcceptInvitation(encryptedToken, invitationsDetails);
					}}>
					Accept and Continue
				</Button>
			</div>

			<div className='col-lg-12 text-center mt-4'>
				<small className='fw-semibold text-gray-700'>
					Not your email?
					<Link
						href='/login'
						className='fw-semibold text-decoration-none text-primary ms-1'>
						Log in to a different account
					</Link>
				</small>
			</div>
		</>
	);
};

export default JoinAsBrand;
