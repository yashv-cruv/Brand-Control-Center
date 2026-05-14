// eslint-disable-next-line eslint-comments/disable-enable-pair
/* eslint-disable no-nested-ternary */
import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useDebounce } from 'react-use';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import SubHeader, { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import Card, { CardBody, CardHeader } from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Input from '@components/bootstrap/forms/Input';
import Icon from '@components/icon/Icon';
import AddCommunityBuildersModal from '@common/partial/Manage/Users/AddCommunityBuildersModal';
import PaginationButtons from '@components/PaginationButtons';
import showNotification from '@components/extras/showNotification';
import AddCommunityMemberModal from '@common/partial/Manage/Users/AddCommunityMemberModal';
import AddLoopCollaboratorModal from '@common/partial/Manage/Users/AddLoopCollabratorModal';
import EmptyState from '@common/partial/CommonEmptyState';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { hasPermission } from '@common/function/permissionUtils';
import { useOptionsStore } from '@providers/store';
import { getBrandUsersByTypeAPI } from '@lib/api/v2/users';
import { modalConfigs } from '@common/data/modalConfigs';
import GenericModal from '@components/GenericModal';
import { cbksActionAPI } from '@lib/api/brand';
import UsersTable from '../../../../common/partial/Manage/Users/UsersTable';
import { IUser, TPagination } from '../../../../type/common/user-type';
import { booleanParser, numberParser, validateSortBy, validateSortDir } from '../../../../helpers';

type TUserData = { user: IUser[]; no_of_data: number };

const DEFAULT_CONFIG: TPagination = {
	pageNo: 1,
	limit: 10,
	sortBy: null,
	sortDir: null,
	queryString: '',
	manageUserType: 0,
	communityBuilder: false,
	communityMember: false,
	loopCollaborator: false,
};

const DEFAULT_USERS_COUNT = {
	all_users: 0,
	community_builder: 0,
	community_members: 0,
	loop_collaborators: 0,
};

// Retrieve user type keys based on available permissions
const getUsersType = () => {
	const { permissions } = useOptionsStore.getState();
	const type = [];
	if (permissions?.creators?.view) type.push(1);
	if (permissions?.community_members?.view) type.push(2);
	if (permissions?.group_members?.view) type.push(3);
	return type;
};

// Validate number from query
const manageUserTypeParse = (value: string) => {
	const parsed = numberParser(value, DEFAULT_CONFIG.manageUserType);
	if ((parsed as number) > 3) {
		return DEFAULT_CONFIG.manageUserType;
	}
	return parsed as number;
};

const parseQuery = (query: Record<string, any>): TPagination => {
	return {
		pageNo: numberParser(query.pageNo, DEFAULT_CONFIG.pageNo) as number,
		limit: numberParser(query.limit, DEFAULT_CONFIG.limit) as number,
		sortBy: validateSortBy(query.sortBy) || DEFAULT_CONFIG.sortBy,
		sortDir: validateSortDir(query.sortDir) || DEFAULT_CONFIG.sortDir,
		queryString: typeof query.queryString === 'string' ? query.queryString : '',
		manageUserType: manageUserTypeParse(query.manageUserType),
		communityBuilder: booleanParser(query.communityBuilder, DEFAULT_CONFIG.communityBuilder),
		communityMember: booleanParser(query.communityMember, DEFAULT_CONFIG.communityMember),
		loopCollaborator: booleanParser(query.loopCollaborator, DEFAULT_CONFIG.loopCollaborator),
	};
};

const Index: NextPage = () => {
	const router = useRouter();
	const { track } = useRudderEvents();
	const isFirstCall = useRef(true);

	/* wait until router is ready */
	const queryState = useMemo(() => {
		if (!router.isReady) return null;
		return parseQuery(router.query);
	}, [router.isReady, router.query]);

	const [userData, setUserData] = useState<TUserData>({ user: [], no_of_data: 0 });
	const [userCount, setUserCount] = useState(DEFAULT_USERS_COUNT);
	const [isLoading, setIsLoading] = useState(false);
	const [searchTerm, setSearchTerm] = useState(queryState?.queryString ?? '');
	const [isOpenAddCB, setIsOpenAddCB] = useState(false);
	const [isOpenAddCM, setIsOpenAddCM] = useState(false);
	const [isOpenAddLC, setIsOpenAddLC] = useState(false);
	const [isOpenRemove, setIsOpenRemove] = useState(false);
	const [removeId, setRemoveId] = useState('');

	const views = [
		{ label: 'All Users', manage_user_type: 0 },
		...(hasPermission('creators', 'view') ? [{ label: 'Creator', manage_user_type: 1 }] : []),
		...(hasPermission('community_members', 'view')
			? [{ label: 'Community Members', manage_user_type: 2 }]
			: []),
		...(hasPermission('group_members', 'view')
			? [{ label: 'Group Members', manage_user_type: 3 }]
			: []),
	];

	// Update pagination in URL
	const updatePagination = (config: Partial<TPagination>) => {
		const updatedConfig = { ...queryState, ...config } as TPagination;

		const nextQuery = {
			pageNo: updatedConfig.pageNo,
			limit: updatedConfig.limit,
			...(updatedConfig.sortBy && { sortBy: updatedConfig.sortBy }),
			...(updatedConfig.sortDir && { sortDir: updatedConfig.sortDir }),
			...(updatedConfig.queryString && { queryString: updatedConfig.queryString }),
			manageUserType: updatedConfig.manageUserType,
			communityBuilder: updatedConfig.communityBuilder,
			communityMember: updatedConfig.communityMember,
			loopCollaborator: updatedConfig.loopCollaborator,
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

	const getUserList = useCallback((config: TPagination) => {
		const payload = {
			page_no: config.pageNo,
			limit: config.limit,
			...(config.queryString && { query_string: config.queryString }),
			...(config.sortBy && { sort_by: config.sortBy }),
			...(config.sortDir && { sort_dir: config.sortDir }),
			...(config.manageUserType === 0
				? { manage_user_type: getUsersType() }
				: { manage_user_type: config.manageUserType }),
			no_of_community_builder: config.communityBuilder,
			no_of_community_member: config.communityMember,
			no_of_loop_collaborator: config.loopCollaborator,
		};

		// Convert manage_user_type to string array format
		// @ts-ignore
		payload.manage_user_type = `[${payload.manage_user_type?.toString()}]`;

		setIsLoading(true);
		getBrandUsersByTypeAPI(
			isFirstCall.current
				? {
						...payload,
						no_of_community_builder: true,
						no_of_loop_collaborator: true,
						no_of_community_member: true,
					}
				: payload,
		)
			.then(({ code, data }) => {
				if (code !== 200 || !data) {
					setUserData({ user: [], no_of_data: 0 });
					setUserCount(DEFAULT_USERS_COUNT);
					return;
				}
				setUserData(data);
				if (isFirstCall.current) {
					setUserCount({
						all_users: data?.no_of_data,
						community_builder:
							data?.no_of_community_builder || DEFAULT_USERS_COUNT.community_builder,
						community_members:
							data?.no_of_community_member || DEFAULT_USERS_COUNT.community_members,
						loop_collaborators:
							data?.no_of_loop_collaborator || DEFAULT_USERS_COUNT.loop_collaborators,
					});
					isFirstCall.current = false;
				}
			})
			.catch(() => {
				setUserData({ user: [], no_of_data: 0 });
			})
			.finally(() => setIsLoading(false));
	}, []);

	useEffect(() => {
		if (queryState) {
			getUserList(queryState);
		}

		return () => {
			setUserData({ user: [], no_of_data: 0 });
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [queryState]);

	// Debounce the search input to avoid excessive calls while typing
	useDebounce(
		() => {
			if (isFirstCall.current) return;
			updatePagination({ queryString: searchTerm, pageNo: 1 });
		},
		600,
		[searchTerm],
	);

	const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { value } = e.target;
		setSearchTerm(value);
		track('UserSearched', {
			user_search: value,
		});
	};

	const handleRemove = (id: string) => {
		setIsOpenRemove(true);
		setRemoveId(id);
	};

	const removeUser = (id: string) => {
		setIsLoading(true);
		cbksActionAPI({ user_ids: [id] })
			.then(({ code, data }) => {
				if (code !== 200 || !data) {
					showNotification('Error', 'Failed to remove user. Please try again later.');
					return;
				}
				getUserList(queryState as TPagination);
				setIsOpenRemove(false);
			})
			.catch(() => {
				showNotification('Error', 'Failed to remove user. Please try again later.');
			})
			.finally(() => setIsLoading(false));
	};

	const showSearchBar = () => {
		const userCounts: any = {
			0: userCount.all_users,
			1: userCount.community_builder,
			2: userCount.community_members,
			3: userCount.loop_collaborators,
		};

		return userCounts[queryState?.manageUserType as number] > 0;
	};

	console.log('queryState::', queryState);

	return (
		<PageWrapper isProtected>
			<Head>
				<title>Manage Users</title>
			</Head>
			<GenericModal
				isOpen={isOpenRemove}
				config={modalConfigs.removeCreator}
				items={{ id: removeId }}
				isLoading={isLoading}
				onClose={() => setIsOpenRemove(false)}
				onProceed={(id) => removeUser(id as string)}
			/>
			<AddCommunityBuildersModal
				isOpenAddCB={isOpenAddCB}
				setIsOpenAddCB={setIsOpenAddCB}
				resetPage={() => updatePagination({ pageNo: 1, sortBy: null, sortDir: null })}
			/>
			<AddCommunityMemberModal
				isOpenAddCM={isOpenAddCM}
				setIsOpenAddCM={setIsOpenAddCM}
				resetPage={() => updatePagination({ pageNo: 1, sortBy: null, sortDir: null })}
			/>
			<AddLoopCollaboratorModal
				isOpenAddLC={isOpenAddLC}
				setIsOpenAddLC={setIsOpenAddLC}
				resetPage={() => updatePagination({ pageNo: 1, sortBy: null, sortDir: null })}
			/>
			<SubHeader className='rounded'>
				<SubHeaderLeft className='button-tabs'>
					{views.map((view) => (
						<Button
							key={view.manage_user_type}
							type='button'
							color='primary'
							isLight={queryState?.manageUserType !== view.manage_user_type}
							isActive={queryState?.manageUserType === view.manage_user_type}
							onClick={() => {
								updatePagination({
									manageUserType: view.manage_user_type,
									pageNo: 1,
									sortBy: null,
									sortDir: null,
								});
							}}>
							{`${view.label} (${(() => {
								switch (view.manage_user_type) {
									case 0:
										return userCount.all_users;
									case 1:
										return userCount.community_builder;
									case 2:
										return userCount.community_members;
									case 3:
										return userCount.loop_collaborators;
									default:
										return '';
								}
							})()})`}
						</Button>
					))}
				</SubHeaderLeft>
			</SubHeader>
			<Page container='fluid'>
				<Card stretch className='rounded'>
					{showSearchBar() && (
						<CardHeader>
							<SubHeaderLeft>
								<FormGroup style={{ minWidth: '350px' }}>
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
											placeholder='Search by username/handle or contact'
											aria-label='.form-control-lg example'
											ariaDescribedby='addon1'
											value={searchTerm}
											onChange={handleSearchChange}
										/>
									</InputGroup>
								</FormGroup>
							</SubHeaderLeft>
							<SubHeaderRight>
								{queryState?.manageUserType !== 0 && (
									<Button
										icon='add'
										color='primary'
										isLight
										isDisable={!hasPermission('creators', 'create')}
										onClick={() => {
											switch (queryState?.manageUserType) {
												case 1:
													setIsOpenAddCB(!isOpenAddCB);
													break;
												case 2:
													setIsOpenAddCM(!isOpenAddCM);
													break;
												case 3:
													setIsOpenAddLC(!isOpenAddLC);
													break;
												default:
													break;
											}
										}}>
										{queryState?.manageUserType === 1 && 'Add Creators'}
										{queryState?.manageUserType === 2 && 'Add Members'}
										{queryState?.manageUserType === 3 && 'Add Members'}
									</Button>
								)}
							</SubHeaderRight>
						</CardHeader>
					)}
					<CardBody isScrollable className={userData.no_of_data === 0 ? '' : 'pt-0'}>
						{isLoading && userData.no_of_data === 0 ? (
							<div className='h-100 d-flex justify-content-center align-items-center'>
								<Spinner color='primary' />
							</div>
						) : userData.user && userData.no_of_data > 0 ? (
							<UsersTable
								filteredUsers={userData.user}
								handleRemove={handleRemove}
								viewType={queryState?.manageUserType as number}
								paginationConfig={queryState as TPagination}
								setPaginationConfig={updatePagination}
							/>
						) : (
							<EmptyState
								iconName='People'
								title='There are no users!'
								subTitle='All available users will appear here.'
							/>
						)}
					</CardBody>
					{userData.no_of_data > 0 && queryState && (
						<PaginationButtons
							data={userData.no_of_data}
							label='users'
							setCurrentPage={(pageNo: number) => {
								if (queryState.pageNo === pageNo) return;
								updatePagination({ pageNo });
							}}
							setPerPage={(limit: number) => {
								updatePagination({ limit, pageNo: DEFAULT_CONFIG.pageNo });
							}}
							currentPage={queryState?.pageNo}
							perPage={queryState?.limit}
						/>
					)}
				</Card>
			</Page>
		</PageWrapper>
	);
};

export default Index;
