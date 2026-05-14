import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Card, { CardBody, CardHeader } from '@components/bootstrap/Card';
import { SubHeaderLeft } from '@layout/SubHeader/SubHeader';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import SearchInput from '@components/forms/SearchInput';
import { getCommentsAPI } from '@lib/api/comment';
import showNotification from '@components/extras/showNotification';
import { CommentData, TPagination } from '@common/partial/Manage/Comments/type';
import Spinner from '@components/bootstrap/Spinner';
import PaginationButtons from '@components/PaginationButtons';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import EmptyState from '@common/partial/CommonEmptyState';
import CommentsTable from '../../../../common/partial/Manage/Comments/CommentsTable';
import { numberParser, validateSortBy, validateSortDir, debounce } from '../../../../helpers';
import { dashboardPagesMenu } from '../../../../menu';

type TCommentData = { comments: CommentData[]; total_count: number };

export const DEFAULT_CONFIG: TPagination = {
	pageNo: 1,
	limit: 10,
	sortBy: null,
	sortDir: null,
	queryString: '',
};

const parseQuery = (query: Record<string, any>): TPagination => {
	return {
		pageNo: numberParser(query.pageNo, DEFAULT_CONFIG.pageNo) as number,
		limit: numberParser(query.limit, DEFAULT_CONFIG.limit) as number,
		sortBy: (validateSortBy(query.sortBy) as TPagination['sortBy']) || DEFAULT_CONFIG.sortBy,
		sortDir: validateSortDir(query.sortDir) || DEFAULT_CONFIG.sortDir,
		queryString: typeof query.queryString === 'string' ? query.queryString : '',
	};
};

const Index: NextPage = () => {
	const router = useRouter();
	const { track } = useRudderEvents();

	/* wait until router is ready */
	const queryState = useMemo(() => {
		if (!router.isReady) return null;
		return parseQuery(router.query);
	}, [router.isReady, router.query]);

	const [isLoading, setIsLoading] = useState(false);
	const [searchInputVal, setSearchInputVal] = useState(queryState?.queryString ?? '');
	const [commentData, setCommentData] = useState<TCommentData>({ comments: [], total_count: 0 });

	const getCommentList = useCallback((config: TPagination) => {
		const payload = {
			page_no: config.pageNo,
			limit: config.limit,
			...(config.sortBy && { sort_by: config.sortBy }),
			...(config.sortDir && { sort_dir: config.sortDir }),
			...(config.queryString && { query_string: config.queryString }),
		};
		setIsLoading(true);
		getCommentsAPI(payload)
			.then(({ code, data }) => {
				if (code !== 200 || !data) {
					setCommentData({ comments: [], total_count: 0 });
				}
				setCommentData(data);
			})
			.catch((err) => {
				const errorCode = err.response?.data?.code;
				if (errorCode === '1003') {
					showNotification('Oops, something went wrong!', 'No Comments Found');
				}
			})
			.finally(() => setIsLoading(false));
	}, []);

	// Update pagination in URL
	const updatePagination = (config: Partial<TPagination>) => {
		const updatedConfig = { ...queryState, ...config } as TPagination;

		const nextQuery = {
			pageNo: updatedConfig.pageNo,
			limit: updatedConfig.limit,
			...(updatedConfig.sortBy && { sortBy: updatedConfig.sortBy }),
			...(updatedConfig.sortDir && { sortDir: updatedConfig.sortDir }),
			...(updatedConfig.queryString && { queryString: updatedConfig.queryString }),
		};

		router.replace(
			{
				pathname: router.pathname,
				query: { ...nextQuery, 'brand-id': router.query['brand-id'] },
			},
			undefined,
			{ shallow: true },
		);
	};

	useEffect(() => {
		if (!queryState) return;
		getCommentList(queryState);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [queryState]);

	const debouncedQuery = useRef(
		debounce((value: string) => updatePagination({ queryString: value, pageNo: 1 }), 400),
	).current;

	const handleSearch = (val: string) => {
		setIsLoading(true);
		setSearchInputVal(val);
		debouncedQuery(val);
		track('CommentSearched', { comment_search: val });
	};

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.manage.subMenu.comments.text}</title>
			</Head>
			<Page container='fluid' className='pt-2'>
				<Card stretch className='rounded'>
					{searchInputVal === '' && commentData.total_count === 0 && !isLoading ? (
						''
					) : (
						<CardHeader>
							<SubHeaderLeft>
								<FormGroup style={{ minWidth: '332px' }}>
									<SearchInput
										placeholder='Search by keyword'
										id='search-input'
										onChange={handleSearch}
										value={searchInputVal}
									/>
								</FormGroup>
							</SubHeaderLeft>
						</CardHeader>
					)}
					<CardBody isScrollable className='py-0'>
						{/* eslint-disable-next-line no-nested-ternary */}
						{isLoading && commentData.comments.length === 0 ? (
							<div className='h-100 d-flex justify-content-center align-items-center'>
								<Spinner color='primary' />
							</div>
						) : commentData.comments && commentData.comments.length > 0 ? (
							<CommentsTable
								commentData={commentData.comments}
								setCommentData={setCommentData}
								paginationConfig={queryState as TPagination}
								setPaginationConfig={updatePagination}
							/>
						) : (
							<EmptyState
								iconName='Chat'
								title='There are no comments!'
								subTitle='All available comments will appear here.'
							/>
						)}
					</CardBody>
					{commentData.total_count > 0 && queryState && (
						<PaginationButtons
							data={commentData.total_count}
							label='items'
							setCurrentPage={(pageNo: number) => {
								if (queryState.pageNo === pageNo) return;
								updatePagination({ pageNo });
							}}
							currentPage={queryState?.pageNo}
							perPage={queryState?.limit}
							setPerPage={(limit: number) => {
								updatePagination({ limit, pageNo: DEFAULT_CONFIG.pageNo });
							}}
						/>
					)}
				</Card>
			</Page>
		</PageWrapper>
	);
};

export default Index;
