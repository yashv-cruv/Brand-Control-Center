import React from 'react';
import {
	CustomizeSectionLayout,
	Divider,
	MediaPlaySection,
	PlacementSettingsSection,
	PlacementTitleSection,
	FeedScrollingBehavior,
} from './ConfigureViewForm';

interface ConfigureViewProps {
	fieldName: string;
	showVideoDetailsSection: boolean | undefined;
	showFeedScrollingBehavior: boolean;
	isReadOnly?: boolean;
	enableStyleSubTitle?: boolean;
	onValidationChange?: (hasError: boolean) => void;
}

export const ConfigureView: React.FC<ConfigureViewProps> = ({
	fieldName,
	showVideoDetailsSection,
	showFeedScrollingBehavior = false,
	isReadOnly,
	enableStyleSubTitle,
	onValidationChange,
}) => {
	return (
		<div className='row gap-4'>
			<PlacementTitleSection
				fieldName={fieldName}
				isReadOnly={isReadOnly}
				enableStyleSubTitle={enableStyleSubTitle}
			/>
			<Divider />
			<PlacementSettingsSection
				fieldName={fieldName}
				isReadOnly={isReadOnly}
				onValidationChange={onValidationChange}
			/>
			<Divider />
			<CustomizeSectionLayout
				fieldName={fieldName}
				isReadOnly={isReadOnly}
				showVideoDetailsSection={showVideoDetailsSection}
			/>

			{showFeedScrollingBehavior && (
				<>
					<Divider />
					<FeedScrollingBehavior fieldName={fieldName} isReadOnly={isReadOnly} />
				</>
			)}

			<Divider />
			<MediaPlaySection fieldName={fieldName} isReadOnly={isReadOnly} />
		</div>
	);
};
