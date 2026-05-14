import { getViralScoreColorCode } from '@common/function/getViralScoreColorCode';
import classNames from 'classnames';
import { ComponentProps } from 'react';

interface IViralScores extends ComponentProps<'div'> {
	viralScore: {
		hook: number;
		flow: number;
		value: number;
		trend: number;
		final_score: number;
	} | null;
}

interface IScoreTile extends ComponentProps<'div'> {
	score: number;
	label: string;
	isFinal?: boolean;
}

const ScoreTile = ({ score, label, isFinal = false, className, ...props }: IScoreTile) => {
	return (
		<div
			className={classNames('d-flex flex-column text-center', className, {
				'border-end pe-2': isFinal,
			})}
			{...props}>
			<span
				className={classNames('fw-medium', isFinal ? 'fs-24px' : 'fs-18px')}
				style={{ ...(isFinal && { lineHeight: '22px' }) }}>
				{score ?? '-'}
			</span>
			<span className='fs-10px text-gray-700'>{label}</span>
		</div>
	);
};

const ViralScores = ({ className, viralScore, ...props }: IViralScores) => {
	const viralScoreMapping = [
		{ score: viralScore?.final_score, label: 'Viral' },
		{ score: viralScore?.hook, label: 'Hook' },
		{ score: viralScore?.flow, label: 'Flow' },
		{ score: viralScore?.value, label: 'Value' },
		{ score: viralScore?.trend, label: 'Trend' },
	];

	return (
		<div
			className={classNames(
				'd-flex align-items-end justify-content-between bg-white',
				className,
			)}
			aria-label='Viral Scores'
			{...props}>
			{viralScoreMapping.map((item, idx) => {
				const isViral = idx === 0;
				return (
					<ScoreTile
						key={idx?.toString()}
						className={getViralScoreColorCode(item?.score as number)}
						score={item?.score as number}
						label={item.label}
						isFinal={isViral}
					/>
				);
			})}
		</div>
	);
};

export { ViralScores };
