'use client';

import React from 'react';
import { getIn, useFormikContext } from 'formik';
import Checks from '@components/bootstrap/forms/Checks';
import { PlayIcon, HeartIcon, ChatIcon } from '@assets/icons/AdMockupIcons';

export interface ISponsoredTakeoverConfig {
	isActive: boolean;
}

export const defaultSponsoredTakeoverConfig: ISponsoredTakeoverConfig = {
	isActive: true,
};

interface SponsoredTakeoverProps {
	fieldName: string;
	disabled?: boolean;
}

/** Single sponsored-post video tile — same visual as InFeedConfiguration's "sponsored" mockup */
const SponsoredVideoTile: React.FC<{ takeover?: boolean }> = ({ takeover = false }) => {
	return (
		<div
			className='position-relative overflow-hidden flex-shrink-0'
			style={{
				width: 56,
				height: 96,
				borderRadius: 4,
				border: takeover ? '1.5px solid #818cf8' : '1px solid #d1d5db',
				backgroundColor: '#1e293b',
				boxShadow: takeover
					? '0 0 0 2px rgba(129,140,248,0.25)'
					: '0 1px 2px rgba(0,0,0,.15)',
			}}>
			{/* Faint play icon */}
			<div
				className='position-absolute top-0 start-0 end-0 bottom-0 d-flex align-items-center justify-content-center'
				style={{ opacity: 0.2 }}>
				<PlayIcon size={14} />
			</div>

			{/* Right-side icons: avatar + heart + chat */}
			<div
				className='position-absolute d-flex flex-column align-items-center'
				style={{ right: 3, bottom: 16, gap: 3 }}>
				<div className='rounded-circle bg-white' style={{ width: 8, height: 8 }} />
				<HeartIcon size={7} />
				<ChatIcon size={7} />
			</div>

			{/* Bottom-left: badge + bar */}
			<div className='position-absolute' style={{ bottom: 4, left: 4 }}>
				<div
					style={{
						fontSize: 4,
						background: takeover ? 'rgba(129,140,248,0.4)' : 'rgba(255,255,255,.2)',
						color: '#fff',
						padding: '1px 3px',
						borderRadius: 2,
						fontWeight: 700,
						textTransform: 'uppercase',
						marginBottom: 2,
					}}>
					{takeover ? 'Takeover' : 'Sponsored'}
				</div>
				<div
					style={{
						width: 18,
						height: 2,
						background: takeover ? '#818cf8' : 'rgba(255,255,255,.8)',
						borderRadius: 1,
					}}
				/>
			</div>
		</div>
	);
};

const SponsoredTakeover: React.FC<SponsoredTakeoverProps> = ({
	fieldName,
	disabled: disabledProp = false,
}) => {
	const { values, setFieldValue } = useFormikContext<any>();
	const config: ISponsoredTakeoverConfig =
		getIn(values, fieldName) ?? defaultSponsoredTakeoverConfig;

	return (
		<div className='border rounded-2'>
			<div className='d-flex align-items-center justify-content-between p-3 border-bottom'>
				<div className='d-flex flex-column align-items-start'>
					<p className='fs-16px fw-semibold m-0'>Sponsored Takeover</p>
					<span>Complete takeover of the feed for direct sold sponsored content</span>
				</div>
				<Checks
					type='switch'
					className='w-36px h-20px'
					checked={config.isActive}
					disabled={disabledProp}
					onChange={() => setFieldValue(`${fieldName}.isActive`, !config.isActive)}
				/>
			</div>
			{config.isActive && (
				<div className='p-3'>
					<div className='border rounded-1 bg-blue-200 p-3'>
						{/* Single scrollable row of 10 tiles; first slot is the takeover */}
						<div className='d-flex flex-nowrap overflow-x-auto pb-1' style={{ gap: 6 }}>
							{Array.from({ length: 10 }, (_, i) => (
								<SponsoredVideoTile key={i} takeover={true} />
							))}
						</div>
						<div className='d-flex align-items-center gap-2 mt-3'>
							<span className='text-muted small'>
								Video Feed Preview for Sponsored Takeover
							</span>
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

export default SponsoredTakeover;
