import React from 'react';
import { createUseStyles } from 'react-jss';
import classNames from 'classnames';
import Button from '@components/bootstrap/Button';
import { COLORS } from '@styles/colors';

const useStyles = createUseStyles({
	tabButton: {
		whiteSpace: 'nowrap',
		width: 'auto',
		border: 'none',
		borderRadius: 0,
		borderBottom: '2px solid transparent',
		'&.active': {
			color: COLORS.gray900,
			borderBottom: '2px solid #4D69FA',
		},
	},
});

interface TabsProps {
	tabs: string[];
	activeTab: string;
	onSetActiveTab: (tab: string) => void;
}

const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onSetActiveTab }) => {
	const classes = useStyles();

	return (
		<>
			{tabs.map((tab) => (
				<Button
					key={tab}
					className={classNames('fw-medium px-2 text-gray-600', classes.tabButton, {
						active: activeTab === tab,
					})}
					onClick={() => onSetActiveTab(tab)}>
					{tab}
				</Button>
			))}
		</>
	);
};

export default Tabs;
