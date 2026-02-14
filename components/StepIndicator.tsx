
import React from 'react';
import { WorkflowStatus } from '../types';

interface StepIndicatorProps {
  status: WorkflowStatus;
}

const StepIndicator: React.FC<StepIndicatorProps> = ({ status }) => {
  const steps = [
    { label: 'Thông tin', key: WorkflowStatus.DRAFT },
    { label: 'AI Gợi ý', key: WorkflowStatus.AI_PROPOSED },
    { label: 'Giáo viên Duyệt', key: WorkflowStatus.TEACHER_REVIEWED },
    { label: 'Học sinh Chọn', key: WorkflowStatus.STUDENT_DECIDED },
    { label: 'Hoàn tất', key: WorkflowStatus.FINALIZED }
  ];

  const currentIdx = steps.findIndex(s => s.key === status);

  return (
    <div className="flex items-center justify-between w-full mb-8 px-4">
      {steps.map((step, idx) => (
        <React.Fragment key={step.key}>
          <div className="flex flex-col items-center relative">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
              idx <= currentIdx ? 'bg-emerald-600 text-white' : 'bg-stone-200 text-stone-500'
            }`}>
              {idx + 1}
            </div>
            <span className={`text-[10px] mt-2 font-medium absolute top-8 whitespace-nowrap ${
              idx <= currentIdx ? 'text-emerald-700' : 'text-stone-400'
            }`}>
              {step.label}
            </span>
          </div>
          {idx < steps.length - 1 && (
            <div className={`flex-1 h-0.5 mx-2 ${
              idx < currentIdx ? 'bg-emerald-600' : 'bg-stone-200'
            }`} />
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

export default StepIndicator;
