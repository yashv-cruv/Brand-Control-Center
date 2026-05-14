interface IReviewRowProps {
	label: string;
	children: React.ReactNode;
}

const ReviewRow = ({ label, children }: IReviewRowProps) => {
	return (
		<div className='col-12 d-flex align-items-start gap-3'>
			<span className='fw-medium fs-14px text-gray-700 flex-fill'>{label}</span>
			<div className='fw-medium fs-14px text-gray-900' style={{ flex: '0 0 50%' }}>
				{children}
			</div>
		</div>
	);
};

export { ReviewRow };
