import { FC } from 'react';
import Avatar from '@components/Avatar';
import Button from '@components/bootstrap/Button';
import SuccessIcon from '@assets/icons/success.svg';

interface ISuccessScreenProps {
	kind?: string;
	shouldRedirect?: boolean;
	setIsOpen?(val: boolean): void;
	onSetStep?(val: number): void;
}
const SuccessScreen: FC<ISuccessScreenProps> = ({
	kind,
	shouldRedirect = false,
	setIsOpen,
	onSetStep,
}) => {
	return (
		<div className='row'>
			<div className='col-md-12 text-center'>
				<Avatar src={SuccessIcon} color='transparent' className='mb-5' rounded={0} />
				<h5 className='fw-semibold mt-5'>Success!</h5>
				<p className='m-auto success-card'>
					Welcome to Genuin! We have mailed you a link to setup brand elements, white
					label and other important settings on your desktop.
				</p>
			</div>

			<div className='col-md-12 mt-3 d-flex justify-content-center'>
				<Button
					type='button'
					color='dark'
					onClick={() => {
						if (kind === 'modal') {
							if (setIsOpen) setIsOpen(false);
							if (onSetStep) onSetStep(2);
						} else if (shouldRedirect) {
							window.location.replace('/');
						}
					}}>
					Continue
				</Button>
			</div>
		</div>
	);
};

export default SuccessScreen;
