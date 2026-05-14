import React from 'react';
import SubHeader, { SubHeaderLeft } from '@layout/SubHeader/SubHeader';

const DummySubHeader = ({ className }: { className?: string }) => {
	return (
		<SubHeader className={`rounded-1 ${className}`}>
			<SubHeaderLeft>
				<div />
			</SubHeaderLeft>
		</SubHeader>
	);
};

export default DummySubHeader;
