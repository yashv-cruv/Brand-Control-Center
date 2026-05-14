import React, { useEffect, useState } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Card, { CardBody } from '@components/bootstrap/Card';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import SubHeader, { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import { getLoopByIdAPI } from '@lib/api/loop';
import Spinner from '@components/bootstrap/Spinner';
import { getValidTabFromParams } from '@common/function/handleQueryParam';
import Error from '@common/partial/Manage/Groups/Details/Error';
import GroupInfo from '@common/partial/Manage/Groups/Details/GroupInfo';
import GroupDetails from '@common/partial/Manage/Groups/Details/GroupDetails';
import GroupPosts from '@common/partial/Manage/Groups/Details/GroupPosts';
import GroupMembers from '@common/partial/Manage/Groups/Details/GroupMembers';
import GroupSubscribers from '@common/partial/Manage/Groups/Details/GroupSubscribers';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import { IGroupDetails, IGroupStats } from '@common/partial/Manage/Groups/type';
import { dashboardPagesMenu } from '../../../../../menu';

const DEFAULT_STATS: IGroupStats = { posts: 0, members: 0, subscribers: 0 };

const Id: NextPage = () => {
	const router = useBrandRouter();
	const { id }: any = router.query;
	const validTabs = ['Details', 'Posts', 'Members', 'Subscribers'];

	const [isFetching, setIsFetching] = useState(true);
	const [groupDetails, setGroupDetails] = useState<IGroupDetails | null>(null);
	const [stats, setStats] = useState<IGroupStats>(DEFAULT_STATS);
	const [activeTab, setActiveTab] = useState(
		getValidTabFromParams(validTabs, 'activeTab') ?? validTabs[0],
	);

	const getLoopDetails = (loopId: string) => {
		setIsFetching(true);
		getLoopByIdAPI(loopId)
			.then(({ code, data }: { code: number; data: IGroupDetails }) => {
				if (code === 200) {
					setGroupDetails(data);
					setStats({
						posts: data.group.no_of_videos,
						members: data.group.no_of_members,
						subscribers: data.group.no_of_subscribers,
					});
				}
			})
			.catch(() => {
				setGroupDetails(null);
			})
			.finally(() => setIsFetching(false));
	};

	useEffect(() => {
		if (typeof id === 'string') {
			getLoopDetails(id);
		}

		return () => {
			setGroupDetails(null);
			setStats(DEFAULT_STATS);
			setIsFetching(true);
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

	if (!groupDetails) {
		return <Error />;
	}

	return (
		<PageWrapper>
			<Head>
				<title>Group {activeTab}</title>
			</Head>
			<SubHeader className='mt-3 rounded-1'>
				<SubHeaderLeft>
					<Breadcrumb
						list={[
							{
								title: dashboardPagesMenu.manage.subMenu.groups.text,
								to: router.generatePath(
									dashboardPagesMenu.manage.subMenu.groups.path,
								),
							},
							{ title: groupDetails?.group.group_name || '', to: '' },
						]}
						divider='>'
					/>
				</SubHeaderLeft>
				<SubHeaderRight>
					<TopNavRightSideComponent />
				</SubHeaderRight>
			</SubHeader>
			<Page container='fluid'>
				<div className='row h-100'>
					<div className='col-auto'>
						<Card className='rounded-4' style={{ width: 288 }}>
							<CardBody>
								<GroupInfo
									groupDetails={groupDetails}
									stats={stats}
									activeTab={activeTab}
									setActiveTab={setActiveTab}
								/>
							</CardBody>
						</Card>
					</div>
					<div className='col'>
						{activeTab === 'Details' && (
							<GroupDetails
								groupDetails={groupDetails}
								setGroupDetails={setGroupDetails}
							/>
						)}
						{activeTab === 'Posts' && (
							<GroupPosts
								groupDetails={groupDetails}
								decreasePostsCount={() =>
									setStats((prev) => ({
										...prev,
										posts: Math.max(prev.posts - 1, 0),
									}))
								}
							/>
						)}
						{activeTab === 'Members' && (
							<GroupMembers
								groupId={groupDetails.chat_id}
								groupDetails={groupDetails}
								handleMemberRemoved={() => {
									setStats((prev) => ({
										...prev,
										members: Math.max(prev.members - 1, 0),
										subscribers: prev.subscribers + 1,
									}));
								}}
							/>
						)}
						{activeTab === 'Subscribers' && (
							<GroupSubscribers groupId={groupDetails.chat_id} />
						)}
					</div>
				</div>
			</Page>
		</PageWrapper>
	);
};

export default Id;
