import type { Meta, StoryObj } from '@storybook/react';
import Card, {
	CardHeader,
	CardLabel,
	CardTitle,
	CardSubTitle,
	CardActions,
	CardBody,
	CardFooter,
	CardFooterLeft,
	CardFooterRight,
	CardTabItem,
} from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import Badge from '@components/bootstrap/Badge';

const meta: Meta<typeof Card> = {
	title: 'UI/Bootstrap/Card',
	component: Card,
};

export default meta;
type Story = StoryObj<typeof Card>;

export const Default: Story = {
	render: () => (
		<Card style={{ maxWidth: 400 }}>
			<CardHeader>
				<CardLabel>
					<CardTitle>Card Title</CardTitle>
					<CardSubTitle>Card subtitle</CardSubTitle>
				</CardLabel>
			</CardHeader>
			<CardBody>
				Some quick example text to build on the card title and make up the bulk of the
				card&apos;s content.
			</CardBody>
		</Card>
	),
};

export const WithActions: Story = {
	render: () => (
		<Card style={{ width: 640 }}>
			<CardHeader>
				<CardLabel icon='Info' iconColor='primary'>
					<CardTitle tag='h5'>Card with Actions</CardTitle>
					<CardSubTitle>Manage your settings</CardSubTitle>
				</CardLabel>
				<CardActions>
					<Button color='primary' size='sm'>
						Edit
					</Button>
				</CardActions>
			</CardHeader>
			<CardBody>Card body content goes here.</CardBody>
			<CardFooter>
				<CardFooterLeft>
					<Badge color='success'>Active</Badge>
				</CardFooterLeft>
				<CardFooterRight>
					<Button color='secondary' size='sm' isOutline>
						Cancel
					</Button>
				</CardFooterRight>
			</CardFooter>
		</Card>
	),
};

export const Shadows: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
			{(['sm', 'md', 'lg'] as const).map((shadow) => (
				<Card key={shadow} shadow={shadow} style={{ width: 180 }}>
					<CardBody>Shadow: {shadow}</CardBody>
				</Card>
			))}
		</div>
	),
};

export const WithBorder: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
			{(['primary', 'success', 'danger'] as const).map((color) => (
				<Card key={color} borderSize={2} borderColor={color} style={{ width: 180 }}>
					<CardBody>Border: {color}</CardBody>
				</Card>
			))}
		</div>
	),
};

export const WithTabs: Story = {
	render: () => (
		<Card hasTab style={{ maxWidth: 500 }}>
			<CardTabItem id='tab1' title='Profile' icon='Person'>
				<p>Profile tab content.</p>
			</CardTabItem>
			<CardTabItem id='tab2' title='Settings' icon='Settings'>
				<p>Settings tab content.</p>
			</CardTabItem>
			<CardTabItem id='tab3' title='Activity' icon='Timeline'>
				<p>Activity tab content.</p>
			</CardTabItem>
		</Card>
	),
};

export const Compact: Story = {
	render: () => (
		<Card isCompact style={{ maxWidth: 350 }}>
			<CardBody>Compact card — less padding.</CardBody>
		</Card>
	),
};
