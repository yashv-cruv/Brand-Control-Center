import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import Button from '@components/bootstrap/Button';
import Tooltips from '@components/bootstrap/Tooltips';
import Icon from '@components/icon/Icon';
import SelectWithSearch from '@components/forms/SelectWithSearch';
import { useEffect, useState } from 'react';
import { brandCategoryListAPI } from '@lib/api/onbordingstep';
import { DecorativeList } from '../OnboardSteps/BuildCommunities/DecorativeList';

interface ICategoryTopicDrawer {
	details: { category: string; topic: string; category_id: string; topic_id: string };
	isDrawerOpen: boolean;
	setIsDrawerOpen: (arg: boolean) => void;
	onSave: (arg: any) => void;
}

const CategoryTopicDrawer = ({
	details,
	isDrawerOpen,
	setIsDrawerOpen,
	onSave,
}: ICategoryTopicDrawer) => {
	const [selectedItems, setSelectedItems] = useState({
		category: '',
		category_id: '',
		topic: '',
		topic_id: '',
	});
	const [oldValue, setOldValue] = useState({
		category: '',
		category_id: '',
		topic: '',
		topic_id: '',
	});
	const [openTopicList, setOpenTopicList] = useState(false);
	const [categories, setCategories] = useState<any>([]);
	const [topics, setTopics] = useState<any>([]);

	const onClose = () => {
		setIsDrawerOpen(false);
		setOpenTopicList(false);
		// setSelectedItems({ category: '', category_id: '', topic: '', topic_id: '' });
	};

	useEffect(() => {
		setSelectedItems({
			category: details.category,
			category_id: details.category_id,
			topic: details.topic,
			topic_id: details.topic_id,
		});
		setOldValue({
			category: details.category,
			category_id: details.category_id,
			topic: details.topic,
			topic_id: details.topic_id,
		});
		setOpenTopicList(false); // Open topic selection automatically when details change
	}, [details, isDrawerOpen]);

	useEffect(() => {
		if (categories.length > 0) {
			const selectedCategory = categories.find(
				(cat: any) => cat.category_id === selectedItems.category_id,
			);
			if (selectedCategory) {
				setTopics(selectedCategory.topics);
			}
		}
	}, [categories, selectedItems.category_id]);

	const categoryList = () => {
		brandCategoryListAPI()
			.then((res) => {
				const newArray = res.data.map((category: any) => ({
					category_id: category.entity_id.toString(),
					category: category?.title,
					topics: category.topics.map((topic: any) => ({
						topic_id: topic.topic_id,
						topic: topic?.topic,
						keywords: topic.keywords,
					})),
				}));
				newArray.push({
					category_id: 'others',
					category: 'others',
					topics: [
						{
							topic_id: 'others',
							topic: 'others',
							keywords: [],
						},
					],
				});

				setCategories(newArray);
			})
			.catch((err) => console.log('err', err));
	};

	const handleCategorySelect = (e: any) => {
		const selectedCategory = categories.find((cat: any) => cat.category_id === e.value);
		setSelectedItems((prev) => ({
			...prev,
			category: selectedCategory?.category || '',
			category_id: selectedCategory?.category_id || '',
			topic: '',
			topic_id: '',
		}));
		setTopics(selectedCategory?.topics || []);
		setOpenTopicList(true); // Automatically open topic selection when category is selected
	};

	const handleTopicSelect = (e: any) => {
		const selectedTopic = topics.find((topic: any) => topic.topic_id === e.value);
		setSelectedItems((prev) => ({
			...prev,
			topic: selectedTopic?.topic || '',
			topic_id: selectedTopic?.topic_id || '',
		}));
	};

	useEffect(() => {
		categoryList();
	}, []);

	return (
		<OffCanvas
			setOpen={onClose}
			isOpen={isDrawerOpen}
			titleId='linkout-link-creation'
			isBackdrop
			placement='end'
			style={{ minWidth: '448px' }}>
			<OffCanvasHeader setOpen={onClose}>
				<OffCanvasTitle id='linkout-link-creation' className='fw-semibold text-gray-900'>
					Edit Category
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody className='overflow-x-hidden'>
				<div>
					<label className='form-label small text-gray-600'>
						Category{' '}
						<Tooltips
							className='ms-3'
							placement='right'
							title="Select a category that best describes the video to organize and improve the video's discoverability.">
							<Icon icon='InfoOutline' size='lg' className='text-gray-600' />
						</Tooltips>
					</label>
					<SelectWithSearch
						label=''
						onSelect={handleCategorySelect}
						name='custom-select'
						searchInputPlaceholder='Search Category'
						value={selectedItems.category_id}
						list={categories.map(({ category_id, category }: any) => ({
							value: category_id,
							label: category,
						}))}
						isSubmenuOpen={openTopicList}
					/>
				</div>
				<DecorativeList curvatureMarginFromTop={0.5}>
					<span className='mb-0 padding-top-12 padding-bottom-12 margin-left-20' />
					<li className='margin-left-20 margin-top-20'>
						<label
							className='form-label small text-gray-600 position-absolute'
							style={{ top: -25 }}>
							Topic{' '}
							<Tooltips
								placement='right'
								className='ms-3'
								title='Choose relevant topics within the selected category to provide more context.'>
								<Icon icon='InfoOutline' size='lg' className='text-gray-600' />
							</Tooltips>
						</label>
						<SelectWithSearch
							label=''
							onSelect={handleTopicSelect}
							name='custom-select'
							searchInputPlaceholder='Search Topic'
							value={selectedItems.topic_id}
							list={topics.map(({ topic_id, topic }: any) => ({
								value: topic_id,
								label: topic,
							}))}
							isMenuOpen={openTopicList}
						/>
					</li>
				</DecorativeList>
			</OffCanvasBody>

			<div className='row p-3'>
				<div className='col-12'>
					<div className='d-flex gap-3'>
						<Button
							color='primary'
							onClick={() => {
								onSave(selectedItems);
								onClose();
							}}
							isDisable={
								!selectedItems.category_id ||
								!selectedItems.topic_id ||
								(selectedItems.category_id === oldValue.category_id &&
									selectedItems.topic_id === oldValue.topic_id)
							}>
							Save
						</Button>
						<Button color='primary' isLink onClick={onClose}>
							Cancel
						</Button>
					</div>
				</div>
			</div>
		</OffCanvas>
	);
};

export default CategoryTopicDrawer;
