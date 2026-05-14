import React from 'react';
import dayjs from 'dayjs';
import classNames from 'classnames';
import Avatar from '@components/Avatar';
import Icon from '@components/icon/Icon';
import { defaultImg, onImageError } from '@common/function/onImageError';
import AudioPlayer from '@assets/images/audio-player.png';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { getContentTypeDetails, getStyleByAction } from '../functions';

type Column = {
	key: string;
	label: string;
	isSort: boolean;
	style: React.CSSProperties;
	checkbox?: boolean;
};

type TableProps = {
	columns: Column[];
	data: [];
	noOfRecords: number;
};

const HistoryDataTable: React.FC<TableProps> = ({ columns, data, noOfRecords }) => {
	return (
		<div className='border border-radius-12'>
			<table className='table table-custom'>
				<thead>
					<tr>
						{columns.map((column) => (
							<th
								key={column.key}
								style={{
									...column.style,
									minWidth: '8px',
								}}
								className={classNames('p-3 text-gray-800 bg-gray-200', {
									'cursor-pointer': column.isSort,
								})}
								scope='col'>
								<div className='d-flex gap-1 align-items-center fw-semibold'>
									{column.label}
								</div>
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{noOfRecords > 0 &&
						data.map((brand: any, index) => (
							<tr key={index?.toString()}>
								<td>
									<span className='text-gray-900 text-nowrap fw-medium'>
										{dayjs(brand.reviewed_at).format('MMM D YYYY, hh:mm A') ??
											'-'}
									</span>
								</td>
								<td>
									<span className='text-gray-700 fw-medium'>
										{brand.action_by}
									</span>
								</td>
								<td>
									{brand.action ? (
										<span
											className='align-items-center border border-radius-8 d-inline-flex fw-medium gap-2 text-capitalize'
											style={{
												...getStyleByAction(brand.action),
												padding: '4px 8px',
											}}>
											{brand.action}
										</span>
									) : (
										'-'
									)}
								</td>
								<td>
									<span
										className='align-items-center border-radius-8 d-inline-flex fw-medium gap-2 text-gray-600 fw-medium bg-gray-100 border-gray-200'
										style={{
											padding: '4px 8px',
										}}>
										{(() => {
											const { iconName, label } = getContentTypeDetails(
												brand.content_type,
											);
											return (
												<>
													{iconName && <Icon icon={iconName} size='lg' />}
													{label}
												</>
											);
										})()}
									</span>
								</td>
								<td>
									{brand.content_type === 2 && (
										<div className='align-items-center text- d-flex gap-2'>
											{/* eslint-disable-next-line @next/next/no-img-element */}
											<img
												src={
													getWebpUrlForImage(
														brand.content.thumbail_url,
													) || defaultImg('communityBanner')
												}
												alt='post'
												height={60}
												width={40}
												onError={(e) => onImageError(e, 'communityBanner')}
											/>
											<div className='d-flex flex-column'>
												<small className='text-gray-600 text-overflow-clamp-1 fw-normal fs-10px'>
													{dayjs(brand.content.created_at).format(
														'MMM D YYYY, hh:mm A',
													) ?? '-'}
												</small>
												<span className='text-gray-900 fw-normal me-1 text-overflow-clamp-1'>
													{brand.content.description_text ?? '-'}
												</span>
												<small className='text-gray-600 fw-normal text-overflow-clamp-1 fs-10px'>
													{brand.content.group_name ?? '-'} |{' '}
													{brand.content.community_name ?? '-'}
												</small>
											</div>
										</div>
									)}
									{brand.content_type === 3 && (
										<>
											{brand.content.type === 1 && (
												<img
													src={brand.content.thumbail_url ?? ''}
													alt='video'
													height={60}
													width={40}
												/>
											)}
											{brand.content.type === 2 && (
												<img
													src={AudioPlayer}
													alt='audio'
													height={40}
													width={212}
												/>
											)}
											{brand.content.type === 3 && (
												<span className='text-gray-900 fw-normal me-1 text-overflow-clamp-2'>
													{brand.content.text ?? '-'}
												</span>
											)}
										</>
									)}
									{brand.content_type === 4 && (
										<div className='align-items-center text- d-flex gap-2'>
											<Avatar
												src={brand.content.dp || defaultImg('community')}
												size={40}
												placeholder={defaultImg('community')}
												onError={(e) => onImageError(e, 'user')}
											/>
											<div className='d-flex flex-column'>
												<span className='text-gray-900 fw-normal me-1 text-overflow-clamp-1'>
													{brand.content.name ?? '-'}
												</span>
												<small className='text-gray-600 fw-normal text-overflow-clamp-1 fs-10px'>
													@{brand.content.handle ?? '-'}
												</small>
											</div>
										</div>
									)}
									{brand.content_type === 5 && (
										<>
											<span className='text-gray-900 fw-normal me-1 text-overflow-clamp-1'>
												{brand.content.name ?? '-'}
											</span>
											<small className='text-gray-600 fw-normal text-overflow-clamp-1 fs-10px'>
												{brand.content.community_name ?? '-'}
											</small>
										</>
									)}
									{brand.content_type === 6 && (
										<div className='align-items-center text- d-flex gap-2'>
											<Avatar
												src={brand.content.dp || defaultImg('community')}
												size={40}
												placeholder={defaultImg('community')}
												onError={(e) => onImageError(e, 'user')}
											/>
											<div className='d-flex flex-column'>
												<span className='text-gray-900 fw-normal me-1 text-overflow-clamp-1'>
													{brand.content.name ?? '-'}
												</span>
												<small className='text-gray-600 fw-normal text-overflow-clamp-1 fs-10px'>
													@{brand.content.handle ?? '-'}
												</small>
											</div>
										</div>
									)}
								</td>
								<td>
									<span className='text-gray-900 fw-normal text-overflow-clamp-3'>
										{brand.all_violation_list ?? '-'}
									</span>
								</td>
							</tr>
						))}
				</tbody>
			</table>
		</div>
	);
};

export default HistoryDataTable;
