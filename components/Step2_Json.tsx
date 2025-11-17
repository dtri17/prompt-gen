import React from 'react';
import { JsonData } from '../types.ts';

interface Step2JsonProps {
    data: JsonData;
    onConfirm: () => void;
    onBack: () => void;
}

const Step2_Json: React.FC<Step2JsonProps> = ({ data, onConfirm, onBack }) => {
  return (
    <div className="animate-fade-in">
        <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white">JSON Review</h2>
            <p className="text-gray-400 mt-2">The AI has generated the final JSON based on your selections. Please review it before proceeding.</p>
        </div>
        
        <div>
            <h3 className="text-xl font-bold text-purple-300 mb-4">Generated JSON</h3>
            <pre className="bg-gray-900 rounded-md p-4 text-sm text-green-300 overflow-x-auto ring-1 ring-gray-700" style={{maxHeight: '500px'}}>
                <code>
                    {JSON.stringify(data, null, 2)}
                </code>
            </pre>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-center gap-4 pt-8 mt-8 border-t border-gray-700">
             <button onClick={onBack} className="w-full md:w-auto inline-flex justify-center py-3 px-8 border border-gray-600 shadow-sm text-sm font-medium rounded-md text-white bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 focus:ring-offset-gray-900 transition-transform hover:scale-105">
                Back to Analysis
            </button>
             <button onClick={onConfirm} className="w-full md:w-auto inline-flex justify-center py-3 px-8 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 focus:ring-offset-gray-900 transition-transform hover:scale-105">
                Generate Video Scenario
            </button>
        </div>
    </div>
  );
};

export default Step2_Json;