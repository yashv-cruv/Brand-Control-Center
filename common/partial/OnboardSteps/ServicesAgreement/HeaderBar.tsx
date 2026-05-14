import { FC } from 'react';
import classNames from 'classnames';
import Icon from '@components/icon/Icon';
import Spinner from '@components/bootstrap/Spinner';
import ReviewDetails from './ReviewDetails';
import { TAgreementDetails } from './typs';

interface HeaderBarProps {
	isLoading: boolean;
	status: string;
	title?: string;
	subTitle?: string;
	agreementDetails?: TAgreementDetails;
	isInSettings?: boolean;
	isPolling?: boolean;
}

const HeaderBar: FC<HeaderBarProps> = ({
	isLoading,
	status,
	title,
	subTitle,
	agreementDetails,
	isInSettings = false,
	isPolling = false,
}) => {
	return (
		<div
			className={classNames(
				'border-bottom fw-semibold w-100 pb-3 d-flex justify-content-between',
				{
					'align-items-center': isInSettings,
				},
			)}>
			<div className='d-flex gap-3'>
				{!isInSettings && (
					<Icon
						icon='TextSnippet'
						color='primary'
						size='3x'
						className='fs-1 flex-shrink-0'
					/>
				)}
				<div>
					{!isInSettings && (
						<p className='small text-gray-600 fw-lighter mb-2'>Step 1 of 1</p>
					)}
					<div className='d-flex align-items-center gap-3'>
						<h4 className='fw-semibold text-gray-900 m-0'>{title}</h4>
						{!isLoading && (
							<div className='d-flex align-items-center'>
								<h6
									className={classNames(
										'border-radius-8 fw-semibold mb-0 p-1 px-2 d-inline-block',
										{
											'bg-success-subtle text-success':
												status === 'completed' && !isPolling,
											'bg-l10-danger text-danger':
												status !== 'completed' && !isPolling,
											'bg-gray-100 text-gray-500': isPolling,
										},
									)}>
									{status === 'completed' ? 'Signed' : 'Not Signed'}
								</h6>
								{isPolling && (
									<Spinner size='sm' className='ms-2' color='primary' isSmall />
								)}
							</div>
						)}
					</div>
					{subTitle && <p className='mb-0 fw-lighter text-gray-700 mt-2'>{subTitle}</p>}
				</div>
			</div>
			{agreementDetails?.acceptBy && (
				<ReviewDetails
					acceptedBy={agreementDetails?.acceptBy}
					signedAt={agreementDetails?.signedAt}
				/>
			)}
		</div>
	);
};

export default HeaderBar;
