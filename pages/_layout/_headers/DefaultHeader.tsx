import React from 'react';
import { useRouter } from 'next/router';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import Header, { HeaderLeft, HeaderRight } from '../../../layout/Header/Header';
import CommonHeaderRight from './CommonHeaderRight';

const DefaultHeader = () => {
	const location = useRouter();

	const pageName = location.asPath.substring(1);

	return (
		<Header>
			<HeaderLeft>
				<Breadcrumb list={[{ title: pageName, to: location.asPath }]} />
			</HeaderLeft>
			<CommonHeaderRight />
			<HeaderRight>
				<TopNavRightSideComponent />
			</HeaderRight>
		</Header>
	);
};

export default DefaultHeader;
