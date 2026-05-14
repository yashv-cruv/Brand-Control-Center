import React, { useCallback, useEffect, useRef, useState, FC, useMemo } from 'react';
import classNames from 'classnames';
import Head from 'next/head';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import SubHeader, { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import Card, { CardBody, CardHeader } from '@components/bootstrap/Card';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Select from '@components/bootstrap/forms/Select';
import Option from '@components/bootstrap/Option';
import Input from '@components/bootstrap/forms/Input';
import Spinner from '@components/bootstrap/Spinner';
import Button from '@components/bootstrap/Button';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import Checks from '@components/bootstrap/forms/Checks';
import Tooltips from '@components/bootstrap/Tooltips';
import Tabs from '@components/Tabs';
import { IEmbedDetails } from '@type/common/embed-details-type';
import SegmentOptions from '@common/partial/Embed/SegmentOptions';
import CustomDropdown from '@common/partial/Embed/CustomDropdown';
import DropdownItems from '@common/partial/Embed/DropdownItems';
import {
	embedCustomisation,
	embedStyles,
	embedTypes,
	getDimensions,
} from '@common/partial/Embed/functions';
import { getCommunitiesAPI } from '@lib/api/onbordingstep';
import { getLoopsAPI } from '@lib/api/manage';
import { getEmbedDetailsAPI } from '@lib/api/embed';
import { useOptionsStore } from '@providers/store';
import { useBrandRouter } from '@hooks/useBrandRouter';
import TopNavRightSideComponent from '../TopNavRightSideComponent';
import Error from './error';
import EmbedContainer from './EmbedContainer';
import { useEmbedStore } from './store';
import { DropdownTrigger } from './DropdownTrigger';
import { dashboardPagesMenu } from '../../../menu';

interface IEmbedPreview {
	kind?: string;
	duplicateEmbedData?: any;
	type?: string;
	isViewOnly?: boolean;
}

const EmbedPreview: FC<IEmbedPreview> = ({ kind, duplicateEmbedData, type, isViewOnly }) => {
	const { embedList, setEmbedData, setIsFormikDirty } = useEmbedStore();
	const router = useBrandRouter();
	const { id }: any = router.query;

	const [activeView, setActiveView] = useState<'desktop' | 'mobile'>('desktop');
	const [embedDetails, setEmbedDetails] = useState<IEmbedDetails | null>(null);
	const [isListFetching, setIsListFetching] = useState(true);
	const [embedName, setEmbedName] = useState(`Embed ${embedList.length + 1}`);
	const [embedType, setEmbedType] = useState('brand_feed');
	const [embedStyle, setEmbedStyle] = useState(kind === 'preview' ? 'standard_wall' : 'carousel');
	const [hasMoreCommunity, setHasMoreCommunity] = useState(true);
	const [communityLoader, setCommunityLoader] = useState(false);
	const [newCommunities, setNewCommunities] = useState<any>([]);
	const [selectedCommunities, setSelectedCommunities] = useState<any>([]);
	const [totalCount, setTotalCount] = useState<{ community: number; group: number }>({
		community: 0,
		group: 0,
	});
	const [isDropdownTouched, setIsDropdownTouched] = useState(false);
	const previousSelectedCommunitiesRef = useRef<any[]>([]);
	const [communityParams, setCommunityParams] = useState<any>({
		page: 1,
		query: '',
	});
	const [isActive, setIsActive] = useState(false);
	const [activeTab, setActiveTab] = useState('Embed View');

	const isDuplicate = type === 'isDuplicate';

	useEffect(() => {
		if (isDuplicate) {
			setEmbedDetails(duplicateEmbedData);
			setEmbedStyle(duplicateEmbedData?.style);
			setEmbedType(duplicateEmbedData?.type);
			setEmbedName(duplicateEmbedData?.name);
		}
	}, [duplicateEmbedData, isDuplicate]);

	const handleSetTotalCount = (key: 'community' | 'group', value: number) => {
		setTotalCount((prev) => ({
			...prev,
			[key]: value,
		}));
	};

	const getCommunities = useCallback(async (params: any, search: string) => {
		// eslint-disable-next-line no-restricted-globals
		const page = params.page && !isNaN(params.page) ? params.page : 1;
		setCommunityParams({ page, query: '' });

		const payload = {
			page_no: page,
			limit: 10,
			...(search && { query_string: search }),
			search_columns: ['community_name'],
			sort_by: 'community',
			sort_dir: 'asc',
		};
		setHasMoreCommunity(true);
		setCommunityLoader(true);
		getCommunitiesAPI(payload)
			.then((data: any) => {
				const communities = data?.data?.communities || [];
				if (!Array.isArray(communities)) {
					throw new TypeError('communities is not an array');
				}
				const output = communities.map((community: any) => ({
					value: community?.name,
					label: community?.name,
					icon: community?.dp,
					id: community?.community_id,
				}));

				// Remove duplicates from output based on id
				setNewCommunities((prevCommunities: any) => {
					const filteredOutput = output.filter(
						(community: any) =>
							!prevCommunities.some(
								(prevCommunity: any) => prevCommunity.id === community.id,
							),
					);
					return [...prevCommunities, ...filteredOutput];
				});

				if (params.page === 1) handleSetTotalCount('community', data?.data?.no_of_data);

				if (data?.data?.no_of_data === 0) {
					setHasMoreCommunity(false);
				}
			})
			.catch((error: any) => {
				console.error('GET COMMUNITIES ERROR::', error);
			})
			.finally(() => setCommunityLoader(false));
	}, []);

	useEffect(() => {
		if (embedType === 'community_feed') {
			getCommunities(1, '');
		}
	}, [embedType, getCommunities]);

	const [hasMoreLoops, setHasMoreLoops] = useState(true);
	const [loopsLoader, setLoopsLoader] = useState(false);
	const [initialLoopLoading, setInitialLoopLoading] = useState(false);
	const [newLoop, setNewLoops] = useState<any>([]);
	const [loopParams, setLoopParams] = useState<any>({
		page: 1,
		query: '',
	});
	const lastCommunityId = useRef<string | null>(null);

	const handleLoopList = useCallback(
		(cId: string, para: any, search: string) => {
			// eslint-disable-next-line no-restricted-globals
			const page = para.page && !isNaN(para.page) ? para.page : 1;
			setLoopParams({ page, query: '' });
			const payload = {
				page_no: page,
				limit: 10,
				...(search && { query_string: search }),
				search_columns: ['group_name'],
				community_ids: [cId],
				sort_by: 'loop',
				sort_dir: 'asc',
				requires_at_least_one_video: true,
			};

			if (page === 1 && search.length === 0 && cId !== lastCommunityId.current) {
				setInitialLoopLoading(true);
			}
			lastCommunityId.current = cId; // Update the last cId
			setHasMoreLoops(true);
			setLoopsLoader(true);
			getLoopsAPI(payload)
				.then((data: any) => {
					if (data.code === 200) {
						const groups = data?.data?.loops?.map((loop: any) => ({
							value: loop?.name,
							label: loop?.name,
							id: loop?.chat_id,
						}));

						setSelectedCommunities((prevCommunities: any) => {
							return prevCommunities.map((community: any) => {
								if (community.community.id === cId) {
									const existingGroupIds = new Set(
										(community.group || []).map((group: any) => group.id),
									);

									const newGroups = groups.filter(
										(group: any) => !existingGroupIds.has(group.id),
									);

									return {
										...community,
										group: [...(community.group || []), ...newGroups],
									};
								}
								return community;
							});
						});

						// Get already selected groups from the current community
						const alreadySelectedGroups =
							selectedCommunities.find(
								(community: any) => community.community.id === cId,
							)?.group || [];

						const selectedGroupIds = alreadySelectedGroups.map(
							(group: any) => group.id,
						);

						// Separate the remaining loops
						const remainingLoops = groups.filter(
							(loop: any) => !selectedGroupIds.includes(loop.id),
						);

						setNewLoops((prevLoops: any) => {
							if (page === 1) {
								return [...alreadySelectedGroups, ...remainingLoops];
							}

							return [...prevLoops, ...remainingLoops];
						});

						if (page === 1) handleSetTotalCount('group', data?.data?.no_of_data);

						if (data?.data?.no_of_data === 0) {
							setHasMoreLoops(false);
						}
					}
				})
				.catch((error: any) => {
					console.error('GET LOOPS ERROR::', error);
				})
				.finally(() => {
					setInitialLoopLoading(false);
					setLoopsLoader(false);
				});
		},
		[selectedCommunities],
	);

	const embedHeightWidthConfig = {
		standard_wall: { width: 1080, height: 800 },
		feed: { width: 300, height: 600 },
		carousel: { width: 800, height: 600 },
		list: { width: 1080, height: 800 },
	};

	// * UPDATE BRAND DETAILS API
	const updateEmbed = (formdata: any) => {
		const activeBrandId = useOptionsStore.getState().brand?.brand_id;
		const payload: any = {
			...formdata,
			type: embedType,
			name: embedName,
			_id: id,
			brand_id: activeBrandId,
		};
		setEmbedDetails(payload);
	};

	const processCommunityData = (data: any[]) => {
		const communityMap = new Map<string, any>();
		const loopArray: any[] = [];

		data.forEach(({ community, loop_name, loop_id }) => {
			const { name, dp, uuid } = community;

			// Ensure community is added only once
			if (!communityMap.has(name)) {
				communityMap.set(name, {
					community: {
						value: name,
						label: name,
						icon: dp || null,
						id: uuid,
					},
					group: [],
				});
			}

			// Add loop details to the community group
			const communityGroup = communityMap.get(name);
			communityGroup.group.push({
				value: loop_name || null,
				label: loop_name || null,
				id: loop_id || null,
			});

			// Add to loop array
			loopArray.push({
				value: loop_name || null,
				label: loop_name || null,
				id: loop_id || null,
			});
		});

		return {
			result: Array.from(communityMap.values()),
			community: Array.from(communityMap.values()).map((item) => item.community),
			loop: loopArray,
		};
	};

	const handleGetEmbedDetails = (detailId: string) => {
		if (typeof detailId === 'string') {
			getEmbedDetailsAPI(detailId)
				.then((data) => {
					if (data) {
						if (data?.data?.customization?.community_loops?.length) {
							const { result, community } = processCommunityData(
								data.data.customization.community_loops,
							);

							setSelectedCommunities(result);
							previousSelectedCommunitiesRef.current = result;
							setNewCommunities(community);
						}

						if (data?.data?.customization?.communities?.length) {
							const result = data.data.customization.communities.map(
								(community: any) => ({
									community: {
										value: community.name || null,
										label: community.name || null,
										icon: community.dp || null,
										id: community.uuid || null,
									},
								}),
							);

							const communities = data.data.customization.communities.map(
								(community: any) => ({
									value: community.name || null,
									label: community.name || null,
									icon: community.dp || null,
									id: community.uuid || null,
								}),
							);

							setSelectedCommunities(result);
							previousSelectedCommunitiesRef.current = result;
							setNewCommunities(communities);
						}

						setEmbedDetails(data.data);
						setEmbedName(data.data.name);
						setEmbedType(data.data.type);
						setEmbedStyle(data.data.style);
						setIsActive(data.data.is_live);
					}
				})
				.catch((error) => {
					console.error('GET BRAND DETAILS ERROR::', error);
				})
				.finally(() => setIsListFetching(false));
		}
	};

	// * GET BRAND DETAILS FUNCTION
	useEffect(() => {
		handleGetEmbedDetails(id);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [id]);

	useEffect(() => {
		if (isDuplicate) {
			handleGetEmbedDetails(duplicateEmbedData?._id);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [duplicateEmbedData?._id, isDuplicate]);

	const toggleSelection = useCallback(
		(communityItem: any) => {
			setSelectedCommunities((prev: any) => {
				const exists = prev.some((item: any) => item.community?.id === communityItem.id);
				if (exists) {
					// Remove community if it exists
					setNewLoops([]);
					return prev.filter((item: any) => item.community?.id !== communityItem.id);
				}
				if (embedType === 'loop_feed') handleLoopList(communityItem?.id, { page: 1 }, '');
				// Add community if it doesn't exist
				return [...prev, { community: communityItem }];
			});
		},
		[embedType, handleLoopList],
	);

	const handleClickOutside = () => {
		if (!isDropdownTouched) setIsDropdownTouched(!isDropdownTouched);

		const hasCommunitiesChanged =
			JSON.stringify(selectedCommunities) !==
			JSON.stringify(previousSelectedCommunitiesRef.current);

		if (!hasCommunitiesChanged) {
			return; // Exit if selectedCommunities hasn't changed
		}

		// If there are no selected communities or empty group
		if (
			(selectedCommunities?.map((item: any) => item.group || []).flat().length === 0 &&
				embedType === 'loop_feed') ||
			selectedCommunities?.length === 0
		) {
			previousSelectedCommunitiesRef.current = selectedCommunities;
			return;
		}

		const updatedValue =
			embedType === 'community_feed'
				? {
						...embedDetails,
						type: embedType || 'community_feed',
						customization: {
							...embedDetails?.customization,
							communities: selectedCommunities.map((item: any) => ({
								community_id: item?.community?.id ?? null,
								community_name: item?.community?.value ?? '',
							})),
							community_ids: selectedCommunities.map(
								(item: any) => item?.community?.id ?? null,
							),
							community_loops: selectedCommunities.map((item: any) => ({
								community_id: item?.community?.id ?? null,
								community_name: item?.community?.value ?? '',
							})),
							is_enable_engagement_tools: false,
							links: {
								is_show_links: false,
								position: 'overlay',
							},
							is_loop_video: false,
						},
					}
				: {
						...embedDetails,
						type: embedType || 'community_feed',
						customization: {
							...embedDetails?.customization,
							community_loop_ids: selectedCommunities.flatMap(
								(community: any) =>
									community?.group?.map((group: any) => ({
										community_id: community?.community?.id ?? null,
										loop_id: group?.id ?? null,
									})) ?? [],
							),
							community_loops: selectedCommunities.flatMap(
								(community: any) =>
									community?.group?.map((group: any) => ({
										community_id: community?.community?.id ?? null,
										community_name: community?.community?.value ?? '',
										loop_id: group?.id ?? null,
										loop_name: group?.value ?? '',
									})) ?? [],
							),
							is_enable_engagement_tools: false,
							links: {
								is_show_links: false,
								position: 'overlay',
							},
							is_loop_video: false,
						},
					};

		updateEmbed(updatedValue);
		previousSelectedCommunitiesRef.current = selectedCommunities;
	};

	// Flattens and maps group labels from selected communities.
	const mappedGroups = useMemo(() => {
		// Flatten all group data across selected communities
		const allGroups = selectedCommunities.flatMap((community: any) => community.group || []);
		if (allGroups.length === 0) return [];
		return allGroups.map((group: { label: string; value: string }) => ({
			label: group.label,
			value: group.value,
		}));
	}, [selectedCommunities]);

	const selectedGroupsCount = mappedGroups.length;
	const selectedCommunitiesCount = selectedCommunities.length;

	if (isListFetching && kind !== 'preview') {
		return (
			<div className='h-100 w-100 d-flex align-items-center justify-content-center'>
				<Spinner color='primary' />
			</div>
		);
	}

	if (!isListFetching && !embedDetails?.name && kind !== 'preview') {
		return <Error />;
	}

	return (
		<PageWrapper>
			<Head>
				<title>Embed Details</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>
			<SubHeader className='mt-3 rounded-1'>
				<SubHeaderLeft>
					<Breadcrumb
						list={[
							{
								title: dashboardPagesMenu.grow.subMenu.embed.text,
								to: router.generatePath(dashboardPagesMenu.grow.subMenu.embed.path),
							},
							{ title: embedName || id || 'Preview', to: '' },
						]}
					/>
				</SubHeaderLeft>

				<SubHeaderRight className='embed-header-right'>
					{type !== 'new' && type !== 'isDuplicate' && (
						<Checks
							label='Mark as Active'
							type='checkbox'
							onChange={(e: any) => {
								const newChecked = e.target.checked;
								setIsActive(newChecked);
								setIsFormikDirty(true);
							}}
							disabled={isViewOnly}
							checked={isActive}
							className='w-16px h-16px'
						/>
					)}
					{type === 'isDefault' && (
						<Button
							icon='ContentCopy'
							color='primary'
							isLight
							isDisable={isViewOnly}
							tag='a'
							to={router.generatePath(dashboardPagesMenu.grow.subMenu.preview.path, {
								type: 'isDuplicate',
							})}
							// to='/grow/on-site/embed/preview?type=isDuplicate'
							// @ts-ignore
							onClick={() => setEmbedData(embedDetails)}>
							Duplicate Embed
						</Button>
					)}
					<TopNavRightSideComponent />
				</SubHeaderRight>
			</SubHeader>
			<Page container='fluid'>
				<Card
					stretch
					className='rounded-4 pt-0 mb-0 padding-bottom-20'
					style={{ height: 'calc(100vh - 100px)' }}>
					<CardHeader className='border-bottom flex-nowrap gap-3'>
						<div className='col-6'>
							<InputGroup isWrap>
								<InputGroupText className='text-gray-600 fw-medium'>
									Embed Name
								</InputGroupText>
								<Input
									disabled={type === 'isDefault' || isViewOnly}
									className={classNames(
										`fw-medium ${
											type === 'isDefault' ? 'text-gray-600' : 'text-gray-900'
										}`,
									)}
									placeholder={`Embed ${embedList.length + 1}`}
									ariaLabel='Embed 1'
									value={embedName}
									onChange={(e: React.FocusEvent<HTMLInputElement>) => {
										setEmbedName(e.target.value);
										setIsFormikDirty(true);
									}}
									// onBlur={() => updateEmbed({ ...embedDetails, name: embedName })}
								/>
							</InputGroup>
						</div>
						<div className='col'>
							<InputGroup isWrap>
								<InputGroupText
									tag='label'
									htmlFor='embed'
									className='text-gray-600 fw-medium'>
									Embed Type
								</InputGroupText>
								<Select
									className='fw-medium text-gray-900'
									id='embed'
									ariaLabel='Select Embed'
									placeholder='Choose...'
									disabled={isViewOnly}
									onChange={(e: React.FocusEvent<HTMLSelectElement>) => {
										setIsFormikDirty(true);
										setEmbedType(e.target.value);
										setSelectedCommunities([]);
										setIsDropdownTouched(false);
										setActiveView('desktop');
										updateEmbed({
											// ...embedDetails,
											type: e.target.value,
											customization: {
												show_navigation: false,
												heading: '',
												sub_heading: '',
												cta_button: {
													text: '',
													url: '',
												},
												// @ts-ignore
												dimensions: getDimensions(embedStyle),
												is_floating_view: false,
												is_expanded_view: false,
												is_show_username: false,
												is_show_view_count: false,
												is_enable_engagement_tools: false,
												is_show_social_interaction_data: true,
												links: {
													is_show_links: false,
													position: 'overlay',
												},
												autoplay: false,
												is_loop_video: false,
												is_carousel_icon: false,
												floating: {
													is_loop_video: false,
													position: '',
												},
												enable_engagement_tools: {
													repost: true,
													spark: true,
													comment: true,
													share: true,
													octo: true,
												},
											},
										});
									}}
									value={embedType}>
									{embedTypes.map((item) => {
										const isDisabled =
											embedStyle === 'standard_wall' &&
											(item?.value === 'community_feed' ||
												item?.value === 'loop_feed');
										return (
											<Option
												key={item.value}
												{...item}
												disabled={isDisabled}>
												{item.label as string}
											</Option>
										);
									})}
								</Select>
							</InputGroup>
						</div>
						<div className='col'>
							<Tooltips
								title='Unable to fetch videos from the submitted social handles'
								placement='top'
								className={
									embedDetails?.is_live && type === 'isDefault'
										? 'mb-3'
										: 'd-none'
								}>
								<InputGroup isWrap>
									<InputGroupText
										tag='label'
										htmlFor='embed-style'
										className='text-gray-600 fw-medium'>
										Embed Style
									</InputGroupText>
									<Select
										disabled={
											embedDetails?.is_live ||
											type === 'isDefault' ||
											isViewOnly
										}
										className={classNames(
											`fw-medium ${
												embedDetails?.is_live || type === 'isDefault'
													? 'text-gray-600'
													: 'text-gray-900'
											}`,
										)}
										id='embed-style'
										ariaLabel='Select Embed Style'
										placeholder='Choose...'
										onChange={(e: React.FocusEvent<HTMLSelectElement>) => {
											setIsFormikDirty(true);
											setEmbedStyle(e.target.value);
											setIsDropdownTouched(false);
											setActiveView('desktop');
											updateEmbed({
												// ...embedDetails,
												style: e.target.value,
												customization: {
													show_navigation: false,
													heading: '',
													sub_heading: '',
													is_floating_view: false,
													is_expanded_view: false,
													is_show_username: false,
													is_show_view_count: false,
													is_enable_engagement_tools: false,
													is_show_social_interaction_data: true,
													autoplay: false,
													is_loop_video: false,
													is_carousel_icon: false,
													floating: {
														is_loop_video: false,
														position: '',
													},
													show_join_community_button: true,
													show_community_share_button: true,
													enable_engagement_tools: {
														repost: true,
														spark: true,
														comment: true,
														share: true,
														octo: true,
													},
													show_side_panel: true,
													is_enable_redirection: true,
													enable_redirection: true,
													enable_redirection_tools: {
														community: true,
														group: true,
														user: true,
													},
													...embedDetails?.customization,
													links: {
														is_show_links: true,
														position: 'overlay',
													},
													dimensions: {
														...embedHeightWidthConfig[
															e.target.value as
																| 'standard_wall'
																| 'feed'
																| 'carousel'
																| 'list'
														],
													},
												},
											});
										}}
										value={embedStyle}>
										{embedStyles.map((item) => {
											const isCommunityOrLoopFeed =
												embedType === 'community_feed' ||
												embedType === 'loop_feed';
											const isDisabled =
												isCommunityOrLoopFeed &&
												item?.value === 'standard_wall';

											return (
												<Option
													key={item.value}
													{...item}
													disabled={isDisabled}>
													{item.label as string}
												</Option>
											);
										})}
									</Select>
								</InputGroup>
							</Tooltips>
						</div>
					</CardHeader>
					<CardBody>
						<div className='row'>
							<div className='col-8 border-end'>
								<div className='row'>
									{(embedType === 'community_feed' ||
										embedType === 'loop_feed') && (
										<div className='col-12 col-md-6 col-xxl-4 mb-3'>
											<CustomDropdown
												embedType={embedType}
												selectedCommunities={selectedCommunities}
												loopList={newLoop}
												communityList={newCommunities}
												totalCount={totalCount}
												isDropdownTouched={isDropdownTouched}
												onOutsideClick={handleClickOutside}
												onDropdownToggle={(isOpen: boolean) => {
													const selectedIds = selectedCommunities.map(
														(item: any) => item.community.id,
													);
													const prioritizedCommunities =
														newCommunities.filter((comm: any) =>
															selectedIds.includes(comm.id),
														);

													// Filter remaining communities and sort by label (special characters first)
													const remainingCommunities = newCommunities
														.filter(
															(comm: any) =>
																!selectedIds.includes(comm.id),
														)
														.sort((a: any, b: any) =>
															a.label.localeCompare(b.label),
														);

													setNewCommunities([
														...prioritizedCommunities,
														...remainingCommunities,
													]);

													if (!isDropdownTouched && !isOpen)
														setIsDropdownTouched(!isDropdownTouched);
												}}
												onViewLoop={(communityItem) => {
													if (embedType === 'loop_feed')
														handleLoopList(
															communityItem?.id,
															{ page: 1 },
															'',
														);
												}}
												onSelect={(select) => {
													toggleSelection(select);
													setIsFormikDirty(true);
												}}
												onLoopSelect={(item, selectedCommunity) => {
													setSelectedCommunities(
														(prevSelectedCommunities: any) => {
															// Find the matching community
															const communityIndex =
																prevSelectedCommunities.findIndex(
																	(selected: any) =>
																		selected.community.id ===
																		selectedCommunity.id,
																);

															let updatedCommunities = [
																...prevSelectedCommunities,
															];

															if (communityIndex === -1) {
																// If the community doesn't exist, add it with the selected item
																return [
																	...prevSelectedCommunities,
																	{
																		community:
																			selectedCommunity,
																		group: [item],
																	},
																];
															}

															// If community exists, update its group
															const existingCommunity = {
																...updatedCommunities[
																	communityIndex
																],
																group: [
																	...(updatedCommunities[
																		communityIndex
																	].group || []),
																], // Clone group
															};

															const itemIndexInGroup =
																existingCommunity.group.findIndex(
																	(groupItem: any) =>
																		groupItem.id === item.id,
																);

															if (itemIndexInGroup > -1) {
																// If item exists, remove it
																existingCommunity.group.splice(
																	itemIndexInGroup,
																	1,
																);
															} else {
																// If item doesn't exist, add it
																existingCommunity.group.push(item);
															}

															// If the group becomes empty, remove the community entirely
															if (
																existingCommunity.group.length === 0
															) {
																updatedCommunities =
																	updatedCommunities.filter(
																		(_, index) =>
																			index !==
																			communityIndex,
																	);
															} else {
																// Otherwise, update the community in the array
																updatedCommunities[communityIndex] =
																	existingCommunity;
															}

															return updatedCommunities;
														},
													);
												}}
												hasMoreCommunity={hasMoreCommunity}
												communityParams={communityParams}
												CommunityIsLoading={communityLoader}
												handleParamsCommunity={(
													page: number,
													search: string,
												) => {
													getCommunities(
														{
															page:
																page && !Number.isNaN(page)
																	? page
																	: 1,
														},
														search,
													);
												}}
												hasMoreLoop={hasMoreLoops}
												LoopParams={loopParams}
												initialLoopLoading={initialLoopLoading}
												LoopIsLoading={loopsLoader}
												handleParamsLoop={(
													cid: any,
													p: number,
													search: any,
												) => {
													// eslint-disable-next-line no-restricted-globals
													const pageNumber = p && !isNaN(p) ? p : 1;
													handleLoopList(
														cid,
														{ page: pageNumber },
														search,
													);
												}}
												isDisabled={isViewOnly}
											/>

											{selectedCommunitiesCount !== 0 && (
												<div className='mt-2'>
													<DropdownItems
														itemList={selectedCommunities.map(
															(item: any) => item.community,
														)}
														type='community'
														title={`${selectedCommunitiesCount} ${
															selectedCommunitiesCount > 1
																? 'communities'
																: 'community'
														} selected`}
													/>
												</div>
											)}
											{isDropdownTouched &&
												embedType === 'community_feed' &&
												selectedCommunitiesCount === 0 &&
												embedDetails?.customization?.community_ids
													?.length === 0 && (
													<p className='small text-danger mb-0'>
														Please select community name to see preview
													</p>
												)}
											{isDropdownTouched &&
												embedType === 'loop_feed' &&
												selectedCommunitiesCount === 0 &&
												embedDetails?.customization?.community_loop_ids
													?.length === 0 && (
													<p className='small text-danger mb-0'>
														Please select community name to see preview
													</p>
												)}
										</div>
									)}

									{embedType === 'loop_feed' && (
										<div className='col-12 col-md-6 col-xxl-4 mb-3'>
											<DropdownTrigger
												label='Group'
												placeholder='No groups selected'
												variant='Text'
												items={mappedGroups}
												viewOnly
												open={false}
												setOpen={() => null}
												isValid={
													!(
														isDropdownTouched &&
														selectedGroupsCount === 0
													)
												}
											/>
											{selectedGroupsCount !== 0 && (
												<div className='mt-2'>
													<DropdownItems
														itemList={selectedCommunities
															.map((item: any) => item.group || [])
															.flat()}
														type='group'
														title={`${selectedGroupsCount} ${
															selectedGroupsCount > 1
																? 'groups'
																: 'group'
														} selected`}
													/>
												</div>
											)}
											{isDropdownTouched &&
												embedType === 'loop_feed' &&
												selectedGroupsCount === 0 &&
												embedDetails?.customization?.community_loop_ids
													?.length === 0 && (
													<p className='small text-danger mb-0'>
														Please select group name to see preview
													</p>
												)}
										</div>
									)}
								</div>
								{embedType === 'brand_feed' && embedStyle === 'standard_wall' && (
									<div className='row'>
										<div className='col-12 px-4'>
											<div className='d-flex justify-content-end border-bottom pb-4'>
												<Button
													className='border-radius-4'
													icon='CustomDesktop'
													type='button'
													color='primary'
													isActive={activeView === 'desktop'}
													isLight={activeView === 'mobile'}
													onClick={() => setActiveView('desktop')}
												/>
												<Button
													className='border-radius-4 ms-2'
													icon='CustomMobile'
													type='button'
													color='primary'
													isActive={activeView === 'mobile'}
													isLight={activeView === 'desktop'}
													onClick={() => setActiveView('mobile')}
												/>
											</div>
										</div>
									</div>
								)}
								<EmbedContainer
									selectedCommunities={selectedCommunities}
									previousSelectedCommunitiesRef={previousSelectedCommunitiesRef}
									embedType={embedType}
									embedDetails={embedDetails}
									id={kind === 'preview' ? 'preview' : id}
									embedStyle={embedStyle}
									activeView={activeView}
								/>
							</div>
							<div
								className={classNames('col-4 px-0', {
									'disable-segment-options':
										type === 'isDefault' ||
										(embedType === 'loop_feed' &&
											selectedGroupsCount === 0 &&
											embedDetails?.customization?.community_loop_ids
												?.length === 0) ||
										(embedType === 'community_feed' &&
											selectedCommunities.length === 0 &&
											embedDetails?.customization?.community_ids?.length ===
												0),
									'disable-body': type === 'isDefault',
								})}>
								{/* Tab View Only For Carousel And Feed  */}
								{embedStyle !== 'standard_wall' && (
									<div className='d-flex gap-3 px-3 mb-4'>
										<Tabs
											tabs={['Embed View', 'Expand View']}
											activeTab={activeTab}
											onSetActiveTab={(tab) => {
												setActiveTab(tab);
												updateEmbed({
													...embedDetails,
													customization: {
														...embedDetails?.customization,
														is_show_popup_by_default:
															tab === 'Expand View',
													},
												});
											}}
										/>
									</div>
								)}
								<SegmentOptions
									embedName={embedName}
									showField={embedCustomisation({
										eType: embedType,
										eStyle: embedStyle,
										activeTab,
									})}
									embedDetails={embedDetails}
									onUpdate={(details: any) => {
										setEmbedDetails(details);
									}}
									selectedCommunity={selectedCommunities}
									embedType={embedType}
									embedStyle={embedStyle}
									embedId={kind === 'preview' ? 'preview' : id}
									activeView={activeView}
									activeTab={activeTab}
									type={type}
									isActive={isActive}
									isDisabled={isViewOnly}
								/>
							</div>
						</div>
					</CardBody>
				</Card>
			</Page>
		</PageWrapper>
	);
};

export default EmbedPreview;
