'use client';

import { memo, useCallback, useMemo } from 'react';
import { useFormikContext } from 'formik';
import LinkoutsModify from '@common/partial/ManagePosts/LinkoutsModify';
import AddToggleButton from '@common/partial/ManagePosts/AddToggleButton';
import { LinkoutCellProps, TLink, TLinkout } from '../types';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const LinkoutCell = memo(({ rowId: _rowId, field, linkouts, onChange }: LinkoutCellProps) => {
	const formikCtx = useFormikContext();

	const linkout: TLinkout = useMemo((): TLinkout => {
		if (Array.isArray(linkouts) && linkouts.length > 0) {
			return linkouts[0];
		}
		return { cta_link: '', cta_text: '', style: 1, links: [] as TLink[] };
	}, [linkouts]);

	const reorderLinks = useCallback(
		(reorderedLinks: TLink[]) => {
			onChange([{ ...linkout, links: reorderedLinks }]);
		},
		[linkout, onChange],
	);

	const addOrUpdateLinkout = useCallback(
		(newLink: TLink) => {
			const existingLinks = linkout?.links || [];
			const isUpdate = existingLinks.some((link) => link.position === newLink.position);

			const updatedLinks: TLink[] = isUpdate
				? existingLinks.map((link) =>
						link.position === newLink.position ? { ...newLink } : link,
					)
				: [...existingLinks, { ...newLink, position: existingLinks.length + 1 }];

			onChange([{ ...linkout, links: updatedLinks }]);
		},
		[linkout, onChange],
	);

	const removeLinkout = useCallback(
		(processId: number) => {
			const updatedLinks = (linkout?.links || []).filter(
				(link) => link.position !== processId,
			);
			const positionReApply = updatedLinks.map((link, idx) => ({
				...link,
				position: idx + 1,
			}));
			onChange([{ ...linkout, links: positionReApply }]);
		},
		[linkout, onChange],
	);

	return (
		<td style={{ verticalAlign: 'top' }}>
			<div className='d-flex flex-column' style={{ gap: '8px', maxWidth: '350px' }}>
				<LinkoutsModify
					linkouts={linkouts}
					onLinkoutsReorder={reorderLinks}
					onAddOrUpdateLinkout={addOrUpdateLinkout}
					onRemoveLinkout={removeLinkout}
					permissionId='sponsorship'
					source='sponsorship'
				/>

				{linkout && linkout.links.length > 0 && (
					<AddToggleButton
						formik={formikCtx as any}
						ctaLink={linkout.cta_link ?? ''}
						linkouts={[linkout]}
						existingLinkoutUrls={linkout.links.map(({ link }) => link)}
						fieldsConfig={{
							toggleButtonFieldName: `${field}.activeStatus`,
							ctaLinkFieldName: `${field}.linkouts.0.cta_link`,
							ctaTextFieldName: `${field}.linkouts.0.cta_text`,
						}}
						containerClassName='mx-0'
						permissionId='sponsorship'
					/>
				)}
			</div>
		</td>
	);
});

LinkoutCell.displayName = 'LinkoutCell';

export default LinkoutCell;
