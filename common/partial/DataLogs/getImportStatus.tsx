import classNames from 'classnames';

import Tooltips from '@components/bootstrap/Tooltips';
import Icon from '@components/icon/Icon';
import { COLORS } from '@styles/colors';

const STATUS_STYLES: Record<string, React.CSSProperties> = {
	completed: {
		backgroundColor: '#C8EBE6',
		height: '8px',
		width: '8px',
		border: `1px solid ${COLORS.success}`,
		borderRadius: '50px',
	},
	failed: {
		backgroundColor: '#FDDDD3',
		height: '8px',
		width: '8px',
		border: `1px solid ${COLORS.danger}`,
		borderRadius: '50px',
	},
	processing: {
		backgroundColor: COLORS.gray200,
		height: '8px',
		width: '8px',
		border: `1px solid ${COLORS.primary}`,
		borderRadius: '50px',
	},
};

const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);

const getImportStatus = (
	status: string,
	message?: string,
	shortMessage?: string,
	schedulerId?: string | null,
	schedulerName?: string | null,
) => {
	const label = capitalize(shortMessage ?? status);
	const hasTooltip =
		message && (status === 'failed' || status === 'completed' || status === 'processing');

	const textClass = classNames({
		'text-success': status === 'completed',
		'text-danger': status === 'failed',
		'text-primary': status === 'processing',
	});

	return (
		<div className='d-flex align-items-center gap-2 fw-normal'>
			<div style={STATUS_STYLES[status]} />
			{hasTooltip ? (
				<Tooltips title={message} placement='top' className='mb-3'>
					<span className={classNames(textClass, 'd-flex align-items-center gap-1')}>
						{label}
						{schedulerId && <Icon icon='Restore' size='lg' />}
					</span>
				</Tooltips>
			) : (
				<span className={classNames(textClass, 'd-flex align-items-center gap-1')}>
					{label}
					{schedulerId && <Icon icon='Restore' size='lg' />}
				</span>
			)}
		</div>
	);
};

export default getImportStatus;
