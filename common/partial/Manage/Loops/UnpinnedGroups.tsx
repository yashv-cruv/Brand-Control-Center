import React, { useCallback, useRef, useState } from 'react';
import Button from '@components/bootstrap/Button';
import Tooltips from '@components/bootstrap/Tooltips';
import SearchInput from '@components/forms/SearchInput';
import Spinner from '@components/bootstrap/Spinner';
import { formatNumberCompact } from '@common/function/numberFormatter';
import NoSearchFoundIcon from '@assets/images/no-search-found.png';
import { debounce } from '../../../../helpers/helpers';
import { useReorderCardStyles } from './styles';

type TUnPinnedGroupCard = {
	id: string;
	name: string;
	noOfPosts: number;
	noOfViews: number;
	handlePin: (id: string) => void;
	pinLimitReached: boolean;
};

const UnPinnedGroupCard = ({
	id,
	name,
	noOfPosts,
	noOfViews,
	handlePin,
	pinLimitReached,
}: TUnPinnedGroupCard) => {
	const classes = useReorderCardStyles();
	return (
		<div className='d-flex align-items-center border border-radius-12 p-3 mb-2'>
			<div className='flex-grow-1'>
				<p className='fw-medium text-gray-900 mb-2 text-overflow-clamp-1'>{name}</p>
				<p className='mb-0'>
					<span className='fw-medium text-gray-600 me-3'>
						<span className='fw-semibold text-gray-900'>
							{formatNumberCompact(noOfPosts)}
						</span>{' '}
						Posts
					</span>
					<span className='fw-medium text-gray-600'>
						<span className='fw-semibold text-gray-900'>
							{formatNumberCompact(noOfViews)}
						</span>{' '}
						Views
					</span>
				</p>
			</div>
			<Tooltips title='Pin Group' placement='top' className='mb-3'>
				<Button
					className={classes.iconButton}
					color='light'
					isLink
					icon='PushPin1'
					isDisable={pinLimitReached}
					onClick={() => handlePin(id)}
				/>
			</Tooltips>
		</div>
	);
};

const Loader = () => {
	return (
		<div className='text-center py-2'>
			<Spinner isSmall color='primary' />
		</div>
	);
};

const UnpinnedGroupList = ({
	list,
	totalGroups,
	searchInputVal,
	isFetching,
	hasMore,
	handlePin,
	updatePagination,
	pageNo,
	pinLimitReached,
}: {
	list: any[];
	totalGroups: number;
	searchInputVal: string;
	isFetching: boolean;
	hasMore: boolean;
	handlePin: (id: string) => void;
	updatePagination: (updater: (prev: { pageNo: number }) => { pageNo: number }) => void;
	pageNo: number;
	pinLimitReached: boolean;
}) => {
	const observer = useRef<IntersectionObserver | null>(null);
	const lastItemRef = useCallback(
		(node: HTMLDivElement) => {
			if (isFetching) return;
			if (observer.current) observer.current.disconnect();
			observer.current = new IntersectionObserver((entries) => {
				if (entries[0].isIntersecting && hasMore) {
					updatePagination((prev) => ({ ...prev, pageNo: prev.pageNo + 1 }));
				}
			});
			if (node) observer.current.observe(node);
		},
		[isFetching, hasMore, updatePagination],
	);

	if (isFetching && pageNo === 1) {
		return <Loader />;
	}

	if (!isFetching && searchInputVal !== '' && totalGroups === 0) {
		return (
			<div className='w-100 h-100 d-flex flex-column align-items-center justify-content-center gap-3'>
				{/* eslint-disable-next-line @next/next/no-img-element */}
				<img src={NoSearchFoundIcon} alt='no-result-found' />
				<div className='text-center'>
					<p className='mb-2'>No Results Found</p>
					<small className='text-gray-500'>Please try different keywords</small>
				</div>
			</div>
		);
	}

	if (!isFetching && searchInputVal === '' && totalGroups === 0) {
		return (
			<div className='bg-gray-100 w-100 h-100 border-radius-12 d-flex flex-column align-items-center justify-content-center'>
				<p className='fw-medium mb-2'>No unpinned groups left!</p>
				<small className='text-gray-600'>All groups are pinned.</small>
			</div>
		);
	}

	return (
		<>
			{list.map((item) => {
				return (
					<UnPinnedGroupCard
						key={item.id}
						id={item.id}
						name={item.name}
						noOfPosts={item.no_of_posts}
						noOfViews={item.no_of_views}
						handlePin={handlePin}
						pinLimitReached={pinLimitReached}
					/>
				);
			})}
			<div className='pb-2' ref={lastItemRef} />
			{isFetching && pageNo !== 1 && <Loader />}
		</>
	);
};

const UnpinnedGroups = ({
	groups,
	handlePin,
	isFetching,
	setIsFetching,
	hasMore,
	updatePagination,
	totalGroups,
	pageNo,
	pinLimitReached,
	setHasMore,
}: {
	groups: any[];
	handlePin: (id: string) => void;
	isFetching: boolean;
	setIsFetching: (arg: boolean) => void;
	hasMore: boolean;
	updatePagination: any;
	totalGroups: number;
	pageNo: number;
	pinLimitReached: boolean;
	setHasMore: (arg: boolean) => void;
}) => {
	const [searchInputVal, setSearchInputVal] = useState('');

	const debouncedUpdatePagination = useRef(
		debounce((value: string) => {
			setHasMore(true);
			updatePagination({ pageNo: 1, query: value });
		}, 400),
	).current;

	const handleSearch = (val: string) => {
		setIsFetching(true);
		setSearchInputVal(val);
		debouncedUpdatePagination(val);
	};

	return (
		<>
			{/* Title */}
			<p className='fw-medium'>Other Groups {totalGroups ? `(${totalGroups})` : ''}</p>

			{/* Searchbar */}
			{!isFetching && hasMore && searchInputVal === '' && totalGroups === 0 ? (
				''
			) : (
				<SearchInput
					id='search-input-field'
					onChange={handleSearch}
					value={searchInputVal}
					placeholder='Search by name'
				/>
			)}

			{/* List */}
			<div
				className='w-100 overflow-y-auto mt-3'
				style={{
					height:
						!isFetching && hasMore && searchInputVal === '' && totalGroups === 0
							? `calc(100vh - 237px)`
							: `calc(100vh - 287px)`,
				}}>
				<UnpinnedGroupList
					list={groups}
					isFetching={isFetching}
					totalGroups={totalGroups}
					searchInputVal={searchInputVal}
					hasMore={hasMore}
					handlePin={handlePin}
					updatePagination={updatePagination}
					pageNo={pageNo}
					pinLimitReached={pinLimitReached}
				/>
			</div>
		</>
	);
};

export default UnpinnedGroups;
