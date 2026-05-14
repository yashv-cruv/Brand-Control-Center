import React, { FC } from 'react';
import { DragDropContext, Draggable, Droppable, OnDragEndResponder } from '@hello-pangea/dnd';
import Checks from '@components/bootstrap/forms/Checks';
import Icon from '@components/icon/Icon';
import classNames from 'classnames';

interface OctoContentOrderProps {
	value: string[];
	onChange: (newOrder: string[]) => void;
	disabled?: boolean;
}

const CONTENT_TYPES = [
	{ id: 'agent_text', label: 'Agent Text', mandatory: true, provider: null },
	{ id: 'koah_ads', label: 'Ads', mandatory: false, provider: 'KOAH' },
	{ id: 'videos', label: 'Videos', mandatory: false, provider: null },
	{ id: 'inventory', label: 'Inventory', mandatory: false, provider: null },
] as const;

export const OctoContentOrder: FC<OctoContentOrderProps> = ({
	value,
	onChange,
	disabled = false,
}) => {
	// Ensure agent_text is always in the list
	const normalizedValue = value.includes('agent_text') ? value : ['agent_text', ...value];

	const handleToggle = (id: string, checked: boolean) => {
		if (id === 'agent_text') return; // Can't disable agent_text

		if (checked) {
			onChange([...normalizedValue, id]);
		} else {
			onChange(normalizedValue.filter((item) => item !== id));
		}
	};

	// Drag and drop handler
	const onDragEnd: OnDragEndResponder = ({ source, destination }) => {
		if (!destination) return;
		if (source.index === destination.index) return;

		const reorderedItems = Array.from(normalizedValue);
		const [movedItem] = reorderedItems.splice(source.index, 1);
		reorderedItems.splice(destination.index, 0, movedItem);

		onChange(reorderedItems);
	};

	// Get all items with their enabled state
	const allItems = CONTENT_TYPES.map((type) => ({
		...type,
		isEnabled: normalizedValue.includes(type.id),
		orderIndex: normalizedValue.indexOf(type.id),
	}));

	// Separate enabled and disabled items
	const enabledItems = allItems
		.filter((item) => item.isEnabled)
		.sort((a, b) => a.orderIndex - b.orderIndex);
	const disabledItems = allItems.filter((item) => !item.isEnabled);

	return (
		<div className='octo-content-order-section'>
			<div className='row mb-3'>
				<div className='col-12'>
					<h5 className='fw-semibold text-gray-800 mb-0'>Content Order</h5>
					<p className='mb-0 small text-gray-600'>
						Configure the order of content displayed when Octo is enabled. Agent Text is
						always required.
					</p>
				</div>
			</div>

			<div className='row'>
				<div className='col-12'>
					{/* Enabled Items - Draggable */}
					<DragDropContext onDragEnd={onDragEnd}>
						<Droppable droppableId='octo-content-order' type='CONTENT'>
							{(droppableProvided) => (
								<div
									ref={droppableProvided.innerRef}
									{...droppableProvided.droppableProps}>
									<ul className='list-unstyled p-0'>
										{enabledItems.map((type, index) => (
											<Draggable
												key={type.id}
												draggableId={type.id}
												index={index}
												isDragDisabled={disabled || type.mandatory}>
												{(draggableProvided, draggableSnapshot) => (
													<li
														ref={draggableProvided.innerRef}
														{...draggableProvided.draggableProps}
														{...draggableProvided.dragHandleProps}
														style={{
															userSelect: 'none',
															...draggableProvided.draggableProps
																.style,
														}}
														className='mb-2'>
														<div
															className={classNames(
																'd-flex align-items-center gap-3 border border-radius-8 p-3 bg-body',
																{
																	'border-info':
																		draggableSnapshot.isDragging,
																	'bg-l10-light':
																		draggableSnapshot.isDragging,
																	'py-4': !!type.provider,
																},
															)}>
															{/* Drag Handle */}
															<Icon
																icon='DragIndicator'
																size='2x'
																className={classNames(
																	'flex-shrink-0',
																	{
																		'text-gray-400':
																			!disabled &&
																			!type.mandatory,
																		'text-gray-300':
																			disabled ||
																			type.mandatory,
																	},
																)}
															/>

															{/* Order Number */}
															<span
																className='text-gray-600 fw-medium flex-shrink-0'
																style={{ minWidth: '20px' }}>
																{index + 1}.
															</span>

															{/* Label */}
															<div className='flex-grow-1 d-flex flex-column justify-content-center'>
																<span className='fw-medium'>
																	{type.label}
																</span>
																{type.provider && (
																	<div className='mt-2 d-flex align-items-center gap-2'>
																		<span className='small text-gray-600 fw-medium'>
																			Providers:
																		</span>
																		<Checks
																			id={`octo_provider_${type.id}_${type.provider}`}
																			type='checkbox'
																			label={type.provider}
																			checked
																			disabled
																			onChange={() => {}}
																		/>
																	</div>
																)}
															</div>

															{/* Required Badge or Toggle */}
															<div className='flex-shrink-0 d-flex align-items-center'>
																{type.mandatory ? (
																	<span className='small text-gray-500'>
																		(Required)
																	</span>
																) : (
																	<Checks
																		id={`octo_content_${type.id}`}
																		type='switch'
																		checked={true}
																		onChange={(e: any) =>
																			handleToggle(
																				type.id,
																				e.target.checked,
																			)
																		}
																		disabled={disabled}
																		className='w-40px h-24px cursor-pointer'
																	/>
																)}
															</div>
														</div>
													</li>
												)}
											</Draggable>
										))}
									</ul>
									{droppableProvided.placeholder}
								</div>
							)}
						</Droppable>
					</DragDropContext>

					{/* Disabled Items - Not Draggable but with same layout */}
					{disabledItems.length > 0 && (
						<div className='disabled-items'>
							<ul className='list-unstyled p-0'>
								{disabledItems.map((type) => (
									<li key={type.id} className='mb-2'>
										<div
											className={classNames(
												'd-flex align-items-center gap-3 border border-radius-8 p-3 bg-body',
												{ 'py-4': !!type.provider },
											)}>
											{/* Drag Handle - Non-functional but visible */}
											<Icon
												icon='DragIndicator'
												size='2x'
												className='flex-shrink-0 text-gray-200'
											/>

											{/* Order Number - Empty but maintains spacing */}
											<span
												className='text-gray-300 fw-medium flex-shrink-0'
												style={{ minWidth: '20px' }}>
												—
											</span>

											{/* Label */}
											<div className='flex-grow-1 d-flex flex-column justify-content-center'>
												<span className='fw-medium text-gray-500'>
													{type.label}
												</span>
												{type.provider && (
													<div className='mt-2 d-flex align-items-center gap-2'>
														<span className='small text-gray-500 fw-medium'>
															Providers:
														</span>
														<Checks
															id={`octo_provider_${type.id}_${type.provider}`}
															type='checkbox'
															label={type.provider}
															checked
															disabled
															onChange={() => {}}
														/>
													</div>
												)}
											</div>

											{/* Toggle */}
											<div className='flex-shrink-0 d-flex align-items-center'>
												<Checks
													id={`octo_content_${type.id}`}
													type='switch'
													checked={false}
													onChange={(e: any) =>
														handleToggle(type.id, e.target.checked)
													}
													disabled={disabled}
													className='w-40px h-24px cursor-pointer'
												/>
											</div>
										</div>
									</li>
								))}
							</ul>
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default OctoContentOrder;
