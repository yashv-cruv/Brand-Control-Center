import { FC } from 'react';
import classNames from 'classnames';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import Spinner from '@components/bootstrap/Spinner';

type TClasses = {
	userProfileUpgrade: string;
};

interface IUserProfileUpgradeProps {
	onSubmitForm(val: string): void;
	classes: TClasses;
	subdomain: string | null;
	isLoading: boolean;
}

const UserProfileUpgrade: FC<IUserProfileUpgradeProps> = ({
	onSubmitForm,
	classes,
	subdomain,
	isLoading,
}) => {
	return (
		<div className='row'>
			<div className='col-lg-12 text-center mb-4'>
				<h5 className='fw-semibold'>User profile upgraded</h5>
			</div>
			<div className='col-12 d-flex justify-content-center mb-3'>
				<div
					className={classNames(
						'd-flex py-3 px-4 gap-2 rounded-1 align-items-center',
						classes.userProfileUpgrade,
					)}>
					<b>@{subdomain}</b>
					<Icon icon='Verified' size='2x' color='primary' />
					<b className='text-primary'>Brand</b>
				</div>
			</div>
			<div className='col-12 text-center'>
				<p>
					Your current user profile will be upgraded to a <b>Brand profile</b> as it
					matches the subdomain.
				</p>
			</div>

			<div className='col-12 d-flex justify-content-center gap-3 mt-3'>
				<Button
					type='submit'
					onClick={() => {
						onSubmitForm('submit');
					}}
					color='dark'
					isDisable={isLoading}>
					Continue
					{isLoading && <Spinner className='ms-2' isSmall />}
				</Button>
			</div>
		</div>
	);
};

export default UserProfileUpgrade;
