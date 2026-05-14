export interface TFormData {
	environments: Environments;
}

export interface Environments {
	web: App;
	app: App;
}

export interface App {
	linkout_delay: LinkoutDelay;
	style: Style;
	linkouts_inappbrowser: 'inApp' | 'external';
	linkout_source_preference?:
		| 'my_own_brand_domains'
		| 'my_network_of_brand_domains'
		| 'genuin_in_network_brand_domains'
		| 'any_relevant_open_web_domains';
}

export interface LinkoutDelay {
	appear_after: number;
	type: number;
}

export interface Style {
	show_arrow: boolean;
	corner_radius: number;
	button_color: string;
	button_text_color: string;
}
