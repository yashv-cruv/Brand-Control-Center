import React, { useState, useRef, useEffect } from 'react';
import classNames from 'classnames';
import { createUseStyles } from 'react-jss';
import { generatePath } from '@hooks/useBrandRouter';
import Icon from '@components/icon/Icon';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import { Item } from '@common/partial/SocialImport/type';
import Tooltips from '@components/bootstrap/Tooltips';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import YouTube from '@assets/icons/youtube.svg';
import TikTok from '@assets/icons/tiktok.svg';
import Instagram from '@assets/icons/instagram.svg';
import Avatar from '@components/Avatar';
import { defaultImg, onImageError } from '@common/function/onImageError';
import { getCheckedValues } from '@common/partial/SocialImport/functions';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import Alert from '@components/bootstrap/Alert';
import NoResultsState from '../CommonNoResult';
import { consumerBrandMenu, dashboardPagesMenu } from '../../../menu';

const useStyles = createUseStyles({
	alertButton: {
		'& .btn-close': {
			padding: '10px',
		},
	},
});

interface ICheckboxTree {
	initialItems?: Item[];
	kind?: string;
	OnSetItems?: (data: any) => void;
	onClickAddBrandMedia?: () => void;
	onClickAddSocialMedia?: () => void;
	isSocialLoading?: boolean;
	isTitleHeader?: boolean;
	isSelectAll?: boolean;
	isAlert?: boolean;
	isSearch?: boolean;
	isAddNewSocialHandle?: boolean;
	isEmptyView?: boolean;
	gridItemClassname?: string;
	removeCheked?: boolean;
	isLastItemDisable?: boolean; // for edit scheduler
	isRemoveLastHandle?: boolean; // for create scheduler
}

const CheckboxTree: React.FC<ICheckboxTree> = ({
	initialItems,
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	kind,
	OnSetItems,
	onClickAddBrandMedia,
	onClickAddSocialMedia,
	isSocialLoading,
	isTitleHeader = true,
	isSelectAll = true,
	isAlert = true,
	isSearch = true,
	isAddNewSocialHandle = true,
	isEmptyView = true,
	gridItemClassname = 'col-3',
	removeCheked = false,
	isLastItemDisable = false,
	isRemoveLastHandle,
}) => {
	const classes = useStyles();
	const [items, setItems] = useState<Item[]>(initialItems || []);
	const [expandedIndex, setExpandedIndex] = useState<any>(null);
	const [searchTerm, setSearchTerm] = useState<string>('');

	const parentRefs = useRef<Record<string, HTMLInputElement | null>>({});
	const selectAllRef = useRef<HTMLInputElement | null>(null);

	useEffect(() => {
		if (initialItems || isRemoveLastHandle) setItems(initialItems ?? []);
	}, [initialItems, isRemoveLastHandle]);

	useEffect(() => {
		if (!initialItems) return;

		const normalizedItems = initialItems.map((item) => {
			const total = item.children?.length || 0;
			const checkedCount = item.children?.filter((c) => c.checked).length || 0;

			return {
				...item,
				checked: total > 0 && checkedCount === total,
				mixed: checkedCount > 0 && checkedCount < total,
			};
		});

		setItems(normalizedItems);
	}, [initialItems]);

	useEffect(() => {
		if (!removeCheked) return;

		setItems((prevItems) =>
			prevItems.map((item) => {
				const updatedChildren =
					item.children?.map((child) => ({
						...child,
						// keep checked if not editable
						checked: child.editable ? false : child.checked,
					})) ?? [];

				const checkedEditableChildren = updatedChildren.filter(
					(child) => child.editable && child.checked,
				).length;

				return {
					...item,
					checked: false, // parent never forced checked
					mixed: checkedEditableChildren > 0,
					children: updatedChildren,
				};
			}),
		);
	}, [removeCheked]);

	const checkedValues = getCheckedValues(items);

	useEffect(() => {
		if (items) {
			if (OnSetItems) OnSetItems(items);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [items]);

	useEffect(() => {
		// Run when the component mounts or when `items` changes
		const updatedItems = items.map((item) => {
			// Check if there are children
			if (!item.children || item.children.length === 0) {
				return {
					...item,
					checked: false, // If no children, don't select the parent
					mixed: false,
				};
			}

			// Check if all children are checked
			const allChildrenChecked = item.children.every((child) => child.checked);
			const mixed = !allChildrenChecked && item.children.some((child) => child.checked);

			return {
				...item,
				checked: allChildrenChecked,
				mixed,
			};
		});

		// Set updated items with correct parent `checked` and `mixed` values
		setItems(updatedItems);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	// const shouldRenderConsumerList =
	// 	kind === 'consumerBrand' || (kind === 'allBrands' && isVisible);

	const filteredItems = items.filter((item) => {
		if (!searchTerm) {
			return true; // Return all items if search term is empty
		}

		const matchesLabel = item.label?.toLowerCase().includes(searchTerm.toLowerCase());
		const matchesChildren = item.children?.some((child) =>
			child.label.toLowerCase().includes(searchTerm.toLowerCase()),
		);

		return matchesLabel || matchesChildren;
	});

	const handleSelectAllChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const isChecked = e.target.checked;
		const updatedItems = items.map((item) => {
			const updatedChildren = item.children?.map((child) => {
				if (!child.editable) return child;

				return {
					...child,
					checked: isChecked,
				};
			});

			const total = updatedChildren?.length || 0;
			const checkedCount = updatedChildren?.filter((c) => c.checked).length || 0;

			return {
				...item,
				checked: total > 0 && checkedCount === total,
				mixed: checkedCount > 0 && checkedCount < total,
				children: updatedChildren,
			};
		});
		setItems(updatedItems);
	};

	const handleParentChange = (value: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
		const isChecked = e.target.checked;
		const newItems = items.map((item) => {
			if (item.value === value) {
				const updatedChildren = item.children?.map((child) => {
					if (!child.editable) return child; // don't touch non editable
					return { ...child, checked: isChecked };
				});

				const allChildrenChecked =
					updatedChildren?.every((child) => child.checked) || false;

				const someChildrenChecked =
					updatedChildren?.some((child) => child.checked) || false;

				return {
					...item,
					checked: allChildrenChecked,
					mixed: !allChildrenChecked && someChildrenChecked,
					children: updatedChildren,
				};
			}
			return item;
		});
		setItems(newItems);
	};

	// const handleSelectAllChange = (e: React.ChangeEvent<HTMLInputElement>) => {
	// 	const isChecked = e.target.checked;
	// 	const newItems = items.map((item) => ({
	// 		...item,
	// 		checked: isChecked,
	// 		mixed: false,
	// 		children: item.children?.map((child) => ({
	// 			...child,
	// 			checked: isChecked,
	// 		})),
	// 	}));
	// 	setItems(newItems);
	// };

	// const handleParentChange = (value: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
	// 	const isChecked = e.target.checked;
	// 	const newItems = items.map((item) => {
	// 		if (item.value === value) {
	// 			return {
	// 				...item,
	// 				checked: isChecked,
	// 				mixed: false,
	// 				children: item.children?.map((child) => ({
	// 					...child,
	// 					checked: isChecked,
	// 				})),
	// 			};
	// 		}
	// 		return item;
	// 	});
	// 	setItems(newItems);
	// };

	const handleChildChange =
		(parentValue: string, childValue: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
			const isChecked = e.target.checked;
			const newItems = items.map((item) => {
				if (item.value === parentValue) {
					const updatedChildren = item.children?.map((child) => {
						if (child.value === childValue) {
							return { ...child, checked: isChecked };
						}
						return child;
					});
					const allChildrenChecked =
						updatedChildren?.every((child) => child.checked) || false;
					const someChildrenChecked =
						updatedChildren?.some((child) => child.checked) || false;
					return {
						...item,
						checked: allChildrenChecked,
						mixed: !allChildrenChecked && someChildrenChecked,
						children: updatedChildren,
					};
				}
				return item;
			});
			setItems(newItems);
		};

	const handleAccordionToggle = (index: any) => () => {
		setExpandedIndex((prevIndex: any) => (prevIndex === index ? null : index));
	};

	// useEffect(() => {
	// 	Object.keys(parentRefs.current)?.forEach((key) => {
	// 		// @ts-ignore
	// 		const ref = parentRefs.current[key];
	// 		const index = items.findIndex((item) => item.value === key);
	// 		if (ref && index !== -1) {
	// 			const hasCheckedChild = items[index]?.children?.some((child) => child.checked);
	// 			const hasUncheckedChild = items[index]?.children?.some((child) => !child.checked);
	// 			ref.indeterminate = hasCheckedChild && hasUncheckedChild;
	// 		}
	// 	});

	// 	if (selectAllRef.current) {
	// 		const allItemsChecked = items.every(
	// 			(item) =>
	// 				item.checked ||
	// 				(item.children && item.children.every((child) => child.checked)),
	// 		);
	// 		const someItemsChecked = items.some(
	// 			(item) =>
	// 				item.checked || (item.children && item.children.some((child) => child.checked)),
	// 		);
	// 		selectAllRef.current.indeterminate = someItemsChecked && !allItemsChecked;
	// 	}
	// 	// eslint-disable-next-line react-hooks/exhaustive-deps
	// }, [items]);

	useEffect(() => {
		if (!selectAllRef.current) return;

		const allChildren = items.flatMap((item) => item.children ?? []);

		const total = allChildren.length;
		const checkedCount = allChildren.filter((child) => child.checked).length;

		const isAllChecked = total > 0 && checkedCount === total;
		const isIndeterminate = checkedCount > 0 && checkedCount < total;

		selectAllRef.current.checked = isAllChecked;
		selectAllRef.current.indeterminate = isIndeterminate;
	}, [items]);

	useEffect(() => {
		Object.keys(parentRefs.current).forEach((key) => {
			const ref = parentRefs.current[key];
			const item = items.find((i) => i.value === key);

			if (ref && item?.children) {
				const total = item.children.length;
				const checkedCount = item.children.filter((c) => c.checked).length;

				ref.indeterminate = checkedCount > 0 && checkedCount < total;
			}
		});
	}, [items]);

	const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setSearchTerm(e.target.value);
	};

	const renderCheckbox = (item: Item) => {
		const selectedChildrenCount = item.children?.filter((child) => child.checked).length || 0;

		// const isParentDisabled = item.children?.some((child) => child.checked && !child.editable);
		const isParentDisabled = false;

		return (
			<div
				key={item.handle}
				className={`accordion-checkbox ${expandedIndex === item.handle ? 'active' : ''}`}>
				<div
					className={`accordion-checkbox border border-radius-12 mb-4 ${
						expandedIndex === item.handle ? 'border-primary' : ''
					}`}>
					<div className='accordion-checkbox-header align-items-center d-flex justify-content-between cursor-pointer p-3'>
						<div className='align-items-center d-flex w-100'>
							<div
								className={classNames('position-relative w-16px h-16px', {
									'opacity-50': isLastItemDisable,
								})}
								style={{
									pointerEvents: isLastItemDisable ? 'none' : 'auto',
								}}>
								<input
									type='checkbox'
									id={`checkbox-${item.value}`}
									checked={item.checked}
									disabled={isParentDisabled || isReadOnlyField('import')}
									ref={(el) => {
										if (el) parentRefs.current[item.value] = el;
									}}
									// onChange={handleParentChange(item.value)}
									// onClick={() => handleAccordionToggle(item.handle)}
									onChange={(e) => {
										handleParentChange(item.value)(e);

										// open when checked, close when unchecked
										// setExpandedIndex(e.target.checked ? item.handle : null);
									}}
									onClick={(e) => e.stopPropagation()}
									className='me-3 custom-checkbox-input'
								/>
								<label
									className='custom-checkbox-label'
									htmlFor={`checkbox-${item.value}`}
								/>
							</div>
							<div
								role='button'
								tabIndex={0}
								onClick={handleAccordionToggle(item.handle)}
								onKeyDown={(e) => {
									if (e.key === 'Enter' || e.key === ' ') {
										e.preventDefault();
										handleAccordionToggle(item.handle)();
									}
								}}
								className='align-items-center d-flex justify-content-between w-100'>
								<div className='align-items-center d-flex ms-3'>
									<Avatar
										className='me-3'
										src={item.logo ?? defaultImg('user')}
										size={32}
										placeholder={defaultImg('user')}
										onError={(e) => onImageError(e, 'user')}
									/>
									<div className='fw-medium'>
										{item.label}
										{item.handle && (
											<span className='d-block small text-gray-600 fw-normal'>
												@{item.handle}
											</span>
										)}
									</div>
								</div>
								<div className='d-flex'>
									{item.children && (
										<span className='text-gray-600 small bg-gray-100 me-3 padding-bottom-4 padding-top-4 px-3 border-radius-8 fw-medium'>
											{selectedChildrenCount} selected
										</span>
									)}

									<div className='bg-gray-100 border-radius-8'>
										<Icon
											icon={
												expandedIndex === item.handle
													? 'KeyboardArrowUp'
													: 'KeyboardArrowDown'
											}
											size='2x'
										/>
									</div>
								</div>
							</div>
						</div>
					</div>

					{expandedIndex === item.handle && item.children && (
						<>
							<div className='accordion-checkbox-body border-top p-3 row m-0 ps-5'>
								{item.children.map((child) => {
									return (
										<div
											key={child.value}
											className={classNames(
												'mb-3 d-flex align-items-center',
												gridItemClassname,
											)}>
											<input
												type='checkbox'
												checked={child.checked}
												disabled={
													(isLastItemDisable &&
														child.checked &&
														selectedChildrenCount === 1) ||
													(child.checked && !child.editable) ||
													isReadOnlyField('import')
												}
												onChange={handleChildChange(
													item.value,
													child.value,
												)}
												className='me-3'
											/>
											{/* eslint-disable-next-line @next/next/no-img-element */}
											<img
												src={
													// eslint-disable-next-line no-nested-ternary
													child?.platform === 'youtube'
														? YouTube
														: child?.platform === 'instagram'
															? Instagram
															: TikTok
												}
												alt={child.label}
												width={24}
												height={24}
												className='me-3 object-fit-contain'
											/>
											<Tooltips
												className={
													child.checked && !child.editable
														? 'mb-3'
														: 'd-none'
												}
												placement='top'
												title={
													child.checked && !child.editable
														? 'This handle has been already submitted'
														: ''
												}>
												<span className='fw-medium text-gray-800 text-truncate'>
													@{child.label}
												</span>
											</Tooltips>
											{child && child?.error && (
												<Tooltips
													className='mb-3'
													placement='top'
													title='Unable to fetch videos from this handle'>
													<Icon
														icon='info'
														color='danger'
														className='fs-4 ms-2'
													/>
												</Tooltips>
											)}
										</div>
									);
								})}
							</div>
							{item.kind === 'my brand' && isAddNewSocialHandle && (
								<div className='ps-5  pb-3'>
									<Button
										className='w-auto'
										onClick={onClickAddSocialMedia}
										color='primary'
										icon='Add'
										isLink
										isDisable={
											!hasPermission(
												'brand_profile',
												['create', 'edit'],
												true,
											) || isSocialLoading
										}>
										Add New Social Handle{' '}
										{isSocialLoading && <Spinner isSmall />}
									</Button>
								</div>
							)}
						</>
					)}
				</div>
			</div>
		);
	};

	const myBrands = filteredItems.filter((item) => item.kind === 'my brand');
	const consumerBrands = filteredItems.filter((item) => item.kind === 'consumer brand');

	const hasBrands = myBrands?.length !== 0 || consumerBrands?.length !== 0;
	const isSearchActiveWithoutBrands =
		(myBrands?.length === 0 || consumerBrands?.length === 0) && searchTerm !== '';

	// Placeholder view for when there are no consumer brands
	if (
		myBrands?.length === 0 &&
		consumerBrands?.length === 0 &&
		searchTerm === '' &&
		isEmptyView
	) {
		return (
			<div className='h-100 d-flex align-items-center justify-content-center flex-column bg-gray-100 border-radius-12'>
				<p className='fw-medium mb-1'>No consumer brand found.</p>
				<p className='small text-gray-600'>All brands will be displayed here.</p>
				<Button
					icon='Add'
					color='success'
					isLight
					isDisable={!hasPermission('brand_partners', 'create')}
					tag='a'
					to={generatePath(consumerBrandMenu.consumerBrand.path, {
						modal: 'add-consumer',
					})}>
					Add Brand to Earn
				</Button>
			</div>
		);
	}

	return (
		<div className='checkbox-tree-wrap'>
			<div className='d-flex align-items-center justify-content-between'>
				{isSelectAll && (
					<div className='select-all col-auto position-relative'>
						{(myBrands.length > 0 || consumerBrands.length > 0) && (
							<div className='accordion-checkbox align-items-center d-flex'>
								<input
									id='checkbox-select-all'
									type='checkbox'
									ref={selectAllRef}
									onChange={handleSelectAllChange}
									className='text-gray-900 custom-checkbox-input'
									disabled={isReadOnlyField('import')}
								/>
								<label
									className='custom-checkbox-label'
									htmlFor='checkbox-select-all'>
									Select All
								</label>
							</div>
						)}
					</div>
				)}

				{(hasBrands || isSearchActiveWithoutBrands) && isSearch && (
					<div className='col-4'>
						<InputGroup>
							<InputGroupText id='addon1' className='py-1 px-2'>
								<Icon icon='Search' className='text-body-tertiary fs-3' size='lg' />
							</InputGroupText>
							<Input
								type='search'
								placeholder='Search for brand'
								value={searchTerm}
								onChange={handleSearchChange}
							/>
						</InputGroup>
					</div>
				)}
			</div>

			{!checkedValues.length &&
				(myBrands.length > 0 || consumerBrands.length > 0) &&
				isAlert && (
					<Alert
						className={classNames(
							'mt-4 border-radius-8 small bg-l10-warning gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 py-2',
							classes.alertButton,
						)}
						isDismissible>
						<Icon icon='Info' color='warning' className='flex-shrink-0 fs-4' />
						Select new social handles to import.
					</Alert>
				)}

			{myBrands.length > 0 && (
				<div className='consumer-brand-section'>
					<div className='d-flex align-items-center justify-content-between my-4'>
						<h5 className='text-gray-800 mb-0 fs-6'>My Brand </h5>
						<Button
							isLink
							tag='a'
							to={generatePath(dashboardPagesMenu.settings.subMenu.profile.path)}
							className='fw-light'
							color='primary'
							isDisable={!hasPermission('brand_profile', ['create', 'edit'], true)}>
							Manage handles
						</Button>
						{/* <Link href='/settings/profile' className='text-decoration-none'>
							Manage handles
						</Link> */}
					</div>
					{myBrands.map((item) => renderCheckbox(item))}
				</div>
			)}

			{consumerBrands.length > 0 && (
				<div className='consumer-brand-section'>
					{isTitleHeader && (
						<div className='d-flex justify-content-between align-items-center my-4'>
							<h5 className='text-gray-800 mb-0 fs-6'>
								Consumer Brands ({consumerBrands.length})
							</h5>
							<div>
								<Button
									// isLink
									// tag='a'
									// to='/settings/profile'
									onClick={onClickAddBrandMedia}
									color='primary'
									icon='Add'
									isLink
									isDisable={
										!hasPermission('brand_profile', ['create', 'edit'], true)
									}>
									Add Brand Partner
								</Button>
								{/* <Link href='/settings/profile' className='text-decoration-none'>
									Manage handles
								</Link> */}
								{/* {kind === 'allBrands' && (
									<Button
										onClick={handleConsumerList}
										className='border-0 outline-none pe-0 py-0'>
										<Icon
											icon={isVisible ? 'KeyboardArrowUp' : 'KeyboardArrowDown'}
											size='2x'
											className='fs-2 text-gray-600'
										/>
									</Button>
								)} */}
							</div>
						</div>
					)}
					<div>{consumerBrands.map((item) => renderCheckbox(item))}</div>

					{/* {shouldRenderConsumerList && (
						<div>{consumerBrands.map((item) => renderCheckbox(item))}</div>
					)} */}
				</div>
			)}

			<NoResultsState
				isShown={myBrands.length === 0 && consumerBrands.length === 0 && searchTerm !== ''}
				containerStyles={{ height: 'calc(100vh - 398px)' }}
				hasBackground={false}
			/>
		</div>
	);
};

export default CheckboxTree;
