import type { Meta, StoryObj } from '@storybook/react';
import Accordion, { AccordionItem } from '@components/bootstrap/Accordion';

const meta: Meta<typeof Accordion> = {
	title: 'UI/Bootstrap/Accordion',
	component: Accordion,
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof Accordion>;

export const Default: Story = {
	render: () => (
		<Accordion id='accordion-default'>
			<AccordionItem id='item1' title='What is BCC?'>
				BCC (Brand Control Center) is a platform for managing brand assets and settings.
			</AccordionItem>
			<AccordionItem id='item2' title='How do I add a user?'>
				Go to the Users section and click the invite button.
			</AccordionItem>
			<AccordionItem id='item3' title='Can I customize themes?'>
				Yes, you can customize colors, logos, and more from the Brand section.
			</AccordionItem>
		</Accordion>
	),
};

export const Flush: Story = {
	render: () => (
		<Accordion id='accordion-flush' isFlush>
			<AccordionItem id='f1' title='Section One'>
				Content for section one.
			</AccordionItem>
			<AccordionItem id='f2' title='Section Two'>
				Content for section two.
			</AccordionItem>
			<AccordionItem id='f3' title='Section Three'>
				Content for section three.
			</AccordionItem>
		</Accordion>
	),
};

export const WithIcons: Story = {
	render: () => (
		<Accordion id='accordion-icons' color='success'>
			<AccordionItem id='i1' icon='Info' title='Information'>
				Some useful information here.
			</AccordionItem>
			<AccordionItem id='i2' icon='Settings' title='Settings'>
				Configure your preferences.
			</AccordionItem>
			<AccordionItem id='i3' icon='Help' title='Help'>
				Need assistance? Check here.
			</AccordionItem>
		</Accordion>
	),
};

export const NoneOpen: Story = {
	render: () => (
		<Accordion id='accordion-none' activeItemId={false}>
			<AccordionItem id='n1' title='All Collapsed'>
				This starts collapsed.
			</AccordionItem>
			<AccordionItem id='n2' title='Also Collapsed'>
				This too.
			</AccordionItem>
		</Accordion>
	),
};
