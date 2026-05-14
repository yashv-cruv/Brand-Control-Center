import React, { FC } from 'react';
import PropTypes from 'prop-types';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';
import Card from '@components/bootstrap/Card';
import { CardBody, CardHeader } from '@components/bootstrap/Card';
import communityCardImg from '@assets/images/community_card.png';

export interface Section {
	id: string;
	name: string;
	preview: string;
	design: any;
}

interface ISectionSelectionProps {
	isOpen: boolean;
	onClose(): void;
	onSelectSection(section: Section): void;
}

const availableSections: Section[] = [
	{
		id: 'community-card-section',
		name: 'Community Card',
		preview: communityCardImg, // You'll need to add this image
		design: {
			cells: [1],
			columns: [
				{
					contents: [
						{
							type: 'html',
							values: {
								html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body {
                            margin: 0;
                            padding: 0;
                            font-family: Helvetica, Arial, sans-serif;
                        }
                        .container {
                            width: 100%;
                            max-width: 600px;
                            margin: 0 auto;
                            padding: 0px;
                        }
                        .red-banner {
                            background-color: #FFFFFF;
                            height: 50px;
                            width: 100%;
                        }
                        .content-card {
                            background-color: #ffffff;
                            border-radius: 16px;
                            margin: 0px;
                            padding: 20px;
                            display: flex;
                            position: relative;
                            overflow: hidden;
                            border: 1px solid #DEE2E6
                        }
                        .left-content {
                            width: 60%;
                            z-index: 2;
                        }
                        .profile-info {
                            display: flex;
                            align-items: center;
                            margin-bottom: 15px;
                        }
                        .profile-logo {
                            width: 40px;
                            height: 40px;
                            border-radius: 50%;
                            margin-right: 10px;
                        }
                        .profile-name {
                            font-weight: bold;
                            font-size: 16px;
                        }
                        .profile-handle {
                            color: #666;
                            font-size: 14px;
                        }
                        .main-title {
                            font-size: 28px;
                            font-weight: bold;
                            margin-bottom: 5px;
                        }
                        .subtitle {
                            color: #666;
                            font-size: 18px;
                            margin-bottom: 20px;
                        }
                        .cta-button {
                            background-color: #FF2B06;
                            color: white;
                            padding: 10px 20px;
                            border-radius: 25px;
                            text-decoration: none;
                            font-weight: bold;
                            display: inline-block;
                        }
                        .right-content {
                            position: absolute;
                            right: 0;
                            top: 0;
                            width: 30%;
                            height: 100%;
                        }
                        .pink-background {
                            background-color: #FFD6D6;
                            width: 100%;
                            height: 100%;
                            position: absolute;
                            right: 0;
                            top: 0;
                            border-top-right-radius: 16px;
                            border-bottom-right-radius: 16px;
                        }
                        .large-logo {
                            position: absolute;
                            width: 150px;
                            height: 150px;
                            top: 50%;
                            right: 50px;
                            transform: translateY(-50%);
                            z-index: 1;
                        }
                        .badge {
                            background-color: #FF2B06;
                            color: white;
                            font-size: 12px;
                            padding: 2px 6px;
                            border-radius: 4px;
                            position: absolute;
                            top: 10px;
                            right: 20px;
                            z-index: 3;
                        }
                    </style>
                </head>
                <body>
                    <div>
                        <div class="content-card">
                            <div class="left-content">
                                <div class="profile-info">
                                    <img class="profile-logo" src="https://s3-alpha-sig.figma.com/img/fad1/b895/f74ea12c851f6f3339365e9d3a57fc64?Expires=1742169600&Key-Pair-Id=APKAQ4GOSFWCW27IBOMQ&Signature=QCe5HxuWS8RCbrGeB6S1jfx6cQ~PeOMGBd7WlCD0V96WdLz2pV0SAhKqPKEt5U7zb69r1CgXe32FqqE2urri-XsPXKsVXSwdzvRicC05~FcS-tNNQZ3w5H1edeKbCeG226TBGw-0jsRrXo1yAzo3G4N079IjPIm-pcnnk3rbBDF0QBlVaXWXLouVZwWY4EWrlSKCm6ji19QEwr0aX6ahWOmkJRDVSq19s0fgIMJ3BIFDd9UjrDmXSu2BRAIeSn20vHNFGFRjt2lQLZlyApEUg-1ejMoDYRI6cFUQ1hpKIIhkQec3UN0LfAoz~rhmJ37-Y3tb0BsmQc541osHf2xxpw__" alt="TED Logo">
                                    <div>
                                        <div class="profile-name">TED</div>
                                        <div class="profile-handle">@ted</div>
                                    </div>
                                </div>
                                <h1 class="main-title">TED English</h1>
                                <div class="subtitle">TED ideas — in English!</div>
                                <a href="#" class="cta-button">View Community</a>
                            </div>
                            <div class="right-content">
                                <div class="pink-background"></div>
                                <img class="large-logo" src="https://s3-alpha-sig.figma.com/img/fad1/b895/f74ea12c851f6f3339365e9d3a57fc64?Expires=1742169600&Key-Pair-Id=APKAQ4GOSFWCW27IBOMQ&Signature=QCe5HxuWS8RCbrGeB6S1jfx6cQ~PeOMGBd7WlCD0V96WdLz2pV0SAhKqPKEt5U7zb69r1CgXe32FqqE2urri-XsPXKsVXSwdzvRicC05~FcS-tNNQZ3w5H1edeKbCeG226TBGw-0jsRrXo1yAzo3G4N079IjPIm-pcnnk3rbBDF0QBlVaXWXLouVZwWY4EWrlSKCm6ji19QEwr0aX6ahWOmkJRDVSq19s0fgIMJ3BIFDd9UjrDmXSu2BRAIeSn20vHNFGFRjt2lQLZlyApEUg-1ejMoDYRI6cFUQ1hpKIIhkQec3UN0LfAoz~rhmJ37-Y3tb0BsmQc541osHf2xxpw__" alt="TED Logo Large">
                            </div>
                        </div>
                    </div>
                </body>
                </html>`,
							},
						},
					],
					values: {
						_meta: {
							htmlID: `u_column_${Date.now()}`,
							htmlClassNames: `u_column`,
						},
						backgroundColor: '#ffffff',
						padding: '20px',
						border: {},
						borderRadius: '0px',
					},
				},
			],
			values: {
				_meta: {
					htmlID: `u_row_${Date.now()}`,
					htmlClassNames: `u_row`,
				},
				backgroundColor: '',
				padding: '0px',
				border: {},
				borderRadius: '0px',
			},
		},
	},
	{
		id: 'group-card-section',
		name: 'Group Card',
		preview: communityCardImg, // You can change this image if needed
		design: {
			cells: [1],
			columns: [
				{
					contents: [
						{
							type: 'html',
							values: {
								html: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Art and Design Card</title>
    <style>
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
        font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto,
          Oxygen, Ubuntu, Cantarell, "Open Sans", "Helvetica Neue", sans-serif;
      }

      body {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 100vh;
        background-color: #f5f5f7;
      }

      .card-container {
        width: 430px;
        height: 220px;
        display: flex;
        border-radius: 16px;
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        overflow: hidden;
        position: relative;
        background: white;
      }

      .card-content {
        flex: 1;
        padding: 32px 24px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        margin-right: 45px;
      }

      .card-title {
        font-size: 24px;
        font-weight: bold;
        margin-bottom: 8px;
      }

      .card-description {
        font-size: 16px;
        color: #666;
        line-height: 1.4;
      }

      .card-button {
        background-color: #e82d2f;
        color: white;
        border: none;
        border-radius: 8px;
        padding: 6px 24px;
        font-size: 16px;
        font-weight: bold;
        cursor: pointer;
        margin-top: 20px;
        width: max-content;
      }

      .card-image-container {
        position: relative;
        width: 100px;
        overflow: hidden;
        background-color: #ffccd1;
      }

      .card-images {
        position: absolute;
        right: 10px;
        top: 50%;
        transform: translateY(-50%);
        width: 110px;
        height: 140px;
      }

      .image-container {
        position: absolute;
        width: 90px;
        right: 50px;
        top: 50%;
        margin-left: 20px;
      }
      .image-container img {
        width: 100%;
        border-radius: 8px;
        position: absolute;
        right: 20px;
        transform: translateY(-46%);
        z-index: 4;
        opacity: 1;
      }
      .image-container img:nth-child(2) {
        right: 10px;
        transform: translateY(-50%);
        z-index: 3;
        opacity: 0.66;
      }
      .image-container img:nth-child(3) {
        right: 1px;
        transform: translateY(-54%);
        z-index: 2;
        opacity: 0.4;
      }
      .emphasis {
        font-weight: bold;
      }
    </style>
  </head>
  <body>
    <div class="card-container">
      <div class="card-content">
        <div>
          <h2 class="card-title">Art and Design</h2>
          <p class="card-description">
            Art, artists, architects and more — plus the beautiful things they
            make.
          </p>
        </div>
        <button class="card-button">View Group</button>
      </div>
      <div class="card-image-container"></div>
      <div class="image-container">
        <img
          src="https://media.begenuin.com/uploads/thumbnails/l/webp/67be0ce4a445636ad5e17c9e_1740516129616.webp"
          alt="Person"
        />
        <img
          src="https://media.begenuin.com/uploads/thumbnails/l/webp/67ae37df9c8b11c4c3ad2780_1739479819539.webp"
          alt="Overlay"
        />
        <img
          src="https://media.begenuin.com/uploads/thumbnails/l/webp/67ae37df9c8b11c4c3ad2780_1739479819539.webp"
          alt="Overlay"
        />
      </div>
    </div>
  </body>
</html>
`,
							},
						},
					],
					values: {
						_meta: {
							htmlID: `u_column_${Date.now()}`,
							htmlClassNames: `u_column`,
						},
						backgroundColor: '#ffffff',
						padding: '20px',
						border: {},
						borderRadius: '0px',
					},
				},
			],
			values: {
				_meta: {
					htmlID: `u_row_${Date.now()}`,
					htmlClassNames: `u_row`,
				},
				backgroundColor: '',
				padding: '0px',
				border: {},
				borderRadius: '0px',
			},
		},
	},
	{
		id: 'admin-user-section',
		name: 'Admin User',
		preview: communityCardImg, // Add the appropriate image for preview
		design: {
			cells: [1],
			columns: [
				{
					contents: [
						{
							type: 'html',
							values: {
								html: `<!doctype html>
<html lang="en">
	<head>
		<meta charset="UTF-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1.0" />
		<title>User Card</title>
		<style>
			body {
				font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu,
					Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
				display: flex;
				justify-content: center;
				align-items: center;
				height: 100vh;
				margin: 0;
				background-color: #f5f5f5;
			}

			.card {
				display: flex;
				align-items: center;
				background-color: white;
				border-radius: 16px;
				padding: 16px;
				/* box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1); */
				max-width: 400px;
				width: 100%;
				border: 1px solid #d4d4d4;
			}

			.avatar {
				width: 48px;
				height: 48px;
				border-radius: 50%;
				overflow: hidden;
				margin-right: 12px;
			}

			.avatar img {
				width: 100%;
				height: 100%;
				object-fit: cover;
			}

			.user-info {
				flex: 1;
			}

			.email {
				font-weight: 600;
				font-size: 16px;
				color: #1a1a1a;
				margin: 0;
			}

			.admin-badge {
				display: inline-block;
				background-color: #ffedf5;
				color: #e91e63;
				font-size: 12px;
				font-weight: 500;
				padding: 4px 8px;
				border-radius: 4px;
				margin-left: 8px;
			}
		</style>
	</head>
	<body>
		<div class="card">
			<div class="avatar">
				<img
					src="https://media.qa.begenuin.com/uploads/profile_images/s/webp/F2F9C57D-AC4B-4D30-BA17-A08EEECCB687_1732265664843.webp"
					alt="User avatar" />
			</div>
			<div class="user-info">
				<p class="email">johndoe@ted.com <span class="admin-badge">Brand Admin</span></p>
			</div>
		</div>
	</body>
</html>
`,
							},
						},
					],
					values: {
						_meta: {
							htmlID: `u_column_${Date.now()}`,
							htmlClassNames: `u_column`,
						},
						backgroundColor: '#ffffff',
						padding: '20px',
						border: {},
						borderRadius: '0px',
					},
				},
			],
			values: {
				_meta: {
					htmlID: `u_row_${Date.now()}`,
					htmlClassNames: `u_row`,
				},
				backgroundColor: '',
				padding: '0px',
				border: {},
				borderRadius: '0px',
			},
		},
	},
	// Add more sections here as needed
];

const SectionSelectionPopup: FC<ISectionSelectionProps> = ({
	isOpen,
	onClose,
	onSelectSection,
}) => {
	return (
		<Modal
			setIsOpen={onClose}
			isOpen={isOpen}
			isCentered
			titleId='section-selection-modal'
			size='lg'
			isAnimation={false}>
			<ModalHeader setIsOpen={onClose} className='align-items-start px-4 pt-4'>
				<ModalTitle
					id='section-selection-modal'
					tag='h4'
					className='fw-semibold mt-2 text-black'>
					Select a Section
				</ModalTitle>
			</ModalHeader>
			<ModalBody className='px-4'>
				<div className='d-flex flex-wrap gap-3'>
					{availableSections.map((section) => (
						<Card
							key={section.id}
							className='cursor-pointer'
							style={{ width: '200px' }}
							onClick={() => {
								onSelectSection(section);
								onClose();
							}}>
							<CardHeader>
								<h6 className='mb-0'>{section.name}</h6>
							</CardHeader>
							<CardBody>
								<img
									src={section.preview}
									alt={section.name}
									className='img-fluid w-100 h-auto'
								/>
							</CardBody>
						</Card>
					))}
				</div>
			</ModalBody>
			<ModalFooter>
				<Button color='primary' isLink onClick={onClose}>
					Cancel
				</Button>
			</ModalFooter>
		</Modal>
	);
};

SectionSelectionPopup.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	onClose: PropTypes.func.isRequired,
	onSelectSection: PropTypes.func.isRequired,
};

export default SectionSelectionPopup;
