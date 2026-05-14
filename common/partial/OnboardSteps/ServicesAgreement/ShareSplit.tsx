import { useEffect, useState } from 'react';
import classNames from 'classnames';
import Button from '@components/bootstrap/Button';
import Input from '@components/bootstrap/forms/Input';
import { updateBrandShareAPI } from '@lib/api/agreement';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import { hasPermission } from '@common/function/permissionUtils';
import { useOptionsStore } from '@providers/store';
import Icon from '@components/icon/Icon';
import { shareSplitCardStyles } from './styles';

interface ShareSplitProps {
	shares: { genuin: string; brand: string };
	brandName: string;
	isSuperAdmin: boolean;
}

type CardProps = {
	title: string;
	percentage: string;
	color: 'primary' | 'secondary';
	isDisabled: boolean;
	isEditable: boolean;
	isSuperAdmin: boolean;
	onEdit: () => void;
	onPercentageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

const ShareCard = ({
	title,
	percentage,
	color,
	isDisabled,
	isEditable,
	isSuperAdmin,
	onEdit,
	onPercentageChange,
}: CardProps) => {
	const styles = shareSplitCardStyles();
	const { brandInfo } = useOptionsStore();

	return (
		<div
			className={classNames(
				'd-flex align-items-center justify-content-between border border-radius-12 p-3 user-select-none',
				{
					[styles.primary]: color === 'primary',
					[styles.secondary]: color === 'secondary',
					disabled: isDisabled,
				},
			)}>
			<h5 className='fw-semibold m-0'>{title}</h5>
			<span className='d-flex align-items-center justify-content-center'>
				<Input
					value={percentage}
					onChange={onPercentageChange}
					disabled={!isEditable}
					component='NumberFormat'
					// @ts-ignore
					allowNegative={false}
					decimalScale={0}
					maxLength={2}
				/>
				{!isEditable && <h2 className='m-0'>%</h2>}

				{!isEditable &&
					!isDisabled &&
					isSuperAdmin &&
					brandInfo?.traffic !== 'under 1M' &&
					hasPermission('term_sheet', 'edit') && (
						<Button
							icon='Edit'
							className='flex-shrink-0'
							isOutline={false}
							isDisable={isDisabled}
							tabIndex={isDisabled ? 0 : 1}
							onClick={onEdit}
						/>
					)}
			</span>
		</div>
	);
};

const ShareSplit = ({ shares, brandName, isSuperAdmin }: ShareSplitProps) => {
	const [editableCard, setEditableCard] = useState<string | null>(null);
	const [shareValues, setShareValues] = useState({ ...shares });
	const [isUpdating, setIsUpdating] = useState(false);

	useEffect(() => {
		setShareValues({ ...shares });
	}, [shares]);

	const handlePercentageChange =
		(card: 'genuin' | 'brand') => (e: React.ChangeEvent<HTMLInputElement>) => {
			const value = parseInt(e.target.value, 10);

			if (Number.isNaN(value)) {
				setShareValues((prev) => ({ ...prev, [card]: '' }));
				return;
			}

			if (value === 0 || value < 0 || value > 100) return;

			setShareValues(() => ({
				genuin: card === 'genuin' ? value.toString() : (100 - value).toString(),
				brand: card === 'brand' ? value.toString() : (100 - value).toString(),
			}));
		};

	const updateBrandShare = () => {
		const payload = {
			brand_share: Number(shareValues.brand),
			genuin_share: Number(shareValues.genuin),
		};
		setIsUpdating(true);
		updateBrandShareAPI(payload)
			.then((data) => {
				if (data.code === 200) {
					showNotification(
						<>
							<Icon icon='Check' color='success' size='lg' className='me-2' /> Rev
							share percentage has been updated.
						</>,
						'',
					);
					setShareValues({ ...shareValues });
					setEditableCard(null);
				}
			})
			.catch(() => showNotification('Error', 'Please try again later'))
			.finally(() => setIsUpdating(false));
	};

	return (
		<>
			<ShareCard
				title={`${brandName} share`}
				percentage={shareValues.brand}
				color='secondary'
				isDisabled={editableCard === 'genuin'}
				isEditable={editableCard === 'brand'}
				onPercentageChange={handlePercentageChange('brand')}
				onEdit={() => setEditableCard('brand')}
				isSuperAdmin={isSuperAdmin}
			/>
			<ShareCard
				title="Genuin's share"
				percentage={shareValues.genuin}
				color='primary'
				isDisabled={editableCard === 'brand'}
				isEditable={editableCard === 'genuin'}
				onPercentageChange={handlePercentageChange('genuin')}
				onEdit={() => setEditableCard('genuin')}
				isSuperAdmin={isSuperAdmin}
			/>

			{editableCard && (
				<div className='d-flex justify-content-end gap-3'>
					<Button
						isOutline
						color='primary'
						className='rounded-1'
						isDisable={isUpdating}
						onClick={() => {
							setShareValues({ ...shares });
							setEditableCard(null);
						}}>
						Cancel
					</Button>
					<Button
						color='primary'
						className='rounded-1'
						isDisable={
							isUpdating ||
							Object.values(shareValues).some((val) => val === '') ||
							JSON.stringify(shareValues) === JSON.stringify(shares)
						}
						onClick={updateBrandShare}>
						{isUpdating && <Spinner isSmall inButton />}
						Save
					</Button>
				</div>
			)}
		</>
	);
};

export default ShareSplit;
