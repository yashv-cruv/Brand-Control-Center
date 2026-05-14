import React from 'react';
import classNames from 'classnames';
import Tooltips from '@components/bootstrap/Tooltips';
import { useClipsStyles } from './styles';

type CustomClipsProps =
	| { type: 'public' | 'acm'; tooltipText?: string; count?: number | string }
	| { type: 'suggested'; tooltipText: string; count?: number | string }
	| { type: 'count'; tooltipText: string; count: number | string };

const CustomClips = ({ type, tooltipText, count }: CustomClipsProps) => {
	const styles = useClipsStyles();

	if (type === 'public') {
		return (
			<span className={styles.publicClip}>
				<svg
					xmlns='http://www.w3.org/2000/svg'
					width='18'
					height='18'
					viewBox='0 0 18 18'
					fill='none'>
					<path
						d='M2.25 9.28125C2.25 11.1461 2.99079 12.9345 4.30941 14.2531C5.62802 15.5717 7.41645 16.3125 9.28125 16.3125C11.1461 16.3125 12.9345 15.5717 14.2531 14.2531C15.5717 12.9345 16.3125 11.1461 16.3125 9.28125C16.3125 7.41645 15.5717 5.62802 14.2531 4.30941C12.9345 2.99079 11.1461 2.25 9.28125 2.25C7.41645 2.25 5.62802 2.99079 4.30941 4.30941C2.99079 5.62802 2.25 7.41645 2.25 9.28125Z'
						stroke='currentColor'
						strokeLinecap='round'
						strokeLinejoin='round'
					/>
					<path
						d='M4.9082 14.7813L5.5332 11.625H6.2082C6.35075 11.6255 6.49149 11.593 6.61942 11.5301C6.74735 11.4673 6.85902 11.3757 6.9457 11.2625C7.03499 11.1519 7.09683 11.0218 7.12616 10.8828C7.1555 10.7437 7.15148 10.5997 7.11445 10.4625L6.6457 8.5875C6.59658 8.38423 6.48047 8.20341 6.31608 8.07417C6.15168 7.94492 5.94857 7.87476 5.73945 7.875H2.4082'
						stroke='currentColor'
						strokeLinecap='round'
						strokeLinejoin='round'
					/>
					<path
						d='M14.9077 5.0625H12.3577C12.1486 5.06226 11.9454 5.13242 11.781 5.26167C11.6167 5.39091 11.5005 5.57173 11.4514 5.775L10.9827 7.65C10.9465 7.78769 10.9435 7.93199 10.9739 8.07106C11.0043 8.21013 11.0673 8.34 11.1577 8.45C11.2444 8.56317 11.356 8.65476 11.484 8.71765C11.6119 8.78053 11.7526 8.81299 11.8952 8.8125H12.8827L13.3702 11.7813C13.4067 11.9977 13.5181 12.1945 13.6849 12.3372C13.8516 12.48 14.0632 12.5597 14.2827 12.5625H15.5327'
						stroke='currentColor'
						strokeLinecap='round'
						strokeLinejoin='round'
					/>
				</svg>
				<span className='small fw-medium'>Public</span>
			</span>
		);
	}

	if (type === 'acm') {
		return (
			<span className={styles.AcmClip}>
				<span className='icon'>
					<svg viewBox='0 0 21 14' fill='none'>
						<g clipPath='url(#clip0_28703_125858)'>
							<path
								d='M4.30978 8.79102C4.23778 8.79102 4.16578 8.79102 4.08478 8.79102C3.51778 8.79102 3.03178 8.88102 2.64478 8.98902C2.31178 9.07902 1.93378 9.23202 1.61878 9.48402C1.29478 9.73602 1.00678 10.105 0.943781 10.618C0.916781 10.861 0.925781 11.374 0.934781 11.662C0.943781 12.184 1.36678 12.58 1.87978 12.58H3.99478'
								stroke='#46BCAA'
								strokeWidth='1.5'
								strokeLinecap='round'
								strokeLinejoin='round'
							/>
							<path
								d='M16.7564 12.58H18.8714C19.3844 12.58 19.8074 12.175 19.8164 11.662C19.8164 11.374 19.8344 10.861 19.8074 10.618C19.7534 10.105 19.4564 9.73602 19.1324 9.48402C18.8174 9.24102 18.4394 9.08802 18.1064 8.98902C17.7194 8.88102 17.2334 8.79102 16.6664 8.79102C16.5944 8.79102 16.5134 8.79102 16.4414 8.79102'
								stroke='#46BCAA'
								strokeWidth='1.5'
								strokeLinecap='round'
								strokeLinejoin='round'
							/>
							<path
								fillRule='evenodd'
								clipRule='evenodd'
								d='M7.90838 8.50216C8.50238 8.33116 9.35737 8.16016 10.3744 8.16016C11.3914 8.16016 12.2464 8.33116 12.8404 8.50216C13.1464 8.59216 13.5154 8.71816 13.8394 8.91616C14.1724 9.12316 14.5054 9.42916 14.6674 9.88816C14.7124 10.0052 14.7394 10.1402 14.7664 10.2752C14.8114 10.5902 14.7934 11.2922 14.7844 11.6522C14.7664 12.1652 14.3434 12.5702 13.8394 12.5702H6.90938C6.40538 12.5702 5.98238 12.1742 5.96438 11.6522C5.95538 11.2922 5.93737 10.5902 5.98237 10.2752C6.00037 10.1312 6.03638 10.0052 6.08138 9.88816C6.24338 9.42916 6.57638 9.12316 6.90938 8.91616C7.23338 8.71816 7.60238 8.59216 7.90838 8.50216Z'
								stroke='#46BCAA'
								strokeWidth='1.5'
								strokeLinecap='round'
								strokeLinejoin='round'
							/>
							<path
								fillRule='evenodd'
								clipRule='evenodd'
								d='M14.7773 4.71422C14.7773 3.67022 15.6233 2.82422 16.6763 2.82422C17.7293 2.82422 18.5753 3.67022 18.5753 4.71422C18.5753 5.75822 17.7293 6.61322 16.6763 6.61322C15.6233 6.61322 14.7773 5.75822 14.7773 4.71422Z'
								stroke='#46BCAA'
								strokeWidth='1.5'
								strokeLinecap='round'
								strokeLinejoin='round'
							/>
							<path
								fillRule='evenodd'
								clipRule='evenodd'
								d='M7.84766 3.45478C7.84766 2.05978 8.98166 0.925781 10.3767 0.925781C11.7717 0.925781 12.9057 2.05978 12.9057 3.45478C12.9057 4.84978 11.7717 5.97478 10.3767 5.97478C8.98166 5.97478 7.84766 4.84978 7.84766 3.45478Z'
								stroke='#46BCAA'
								strokeWidth='1.5'
								strokeLinecap='round'
								strokeLinejoin='round'
							/>
							<path
								fillRule='evenodd'
								clipRule='evenodd'
								d='M2.18359 4.71422C2.18359 3.67022 3.02959 2.82422 4.08259 2.82422C5.13559 2.82422 5.98159 3.67022 5.98159 4.71422C5.98159 5.75822 5.13559 6.61322 4.08259 6.61322C3.02959 6.61322 2.18359 5.75822 2.18359 4.71422Z'
								stroke='#46BCAA'
								strokeWidth='1.5'
								strokeLinecap='round'
								strokeLinejoin='round'
							/>
						</g>
						<defs>
							<clipPath id='clip0_28703_125858'>
								<rect
									width='20.25'
									height='13.005'
									fill='white'
									transform='translate(0.25 0.25)'
								/>
							</clipPath>
						</defs>
					</svg>
				</span>
				<span className='small fw-medium text-gray-800'>All community members</span>
			</span>
		);
	}

	if (type === 'suggested') {
		return (
			<Tooltips className='mb-3' placement='top' title={tooltipText}>
				<span className={classNames('small fw-medium', styles.suggested)}>Suggested</span>
			</Tooltips>
		);
	}

	if (type === 'count' && count) {
		return (
			<Tooltips className='mb-3' placement='top' title={tooltipText}>
				<span className={classNames('small fw-medium text-white', styles.count)}>
					{count}
				</span>
			</Tooltips>
		);
	}

	return '';
};

export default CustomClips;
