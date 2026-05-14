import type { Meta, StoryObj } from '@storybook/react';
import Carousel from '@components/bootstrap/Carousel';

const meta: Meta<typeof Carousel> = {
	title: 'UI/Bootstrap/Carousel',
	component: Carousel,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof Carousel>;

const slides = [
	{
		src: 'https://picsum.photos/seed/slide1/800/400',
		altText: 'Slide 1',
		captionHeader: 'First Slide',
		captionText: 'Some representative placeholder content for the first slide.',
	},
	{
		src: 'https://picsum.photos/seed/slide2/800/400',
		altText: 'Slide 2',
		captionHeader: 'Second Slide',
		captionText: 'Some representative placeholder content for the second slide.',
	},
	{
		src: 'https://picsum.photos/seed/slide3/800/400',
		altText: 'Slide 3',
		captionHeader: 'Third Slide',
		captionText: 'Some representative placeholder content for the third slide.',
	},
];

const Wrapper = ({ children }: { children: any }) => (
	<div style={{ maxWidth: 800, margin: '0 auto', width: '100%' }}>{children}</div>
);

export const Default: Story = {
	render: () => (
		<Wrapper>
			<Carousel items={slides} />
		</Wrapper>
	),
};

export const NoIndicators: Story = {
	render: () => (
		<Wrapper>
			<Carousel items={slides} isIndicators={false} />
		</Wrapper>
	),
};

export const NoControls: Story = {
	render: () => (
		<Wrapper>
			<Carousel items={slides} isControl={false} />
		</Wrapper>
	),
};

export const FadeTransition: Story = {
	render: () => (
		<Wrapper>
			<Carousel items={slides} isFade />
		</Wrapper>
	),
};

export const DarkMode: Story = {
	render: () => (
		<Wrapper>
			<Carousel items={slides} isDark />
		</Wrapper>
	),
};

export const Rounded: Story = {
	render: () => (
		<Wrapper>
			<Carousel items={slides} rounded={3} />
		</Wrapper>
	),
};

export const SlideOnly: Story = {
	render: () => (
		<Wrapper>
			<Carousel items={slides} isIndicators={false} isControl={false} />
		</Wrapper>
	),
};
