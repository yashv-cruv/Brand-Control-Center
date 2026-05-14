import React, { FC, useEffect } from 'react';
import { useFormik } from 'formik';
import classNames from 'classnames';
import Checks from '@components/bootstrap/forms/Checks';
import Button from '@components/bootstrap/Button';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Input from '@components/bootstrap/forms/Input';
import Select from '@components/bootstrap/forms/Select';
import { Options } from '@components/bootstrap/Option';
import { embedPadding } from '@common/partial/Embed/functions';
import { updateEmbedAPI } from '@lib/api/embed';
import useDebounce from '../../../hooks/useDebounce';
import { TFormValues, TOption, TShowField } from './type';

interface ICustomisation {
	showField: TShowField | null;
	embedDetails: any;
	onUpdate(data: any): void;
}

const options: TOption[] = [
	{
		title: 'Show Navigation',
		description: 'Navigation should be shown or hidden',
		toggle: 'show_navigation',
	},
	{
		title: 'Responsive',
		description: 'Disable toggle to restrict dynamic content re-sizing.',
		toggle: 'responsive',
	},
	{
		title: 'Autoplay',
		description: 'Disable autoplay to stop automatic content playbacks.',
		toggle: 'autoplay',
	},
	{
		title: 'Carousel Icon',
		description: 'Show or hide arrows to match your design.',
		toggle: 'carousel_icon',
	},
	{
		title: 'Show Heading',
		description: 'Show or hide heading from the section.',
		toggle: 'show_heading',
	},
];

const Customisation: FC<ICustomisation> = ({ showField, embedDetails, onUpdate }) => {
	const formik = useFormik<TFormValues>({
		initialValues: {
			show_navigation: embedDetails?.customization?.show_navigation || false,
			width: embedDetails?.customization?.dimensions?.width || 0,
			height: embedDetails?.customization?.dimensions?.height || 0,
			autoplay: embedDetails?.customization?.autoplay || false,
			responsive: embedDetails?.customization?.is_responsive || false,
			padding: embedDetails?.customization?.padding || '8px',
			show_heading: embedDetails?.customization?.heading?.is_shown || false,
			heading_text: embedDetails?.customization?.heading?.text || '',
			carousel_icon: embedDetails?.customization?.is_carousel_icon || false,
		},
		enableReinitialize: true,
		onSubmit: (values) => {
			// eslint-disable-next-line @typescript-eslint/no-use-before-define
			updateEmbed(values);
		},
	});

	const updateEmbed = (values: any) => {
		const customization = {
			show_navigation: values.show_navigation,
			dimensions: {
				width: values.width,
				height: values.height,
			},
			autoplay: values.autoplay,
			cta_button: {
				text: '',
				url: '',
			},
			is_responsive: values.responsive,
			padding: values.padding,
			heading: {
				is_shown: values.show_heading,
				text: values.heading_text,
			},
			is_carousel_icon: values.carousel_icon,
		};

		const payload = {
			...embedDetails,
			customization,
		};

		updateEmbedAPI(embedDetails._id, payload)
			.then((data) => {
				if (data.code === 200) {
					onUpdate(data.data);
				}
			})
			.catch((error) => {
				console.error('UPDATE EMBED ERROR::', error);
			});
	};

	// Debounce the form on change width and height
	const debouncedSubmit = useDebounce(formik.handleSubmit, 500);

	useEffect(() => {
		if (formik.values.width || formik.values.height) {
			debouncedSubmit();
		}
	}, [formik.values.width, formik.values.height, debouncedSubmit]);

	return (
		<>
			<div className='bg-white border-bottom position-sticky row top-0'>
				<div className='col-12'>
					<h4 className='pb-3'>Customisation</h4>
				</div>
			</div>
			{options.map((option: TOption) => (
				<div
					key={option.title}
					className={classNames('row py-4 border-bottom', {
						'd-none': showField && !showField[option.toggle],
					})}>
					<div className='col'>
						<h5>{option.title}</h5>
						<p className='mb-0'>{option.description}</p>
						{option.toggle === 'show_heading' && (
							<FormGroup id='heading_text'>
								<Input
									placeholder='Please enter heading here'
									ariaLabel='Show Heading'
									value={formik.values.heading_text}
									onChange={(e) => {
										formik.handleChange(e);
										formik.handleSubmit();
									}}
								/>
							</FormGroup>
						)}
					</div>
					<div className='col-auto'>
						<Checks
							id={`toggle-${option.toggle}`} // Use unique IDs for each toggle
							type='switch'
							onChange={(e: any) => {
								formik.setFieldValue(option.toggle, e.target.checked);
								formik.handleSubmit();
							}}
							// @ts-ignore
							checked={formik.values[option.toggle]} // Reflect the value from formik state
							className='w-40px h-24px cursor-pointer'
						/>
					</div>
				</div>
			))}
			{showField?.add_button && (
				<div className='row py-4 border-bottom'>
					<div className='col'>
						<h5>Add Button</h5>
						<p className='mb-0'>Add a button to reveal additional content details</p>
					</div>
					<div className='col-auto'>
						<Button isLight color='primary'>
							Add
						</Button>
					</div>
				</div>
			)}

			{showField?.width_height && (
				<div className='row py-4 border-bottom'>
					<div className='col-6'>
						<h5>Width & Height</h5>
						<p className='mb-0'>
							Adjust content dimensions to follow 9:16 ratio for optimal scaling.
						</p>
					</div>
					<div className='col-6'>
						<FormGroup>
							<InputGroup>
								<Input
									id='width'
									placeholder='0'
									aria-label='Width'
									onChange={(e) => {
										formik.handleChange(e);
									}}
									value={formik.values.width}
								/>
								<InputGroupText>X</InputGroupText>
								<Input
									id='height'
									placeholder='0'
									aria-label='Height'
									onChange={(e) => {
										formik.handleChange(e);
									}}
									value={formik.values.height}
								/>
							</InputGroup>
						</FormGroup>
					</div>
				</div>
			)}

			{showField?.padding && (
				<div className='row py-4 border-bottom'>
					<div className='col-8'>
						<h5>Padding</h5>
						<p className='mb-0'>
							Please specify the desired spacing you'd like between each content item.
						</p>
					</div>
					<div className='col-4'>
						<Select
							id='padding'
							ariaLabel='Select Padding'
							placeholder='Choose...'
							onChange={(e: React.FocusEvent<HTMLSelectElement>) => {
								formik.setFieldValue('padding', e.target.value);
								formik.handleSubmit();
							}}
							value={formik.values.padding}>
							<Options list={embedPadding} />
						</Select>
					</div>
				</div>
			)}
		</>
	);
};

export default Customisation;
