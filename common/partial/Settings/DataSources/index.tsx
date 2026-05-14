import React, { useState } from 'react';
import Card, {
	CardBody,
	CardHeader,
	CardLabel,
	CardSubTitle,
	CardTitle,
} from '@components/bootstrap/Card';
import Icon from '@components/icon/Icon';
import { getTabQueryParam, updateQueryParams } from '@common/function/handleQueryParam';
import ConnectS3StorageForm from '@common/partial/Settings/DataSources/ConnectS3StorageForm';
import MixPanelForm from '@common/partial/Settings/DataSources/MixPanelForm';
import BigQueryForm from '@common/partial/Settings/DataSources/BigQueryForm';

const DataSource = () => {
	const [accordionOpen, setAccordionOpen] = useState<string | null>(
		(getTabQueryParam({
			key: 'type',
			defaultValue: '',
			isUppercase: false,
		}) as string) ?? null,
	);

	const accordionToggle = (id: string | null) => {
		setAccordionOpen(id);
		if (id) {
			const queryParams = [{ key: 'type', value: id }];
			if (id === 's3-storage') {
				queryParams.push({ key: 'tab', value: 'push_data' });
			}
			updateQueryParams(queryParams);
		}
	};

	const dataSources = [
		{
			id: 's3-storage',
			icon: 'CustomS3Bucket',
			title: 'S3 Storage',
			subTitle:
				"These details will be used to securely connect your brand's S3 storage. This connection allows us to sync your data for processing and analytics.",
		},
		{
			id: 'mix-panel',
			icon: 'CustomMixpanel',
			title: 'Mix Panel',
			subTitle:
				"These details will be used to securely integrate your brand's Mixpanel account. This connection enables tracking and analysis of user interactions and events across your platform.",
		},
		{
			id: 'big-query',
			icon: 'CustomBigQuery',
			title: 'BigQuery',
			subTitle:
				"These details securely connect your brand's BigQuery account, enabling seamless integration for fast, scalable data analysis and efficient querying.",
		},
	];

	const lastIndex = dataSources.length - 1;
	return (
		<Card stretch className='mb-0 rounded-4'>
			<CardHeader className='pb-0'>
				<div className='d-flex w-100 border-1 border-bottom'>
					<CardLabel className='mb-4'>
						<CardTitle tag='h4' className='h5'>
							Data Sources
						</CardTitle>

						{!accordionOpen && (
							<CardSubTitle className='text-gray-600 fw-normal small'>
								Choose the data warehouse, database, or data late to connect
							</CardSubTitle>
						)}
					</CardLabel>
				</div>
			</CardHeader>

			<CardBody isScrollable className='pt-0'>
				<div>
					{dataSources.map((item, index) => {
						return (
							<React.Fragment key={item.id}>
								{/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
								<div
									className='align-items-center cursor-pointer d-flex justify-content-between margin-bottom-12 margin-top-12 user-select-none'
									onClick={() =>
										accordionToggle(item?.id === accordionOpen ? null : item.id)
									}>
									<div>
										<div className='d-flex align-items-center gap-3 mb-2'>
											<Icon
												icon={item.icon}
												className='flex-shrink-0 w-28px h-28px'
											/>
											<span className='m-0 fs-14px fw-semibold'>
												{item.title}
											</span>
										</div>
										<small className='fw-normal margin-top-8 text-gray-600'>
											{item.subTitle}
										</small>
									</div>
									<Icon
										className='text-gray-600 w-24px h-24px flex-shrink-0'
										icon={
											accordionOpen === item.id
												? 'KeyboardArrowUp'
												: 'KeyboardArrowDown'
										}
									/>
								</div>

								{accordionOpen === item.id && accordionOpen === 's3-storage' && (
									<div className='pb-4'>
										<ConnectS3StorageForm />
									</div>
								)}

								{accordionOpen === item.id && accordionOpen === 'mix-panel' && (
									<div className='pb-4'>
										<MixPanelForm />
									</div>
								)}

								{accordionOpen === item.id && accordionOpen === 'big-query' && (
									<div>
										<BigQueryForm />
									</div>
								)}

								{lastIndex !== index && <div className='border-bottom' />}
							</React.Fragment>
						);
					})}
				</div>
			</CardBody>
		</Card>
	);
};

export default DataSource;
