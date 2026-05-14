import { useEffect, useState } from 'react';
import classNames from 'classnames';
import { NextPage, NextPageContext } from 'next';
import Head from 'next/head';
import { createUseStyles } from 'react-jss';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Card, { CardBody } from '@components/bootstrap/Card';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import SubHeader, { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import { getCommunityByIdAPI, getCommunityLoopsAPI } from '@lib/api/community';
import { useManageCommunitiesStore } from '@providers/stores/Manage/communities';
import Spinner from '@components/bootstrap/Spinner';
import { getValidTabFromParams } from '@common/function/handleQueryParam';
import { hasPermission } from '@common/function/permissionUtils';
import CommunityInfo from '@common/partial/Manage/Communities/Details/CommunityInfo';
import CommunityDetails from '@common/partial/Manage/Communities/Details/CommunityDetails';
import CommunityGeneral from '@common/partial/Manage/Communities/Details/CommunityGeneral';
import CommunityLoops from '@common/partial/Manage/Communities/Details/CommunityLoops';
import CommunityMembers from '@common/partial/Manage/Communities/Details/CommunityMembers';
import Error from '@common/partial/Manage/Communities/Details/Error';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import { dashboardPagesMenu } from '../../../../../menu';

type IndexProps = { id: string };

const useStyles = createUseStyles({
	leftContainer: {
		width: '288px',
	},
});

const Index: NextPage<IndexProps> = (query) => {
	const { id } = query;
	const { community, setCommunity, setCommunityLoops, setStats, resetStore } =
		useManageCommunitiesStore();
	const styles = useStyles();
	const router = useBrandRouter();
	const validTabs = ['Details', 'General', 'Groups', 'Members'];

	const [activeTab, setActiveTab] = useState(
		getValidTabFromParams(validTabs, 'activeTab') ?? 'Details',
	);
	const [isFetching, setIsFetching] = useState(true);

	const getCommunityDetails = (communityID: string) => {
		getCommunityByIdAPI(communityID)
			.then(({ code, data }) => {
				if (code === 200) {
					setCommunity(data);
					setStats({
						members: data.no_of_members,
						groups: data.no_of_loops,
						posts: data.no_of_videos,
					});
				}
			})
			.catch((error) => {
				setCommunity(null);
				console.error('GET COMMUNITY DETAILS ERROR::', error);
			})
			.finally(() => {
				setIsFetching(false);
			});
	};

	const getCommunityLoops = (communityID: string) => {
		const params = {
			community_id: communityID,
			page_no: 1,
			limit: 500,
			position: true,
		};
		getCommunityLoopsAPI(params)
			.then((data) => {
				if (data.code === 200) {
					setCommunityLoops(data.data.conversations);
				}
			})
			.catch((error) => {
				console.error('GET COMMUNITY LOOPS ERROR::', error);
				setCommunityLoops([]);
			});
	};

	// INIT
	useEffect(() => {
		if (typeof id === 'string') {
			getCommunityDetails(id);
			getCommunityLoops(id);
		}

		return () => {
			resetStore();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [id]);

	if (isFetching) {
		return (
			<div className='h-100 w-100 d-flex align-items-center justify-content-center'>
				<Spinner color='primary' />
			</div>
		);
	}

	if (!isFetching && !community?.community_id) {
		return <Error />;
	}

	return (
		<PageWrapper>
			<Head>
				<title>Community {activeTab}</title>
			</Head>
			<SubHeader className='mt-3'>
				<SubHeaderLeft>
					<Breadcrumb
						list={[
							{
								title: dashboardPagesMenu.manage.subMenu.communities.text,
								to: router.generatePath(
									dashboardPagesMenu.manage.subMenu.communities.path,
								),
							},
							{
								title: community?.name?.toString() || '',
								to: router.generatePath('/'),
							},
						]}
					/>
				</SubHeaderLeft>
				<SubHeaderRight>
					<TopNavRightSideComponent />
				</SubHeaderRight>
			</SubHeader>
			<Page container='fluid'>
				<div className='row h-100 flex-nowrap'>
					<div className='col-auto'>
						<Card className={classNames('rounded-4', styles.leftContainer)}>
							<CardBody>
								<CommunityInfo activeTab={activeTab} setActiveTab={setActiveTab} />
							</CardBody>
						</Card>
					</div>
					<div className='col'>
						{activeTab === 'Details' && <CommunityDetails />}
						{activeTab === 'General' && <CommunityGeneral />}
						{activeTab === 'Groups' && hasPermission('groups', 'view') && (
							<CommunityLoops
								communityId={id}
								refetchDetails={() => {
									getCommunityDetails(id);
									getCommunityLoops(id);
								}}
							/>
						)}
						{activeTab === 'Members' && hasPermission('community_members', 'view') && (
							<CommunityMembers id={typeof id === 'string' ? id : ''} />
						)}
					</div>
				</div>
			</Page>
		</PageWrapper>
	);
};

Index.getInitialProps = async ({ query }: NextPageContext) => {
	const id = Array.isArray(query?.id) ? query.id[0] : query?.id || '';
	return { id };
};

export default Index;
