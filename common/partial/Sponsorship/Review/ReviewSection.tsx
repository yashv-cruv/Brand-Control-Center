interface IReviewSectionProps {
	title: string;
	children: React.ReactNode;
}

const ReviewSection = ({ title, children }: IReviewSectionProps) => {
	return (
		<div className='border border-gray-300 rounded-1 px-4 pt-3 pb-4'>
			<p className='fs-14px fw-semibold text-gray-600 mb-3'>{title}</p>
			<div className='row g-3'>{children}</div>
		</div>
	);
};

export { ReviewSection };
