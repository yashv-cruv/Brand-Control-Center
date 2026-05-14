import { FC, useState } from 'react';
import { useClipboard } from 'use-clipboard-copy';
import Icon from './icon/Icon';
import Button from './bootstrap/Button';

interface IClipboardCopy {
	classNames?: string | undefined;
	iconSize?: 'sm' | 'md' | 'lg' | '2x' | '3x' | '4x' | '5x' | '6x' | '7x' | '8x' | '9x' | '10x';
	content: string | number | undefined;
	type?: 'button' | 'icon';
}

const ClipboardCopyIcon: FC<IClipboardCopy> = ({
	classNames,
	content,
	iconSize,
	type = 'icon',
}) => {
	const [isCopied, setIsCopied] = useState(false);
	const clipboard = useClipboard();

	const handleCopy = () => {
		setIsCopied(true);
		clipboard.copy(content?.toString());

		setTimeout(() => {
			setIsCopied(false);
		}, 500);
	};

	if (type === 'button') {
		return (
			<Button
				icon={isCopied ? 'Done' : 'ContentCopy'}
				shadow='none'
				color='primary'
				isLink
				onClick={handleCopy}
				isDisable={isCopied}
				className='fs-12px fw-semibold'>
				{isCopied ? 'Copied' : 'Copy Link'}
			</Button>
		);
	}

	return (
		<Icon
			title='Copy'
			className={`cursor-pointer flex-shrink-0 ${classNames}`}
			icon={isCopied ? 'Done' : 'ContentCopy'}
			color='primary'
			size={iconSize || 'md'}
			onClick={handleCopy}
		/>
	);
};

export default ClipboardCopyIcon;
