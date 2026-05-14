import { COLORS } from '@styles/colors';
import { createUseStyles } from 'react-jss';

export const useTransationsListStyles = createUseStyles({
	textTitle: {
		fontSize: '16px',
		fontWeight: 500,
	},
	textSubtitle: {
		color: '#B4B4B4',
	},
	textAmount: {
		'&.CONFIRM': {
			color: '#77CE1A',
		},
		'&.HOLD': {
			color: COLORS.gray800,
		},
		'&.REJECT': {
			color: '#CED4DA',
		},
		'&.isNegative': {
			color: '#F2545B !important',
		},
	},
	transaction: {
		borderBottom: `1px solid ${COLORS.gray300}`,
	},
});

export const usePaymentMethodsStyles = createUseStyles({
	paymentMethodCard: {
		minWidth: '192px',
		borderRadius: '12px',
		padding: '12px 12px 18px 12px',
		border: `1px solid ${COLORS.gray300}`,
	},
	addPaymentMethodCard: {
		minWidth: '192px',
		minHeight: '113px',
		borderRadius: '12px',
		padding: '12px 12px 18px 12px',
		textAlign: 'center',
		alignContent: 'center',
		whiteSpace: 'nowrap',
		border: `1px solid ${COLORS.gray300}`,
		cursor: 'pointer',
	},
});

export const useListViewStyles = createUseStyles({
	listContainer: { height: 'calc(100vh - 240px)' },
});
