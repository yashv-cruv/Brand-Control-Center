import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import ScrollspyNav from '@components/bootstrap/ScrollspyNav';

const meta: Meta<typeof ScrollspyNav> = {
	title: 'UI/Bootstrap/ScrollspyNav',
	component: ScrollspyNav,
	parameters: { layout: 'fullscreen' },
};
export default meta;
type Story = StoryObj<typeof ScrollspyNav>;

const sections = ['section-1', 'section-2', 'section-3', 'section-4'];

export const Default: Story = {
	render: () => {
		const [activeId, setActiveId] = useState<string | null>(null);

		return (
			<div style={{ display: 'flex' }}>
				{/* Sticky sidebar — stays fixed while page scrolls */}
				<nav
					style={{
						position: 'sticky',
						top: 0,
						alignSelf: 'flex-start',
						width: 180,
						padding: '1rem',
						borderRight: '1px solid #dee2e6',
					}}>
					<p style={{ fontWeight: 600, marginBottom: '0.75rem' }}>On this page</p>
					<ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
						<ScrollspyNav
							items={sections}
							tag='span'
							offset={-80}
							setActiveId={setActiveId}>
							{sections.map((id) => (
								<li key={id} style={{ marginBottom: '0.5rem' }}>
									<a
										href={`#${id}`}
										style={{
											color:
												activeId === id ? 'var(--bs-primary)' : 'inherit',
											fontWeight: activeId === id ? 600 : 400,
											textDecoration: 'none',
										}}>
										{id
											.replace('-', ' ')
											.replace(/\b\w/g, (c) => c.toUpperCase())}
									</a>
								</li>
							))}
						</ScrollspyNav>
					</ul>
				</nav>

				{/* Content — flows naturally so window scrolls */}
				<div style={{ flex: 1, padding: '2rem' }}>
					{sections.map((id, i) => (
						<section
							key={id}
							id={id}
							style={{
								minHeight: '100vh',
								marginBottom: '2rem',
								padding: '1.5rem',
								background: i % 2 === 0 ? 'var(--bs-light)' : 'var(--bs-white)',
								borderRadius: 8,
							}}>
							<h2>{id.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</h2>
							<p>
								Scroll down — the nav on the left will highlight the active section.
							</p>
							{Array.from({ length: 6 }).map((_, j) => (
								// eslint-disable-next-line react/no-array-index-key
								<p key={j}>
									Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do
									eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut
									enim ad minim veniam, quis nostrud exercitation ullamco.
								</p>
							))}
						</section>
					))}
				</div>
			</div>
		);
	},
};
