import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import ConfidenceBadge from '@components/ConfidenceBadge';
import Spinner from '@components/bootstrap/Spinner';
import { createUseStyles } from 'react-jss';
import { useRef, useEffect } from 'react';

export type TUrlSuggestion = {
	id: string;
	url: string;
	confidence: number;
	title?: string;
	image?: string;
};

interface IUrlSuggestionsDropdown {
	items?: TUrlSuggestion[];
	isVisible: boolean;
	onSelect: (item: TUrlSuggestion) => void;
	onClose: () => void;
	onResync: () => void;
	isResyncLoading?: boolean;
	onMouseDown?: () => void;
}

const useStyles = createUseStyles({
	listItem: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		padding: '8px 12px',
		margin: '2px 0px',
		cursor: 'pointer',
		borderRadius: '8px',
		border: 'none',
		width: '100%',
		transition: 'background-color 0.2s ease',
		'&:hover': {
			backgroundColor: '#EDF0FF',
		},
	},
});

const UrlSuggestionsDropdown = ({
	items,
	isVisible,
	onSelect,
	onClose,
	onResync,
	isResyncLoading = false,
	onMouseDown,
}: IUrlSuggestionsDropdown) => {
	const classes = useStyles();
	const dropdownRef = useRef<HTMLDivElement | null>(null);

	// Close dropdown if clicked outside
	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
				onClose();
			}
		};

		if (isVisible) {
			document.addEventListener('mousedown', handleClickOutside);
		}

		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, [isVisible, onClose]);

	if (!isVisible || items?.length === 0) return null;

	return (
		<div
			ref={dropdownRef}
			onMouseDown={() => {
				if (onMouseDown) onMouseDown();
			}}
			role='presentation'
			tabIndex={-1}
			className='position-absolute w-100 bg-white border border-gray-200 rounded shadow-sm mt-2 z-10 overflow-scroll'>
			<div className='px-3 py-1 d-flex align-items-center justify-content-between'>
				<strong className='text-gray-700 fs-14px'>Suggested Links</strong>
				<Button
					size='sm'
					onClick={onResync}
					isDisable={isResyncLoading}
					className='border-0 fw-normal'>
					{isResyncLoading ? (
						<Spinner isSmall inButton />
					) : (
						<Icon icon='Sync' size='sm' />
					)}
					Re-sync links
				</Button>
			</div>
			{items?.map((item) => (
				<Button key={item.id} onClick={() => onSelect(item)} className={classes.listItem}>
					<div className='d-flex align-items-center gap-2 flex-grow-1 overflow-hidden'>
						<Icon
							icon='Link'
							size='lg'
							className='flex-shrink-0 text-gray-600 fs-20px'
						/>
						<div
							className='fw-normal text-gray-900 fs-12px text-start'
							style={{ wordBreak: 'break-all', paddingRight: '24px' }}>
							{item.url}
						</div>
					</div>

					<ConfidenceBadge confidence={item.confidence} className='flex-shrink-0' />
				</Button>
			))}
		</div>
	);
};

export default UrlSuggestionsDropdown;
