import React, { FC, useState } from 'react';
import YouTubeIcon from '@assets/icons/social-icons/youtube-icon.svg';
import InstagramIcon from '@assets/icons/social-icons/instagram-icon.svg';
import TikTokIcon from '@assets/icons/social-icons/tiktok-icon.svg';
import { SocialLink } from '@common/partial/Manage/Brands/type';
import Dropdown, { DropdownMenu, DropdownToggle } from '@components/bootstrap/Dropdown';
import Icon from '@components/icon/Icon';

const SocialDropdownComponent: FC<{ socialData: SocialLink[] }> = ({ socialData }) => {
	const platformIcons: Record<string, string> = {
		youtube: YouTubeIcon,
		instagram: InstagramIcon,
		tiktok: TikTokIcon,
	};

	// State to track the currently hovered platform
	const [hoveredPlatform, setHoveredPlatform] = useState<string | null>(null);

	// Create a Set to track unique platforms
	const uniquePlatforms = new Set<string>();

	return (
		<td>
			{/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
			<div
				onClick={(e) => {
					e.stopPropagation();
				}}>
				<Dropdown>
					<DropdownToggle hasIcon={false} hoverEnabled>
						<div className='w-100 d-flex gap-2 position-relative'>
							{socialData.map((social, index) => {
								// Check if the platform is already displayed
								if (uniquePlatforms.has(social.platform)) return null;

								// Add the platform to the Set
								uniquePlatforms.add(social.platform);

								return (
									<div
										// eslint-disable-next-line react/no-array-index-key
										key={index}
										className='p-2 rounded-1 bg-gray-100 position-relative'
										onMouseEnter={() => setHoveredPlatform(social.platform)}>
										<img
											src={platformIcons[social.platform]}
											alt={`${social.platform} Icon`}
										/>
										{social.status === 'failed' && (
											<div
												className='bg-danger h-6px w-6px position-absolute top-0 end-0'
												style={{
													borderRadius: '50px',
												}}
											/>
										)}
									</div>
								);
							})}
						</div>
					</DropdownToggle>
					<DropdownMenu size='lg'>
						<div className='px-4'>
							<div
								className='row overflow-hidden overflow-y-scroll'
								style={{
									maxHeight: '200px',
								}}>
								{socialData
									.filter(
										(social) =>
											!hoveredPlatform || social.platform === hoveredPlatform,
									) // Filter by hovered platform
									.map((social) => (
										<div key={social.social_id} className='col-6 p-1'>
											<div
												className={`d-flex gap-2 align-items-center p-1 px-2 bg-gray-100 border ${
													social.status === 'failed'
														? 'border-danger'
														: 'border rounded-5'
												} rounded-5`}>
												<img
													src={platformIcons[social.platform]}
													alt={`${social.platform} Icon`}
												/>
												<span className='text-gray-800 text-overflow-clamp-1'>
													@{social.handle}
												</span>
											</div>
										</div>
									))}
							</div>
							{socialData.some((social) => social.error) && (
								<>
									<Icon
										icon='InfoOutline'
										className='me-1'
										color='danger'
										size='md'
									/>
									<small className='text-danger'>
										Unable to fetch videos from{' '}
										{socialData
											.filter((social) => social.error)
											.map((social) => `@${social.handle}`)
											.join(', ')}
									</small>
								</>
							)}
						</div>
					</DropdownMenu>
				</Dropdown>
			</div>
		</td>
	);
};

export default SocialDropdownComponent;
