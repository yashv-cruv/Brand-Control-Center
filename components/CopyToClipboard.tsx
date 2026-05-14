import React, { useRef, useState } from 'react';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import { CardCodeView } from '@components/bootstrap/Card';

interface CopyToClipboardProps {
	code: any;
	link?: string;
}

const CopyToClipboard: React.FC<CopyToClipboardProps> = ({ code, link }) => {
	const SDK_LINK = `${process.env.NEXT_PUBLIC_SDK_URL}/sdk-docs/${link}`;

	const [copy, setCopy] = useState(false);
	const codeRef = useRef<HTMLDivElement>(null);

	const copyCodeToClipboard = () => {
		if (codeRef.current) {
			navigator.clipboard
				.writeText(codeRef.current.innerText)
				.then(() => {
					setCopy(true);
					setTimeout(() => {
						setCopy(false);
					}, 3000);
				})
				.catch((err) => {
					console.error('Failed to copy code: ', err);
				});
		}
	};

	return (
		<div className='col'>
			<div ref={codeRef} className='position-relative mb-4'>
				<CardCodeView customStyle={{ paddingRight: '45px' }}>{code}</CardCodeView>
				<Button
					isLink
					onClick={copyCodeToClipboard}
					className='position-absolute end-0 bg-transparent top-0'>
					<Icon
						size='lg'
						icon={copy ? 'Done' : 'ContentCopy'}
						title='Copy'
						color='primary'
					/>
				</Button>
			</div>
			{link && (
				<p className='bg-light-100 border-radius-8 border text-gray-700 fw-medium padding-bottom-8 padding-left-12 padding-right-12 padding-top-8'>
					Detailed documentation is available{' '}
					<a
						className='text-primary text-decoration-underline fw-semibold'
						rel='noreferrer'
						target='_blank'
						href={SDK_LINK}>
						here.
					</a>
				</p>
			)}
		</div>
	);
};

export default CopyToClipboard;
