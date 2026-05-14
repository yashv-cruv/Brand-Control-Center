import React, { FC, useState } from 'react';
import Link from 'next/link';
import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { videoFields } from './data';

const FormatModal: FC = () => {
	const [JSONFormat, setJSONFormat] = useState(false);

	return (
		<>
			<GenericModal
				isOpen={JSONFormat}
				// size='xl'
				config={{
					...modalConfigs.JSONFormat,
					message: (
						<>
							<div className='col-12'>
								<div className='border border-radius-8 mb-4'>
									<table className='table mb-0'>
										<tbody>
											{videoFields.map((item) => (
												<tr key={item.field}>
													<td className='fw-normal text-gray-900 fs-12px align-middle rounded-top-1 rounded-bottom-1'>
														{item.field}
													</td>

													<td className='align-middle'>
														<span
															className={`badge fw-normal border-radius-4 ${
																item.required
																	? 'bg-flamingo-200 text-flamingo-900'
																	: 'bg-light-100 text-gray-900'
															}`}>
															{item.required
																? 'Required'
																: 'Optional'}
														</span>
													</td>

													<td className='align-middle'>
														<span
															className={`badge fw-normal border-radius-4 ${
																item.type === 'String'
																	? 'bg-rico-200 text-rico-900'
																	: 'bg-blue-200 text-primary'
															}`}>
															{item.type === 'String'
																? 'String'
																: 'Number'}
														</span>
													</td>

													<td className='fw-normal text-gray-900 fs-12px align-middle rounded-top-1 rounded-bottom-1'>
														{item.description}
													</td>
												</tr>
											))}
										</tbody>
									</table>
								</div>
							</div>
							<div className='col-12 mb-4'>
								<Alert className='mb-0 border-radius-8 small bg-l10-warning d-flex align-items-start gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 py-2'>
									Field names don't have to match exactly. If your API uses
									different field names (e.g. videoId instead of id), you can map
									them using the Field Mapping tool after pasting your endpoint
									URL.
								</Alert>
							</div>
						</>
					),
				}}
				items={{
					id: '',
				}}
				onClose={() => setJSONFormat(false)}
			/>
			<Alert className='mb-0 border-radius-8 small bg-l10-warning d-flex align-items-start gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 py-2'>
				<Icon icon='Info' color='warning' className='flex-shrink-0 fs-4' />
				<div>
					Click
					<Link
						href='javascript.avoid'
						className='text-primary mx-1'
						onClick={(e) => {
							e.preventDefault();
							setJSONFormat(true);
						}}>
						here
					</Link>
					to view the system fields before pasting your endpoint URL.
				</div>
			</Alert>
		</>
	);
};

export default FormatModal;
