import Link from 'next/link';
import Button from '@components/bootstrap/Button';
import { CardLabel, CardSubTitle, CardTitle } from '@components/bootstrap/Card';
import PlaceholderImg from '@assets/images/user-placeholder.png';
import { onImageError } from '@common/function/onImageError';
import Avatar from '@components/Avatar';
import { TInviteBrandDetails } from '@common/partial/UserInvitation/type';

interface InvalidInvitationProps {
	data: TInviteBrandDetails;
	goToLogin: () => void;
}

const InvalidInvitation = ({ data, goToLogin }: InvalidInvitationProps) => {
	return (
		<>
			<div className='col-lg-12 mb-3'>
				<CardLabel className='justify-content-center'>
					<CardTitle tag='h4' className='text-gray-900 fw-semibold text-center mb-3'>
						Invalid Invitation
					</CardTitle>
					<CardSubTitle tag='p' className='text-gray-700 fw-normal text-center'>
						This invite has either already been accepted or was canceled by the brand
						admin. Please contact them if you need a new invitation.
					</CardSubTitle>
				</CardLabel>
			</div>

			<div className='col-12 text-center mt-3'>
				<p>
					Log in with <span className='fw-semibold'> {data?.user?.email}</span>
				</p>
			</div>

			<div className='col-12 mb-4'>
				<div className='choose-brand-card d-flex align-items-center justify-content-between'>
					<div className='choose-brand-col d-flex align-items-center'>
						<Avatar
							src={data?.brand?.logo ?? PlaceholderImg}
							size={40}
							placeholder={PlaceholderImg}
							onError={(e) => onImageError(e, 'user')}
						/>
						<div>
							<h6 className='h6 text-capitalize fw-semibold text-gray-600'>
								{data?.brand?.name}
							</h6>
							<p className='m-0 small'>{data?.brand?.no_of_community} Communities </p>
						</div>
					</div>
				</div>
			</div>

			<div className='col-lg-12 mb-2'>
				<Button
					color='dark'
					type='submit'
					className='w-100 border-radius-12'
					onClick={() => goToLogin()}>
					Login to Your Account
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

export default InvalidInvitation;
