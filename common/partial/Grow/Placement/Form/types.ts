export interface Section {
	title: string;
	sub_title: string;
	cover: string;
	thumbnail: string;
	subTitleToggle: boolean;
	metaDescription: string;
	position: number;
	_id: string;
}

export interface Style {
	title: string;
	subTitleToggle: boolean;
	subTitle: string;

	sections: Section[];
	consumerJourney: string[];
	categories: Record<string, any>;
	restrictions: {
		pinnedOnly: boolean;
		sameUrlOnly: boolean;
		sameBrandOnly: boolean;
		recommendationOnly: boolean;
	};
	contentMapping: {
		uniqueVideoSection: boolean;
		linkoutVideosOnly: boolean;
	};
}

export interface StyleFormValues {
	styles: Style[];
}
