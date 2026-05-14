/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable no-nested-ternary */
import React, { FC, useEffect, useState, useRef, useCallback } from 'react';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Input from '@components/bootstrap/forms/Input';
import Icon from '@components/icon/Icon';
import { IcEarth } from '@assets/icons/ic-earth';
import Avatar from '@components/Avatar';
import PlaceholderImg from '@assets/images/user-placeholder.png';
import { onImageError } from '@common/function/onImageError';
import NoResultsState from '@common/partial/CommonNoResult';
import showNotification from '@components/extras/showNotification';
import { getCommunitiesByUser } from '@lib/api/brand';
import Spinner from '@components/bootstrap/Spinner';
import { debounce } from '../../../../helpers/helpers';

interface CommunityCreatedModalProps {
	createdCommunities: boolean;
	setCreatedCommunities(val: boolean): void;
	userId: string | null;
	listType: string | null;
}

interface Community {
	community_id: string;
	handle: string;
	slug: string;
	name: string;
	description: string;
	color_code: string;
	text_color_code: string;
	dp: string;
	dp_s: string;
	dp_m: string;
	dp_l: string;
	no_of_loops: number;
	no_of_videos: number;
	type: number;
}

const CommunityCreatedModal: FC<CommunityCreatedModalProps> = ({
	createdCommunities,
	setCreatedCommunities,
	userId,
	listType,
}) => {
	const [communities, setCommunities] = useState<Community[]>([]);
	const [state, setState] = useState({ query_string: '', pageNo: 1 });
	const [isLoading, setIsLoading] = useState(false);
	const [hasMore, setHasMore] = useState(true);
	const [searchTerm, setSearchTerm] = useState('');
	const observer = useRef<IntersectionObserver | null>(null);
	const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

	const loadCommunities = useCallback(async () => {
		if (
			userId &&
			(listType === 'user_comunity_created' || listType === 'user_community_joined')
		) {
			const payload = {
				user_id: userId,
				user_comunity_created: listType === 'user_comunity_created',
				user_community_joined: listType === 'user_community_joined',
				limit: 10,
				page_no: state.pageNo,
				query_string: state.query_string,
			};

			const filteredPayload = Object.fromEntries(
				// eslint-disable-next-line @typescript-eslint/no-unused-vars
				Object.entries(payload).filter(([key, value]) => value !== null && value !== ''),
			);
			setIsLoading(true);
			try {
				const res = await getCommunitiesByUser(filteredPayload);
				const newCommunities = res.data.communities;
				setCommunities((prev) => [...prev, ...newCommunities]);
				if (newCommunities.length < 10) setHasMore(false); // If fewer than 10 communities are returned, we are at the end
			} catch (err: any) {
				const errorCode = err.response?.data?.code;
				if (errorCode === '1003') {
					showNotification('Oops, something went wrong!', 'No Communities Found');
				}
				setHasMore(false); // If an error occurs, stop further requests
			} finally {
				setIsLoading(false);
			}
		}
	}, [userId, listType, state.pageNo, state.query_string]);

	useEffect(() => {
		loadCommunities();
	}, [state.pageNo, loadCommunities]);

	useEffect(() => {
		setState((prevState) => ({ ...prevState, pageNo: 1 }));
		setCommunities([]);
		setHasMore(true); // Reset when userId or listType changes
	}, [userId, listType, state.query_string]);

	const lastCommunityElementRef = useCallback(
		(node: HTMLDivElement) => {
			if (isLoading) return;
			if (observer.current) observer.current.disconnect();

			observer.current = new IntersectionObserver((entries) => {
				if (entries[0].isIntersecting && hasMore) {
					if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
					debounceTimeout.current = setTimeout(() => {
						setState((prevState) => ({ ...prevState, pageNo: prevState.pageNo + 1 }));
					}, 300); // Adding a debounce of 300ms
				}
			});

			if (node) observer.current.observe(node);
		},
		[isLoading, hasMore],
	);

	const debouncedUpdatePagination = useRef(
		debounce((value: string) => {
			setState((prevState) => ({ ...prevState, query_string: value, pageNo: 1 }));
		}, 400),
	).current;

	const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { value } = e.target;
		setSearchTerm(value);
		debouncedUpdatePagination(value);
	};

	return (
		<OffCanvas
			setOpen={setCreatedCommunities}
			isOpen={createdCommunities}
			titleId='communityCreated'
			isBodyScroll
			placement='end'>
			<OffCanvasHeader setOpen={setCreatedCommunities}>
				<OffCanvasTitle id='communityCreated'>
					{listType === 'user_comunity_created'
						? 'Communities Created'
						: 'Communities Joined'}
				</OffCanvasTitle>
			</OffCanvasHeader>
			<div className='mb-2 px-3'>
				<FormGroup>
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
							placeholder='Search'
							aria-label='Search'
							aria-describedby='addon1'
							value={searchTerm}
							onChange={handleSearchChange}
						/>
					</InputGroup>
				</FormGroup>
			</div>
			<OffCanvasBody>
				{isLoading && state.pageNo === 1 ? (
					<div className='d-flex justify-content-center align-items-center h-50'>
						<Spinner />
					</div>
				) : communities.length === 0 ? (
					<NoResultsState iconSize='2x' />
				) : (
					<div>
						{communities.map((community, index) => {
							if (communities.length === index + 1) {
								return (
									<div
										ref={lastCommunityElementRef}
										className={`border p-3 mt-3 rounded d-flex gap-3 `}
										key={community.community_id}>
										<Avatar
											src={community.dp ?? PlaceholderImg}
											size={40}
											placeholder={PlaceholderImg}
											onError={(e) => onImageError(e, 'user')}
										/>
										<div className='w-100'>
											<div className='d-flex justify-content-between align-items-center w-100'>
												<div className='d-flex flex-column w-100'>
													<div className='d-flex justify-content-between align-items-end'>
														<span className='text-body-emphasis fw-semibold'>
															{community.name.length > 20
																? `${community.name.slice(
																		0,
																		17,
																  )}...`
																: community.name}
														</span>
														<span className='d-flex gap-1 align-items-center px-2 py-1 rounded bg-light-100 text-gray-600 width-fit-content height-fit-content'>
															{community.type === 2 ? (
																<Icon icon='Lock' size='lg' />
															) : (
																<IcEarth />
															)}
															<small className='fw-medium'>
																{community.type === 2
																	? 'Private'
																	: 'Public'}
															</small>
														</span>
													</div>
													<small className='text-body-secondary p-0 fw-medium text-gray-600'>
														@{community.handle}
													</small>
												</div>
											</div>
											{community.description && (
												<small className='text-overflow-clamp-3 fw-normal my-2 text-gray-600 wb-break-all'>
													{community.description}
												</small>
											)}
											<small className='fw-normal text-gray-700'>
												{community.no_of_loops} Groups{' '}
												{community.no_of_videos} Videos
											</small>
										</div>
									</div>
								);
							}
							return (
								<div
									className={`border p-3 mt-3 rounded d-flex gap-3 `}
									key={community.community_id}>
									<Avatar
										src={community.dp ?? PlaceholderImg}
										size={40}
										placeholder={PlaceholderImg}
										onError={(e) => onImageError(e, 'user')}
									/>
									<div className='w-100'>
										<div className='d-flex justify-content-between align-items-center w-100'>
											<div className='d-flex flex-column w-100'>
												<div className='d-flex justify-content-between align-items-end'>
													<span className='text-body-emphasis fw-semibold'>
														{community.name.length > 20
															? `${community.name.slice(0, 17)}...`
															: community.name}
													</span>
													<span className='d-flex gap-1 align-items-center px-2 py-1 rounded bg-light-100 text-gray-600 width-fit-content height-fit-content'>
														{community.type === 2 ? (
															<Icon icon='Lock' size='lg' />
														) : (
															<IcEarth className='h-16px' />
														)}
														<small className='fw-medium'>
															{community.type === 2
																? 'Private'
																: 'Public'}
														</small>
													</span>
												</div>
												<small className='text-body-secondary p-0 fw-medium text-gray-600'>
													@{community.handle}
												</small>
											</div>
										</div>
										{community.description && (
											<small className='text-overflow-clamp-3 fw-normal my-2 text-gray-600 wb-break-all'>
												{community.description}
											</small>
										)}
										<small className='fw-normal text-gray-700'>
											{community.no_of_loops} Groups {community.no_of_videos}{' '}
											Videos
										</small>
									</div>
								</div>
							);
						})}
						{isLoading && state.pageNo > 1 && (
							<div className='d-flex justify-content-center align-items-center mt-3'>
								<Spinner />
							</div>
						)}
					</div>
				)}
			</OffCanvasBody>
		</OffCanvas>
	);
};

export default CommunityCreatedModal;
