import React, { useState, useRef, useCallback, useMemo } from 'react';
import { createUseStyles } from 'react-jss';
import { FormikProps } from 'formik';
import classNames from 'classnames';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Avatar from '@components/Avatar';
import { defaultImg, onImageError } from '@common/function/onImageError';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import { COLORS } from '@styles/colors';
import useEventOutside from '@hooks/useEventOutside';
import { debounce } from '../helpers/helpers';
import SearchInput from './forms/SearchInput';
import Spinner from './bootstrap/Spinner';

type TCommunity = {
	id: string;
	name: string;
	dp: string;
	type: number;
	brand?: {
		name: string;
		logo?: string;
	};
};

const useStyles = createUseStyles({
	listItem: {
		'&:hover': {
			backgroundColor: COLORS.gray100,
		},
		'&.is-active': {
			backgroundColor: COLORS.blue700,
			'& .label': {
				color: COLORS.white,
			},
		},
	},
});

const searchDebounce = debounce(({ val, paginationConfig, setPaginationConfig }) => {
	setPaginationConfig({ ...paginationConfig, pageNo: 1, queryString: val });
}, 400);

interface ICommunityDropDown {
	communities: TCommunity[];
	paginationConfig: any;
	setPaginationConfig: (arg: any) => void;
	onSelect?: (item: TCommunity) => void;
	onResetCommunities: () => void;
	isLoading: boolean;
	formik: FormikProps<any>;
}

const CustomDropdown: React.FC<ICommunityDropDown> = ({
	communities,
	paginationConfig,
	setPaginationConfig,
	onSelect,
	onResetCommunities,
	isLoading,
	formik,
}) => {
	const classes = useStyles();

	const [isDropdownOpen, setIsDropdownOpen] = useState(false);
	const [searchQuery, setSearchQuery] = useState<string>('');

	// Ref to detect clicks outside dropdown
	const dropdownRef = useRef(null);
	const inputRef = useRef<HTMLInputElement | null>(null);
	const dropdownListRef = useRef<HTMLDivElement | null>(null);

	// Handle scroll to trigger pagination
	const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

	// Toggle dropdown visibility
	const toggleDropdown = () => {
		setIsDropdownOpen((prev) => !prev);
	};

	const handleCommunitySelect = (item: TCommunity) => {
		onSelect?.(item);
		formik.setFieldValue('community', item);
		setIsDropdownOpen(false);
	};

	// Handle search input change and pass it to the parent
	const handleSearchChange = (value: string) => {
		// Reset communities and pagination when search query changes
		onResetCommunities();
		setSearchQuery(value);
		searchDebounce({ val: value, paginationConfig, setPaginationConfig });
	};

	// Clicking outside to close
	const closeMenu = useCallback(() => {
		if (isDropdownOpen !== null && !!setIsDropdownOpen) {
			setIsDropdownOpen(false);
		}
	}, [isDropdownOpen, setIsDropdownOpen]);
	useEventOutside(dropdownRef, 'mousedown', closeMenu);

	// Filter items based on search
	const filteredItems = useMemo(() => {
		if (!Array.isArray(communities)) return [];
		return communities.filter((item: any) =>
			item?.name?.toLowerCase().includes(searchQuery.toLowerCase()),
		);
	}, [communities, searchQuery]);

	const handleScroll = () => {
		if (debounceTimeout.current) clearTimeout(debounceTimeout.current);

		debounceTimeout.current = setTimeout(() => {
			if (
				dropdownListRef.current &&
				dropdownListRef.current.scrollHeight - dropdownListRef.current.scrollTop <=
					dropdownListRef.current.clientHeight + 5
			) {
				setPaginationConfig((prevConfig: any) => ({
					...prevConfig,
					pageNo: prevConfig.pageNo + 1,
				}));
			}
		}, 300); // Adjust delay if needed
	};

	// TODO: Improvement to this component
	return (
		<div className='position-relative' ref={dropdownRef}>
			<FormGroup
				id='community'
				label='Community Destination'
				isRequired
				className='position-relative'>
				<Input
					type='text'
					name='community'
					className='cursor-default'
					onChange={(e) => formik.handleChange(e)}
					onClick={toggleDropdown}
					value={formik.values.community?.name || ''}
					isValid={formik.isValid}
					isTouched={formik.touched.community as boolean}
					invalidFeedback={formik.errors.community as string}
					placeholder='Select community'
					ref={inputRef}
					readOnly
				/>
				<Icon
					ref={inputRef}
					onClick={toggleDropdown}
					icon='KeyboardArrowDown'
					size='2x'
					className='position-absolute text-gray-600 z-9'
					style={{ right: '5px', top: '30px' }}
				/>
			</FormGroup>
			{isDropdownOpen && (
				<div
					className='position-absolute w-100 start-0 end-0 bg-body border-radius-12 border border-gray-300 shadow-sm z-9'
					style={{ marginTop: '5px', padding: '12px' }}>
					<SearchInput
						id='community-search'
						placeholder='Search Community'
						value={searchQuery}
						onChange={handleSearchChange}
					/>
					<div
						className='overflow-y-scroll'
						ref={dropdownListRef}
						onScroll={handleScroll}
						style={{ padding: '8px 0px', maxHeight: '300px' }}>
						{filteredItems.map((item: TCommunity) => (
							<Button
								className={classNames(
									'd-flex justify-content-between align-items-center outline-none w-100 fw-normal border-0 border-radius-8',
									classes.listItem,
									{ 'is-active': item.id === formik.values.community?.id },
								)}
								key={item.id}
								onClick={() => handleCommunitySelect(item)}>
								{/* Left Section */}
								<div className='d-flex flex-fill align-items-center justify-content-between gap-3'>
									<div className='d-flex align-items-center text-start gap-2'>
										<Avatar
											src={item?.dp || defaultImg('community')}
											size={24}
											placeholder={defaultImg('community')}
											onError={(e) => onImageError(e, 'community')}
										/>
										<span className='label fw-medium text-overflow-clamp-1 wb-break-all'>
											{item.name}
										</span>
									</div>

									{/* Right Section */}
									<div className='d-flex align-items-center bg-light-100 rounded py-1 px-2'>
										<Avatar
											src={item?.brand?.logo || defaultImg('user')}
											size={20}
											placeholder={defaultImg('user')}
											onError={(e) => onImageError(e, 'user')}
										/>
										<span className='ms-2 fs-12px text-nowrap'>
											{item?.brand?.name}
										</span>
									</div>
								</div>
							</Button>
						))}
					</div>
					{communities?.length === 0 && !isLoading && (
						<div
							className='d-flex flex-fill align-items-center justify-content-center text-muted py-3'
							style={{ minHeight: '200px' }}>
							No communities found
						</div>
					)}
					{isLoading && (
						<div className='d-flex justify-content-center align-items-center py-3'>
							<Spinner isSmall color='primary' />
						</div>
					)}
				</div>
			)}
		</div>
	);
};

export default CustomDropdown;
