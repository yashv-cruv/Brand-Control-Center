import React from 'react';
import classNames from 'classnames';
import Tooltips from '@components/bootstrap/Tooltips';
import { START_DELAY } from '@lib/constants';
import Icon from '@components/icon/Icon';
import Link from 'next/link';

interface TableCellTitleWithLinkProps {
	title: string;
	titlePrefix?: string;
	toolTipText?: string;
	redirectTo?: string;
	linkTarget?: '_self' | '_blank' | '_parent' | '_top';
	hasTextTruncate?: boolean;
	showToolTipIcon?: boolean;
}

const TableCellTitleWithLink: React.FC<TableCellTitleWithLinkProps> = ({
	title,
	titlePrefix,
	toolTipText,
	redirectTo,
	linkTarget = '_blank',
	hasTextTruncate = false,
	showToolTipIcon = true,
}) => {
	const baseTextClass = classNames('fw-normal text-gray-900', {
		'wb-break-all text-overflow-clamp-1': hasTextTruncate,
	});

	if (!title) return null;

	// Case 1: Tooltip + Link
	if (redirectTo && toolTipText) {
		return (
			<Tooltips
				title={
					showToolTipIcon ? (
						<>
							<Icon icon='OpenInNew' /> {toolTipText}
						</>
					) : (
						toolTipText
					)
				}
				className='mb-2 opacity-100'
				flip={['top', 'right']}
				startDelay={START_DELAY}>
				<Link
					href={redirectTo}
					rel='noreferrer'
					target={linkTarget}
					className={classNames('hover-blue-text text-decoration-none', baseTextClass)}
					onClick={(e) => e.stopPropagation()}>
					{titlePrefix}
					{title}
				</Link>
			</Tooltips>
		);
	}

	// Case 2: Only Tooltip
	if (toolTipText) {
		return (
			<Tooltips
				title={toolTipText}
				className='mb-2 opacity-100'
				flip={['top', 'right']}
				startDelay={START_DELAY}>
				<span className={baseTextClass}>{title}</span>
			</Tooltips>
		);
	}

	// Case 3: Only Link
	if (redirectTo) {
		return (
			<Link
				href={redirectTo}
				rel='noreferrer'
				target={linkTarget}
				className={classNames('hover-blue-text text-decoration-none', baseTextClass)}
				onClick={(e) => e.stopPropagation()}>
				{title}
			</Link>
		);
	}

	// Case 4: Plain Title
	return <span className={baseTextClass}>{title}</span>;
};

export default TableCellTitleWithLink;
