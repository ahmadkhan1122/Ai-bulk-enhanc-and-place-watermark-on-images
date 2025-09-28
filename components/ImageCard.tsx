import React from 'react';
import type { ImageFile, EnhancementOption } from '../types';
import { ENHANCEMENT_OPTIONS } from '../constants';
import { Spinner } from './Spinner';
import { RemoveIcon, ViewIcon, EnhanceIcon } from './icons';

interface ImageCardProps {
    image: ImageFile;
    onEnhance: (id: string) => void;
    onRemove: (id: string) => void;
    onSelect: (image: ImageFile) => void;
    onEnhancementChange: (id: string, enhancement: EnhancementOption) => void;
    isProcessingAny: boolean;
}

export const ImageCard: React.FC<ImageCardProps> = ({
    image,
    onEnhance,
    onRemove,
    onSelect,
    onEnhancementChange,
    isProcessingAny
}) => {
    const { id, originalSrc, enhancedSrc, status, selectedEnhancement, file, error, progress } = image;
    
    const displaySrc = enhancedSrc || originalSrc;

    return (
        <div className="bg-slate-800 rounded-lg overflow-hidden shadow-lg transition-transform duration-300 hover:scale-105 hover:shadow-cyan-500/20 border border-slate-700">
            <div className="relative aspect-square group">
                <img src={displaySrc} alt={file.name} className="w-full h-full object-cover" />
                
                {status === 'processing' && (
                    <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center p-4 text-center">
                        <Spinner />
                        <p className="text-sm mt-3 text-slate-300 font-medium">Enhancing...</p>
                        <div className="w-full bg-slate-600 rounded-full h-2.5 mt-3">
                            <div 
                                className="bg-cyan-400 h-2.5 rounded-full transition-all duration-300"
                                style={{ width: `${progress || 0}%` }}
                                role="progressbar"
                                aria-valuenow={progress || 0}
                                aria-valuemin={0}
                                aria-valuemax={100}
                            ></div>
                        </div>
                        <p className="text-xs mt-1 text-slate-400">{Math.round(progress || 0)}%</p>
                    </div>
                )}
                
                {status === 'completed' && (
                     <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <button onClick={() => onSelect(image)} className="p-3 bg-cyan-600 rounded-full hover:bg-cyan-500 transform-gpu transition-transform hover:scale-110">
                            <ViewIcon className="w-6 h-6 text-white"/>
                        </button>
                    </div>
                )}

                <button 
                    onClick={() => onRemove(id)}
                    className="absolute top-2 right-2 p-1.5 bg-black/50 rounded-full hover:bg-red-500/80 transition-colors"
                    aria-label={`Remove ${file.name}`}
                >
                    <RemoveIcon className="w-4 h-4 text-white"/>
                </button>
            </div>
            
            <div className="p-4">
                <p className="text-sm text-slate-300 truncate mb-3" title={file.name}>{file.name}</p>
                
                {status === 'pending' && (
                    <>
                        <select
                            value={selectedEnhancement}
                            onChange={(e) => onEnhancementChange(id, e.target.value as EnhancementOption)}
                            disabled={isProcessingAny}
                            className="w-full bg-slate-700 text-white p-2 rounded-md mb-3 text-sm border border-slate-600 focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                            aria-label="Select enhancement type"
                        >
                            {ENHANCEMENT_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                        <button
                            onClick={() => onEnhance(id)}
                            disabled={isProcessingAny}
                            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg shadow-md transition-all duration-300"
                        >
                           <EnhanceIcon className="w-4 h-4"/> Enhance
                        </button>
                    </>
                )}
                
                {status === 'completed' && (
                     <div className="text-center p-2 bg-green-900/50 text-green-300 rounded-md text-sm border border-green-700">
                        Enhancement Complete
                    </div>
                )}

                {status === 'error' && (
                    <div className="text-center p-2 bg-red-900/50 text-red-300 rounded-md text-sm border border-red-700" title={error}>
                       <p className="font-semibold">Error</p>
                       <p className="text-xs truncate">{error}</p>
                    </div>
                )}
            </div>
        </div>
    );
};