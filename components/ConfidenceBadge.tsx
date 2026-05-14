import Icon from '@components/icon/Icon';
import { getConfidenceClass } from '@common/function/uiUtils';

interface IConfidenceBadge {
	confidence: number;
	className?: string;
}

const ConfidenceBadge = ({ confidence, className = '' }: IConfidenceBadge) => {
	return (
		<span className={className}>
			<span
				className={`fw-normal px-2 py-1 rounded fs-10px d-flex align-items-center gap-1 ${getConfidenceClass(
					confidence,
				)}`}>
				<Icon icon='AutoFixHigh' size='sm' />
				{Math.round(confidence)}% Match
			</span>
		</span>
	);
};

export default ConfidenceBadge;
