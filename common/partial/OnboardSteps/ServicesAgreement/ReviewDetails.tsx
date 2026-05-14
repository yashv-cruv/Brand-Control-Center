import dayjs from 'dayjs';

const ReviewDetails = ({
	acceptedBy,
	signedAt,
}: {
	acceptedBy: string;
	signedAt: string | undefined;
}) => {
	return (
		<div>
			<p className='m-0 fw-medium text-nowrap'>by {acceptedBy}</p>
			<span className='fw-medium text-gray-600 small'>
				{dayjs(signedAt).format('D MMM, YYYY | HH:mm')}
			</span>
		</div>
	);
};

export default ReviewDetails;
