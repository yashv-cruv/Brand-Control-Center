import type { Meta, StoryObj } from '@storybook/react';
import Link from 'next/link';
import Button from '@components/bootstrap/Button';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import { AuthLayout, AuthHeader, AuthContent, AuthFooter, BrandCard } from '@common/partial/Auth';

const meta: Meta<typeof AuthLayout> = {
	title: 'Components/Common/Auth/AuthLayout',
	component: AuthLayout,
	tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof AuthLayout>;

/** The bare card shell. Wrap any auth screen content inside. */
export const Shell: Story = {
	render: () => (
		<AuthLayout>
			<div className='row g-4 p-2'>
				<div className='col-12 text-center text-gray-600'>Content goes here</div>
			</div>
		</AuthLayout>
	),
};

/** AuthHeader in isolation — title + plain-text subtitle. */
export const Header: Story = {
	render: () => (
		<AuthLayout>
			<div className='row g-4'>
				<AuthHeader
					title='Log Into Your Account'
					subtitle='Enter your credentials to access your dashboard.'
				/>
			</div>
		</AuthLayout>
	),
};

/** AuthHeader with a ReactNode subtitle (inline link). */
export const HeaderWithLinkSubtitle: Story = {
	render: () => (
		<AuthLayout>
			<div className='row g-4'>
				<AuthHeader
					title='Create Your Account'
					subtitle={
						<>
							Already have an account?{' '}
							<Link href='/login' className='fw-semibold text-decoration-none'>
								Log in
							</Link>
						</>
					}
				/>
			</div>
		</AuthLayout>
	),
};

/** Full sign-in screen composition: header → form fields → CTA + footer link. */
export const SignIn: Story = {
	render: () => (
		<AuthLayout>
			<div className='row g-4'>
				<AuthHeader
					title='Log Into Your Account'
					subtitle='Enter your credentials to access your dashboard.'
				/>

				<AuthContent>
					<div className='row g-3'>
						<FormGroup className='col-12' id='sb-email' label='Enter Email Address'>
							<Input type='email' />
						</FormGroup>
						<FormGroup className='col-12' id='sb-password' label='Enter Password'>
							<Input type='password' />
						</FormGroup>
					</div>
				</AuthContent>

				<AuthFooter>
					<Button color='dark' className='w-100'>
						Log In
					</Button>
					<p className='text-center w-100 m-0'>
						Don&apos;t have an account?{' '}
						<Link href='/signup' className='fw-semibold text-decoration-none'>
							Sign up
						</Link>
					</p>
				</AuthFooter>
			</div>
		</AuthLayout>
	),
};

/** Forgot-password flow: single email field + back link. */
export const ForgotPassword: Story = {
	render: () => (
		<AuthLayout>
			<div className='row g-4'>
				<AuthHeader
					title='Forgot Your Password?'
					subtitle="Enter your email and we'll send you a reset link."
				/>

				<AuthContent>
					<FormGroup id='sb-reset-email' label='Enter Email Address'>
						<Input type='email' />
					</FormGroup>
				</AuthContent>

				<AuthFooter>
					<Button color='dark' className='w-100'>
						Send Reset Link
					</Button>
					<p className='text-center w-100 m-0'>
						Remember your password?{' '}
						<Link href='/login' className='fw-semibold text-decoration-none'>
							Log in
						</Link>
					</p>
				</AuthFooter>
			</div>
		</AuthLayout>
	),
};

/** Brand picker — shown after login when the user belongs to multiple brands. */
export const ChooseBrand: Story = {
	render: () => (
		<AuthLayout>
			<div className='row g-4'>
				<AuthHeader
					title='Choose a Brand'
					subtitle="Select the brand you'd like to manage."
				/>

				<AuthContent>
					<div className='d-flex flex-column gap-2'>
						{[
							{ name: 'Acme Corp', communitiesCount: 12 },
							{ name: 'TechHub Studios', communitiesCount: 7 },
							{ name: 'Design Co.', communitiesCount: 3 },
						].map((brand) => (
							<BrandCard
								key={brand.name}
								logo=''
								name={brand.name}
								communitiesCount={brand.communitiesCount}
								displayArrowButton
								onBrandClick={() => {}}
							/>
						))}
					</div>
				</AuthContent>

				<AuthFooter>
					<p className='text-center w-100 m-0'>
						<Link href='/login' className='fw-semibold text-decoration-none'>
							Try a different email
						</Link>
					</p>
				</AuthFooter>
			</div>
		</AuthLayout>
	),
};
