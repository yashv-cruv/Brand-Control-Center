/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react/no-array-index-key */

import Link from 'next/link';
import { useRef } from 'react';
import classNames from 'classnames';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import LinkItem from './LinkItem';
import CtaButton from './CtaButton';

type ComponentProps = {
	linkouts: any[];
	overrightCtaButton: { isShow: boolean; ctaText: string; ctaLink: string };
};

const Linkouts = ({ linkouts, overrightCtaButton }: ComponentProps) => {
	const { isShow: isShowCTA, ctaText, ctaLink } = overrightCtaButton;
	const containerRef = useRef<HTMLDivElement>(null);

	return linkouts.map((linkoutItem: any, index: number) => {
		if (linkoutItem.links.length === 1) {
			return (
				<div
					ref={containerRef}
					className={classNames('border-radius-8', {
						'p-2': (linkoutItem.cta_link ?? linkoutItem.links[0].image) || isShowCTA, // p-4 border rounded-1
					})}
					key={index}
					style={{
						background: 'rgba(16, 16, 16, 0.50)',
					}}>
					{linkoutItem.links.map((item: any, index: number) => {
						return (
							<div
								key={index}
								className='d-flex w-100 align-items-center gap-2 overflow-hidden'>
								{item.image && (
									<div
										className='d-flex align-items-center justify-content-center p-2 border-radius-8' // p-2
										style={{
											border: '1px solid #F4F4F4',
											background: '#FAFAFA',
										}}>
										{/* eslint-disable-next-line @next/next/no-img-element */}
										<img
											width={60} // 64
											height={60} // 64
											src={getWebpUrlForImage(item?.image)}
											alt={item.title ?? 'Linkouts'}
											className='object-fit-contain'
											style={{
												aspectRatio: 1,
											}}
										/>
									</div>
								)}
								<span
									className='d-flex flex-column justify-content-center'
									style={{
										width: item?.image ? 'calc(100% - 82px)' : '100%',
									}}>
									<LinkItem
										hasImage={!!item.image}
										link={item.link}
										title={item.title}
										containerWidth={containerRef.current?.clientWidth ?? null}
									/>
									{(linkoutItem.cta_link || isShowCTA) && (
										<CtaButton
											link={linkoutItem.cta_link || ctaLink}
											text={linkoutItem.cta_text || ctaText}
										/>
									)}
								</span>
							</div>
						);
					})}
				</div>
			);
		}

		const everyoneHasImage = linkoutItem.links.every((item: any) => item.image);

		if (everyoneHasImage) {
			return (
				<div
					className='p-2 border-radius-8'
					key={index}
					style={{
						background: 'rgba(16, 16, 16, 0.50)',
					}}>
					<div
						className={classNames(
							'd-flex w-100 gap-2 overflow-x-auto scrollbar-hidden',
						)}>
						{linkoutItem.links.map((item: any, index: number) => {
							return (
								<Link href={item.link} key={index} target='_blank'>
									<div
										title={item.title ?? undefined}
										className='d-flex h-100 align-items-center justify-content-center border p-2 border-radius-8'
										style={{
											border: '1px solid #F4F4F4',
											background: '#FAFAFA',
										}}>
										{item.image && (
											// eslint-disable-next-line @next/next/no-img-element
											<img
												src={getWebpUrlForImage(item?.image)}
												alt={item.title ?? 'linkout'}
												title={item.title ?? undefined}
												width={48} // 80
												height={48} // 80
												className='object-fit-contain'
											/>
										)}
									</div>
								</Link>
							);
						})}
					</div>
					{(linkoutItem.cta_link || isShowCTA) && (
						<CtaButton
							link={linkoutItem.cta_link || ctaLink}
							text={linkoutItem.cta_text || ctaText}
						/>
					)}
				</div>
			);
		}

		return (
			<div
				ref={containerRef}
				key={index}
				className='p-2 border-radius-8'
				style={{
					background: 'rgba(16, 16, 16, 0.50)',
				}}>
				<div
					key={index}
					className='scrollbar-hidden overflow-auto'
					style={{ whiteSpace: 'nowrap' }}>
					{linkoutItem.links.map((item: any, index: number) => {
						return (
							<div key={index} className='d-inline-block me-2 align-middle'>
								<LinkItem
									key={index}
									link={item.link}
									title={item.title}
									containerWidth={containerRef.current?.clientWidth ?? null}
								/>
							</div>
						);
					})}
				</div>
				{(linkoutItem.cta_link || isShowCTA) && (
					<CtaButton
						link={linkoutItem.cta_link || ctaLink}
						text={linkoutItem.cta_text || ctaText}
					/>
				)}
			</div>
		);
	});
};

export default Linkouts;
