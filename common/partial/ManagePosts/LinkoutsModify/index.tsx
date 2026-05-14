import { useState } from 'react';
import Button from '@components/bootstrap/Button';
import { hasPermission } from '@common/function/permissionUtils';
import AddLinkDrawer from './AddLinkDrawer';
import AddLinkModal from './AddLinkModal';
import ReorderLinks from './ReorderLinks';
import { TUrlSuggestion } from './UrlSuggestions';

type TLink = {
	id: string;
	image: string;
	link: string;
	position: number;
	title: string;
};

type TLinkout = {
	cta_text: string;
	cta_link: string;
	cta_metadata?: any;
	style: number;
	links: TLink[];
};

const LinkoutsModify = ({
	linkouts,
	onLinkoutsReorder,
	onAddOrUpdateLinkout,
	onRemoveLinkout,
	isDrawer = true,
	videoId,
	loopId,
	permissionId,
	suggestions,
	onSuggestionsUpdate,
	brandId,
	source,
}: {
	linkouts: TLinkout[] | [];
	onLinkoutsReorder: (links: TLink[]) => void;
	onAddOrUpdateLinkout: (link: TLink) => void;
	onRemoveLinkout: (position: number) => void;
	isDrawer?: boolean;
	videoId?: string;
	loopId?: string;
	permissionId: string;
	suggestions?: TUrlSuggestion[];
	onSuggestionsUpdate?: (suggestions: TUrlSuggestion[]) => void;
	brandId?: number;
	source?: 'sponsorship';
}) => {
	const [addLinkModal, setIsAddLinkModal] = useState(false);
	const [isOpenAddLink, setIsOpenAddLink] = useState(false);
	const [itemToEdit, setItemToEdit] = useState<TLink | null>(null);

	// Extract existing linkout URLs
	const existingLinkoutUrls = linkouts?.[0]?.links?.map((link: TLink) => link.link) || [];
	const canEdit = permissionId === 'sponsorship' ? hasPermission(permissionId, 'edit') : true;

	const addLinkButtonElement = (
		<Button
			color='primary'
			onClick={() => {
				if (!canEdit) return;
				setItemToEdit(null);
				if (isDrawer) {
					setIsAddLinkModal(true);
				} else {
					setIsAddLinkModal(true);
				}
			}}
			isLight={source !== 'sponsorship'}
			isLink={source === 'sponsorship'}
			className='flex-nowrap'
			icon='Add'
			isDisable={!canEdit || (isDrawer && linkouts[0]?.links?.length >= 4)}>
			Add Link
		</Button>
	);

	return (
		<>
			{!source && (
				<div className='d-flex align-items-center justify-content-between mb-3'>
					<h6 className='text-gray-800 mb-0 fs-14px fw-medium'>
						{isDrawer ? 'Links' : 'Link'}
					</h6>

					{addLinkButtonElement}
				</div>
			)}

			<ReorderLinks
				linkouts={linkouts?.[0]?.links ?? []}
				onLinkoutsReorder={onLinkoutsReorder}
				onLinkEdit={(props) => {
					setItemToEdit(props);
					if (isDrawer) {
						setIsAddLinkModal(true);
					} else {
						setIsOpenAddLink(true);
					}
				}}
				onLinkRemove={onRemoveLinkout}
				permissionStatus={!hasPermission(permissionId, 'edit')}
			/>

			{source === 'sponsorship' && existingLinkoutUrls.length <= 3 && (
				<div>{addLinkButtonElement}</div>
			)}

			<AddLinkDrawer
				details={itemToEdit}
				isDrawerOpen={addLinkModal}
				setIsDrawerOpen={setIsAddLinkModal}
				onAddOrUpdate={(prop) => {
					onAddOrUpdateLinkout(prop);
				}}
				suggestionsLinks={suggestions}
				videoId={videoId}
				linkouts={linkouts}
				onSuggestionsUpdate={onSuggestionsUpdate}
				existingLinkoutUrls={existingLinkoutUrls}
				brandId={brandId}
			/>

			{isOpenAddLink && (
				<AddLinkModal
					details={itemToEdit}
					onAddOrUpdate={(prop) => onAddOrUpdateLinkout(prop)}
					onSetClose={() => setIsOpenAddLink(false)}
					isDrawer={isDrawer}
					videoId={videoId}
					loopId={loopId}
					brandId={brandId}
				/>
			)}
		</>
	);
};

export default LinkoutsModify;
