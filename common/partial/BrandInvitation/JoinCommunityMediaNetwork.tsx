import Link from 'next/link';
import Avatar from '@components/Avatar';
import Button from '@components/bootstrap/Button';
import { CardLabel, CardSubTitle, CardTitle } from '@components/bootstrap/Card';
import { defaultImg, onImageError } from '@common/function/onImageError';
import { TBrand } from './type';
import { truncateEmail } from '../../../helpers/helpers';

interface IJoinCommunityMediaNetwork {
	invitationList: TBrand[];
	invitationEmail: string;
	onContinue: () => void;
}

const InvitationListComponent = ({ brands }: { brands: TBrand[] }) => {
	if (!brands || brands.length === 0) {
		return null;
	}

	return (
		<>
			{brands.map((brand: TBrand, index: number) => (
				<div
					key={brand.brand_id || index}
					className={`choose-brand-card d-flex align-items-center justify-content-between cursor-default ${
						index > 1 && 'd-none'
					}`}>
					<div className='choose-brand-col d-flex align-items-center'>
						<Avatar
							src={brand.logo || defaultImg('user')}
							size={40}
							placeholder=''
							onError={(e) => onImageError(e, 'user')}
						/>
						<div>
							<h6 className='h6 text-capitalize fw-semibold'>{brand.name}</h6>
							<p className='m-0'>{brand.communities_count} communities</p>
						</div>
					</div>
				</div>
			))}
		</>
	);
};

const JoinCommunityMediaNetwork = ({
	invitationList,
	invitationEmail,
	onContinue,
}: IJoinCommunityMediaNetwork) => {
	const invitationCount = invitationList?.length;

	return (
		<>
			<div className='col-lg-12'>
				<CardLabel>
					<CardTitle tag='h5' className='text-gray-900 fw-semibold text-center mb-3'>
						Join Community Media Networks
					</CardTitle>
					<CardSubTitle tag='p' className='text-gray-700 fw-normal text-center'>
						Community Media Network is a platform where video-based communities drive
						engagement, reach your consumers and increase your distribution.
					</CardSubTitle>
				</CardLabel>
			</div>

			<div className='col-lg-12 border-bottom' />

			<div className='col-lg-12'>
				<CardLabel className='justify-content-center'>
					<CardSubTitle tag='p' className='text-gray-700 fw-normal text-center'>
						Invitations for{' '}
						<span className='fw-semibold'>{truncateEmail(invitationEmail, 30)}.</span>
					</CardSubTitle>
				</CardLabel>
			</div>

			<div className='col-lg-12'>
				<InvitationListComponent brands={invitationList} />
			</div>

			{invitationCount > 2 && (
				<div className='col-lg-12 m-0'>
					<CardLabel className='justify-content-center'>
						<CardSubTitle tag='p' className='text-gray-900 fw-semibold text-center'>
							and {invitationCount - 2} more invitations
						</CardSubTitle>
					</CardLabel>
				</div>
			)}

			<div className='col-lg-12'>
				<Button color='dark' type='submit' className='w-100' onClick={onContinue}>
					Continue
				</Button>
			</div>

			<div className='col-lg-12 text-center'>
				<small className='fw-semibold text-gray-700'>
					Not your email?
					<Link href='/login' className='fw-semibold text-decoration-none text-info ms-1'>
						Log in to a different account
					</Link>
				</small>
			</div>
		</>
	);
};

export default JoinCommunityMediaNetwork;
