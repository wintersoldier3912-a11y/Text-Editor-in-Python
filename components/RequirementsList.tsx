import React from 'react';
import { Requirement } from '../types';
import { CheckCircle, Circle } from 'lucide-react';

interface RequirementsListProps {
  requirements: Requirement[];
  toggleRequirement: (id: string) => void;
  title: string;
}

const RequirementsList: React.FC<RequirementsListProps> = ({ requirements, toggleRequirement, title }) => {
  if (requirements.length === 0) return null;

  return (
    <div className="mb-8">
      <h3 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-200 pb-2">{title}</h3>
      <div className="grid grid-cols-1 gap-3">
        {requirements.map((req) => (
          <div
            key={req.id}
            onClick={() => toggleRequirement(req.id)}
            className={`flex items-start p-3 rounded-lg border cursor-pointer transition-all duration-200 group ${
              req.completed 
                ? 'bg-green-50 border-green-200' 
                : 'bg-white border-slate-200 hover:border-blue-300 hover:shadow-sm'
            }`}
          >
            <div className={`mt-0.5 mr-3 flex-shrink-0 transition-colors ${
              req.completed ? 'text-green-500' : 'text-slate-300 group-hover:text-blue-400'
            }`}>
              {req.completed ? <CheckCircle size={20} /> : <Circle size={20} />}
            </div>
            <span className={`text-sm md:text-base ${req.completed ? 'text-slate-500 line-through' : 'text-slate-700'}`}>
              {req.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RequirementsList;