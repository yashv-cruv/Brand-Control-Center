import Icon from '@components/icon/Icon';
import { COLORS } from '@styles/colors';
import React from 'react';
import { createUseStyles } from 'react-jss';

const useStyles = createUseStyles({
	header: {
		display: 'flex',
		justifyContent: 'space-between',
		alignItems: 'center',
		userSelect: 'none',
	},
	title: {
		fontSize: '10px',
		lineHeight: '16px',
		fontWeight: 500,
	},
	tabs: {
		display: 'flex',
		alignItems: 'center',
		gap: '8px',
	},
	tab: {
		padding: '0px 8px',
		borderRadius: '8px',
		fontSize: '10px',
		fontWeight: 500,
		lineHeight: '19px',

		'&-brand': {
			background: COLORS.blue200,
			border: '1px solid #DBE1FE',
			color: COLORS.primary,
		},

		'&-platform': {
			background: '#F0EFFB',
			border: '1px solid #E9E6F7',
			color: '#5C4FB3',
		},

		'&-community': {
			background: '#FBEBF3',
			border: '1px solid #F7D6E6',
			color: '#D63384',
		},
	},
	violationsList: {
		marginTop: '8px',
		marginBottom: 0,
		listStyle: 'none',
		padding: 0,
	},
	violationItem: {
		display: 'flex',
		flexDirection: 'column',
		padding: '4px 8px',
		borderRadius: '8px',
		marginBottom: '8px',
		background: '#DBE1FE',

		'&:last-child': {
			marginBottom: 0,
		},

		'& .title': {
			color: COLORS.primary,
			fontSize: '10px',
			fontWeight: 500,
			lineHeight: '16px',
		},

		'& .reason': {
			color: COLORS.gray700,
			fontSize: '10px',
			fontWeight: 400,
			lineHeight: '16px',
		},
	},
});

type GuidelinesViolationListProps = {
	violationType: string;
	violations: any[];
	isExpanded: boolean;
	setIsExpanded: () => void;
};

const GuidelinesViolationList: React.FC<GuidelinesViolationListProps> = ({
	violationType,
	violations,
	isExpanded,
	setIsExpanded,
}) => {
	const classes = useStyles();

	const types: { [key: string]: string } = {
		brand: 'Brand',
		platform: 'Platform',
		community: 'Community',
	};

	return (
		// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
		<div
			className='bg-gray-100 mt-3 border-radius-8 padding-top-12 padding-bottom-12 padding-left-8 padding-right-8'
			onClick={(e) => {
				e.stopPropagation();
				setIsExpanded();
			}}
			role='button'>
			{/* Header Section */}
			<div className={classes.header}>
				<div className='d-flex align-items-center gap-1'>
					<Icon icon='InfoOutline' size='lg' color='danger' className='me-1 fs-4' />
					<p className='text-gray-900 fw-semibold mb-0 small'>Guidelines Violated</p>
				</div>
				<div className={classes.tabs}>
					{types[violationType] && (
						<span className={`${classes.tab} ${classes.tab}-${violationType}`}>
							{types[violationType]}
						</span>
					)}
					{/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
					<span onClick={() => setIsExpanded()}>
						{isExpanded ? (
							<Icon icon='KeyboardArrowUp' className='flex-shrink-0 fs-4' />
						) : (
							<Icon icon='KeyboardArrowDown' className='flex-shrink-0 fs-4' />
						)}
					</span>
				</div>
			</div>

			{/* Violations List */}
			{isExpanded && (
				<ul className={classes.violationsList}>
					{violations.map((violation) => (
						<li key={violation.id} className={classes.violationItem}>
							<span className='title text-overflow-clamp-2'>
								{violation.guideline_title}
							</span>
							<span className='reason text-overflow-clamp-3'>
								{violation.guideline_description}
							</span>
						</li>
					))}
				</ul>
			)}
		</div>
	);
};

export default GuidelinesViolationList;
