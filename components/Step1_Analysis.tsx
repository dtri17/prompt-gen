import React, { useState, useEffect } from 'react';
import { AnalysisData, UserSelections } from '../types.ts';
import { ACTIONS, EXPRESSIONS, CAMERAS, ENVIRONMENTS } from '../services/parameters';

interface Step1AnalysisProps {
  data: AnalysisData;
  onConfirm: (selections: UserSelections) => void;
}

const SelectCard: React.FC<{
    label: string;
    options: { code: string; description: string }[];
    value: string;
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}> = ({ label, options, value, onChange }) => (
    <div className="bg-gray-800 rounded-lg shadow-md p-4">
        <label className="block text-sm font-medium text-purple-300 mb-2">{label}</label>
        <select
            value={value}
            onChange={onChange}
            className="w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:ring-purple-500 focus:border-purple-500"
        >
            {options.map(option => (
                <option key={option.code} value={option.code}>
                    {option.code} - {option.description}
                </option>
            ))}
        </select>
    </div>
);

const Step1_Analysis: React.FC<Step1AnalysisProps> = ({ data, onConfirm }) => {
  const [selections, setSelections] = useState<UserSelections>({
    action: '',
    expression: '',
    camera: '',
    environment: '',
  });

  useEffect(() => {
    // Pre-fill selections with AI recommendations when data is available
    if (data && data.recommendedCodes) {
      setSelections(data.recommendedCodes);
    }
  }, [data]);

  const handleChange = (type: keyof UserSelections) => (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelections(prev => ({ ...prev, [type]: e.target.value }));
  };

  const handleConfirmClick = () => {
    onConfirm(selections);
  };

  return (
    <div className="animate-fade-in">
        <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white">Phân Tích & Đề Xuất Của AI</h2>
            <p className="text-gray-400 mt-2">Xem lại phân tích của AI và lựa chọn các tham số cho video của bạn.</p>
        </div>

        <div className="bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
            <h3 className="text-xl font-bold text-purple-300 mb-4">Nội dung Phân tích</h3>
            <div className="text-gray-300 whitespace-pre-wrap">{data.analysisText}</div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
            <SelectCard label="Action (Hành động)" options={ACTIONS} value={selections.action} onChange={handleChange('action')} />
            <SelectCard label="Expression (Biểu cảm)" options={EXPRESSIONS} value={selections.expression} onChange={handleChange('expression')} />
            <SelectCard label="Camera" options={CAMERAS} value={selections.camera} onChange={handleChange('camera')} />
            <SelectCard label="Environment (Bối cảnh)" options={ENVIRONMENTS} value={selections.environment} onChange={handleChange('environment')} />
        </div>

        <div className="text-center pt-8 mt-8 border-t border-gray-700">
             <button onClick={handleConfirmClick} className="w-full md:w-auto inline-flex justify-center py-3 px-8 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 focus:ring-offset-gray-900 transition-transform hover:scale-105">
                Xác nhận & Tạo JSON
            </button>
        </div>
    </div>
  );
};

export default Step1_Analysis;