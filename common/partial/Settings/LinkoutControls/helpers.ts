export type TActionType = keyof typeof actionTypes;

/* field__name __ value */
export const actionTypes = {
	linkout_delay__type__custom: 'link-delay-custom',
	linkout_delay__appear_after: 'link-delay-custom',
	linkout_delay__type__immediately: 'link-delay-immediately',
	linkout_delay__type__always_visible: 'link-delay-always-visible',
	cta_config_change: 'cta-config-change',
	linkouts_inappbrowser__in_app: 'link-inappbrowser-in-app',
	linkouts_inappbrowser__external: 'link-inappbrowser-external',
	default: 'default',
};

// Function to create the config object
export const createConfig = (values: any) => ({
	linkout_delay__type: Number(values.linkout_delay__type),
	linkout_delay__appear_after: values.linkout_delay__appear_after || 10,
	linkouts_inappbrowser: values.linkouts_inappbrowser,
});
