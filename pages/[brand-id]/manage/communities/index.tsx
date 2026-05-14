import React, { useMemo } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import { NextRouter, useRouter } from 'next/router';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import ManageCommunities from '@common/partial/Manage/Communities/ManageCommunities';
import Card from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import { TPagination } from '@common/partial/Manage/Communities/type';
import { DEFAULT_CONFIG } from '@common/partial/Manage/Communities/constants';
import {
	dateToISOString,
	numberParser,
	validateSortBy,
	validateSortDir,
} from '../../../../helpers';

interface IMainComponent {
	router: NextRouter;
	queryState: any;
}

const MainComponent = ({ router, queryState }: IMainComponent) => {
	if (router.isReady && queryState) {
		return <ManageCommunities queryState={queryState} />;
	}

	return (
		<Card stretch className='rounded-4'>
			<div className='d-flex flex-fill align-items-center justify-content-center'>
				<Spinner color='primary' />
			</div>
		</Card>
	);
};

const queryFilters = (jsonData: any): TPagination['filters'] => {
	try {
		const data = JSON.parse(jsonData);

		if (!data || Object.keys(data).length === 0) {
			return DEFAULT_CONFIG.filters;
		}

		return data;
	} catch (error) {
		return DEFAULT_CONFIG.filters;
	}
};

const parseQuery = (query: Record<string, any>): TPagination => {
	return {
		pageNo: numberParser(query.pageNo, DEFAULT_CONFIG.pageNo) as number,
		limit: numberParser(query.limit, DEFAULT_CONFIG.limit) as number,
		sortBy: (validateSortBy(query.sortBy) as TPagination['sortBy']) || DEFAULT_CONFIG.sortBy,
		sortDir: validateSortDir(query.sortDir) || DEFAULT_CONFIG.sortDir,
		queryString: typeof query.queryString === 'string' ? query.queryString : '',
		startDate: dateToISOString(query.startDate) || DEFAULT_CONFIG.startDate,
		endDate: dateToISOString(query.endDate) || DEFAULT_CONFIG.endDate,
		filters: queryFilters(query?.filters),
	};
};

const Index: NextPage = () => {
	const router = useRouter();

	/* ✅ wait until router is ready */
	const queryState = useMemo(() => {
		if (!router.isReady) return null;
		return parseQuery(router.query);
	}, [router.isReady, router.query]);

	return (
		<PageWrapper isProtected>
			<Head>
				<title>Manage Communities</title>
			</Head>

			{/* PAGE CONTENT */}
			<Page container='fluid' className='pt-2'>
				<MainComponent router={router} queryState={queryState} />
			</Page>
		</PageWrapper>
	);
};

export default Index;
