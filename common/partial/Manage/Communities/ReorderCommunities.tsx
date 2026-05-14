import { FC, useEffect, useRef, useState } from 'react';
import { useFormik } from 'formik';
import { DragDropContext, Draggable, Droppable, OnDragEndResponder } from '@hello-pangea/dnd';
import Card from '@components/bootstrap/Card';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Icon from '@components/icon/Icon';
import { useManageCommunitiesStore } from '@providers/stores/Manage/communities';
import Spinner from '@components/bootstrap/Spinner';
import { changeCommunitiesOrderAPI, getCommunitiesAPI } from '@lib/api/onbordingstep';
import showNotification from '@components/extras/showNotification';
import { assignCommunityPositions } from '@common/function/assignCommunityPositions';
import NoResultsState from '@common/partial/CommonNoResult';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import ReorderCard from './ReorderCard';
import { debounce } from '../../../../helpers/helpers';

interface IReorderComponents {
	isOpenModal: boolean;
	setIsOpenModal: (open: boolean) => void;
	onSuccess: () => void;
}

type TCommunityProps = {
	community_id: string;
	name: string;
	handle: string;
	no_of_loops: number;
	no_of_members: number;
	no_of_videos: number;
	dp: string;
	dp_s: string;
	position: number;
};

const ReorderComponents: FC<IReorderComponents> = ({ isOpenModal, setIsOpenModal, onSuccess }) => {
	const { communities, pinCommunities, setPinCommunities }: any = useManageCommunitiesStore();
	const { track } = useRudderEvents();

	const [unPinCommunities, setUnPinCommunities] = useState<TCommunityProps[]>([]);
	const [communitiesModal, setCommunitiesModal] = useState<any>([]);
	const [isReordering, setIsReordering] = useState(false);
	const [isReordered, setIsReordered] = useState(false);

	const handleOnPinAdd = (item: TCommunityProps) => {
		const addItem = [...pinCommunities, item];
		const modifiedList = addItem.map((cmty: TCommunityProps, index: number) => ({
			...cmty,
			position: index,
		}));
		setPinCommunities(modifiedList);
		setUnPinCommunities((prev: TCommunityProps[]) =>
			prev.filter((cmty: TCommunityProps) => cmty.community_id !== item.community_id),
		);
		setIsReordered(true);
	};

	const handleOnPinRemove = (item: TCommunityProps) => {
		const removeCommunity = pinCommunities.filter(
			(com: TCommunityProps) => com.community_id !== item.community_id,
		);
		const modifiedList = removeCommunity.map((cmty: TCommunityProps, index: number) => ({
			...cmty,
			position: index,
		}));
		setUnPinCommunities((prev: any) => [...prev, { ...item, position: null }]);
		setPinCommunities(modifiedList);
		setIsReordered(true);
	};

	//* Reorder communities list api call on save changes button
	const handleOnSaveChanges = async () => {
		const payload = {
			communities: pinCommunities.map(({ community_id }: TCommunityProps, index: number) => ({
				community_id,
				position: index + 1,
			})),
		};
		const reorderCommunity = pinCommunities.map(
			({ community_id, name }: TCommunityProps, index: number) => ({
				community_id,
				position: index + 1,
				community_name: name,
			}),
		);
		setIsReordering(true);
		changeCommunitiesOrderAPI(payload)
			.then((data: any) => {
				if (data.code === 200) {
					onSuccess();
					showNotification('Success!', data.message);
					setIsOpenModal(false);
					track('ReorderCommunitySaved', {
						reorderCommunity,
					});
				}
			})
			.catch((error: any) => {
				console.error('CHANGE COMMINITIES ORDER ERROR:: ', error);
			})
			.finally(() => setIsReordering(false));
	};

	//* DRAGGABLE SECTION FUNCTIONALITY
	const onDragEnd: OnDragEndResponder = ({ source, destination }) => {
		if (!destination) return;
		const copiedCards = [...pinCommunities];
		const [draggedCard] = copiedCards.splice(source.index, 1);
		copiedCards.splice(destination.index, 0, draggedCard);
		setPinCommunities(copiedCards.map((card, index) => ({ ...card, position: index })));
		setIsReordered(true);
	};

	//* Search Functionality
	const formik = useFormik({
		initialValues: {
			searchInput: '',
		},
		onSubmit: async () => null,
	});

	const filterCommunitiesBySearch = (searchValue: string) => {
		return Object.values(unPinCommunities).filter(
			({ name, handle }: any) =>
				name.toLowerCase().includes(searchValue) ||
				handle.toLowerCase().includes(searchValue),
		);
	};

	const [searchInputVal, setSearchInputVal] = useState('');

	// set debounce for search
	const debouncedUpdatePagination = useRef(
		debounce((value: string) => {
			setSearchInputVal(value);
		}, 400),
	).current;

	const handleSearch = (_e: any) => {
		formik.handleChange(_e);
		const searchValue = _e.target.value.toLowerCase();

		// Check if community_id of itemOne exists in arrayTwo
		const mismatch = communities.filter((itemOne: TCommunityProps) => {
			return !pinCommunities.some(
				(itemTwo: TCommunityProps) => itemTwo?.community_id === itemOne?.community_id,
			);
		});

		if (searchValue === '') {
			setUnPinCommunities(mismatch);
			setSearchInputVal('');
		} else {
			const searchCommunity = filterCommunitiesBySearch(searchValue);
			setUnPinCommunities(searchCommunity);
			debouncedUpdatePagination(searchValue);
		}
	};

	//* Initially data filter and set into states on Modal Open and get commnities
	useEffect(() => {
		setPinCommunities(
			communitiesModal?.filter((com: TCommunityProps) => com?.position !== null),
		);
		setUnPinCommunities(
			communitiesModal?.filter((com: TCommunityProps) => com?.position === null),
		);
		setIsReordered(false);
	}, [communitiesModal, isOpenModal, setPinCommunities]);

	const droppableAreaHeightDynamic =
		pinCommunities?.length > 5 ? `${pinCommunities.length * 92}px` : '100%';

	const [page, setPage] = useState(1);
	const [loadMorePage, setLoadMorePage] = useState(false);
	const containerRef = useRef<HTMLDivElement>(null);
	const [numberOfData, setNumberOfData] = useState(0);
	const [IsLoading, setIsLoading] = useState(false);

	const getCommunities = (pageNo?: number, search?: string) => {
		if (pageNo) setLoadMorePage(true);
		if (pageNo === 1 && search === '') setIsLoading(true);
		const payload = { page_no: pageNo, limit: 40, ...(search && { query_string: search }) };
		getCommunitiesAPI(payload)
			.then((data: any) => {
				if (data.code === 200) {
					const modifiedList: any = assignCommunityPositions(data.data.communities);
					setNumberOfData(data.data.no_of_data);
					if (searchInputVal === '') {
						setCommunitiesModal((prevCommunities: any) => [
							...prevCommunities,
							...modifiedList,
						]);
					} else {
						setCommunitiesModal(modifiedList);
					}
				}
			})
			.catch(() => '')
			.finally(() => {
				setLoadMorePage(false);
				setIsLoading(false);
			});
	};

	useEffect(() => {
		if (isOpenModal) getCommunities(page, '');
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isOpenModal, page]);

	useEffect(() => {
		if (searchInputVal.length >= 3) {
			getCommunities(1, searchInputVal);
			setPage(1);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [searchInputVal]);

	useEffect(() => {
		setCommunitiesModal([]);
		setPinCommunities([]);
		setUnPinCommunities([]);
		setPage(1);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isOpenModal]);

	useEffect(() => {
		const handleScroll = () => {
			if (containerRef.current && numberOfData !== 0) {
				const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
				if (scrollTop + clientHeight >= scrollHeight - 1 && !loadMorePage) {
					setPage((prevPage) => prevPage + 1);
				}
			}
		};

		const refCurrent = containerRef.current;
		if (refCurrent) {
			refCurrent.addEventListener('scroll', handleScroll);
		}

		return () => {
			if (refCurrent) {
				refCurrent.removeEventListener('scroll', handleScroll);
			}
		};
	}, [loadMorePage, numberOfData]);

	return (
		<Modal
			isOpen={isOpenModal}
			setIsOpen={setIsOpenModal}
			isCentered
			isScrollable
			isAnimation={false}
			isStaticBackdrop={isReordering}
			size='xl'
			titleId='reorder-communities'>
			<ModalHeader setIsOpen={setIsOpenModal}>
				<ModalTitle id='tour-title' className='h4 fw-semibold'>
					Reorder Communities
				</ModalTitle>
			</ModalHeader>
			{IsLoading ? (
				<ModalBody className='reorder-communities'>
					<div
						className='d-flex align-items-center justify-content-center'
						style={{
							height: 'calc(100vh - 190px)',
						}}>
						<Spinner color='primary' />
					</div>
				</ModalBody>
			) : (
				<ModalBody className='reorder-communities'>
					<div className='row'>
						<div className='left col-md-6 border-end'>
							<div className='row'>
								<div className='col-12'>
									<p className='fw-semibold'>
										Pinned Communities{' '}
										{pinCommunities?.length > 0 &&
											`(${pinCommunities?.length})`}
									</p>
								</div>
								<div className='col-12 left-scrollable'>
									{pinCommunities.length === 0 && (
										<Card
											className='h-100 justify-content-center align-items-center bg-l25-light rounded-1 m-0'
											shadow='none'>
											<Icon
												icon='PushPin1'
												size='3x'
												className='mb-3 text-gray-500'
											/>
											<h5>There are no pinned communities!</h5>
											<p className='text-muted text-center'>
												Pinned communities will stay on top and can be
												reordered.
											</p>
										</Card>
									)}

									{pinCommunities.length > 0 && (
										<DragDropContext onDragEnd={onDragEnd}>
											<Droppable droppableId='droppable' type='CARD'>
												{({
													innerRef,
													droppableProps,
													placeholder,
												}: any) => (
													<div
														ref={innerRef}
														// eslint-disable-next-line react/jsx-props-no-spreading
														{...droppableProps}
														style={{
															height: droppableAreaHeightDynamic,
														}}>
														<ul className='list-unstyled p-0'>
															{pinCommunities.map(
																(community: TCommunityProps) => (
																	<Draggable
																		key={community.community_id}
																		draggableId={
																			community.community_id
																		}
																		index={community.position}>
																		{(
																			provided: any,
																			snapshot: any,
																		) => (
																			<ReorderCard
																				isPinned
																				isDragging={
																					snapshot.isDragging
																				}
																				key={
																					community.community_id
																				}
																				community={
																					community
																				}
																				onPinRemove={
																					handleOnPinRemove
																				}
																				dndProps={provided}
																			/>
																		)}
																	</Draggable>
																),
															)}
														</ul>
														{placeholder}
													</div>
												)}
											</Droppable>
										</DragDropContext>
									)}
								</div>
							</div>
						</div>

						<div className='right col-md-6'>
							<div className='row'>
								<div className='col-12'>
									<p className='fw-semibold'>
										Other Communities{' '}
										{unPinCommunities?.length > 0 &&
											`(${unPinCommunities.length})`}
									</p>
								</div>
								<div className='col-12'>
									{pinCommunities.length !== communities.length && (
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
													placeholder='Search by name or handle'
													aria-label='.form-control-lg example'
													ariaDescribedby='addon1'
													onChange={handleSearch}
													value={formik.values.searchInput}
												/>
											</InputGroup>
										</FormGroup>
									)}
								</div>
								<div className='col-12 right-scrollable' ref={containerRef}>
									{unPinCommunities.length === 0 &&
										formik.values.searchInput === '' && (
											<Card
												className='h-100 justify-content-center align-items-center m-0 mt-2 bg-l25-light rounded-1'
												shadow='none'>
												<h5>No unpinned communities left!</h5>
												<p className='text-muted'>
													All communities are pinned.
												</p>
											</Card>
										)}

									{unPinCommunities.length === 0 &&
										formik.values.searchInput !== '' && (
											<Card
												className='h-100 justify-content-center align-items-center m-0'
												shadow='none'>
												<NoResultsState />
											</Card>
										)}

									{unPinCommunities.length > 0 && (
										<ul className='list-unstyled p-0'>
											{unPinCommunities.map((cmty: any) => (
												<ReorderCard
													key={cmty.community_id}
													community={cmty}
													onPinAdd={handleOnPinAdd}
												/>
											))}
										</ul>
									)}
									{loadMorePage && numberOfData > 0 && (
										<p>Loading more communities...</p>
									)}
								</div>
							</div>
						</div>
					</div>
				</ModalBody>
			)}
			<ModalFooter>
				<Button
					color='primary'
					isLink
					onClick={() => {
						setIsOpenModal(false);
						track('ReorderComunitiesCancelled', {});
					}}
					isDisable={isReordering}>
					Cancel
				</Button>
				<Button
					color='primary'
					onClick={handleOnSaveChanges}
					isDisable={!isReordered || isReordering}>
					Save Changes
					{isReordering && <Spinner className='ms-2' isSmall />}
				</Button>
			</ModalFooter>
		</Modal>
	);
};

export default ReorderComponents;
