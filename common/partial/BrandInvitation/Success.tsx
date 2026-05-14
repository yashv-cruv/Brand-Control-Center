import Avatar from '@components/Avatar';
import SuccessIcon from '@assets/icons/success.svg';

const Success = () => {
	return (
		<div className='col-md-12 text-center'>
			<Avatar src={SuccessIcon} color='transparent' className='mb-5' rounded={0} />
			<h5 className='fw-semibold mt-5'>Success!</h5>
			<p>
				Welcome to Genuin! We have sent a
				<br /> confirmation to your e-mail
			</p>
		</div>
	);
};

export default Success;
