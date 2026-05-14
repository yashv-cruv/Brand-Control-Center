import type { NextPage } from 'next';
import Head from 'next/head';
import { debounce } from 'lodash';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import { useEffect, useState, useMemo, useRef } from 'react';
import Card, { CardBody, CardHeader } from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import PaginationButtons from '@components/PaginationButtons';
import { TPaginationConfig } from '@type/common/pagination-config-type';
import { getBrandEmailTemplates } from '@lib/api/emailCommunication';
import { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import Button from '@components/bootstrap/Button';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Input from '@components/bootstrap/forms/Input';
import Icon from '@components/icon/Icon';
import Tooltips from '@components/bootstrap/Tooltips';
import Alert from '@components/bootstrap/Alert';
import { hasPermission } from '@common/function/permissionUtils';
import { dashboardPagesMenu } from '../../../../../menu';
import EmailSubheader from '../../../../_layout/_subheaders/EmailSubheader';
import EmailTable, {
	TEmailTableData,
} from '../../../../../common/partial/Grow/Emails/Communications/EmailTable';

const Index: NextPage = () => {
	const router = useBrandRouter();
	const [allEmailTemplates, setAllEmailTemplates] = useState<TEmailTableData[]>([]);
	const [loading, setLoading] = useState(false);
	const [searchTerm, setSearchTerm] = useState('');

	const [paginationConfig, setPaginationConfig] = useState<TPaginationConfig>({
		queryString: '',
		limit: 10,
		pageNo: 1,
		sortBy: null,
		sortDir: null,
	});

	const fetchEmailTemplates = () => {
		getBrandEmailTemplates()
			.then((res: any) => {
				setAllEmailTemplates(res.data.templates);
			})
			.catch((err: any) => {
				console.log('Error fetching Emails:', err);
			})
			.finally(() => {
				setLoading(false);
			});
	};

	useEffect(() => {
		setLoading(true);
		fetchEmailTemplates();
	}, []);

	useEffect(() => {
		const handleStart = (url: string) => {
			if (url !== router.asPath) {
				setLoading(true);
			}
		};
		const handleComplete = () => {
			setLoading(false);
		};

		router.events.on('routeChangeStart', handleStart);
		router.events.on('routeChangeComplete', handleComplete);
		router.events.on('routeChangeError', handleComplete);

		return () => {
			router.events.off('routeChangeStart', handleStart);
			router.events.off('routeChangeComplete', handleComplete);
			router.events.off('routeChangeError', handleComplete);
		};
	}, [router]);

	// Filter templates based on search term
	const filteredTemplates = useMemo(() => {
		if (!searchTerm || searchTerm.trim() === '') {
			return allEmailTemplates;
		}

		const term = searchTerm.toLowerCase().trim();

		return allEmailTemplates.filter((template) => {
			// Search in workflow_name
			if (template.name && template.name.toLowerCase().includes(term)) {
				return true;
			}

			return false;
		});
	}, [allEmailTemplates, searchTerm]);

	// Calculate paginated data based on filtered templates and current pagination config
	const paginatedEmailTemplates = useMemo(() => {
		const startIndex = (paginationConfig.pageNo - 1) * paginationConfig.limit;
		const endIndex = startIndex + paginationConfig.limit;
		return filteredTemplates.slice(startIndex, endIndex);
	}, [filteredTemplates, paginationConfig.pageNo, paginationConfig.limit]);

	// Reset pagination when search term changes
	useEffect(() => {
		setPaginationConfig((prev) => ({
			...prev,
			pageNo: 1, // Reset to first page when search term changes
		}));
	}, [searchTerm]);

	// Debounced search handler
	const debouncedUpdateSearch = useRef(
		debounce((value: string) => {
			setSearchTerm(value);
		}, 300),
	).current;

	const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { value } = e.target;
		setSearchTerm(value); // Update immediately for UI
		debouncedUpdateSearch(value); // Debounced update for filtering
	};

	// replace path
	useEffect(() => {
		if (router.pathname === '/engage/data-logs') {
			router.push(dashboardPagesMenu.curate.subMenu.dlSocialImport.path);
		}
	}, [router]);

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.grow.subMenu.emailCommunication.text}</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>
			<EmailSubheader activeTab='communications' />

			<Page container='fluid' className='pt-0'>
				<Card stretch className='rounded'>
					{loading ? (
						<div className='align-items-center d-flex h-100 justify-content-center'>
							<Spinner color='primary' />
						</div>
					) : (
						<>
							<Alert
								isLight
								color='warning'
								rounded={1}
								className='d-flex flex-nowrap align-items-center gap-2 py-2 bg-l10-warning small text-gray-700 m-3 mb-1'>
								<Icon
									icon='Label'
									color='warning'
									size='lg'
									className='flex-shrink-0'
								/>
								White label your email sender to have your brand elements in all
								communications.{' '}
								<Button
									isLink
									className='p-0'
									isDisable={!hasPermission('emails', ['create', 'edit'], true)}
									tag='a'
									to={router.generatePath(
										dashboardPagesMenu.settings.subMenu.outboundCommunications
											.path,
									)}
									// to={`/${dashboardPagesMenu.settings.subMenu.outboundCommunications.path}`}
								>
									<span className='small text-decoration-underline text-primary'>
										Go to Settings
									</span>
								</Button>
							</Alert>

							<CardHeader>
								<SubHeaderLeft>
									<h5 className='text-gray-900 fw-semibold mb-0'>
										Communications ({filteredTemplates.length})
									</h5>
								</SubHeaderLeft>
								<SubHeaderRight>
									<FormGroup style={{ minWidth: '300px' }}>
										<InputGroup>
											<InputGroupText>
												<Icon
													className='text-black-50 fs-3'
													icon='Search'
													forceFamily='material'
												/>
											</InputGroupText>
											<Input
												id='searchInput'
												placeholder='Search by keyword'
												aria-label='.form-control-lg example'
												ariaDescribedby='addon1'
												value={searchTerm}
												onChange={handleSearchChange}
											/>
										</InputGroup>
									</FormGroup>
									<Tooltips title='Coming Soon' placement='top' className='mb-2'>
										<Button
											icon='add'
											type='button'
											color='primary'
											isLight
											isDisable={!hasPermission('emails', 'create')}>
											New Email
										</Button>
									</Tooltips>
								</SubHeaderRight>
							</CardHeader>
							<CardBody isScrollable className='pt-0'>
								<EmailTable data={paginatedEmailTemplates} />
							</CardBody>
							{filteredTemplates.length > 0 && (
								<PaginationButtons
									data={filteredTemplates.length}
									label='items'
									setCurrentPage={(page: number) => {
										if (page !== paginationConfig.pageNo) {
											setPaginationConfig((prev) => ({
												...prev,
												pageNo: page,
											}));
										}
									}}
									currentPage={paginationConfig.pageNo}
									perPage={paginationConfig.limit}
									setPerPage={(limit: number) =>
										setPaginationConfig((prev) => ({
											...prev,
											limit,
											pageNo: 1,
										}))
									}
								/>
							)}
						</>
					)}
				</Card>
			</Page>
		</PageWrapper>
	);
};

export default Index;
