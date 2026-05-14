import React from 'react';
import classNames from 'classnames';
import Icon from '@components/icon/Icon';
import NoSearchFoundIcon from '@assets/images/no-search-found.png';

interface NoResultStateProps {
	iconName?: string;
	iconSize?: '2x' | '3x' | '4x';
	iconStyles?: React.CSSProperties;
	title?: string;
	titleTag?: React.ElementType;
	subTitle?: string;
	containerClassName?: string;
	containerStyles?: React.CSSProperties;
	isShown?: boolean;
	hasBackground?: boolean;
}

const NoResultsState: React.FC<NoResultStateProps> = ({
	iconName,
	iconSize = '2x',
	iconStyles,
	title = 'No Results Found',
	titleTag: TitleTag = 'h6',
	subTitle = 'Please try different keywords',
	containerClassName,
	containerStyles,
	isShown = true,
	hasBackground = true,
}) => {
	if (!isShown) return null;

	const sizeMap = {
		'2x': { width: 60, height: 60 },
		'3x': { width: 80, height: 80 },
		'4x': { width: 100, height: 100 },
	};

	const imageStyles = {
		...sizeMap[iconSize],
		...iconStyles,
	};

	return (
		<div
			className={classNames(
				'd-flex flex-column align-items-center justify-content-center rounded-1 gap-3',
				{ 'bg-l25-light': hasBackground },
				containerClassName,
			)}
			style={{ width: '100%', height: '100%', ...containerStyles }}>
			{iconName ? (
				<Icon
					icon={iconName}
					size={iconSize}
					className='text-gray-500'
					style={iconStyles}
				/>
			) : (
				// eslint-disable-next-line @next/next/no-img-element
				<img src={NoSearchFoundIcon} alt='no-search-results' style={imageStyles} />
			)}

			{(title || subTitle) && (
				<div className='text-center'>
					{title && <TitleTag>{title}</TitleTag>}
					{subTitle && <small className='text-muted'>{subTitle}</small>}
				</div>
			)}
		</div>
	);
};

export default NoResultsState;
