
import React from 'react';
import type { ImageFile } from '../types';
import { CloseIcon, DownloadIcon } from './icons';

interface ImagePreviewModalProps {
    image: ImageFile;
    onClose: () => void;
}

export const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({ image, onClose }) => {
    if (!image.enhancedSrc) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={onClose}
        >
            <div 
                className="bg-slate-800 rounded-xl w-full max-w-6xl max-h-[90vh] flex flex-col p-2 md:p-4 border border-slate-700"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-4 px-2">
                     <h3 className="text-lg font-semibold text-cyan-400 truncate">{image.file.name}</h3>
                    <div className="flex items-center gap-4">
                        <a
                            href={image.enhancedSrc}
                            download={`enhanced-${image.file.name}`}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-500 text-white font-semibold rounded-lg shadow-md transition-all duration-300"
                        >
                            <DownloadIcon className="w-5 h-5"/>
                            Download
                        </a>
                        <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-700 transition-colors">
                            <CloseIcon className="w-6 h-6 text-slate-400"/>
                        </button>
                    </div>
                </div>

                <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-4 overflow-auto">
                    <div className="flex flex-col">
                        <h4 className="text-center font-medium text-slate-400 mb-2">Original</h4>
                        <div className="bg-slate-900/50 rounded-lg flex-grow flex items-center justify-center p-2">
                             <img src={image.originalSrc} alt="Original" className="max-w-full max-h-[65vh] object-contain rounded"/>
                        </div>
                    </div>
                    <div className="flex flex-col">
                        <h4 className="text-center font-medium text-cyan-400 mb-2">Enhanced ({image.selectedEnhancement})</h4>
                        <div className="bg-slate-900/50 rounded-lg flex-grow flex items-center justify-center p-2">
                            <img src={image.enhancedSrc} alt="Enhanced" className="max-w-full max-h-[65vh] object-contain rounded"/>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
