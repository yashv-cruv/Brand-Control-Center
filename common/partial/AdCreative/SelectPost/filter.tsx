// card.tsx
import { FC, useEffect, useRef, useState } from 'react';
import { debounce } from 'lodash';
import classNames from 'classnames';
import { defaultImg, onImageError } from '@common/function/onImageError';
import Avatar from '@components/Avatar';
import Button from '@components/bootstrap/Button';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Icon from '@components/icon/Icon';

// Define the PostCard component with the props
interface IFilterPost {
	communityList: any;
	loopList: any;
	onSelectedCommunity: (ids: string) => void;
	onSelectedLoops: (ids: string) => void;
	onSearchQueryChange: (query: string) => void;
	onSetClear: () => void;
	isFetchingCommunity: boolean;
	hasMoreCommunity: boolean;
	onSetPageCommunity: (page: number) => void;
	communityLength: any[];
	loopsLength: any[];
}

const FilterPost: FC<IFilterPost> = ({
	communityList,
	loopList,
	onSelectedCommunity,
	onSelectedLoops,
	onSearchQueryChange,
	onSetClear,
	isFetchingCommunity,
	hasMoreCommunity,
	onSetPageCommunity,
	communityLength,
	loopsLength,
}) => {
	type TTabs = 'Community' | 'Groups';

	interface ITabs {
		[key: string]: TTabs;
	}

	const TABS: ITabs = {
		TAB1: 'Community',
		TAB2: 'Groups',
	};

	const [activeTab, setActiveTab] = useState(TABS.TAB1);
	const [searchQuery, setSearchQuery] = useState('');
	const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
	const [lastDebouncedQuery, setLastDebouncedQuery] = useState('');

	// Debounce the search query update
	const handleSearchChange = debounce((value) => {
		setDebouncedSearchQuery(value);
	}, 500); // Adjust the delay as needed

	useEffect(() => {
		// Trigger debounced search change when searchQuery changes
		handleSearchChange(searchQuery);
		// Cleanup debounce when component unmounts
		return () => handleSearchChange.cancel();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [searchQuery]);

	useEffect(() => {
		if (debouncedSearchQuery !== lastDebouncedQuery) {
			onSearchQueryChange(debouncedSearchQuery);
			setLastDebouncedQuery(debouncedSearchQuery); // Update last debounced query
		}
	}, [debouncedSearchQuery, lastDebouncedQuery, onSearchQueryChange]);

	const scrollRefCommunity = useRef<HTMLDivElement | null>(null);

	const handleScrollCommunity = () => {
		if (!scrollRefCommunity.current) return;
		const { scrollTop, scrollHeight, clientHeight } = scrollRefCommunity.current;
		// Check if scrolled to the bottom and not already fetching
		if (
			scrollTop + clientHeight >= scrollHeight - 50 &&
			!isFetchingCommunity &&
			hasMoreCommunity
		) {
			// @ts-ignore
			onSetPageCommunity((prevPage) => prevPage + 1);
		}
	};

	useEffect(() => {
		// Attach scroll event listener on component mount
		const currentRef = scrollRefCommunity.current;
		if (currentRef) {
			currentRef.addEventListener('scroll', handleScrollCommunity);
		}
		return () => {
			// Cleanup scroll event listener on component unmount
			if (currentRef) {
				currentRef.removeEventListener('scroll', handleScrollCommunity);
			}
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isFetchingCommunity]);

	return (
		<>
			<div className='filter-box-header border-bottom'>
				<span className='small text-gray-800 fs-12px'>Filters</span>
				<Button
					isLink
					className='text-gray-800 p-0 fs-12px'
					onClick={() => {
						onSetClear();
						setSearchQuery('');
						setActiveTab(TABS.TAB1);
					}}>
					Clear
				</Button>
			</div>
			<div className='filter-box-body'>
				<div className='filter-box-left bg-light-100' style={{ width: '200px' }}>
					<Button
						isLink
						className={classNames('w-100 text-start small fw-medium', {
							active: activeTab === TABS.TAB1,
						})}
						onClick={() => setActiveTab(TABS.TAB1)}>
						{TABS.TAB1} {communityLength?.length > 0 && `(${communityLength.length})`}
					</Button>
					<Button
						isDisable={!loopList.length}
						isLink
						className={classNames('w-100 text-start small fw-medium', {
							active: activeTab === TABS.TAB2,
						})}
						onClick={() => setActiveTab(TABS.TAB2)}>
						{TABS.TAB2} {loopsLength?.length > 0 && `(${loopsLength.length})`}
					</Button>
				</div>
				{activeTab === TABS.TAB1 && (
					<div className='filter-box-right' ref={scrollRefCommunity}>
						<InputGroup className='mb-3 position-sticky top-0 bg-white padding-top-12 z-9'>
							<InputGroupText className='py-0'>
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
								value={searchQuery}
								onChange={(e: any) => setSearchQuery(e.target.value)}
							/>
						</InputGroup>
						{communityList.map((item: any) => (
							<div className='new-checkbox community' key={item.communityId}>
								<input
									type='checkbox'
									id={item.communityId}
									checked={item.checked}
									onChange={() => onSelectedCommunity(item.communityId)}
								/>
								<label
									htmlFor={item.communityId}
									className='text-gray-800 fw-medium'>
									<Avatar
										className='me-2'
										src={item.dp || defaultImg('community')}
										size={28}
										placeholder={defaultImg('community')}
										onError={(e) => onImageError(e, 'user')}
									/>
									{item.name}
								</label>
							</div>
						))}
					</div>
				)}
				{activeTab === TABS.TAB2 && (
					<div className='filter-box-right padding-top-12'>
						{loopList?.map((item: any) => (
							<div className='new-checkbox loop' key={item.loopId}>
								<input
									type='checkbox'
									id={item.loopId}
									checked={item.checked}
									onChange={() => onSelectedLoops(item.loopId)}
								/>
								<label htmlFor={item.loopId} className='text-gray-800 fw-medium'>
									{item.name}
								</label>
							</div>
						))}
					</div>
				)}
			</div>
		</>
	);
};

export default FilterPost;
