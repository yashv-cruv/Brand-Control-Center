import { NextPage } from 'next';
import { useMemo } from 'react';
import Head from 'next/head';
import { useRouter, NextRouter } from 'next/router';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Page from '@layout/Page/Page';
import { LinksComponent } from '@common/partial/Manage/Links/LinksComponent';
import Card from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import { DEFAULT_CONFIG } from '@common/partial/Manage/Links/constants';
import { TPagination } from '@common/partial/Manage/Links/types';
import { numberParser, validateSortBy, validateSortDir } from '../../../../helpers';

interface IMainComponent {
	router: NextRouter;
	queryState: any;
}

const queryFilters = (jsonData: any, defaultValue: any) => {
	try {
		const data = JSON.parse(jsonData);

		if (!data || Object.keys(data).length === 0) {
			return defaultValue;
		}

		return data;
	} catch (error) {
		return defaultValue;
	}
};

const blockedTabParser = (value: string) => {
	if (typeof value !== 'string' || (value !== 'blocked-links' && value !== 'blocked-domains')) {
		return null;
	}
	return value;
};

const parseQuery = (query: Record<string, any>): TPagination => {
	return {
		sidebarQueryString:
			typeof query.sidebarQueryString === 'string' ? query.sidebarQueryString : '',
		pageNo: numberParser(query.pageNo, DEFAULT_CONFIG.pageNo) as number,
		limit: numberParser(query.limit, DEFAULT_CONFIG.limit) as number,
		sortBy: (validateSortBy(query.sortBy) as TPagination['sortBy']) || DEFAULT_CONFIG.sortBy,
		sortDir: validateSortDir(query.sortDir) || DEFAULT_CONFIG.sortDir,
		queryString: typeof query.queryString === 'string' ? query.queryString : '',
		filters: queryFilters(query?.filters, DEFAULT_CONFIG.filters),
		selectedItem: queryFilters(query?.selectedItem, DEFAULT_CONFIG.selectedItem),
		selectedBlockedTab:
			blockedTabParser(query.selectedBlockedTab) || DEFAULT_CONFIG.selectedBlockedTab,
	};
};

const MainComponent = ({ router, queryState }: IMainComponent) => {
	if (router.isReady && queryState) {
		return <LinksComponent queryState={queryState} />;
	}

	return (
		<Card stretch className='rounded-4'>
			<div className='d-flex flex-fill align-items-center justify-content-center'>
				<Spinner color='primary' />
			</div>
		</Card>
	);
};

const Index: NextPage = () => {
	const router = useRouter();

	/* wait until router is ready */
	const queryState = useMemo(() => {
		if (!router.isReady) return null;
		return parseQuery(router.query);
	}, [router.isReady, router.query]);

	return (
		<PageWrapper>
			<Head>
				<title>Manage Links</title>
			</Head>
			<Page container='fluid' className='pt-2'>
				<MainComponent router={router} queryState={queryState} />
			</Page>
		</PageWrapper>
	);
};

export default Index;
