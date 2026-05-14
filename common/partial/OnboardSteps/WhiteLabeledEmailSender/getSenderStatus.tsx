import { COLORS } from '@styles/colors';
import classNames from 'classnames';

const getSenderStatus = (inpStatus: boolean) => {
	const status = inpStatus ? 'verified' : 'pending';
	const typeProperties: any = {
		verified: {
			color: COLORS.success,
			backgroundColor: '#C8EBE6',
			height: '8px',
			width: '8px',
			border: `1px solid ${COLORS.success}`,
			borderRadius: '50px',
		},
		pending: {
			color: COLORS.gray600,
			backgroundColor: COLORS.gray300,
			height: '8px',
			width: '8px',
			border: `1px solid ${COLORS.gray600}`,
			borderRadius: '50px',
		},
	};

	const styles = typeProperties[status];

	return (
		<div className='d-flex align-items-center gap-2 fw-normal'>
			<div style={styles} />

			<span
				className={classNames({
					'text-success': status === 'verified',
					'text-gray-600': status === 'pending',
				})}>
				{status.charAt(0).toUpperCase() + status.slice(1)}
			</span>
		</div>
	);
};

export default getSenderStatus;
