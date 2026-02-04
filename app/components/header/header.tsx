import React from 'react';
import './header.scss';
import { IconUpload, IconImport, IconExport } from '../icons';
import { usePhotoEditorActions, usePhotoEditorState } from '../../context/context';
import { Button } from '../button/button';
import { Notification } from '../notification/notification';

export const PhotoEditorHeader: React.FC = () => {
	const { image, error } = usePhotoEditorState();
	const {
		handlePhotoUpload, handleExport, handleImport, dismissError,
	} = usePhotoEditorActions();

	return (
		<div className="photo-editor__header" data-testid="photo-editor-header">
			<h1 className="photo-editor__title" data-testid="header-title">Photo Editor</h1>
			{error && (
				<Notification message={error} onClose={dismissError} />
			)}
			<div className="photo-editor__header-actions">
				<Button
					as="label"
					htmlFor="jsonSelector"
					className="photo-editor__action-button"
					icon={<IconUpload />}
					testId="import-json-button"
				>
					Import JSON
					<input
						type="file"
						id="jsonSelector"
						className="photo-editor__upload-input"
						accept=".json"
						onChange={handleImport}
						data-testid="import-json-input"
					/>
				</Button>
				<Button
					as="label"
					htmlFor="fileSelector"
					className="photo-editor__upload-label"
					icon={<IconImport />}
					testId="upload-image-button"
				>
					Upload Image
					<input
						type="file"
						id="fileSelector"
						className="photo-editor__upload-input"
						accept="image/jpeg,image/png,image/gif"
						onChange={handlePhotoUpload}
						data-testid="upload-image-input"
					/>
				</Button>
				<Button
					className="photo-editor__action-button"
					onClick={handleExport}
					disabled={!image}
					icon={<IconExport />}
					testId="export-json-button"
				>
					Export JSON
				</Button>
			</div>
		</div>
	);
};
