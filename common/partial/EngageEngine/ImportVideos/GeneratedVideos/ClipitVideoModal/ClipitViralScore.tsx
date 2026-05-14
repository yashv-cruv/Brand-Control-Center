import React from 'react';
import classNames from 'classnames';
import { getViralScoreColorCode } from '@common/function/getViralScoreColorCode';

const ClipitViralScore = ({ viralScore }: { viralScore: any }) => {
	return (
		<>
			<div className='d-flex align-items-center justify-content-between mt-3 mb-3'>
				<span className='h5 fw-semibold'>Viral scores</span>
			</div>
			<div className='d-flex justify-content-between'>
				<span className='d-inline-flex flex-column text-center'>
					<span className='d-flex align-items-end'>
						<h3
							className={classNames(
								'fw-semibold mb-0',
								getViralScoreColorCode(viralScore?.final_score),
							)}>
							{viralScore?.final_score ?? '-'}
						</h3>
						<span className='text-gray-700 fw-medium'>/100</span>
					</span>

					<span className='text-gray-700 fw-medium'>Viral</span>
				</span>
				<div className='d-inline-flex border' />
				<span className='d-inline-flex flex-column text-center'>
					<h5
						className={classNames(
							'fw-semibold',
							getViralScoreColorCode(viralScore?.hook),
						)}>
						{viralScore?.hook ?? '-'}
					</h5>
					<span className='text-gray-700 fw-medium'>Hook</span>
				</span>
				<span className='d-inline-flex flex-column text-center'>
					<h5
						className={classNames(
							'fw-semibold',
							getViralScoreColorCode(viralScore?.flow),
						)}>
						{viralScore?.flow ?? '-'}
					</h5>
					<span className='text-gray-700 fw-medium'>Flow</span>
				</span>
				<span className='d-inline-flex flex-column text-center'>
					<h5
						className={classNames(
							'fw-semibold',
							getViralScoreColorCode(viralScore?.value),
						)}>
						{viralScore?.value ?? '-'}
					</h5>
					<span className='text-gray-700 fw-medium'>Value</span>
				</span>
				<span className='d-inline-flex flex-column text-center'>
					<h5
						className={classNames(
							'fw-semibold',
							getViralScoreColorCode(viralScore?.trend),
						)}>
						{viralScore?.trend ?? '-'}
					</h5>
					<span className='text-gray-700 fw-medium'>Trend</span>
				</span>
			</div>
		</>
	);
};

export default ClipitViralScore;
