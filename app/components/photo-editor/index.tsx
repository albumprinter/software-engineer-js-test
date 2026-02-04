import React from 'react';
import './photo-editor.scss';
import { PhotoEditorHeader } from './header';
import { PhotoEditorMain } from './main';
import { PhotoEditorProvider } from './context';

const PhotoEditorContent = () => (
	<div className="photo-editor">
		<PhotoEditorHeader />
		<PhotoEditorMain />
	</div>
);

export const PhotoEditor = () => (
	<PhotoEditorProvider>
		<PhotoEditorContent />
	</PhotoEditorProvider>
);
