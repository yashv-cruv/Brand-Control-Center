import Link from 'next/link';
import classNames from 'classnames';
import { type MouseEventHandler } from 'react';
import { EXTERNAL_LINKS } from '@common/data/externalLinks';

type CtaButtonProps = {
	link: string;
	text?: string | null;
	className?: string;
	onClick?: MouseEventHandler<HTMLAnchorElement>;
};

const CtaButton = ({ link, text, className, onClick }: CtaButtonProps) => {
	return (
		<Link
			target='_blank'
			href={link || EXTERNAL_LINKS.BEGENUIN.HOME}
			className={classNames(
				'd-flex w-100 align-items-center py-2 justify-content-center btn btn-info mt-2 border-radius-8',
				className,
			)}
			onClick={onClick}>
			{text || 'View More'}
		</Link>
	);
};

export default CtaButton;
