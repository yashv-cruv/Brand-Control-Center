import AccordionRightHeader from './AccordionRightHeader';

export const HeaderWrapper = ({
	item,
	leftContent,
	status,
	label,
	isFailed,
	isViewed,
	isOpen,
	videosCount,
	socialAccountsCount,
	onToggle,
	onRetry,
}: {
	item?: any;
	leftContent: React.ReactNode;
	status: string;
	label: string;
	isFailed: boolean;
	isViewed: boolean;
	isOpen: boolean;
	videosCount: number;
	socialAccountsCount?: number;
	onToggle: () => void;
	onRetry: () => void;
}) => {
	return (
		<div className='d-flex justify-content-between align-items-center px-3 py-2'>
			<div className='flex-grow-1 overflow-hidden me-5'>{leftContent}</div>
			<AccordionRightHeader
				item={item}
				status={status}
				label={label}
				isFailed={isFailed}
				isViewed={isViewed}
				videosCount={videosCount}
				isOpen={isOpen}
				socialAccountsCount={socialAccountsCount}
				onToggle={onToggle}
				onRetry={onRetry}
			/>
		</div>
	);
};
