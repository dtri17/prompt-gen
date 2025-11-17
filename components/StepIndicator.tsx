import React from 'react';
import { CheckIcon } from './icons';

interface StepIndicatorProps {
  currentStep: number;
}

const steps = [
  'Product Input',
  'AI Analysis',
  'JSON Review',
  'Video Scenario'
];

const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep }) => {
  return (
    <div className="w-full max-w-2xl">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = currentStep > index;
          const isActive = currentStep === index;

          return (
            <React.Fragment key={step}>
              <div className="flex flex-col items-center text-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300
                    ${isCompleted ? 'bg-green-500' : ''}
                    ${isActive ? 'bg-purple-600 ring-4 ring-purple-500/50' : ''}
                    ${!isCompleted && !isActive ? 'bg-gray-600' : ''}
                  `}
                >
                  {isCompleted ? <CheckIcon /> : <span className="font-bold text-white">{index + 1}</span>}
                </div>
                <p className={`mt-2 text-xs md:text-sm font-medium transition-colors duration-300 ${isActive ? 'text-purple-300' : 'text-gray-400'}`}>
                  {step}
                </p>
              </div>
              {index < steps.length - 1 && (
                <div className={`flex-1 h-1 mx-2 rounded
                  ${currentStep > index ? 'bg-green-500' : 'bg-gray-600'}
                `}></div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default StepIndicator;
