
import React from 'react';
import { ExtractionResult, Entity } from '../types';

interface ExtractionCardProps {
  result: ExtractionResult;
  title?: string;
  timestamp?: number;
}

const ExtractionCard: React.FC<ExtractionCardProps> = ({ result, title, timestamp }) => {
  const categories = [
    { key: 'person', label: 'Persons', data: result.person, color: 'bg-blue-100 text-blue-700 border-blue-200' },
    { key: 'organizations', label: 'Organizations', data: result.organizations, color: 'bg-indigo-100 text-indigo-700 border-indigo-200' },
    { key: 'locations', label: 'Locations', data: result.locations, color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
    { key: 'dates', label: 'Dates', data: result.dates, color: 'bg-amber-100 text-amber-700 border-amber-200' },
    { key: 'email', label: 'Emails', data: result.email, color: 'bg-rose-100 text-rose-700 border-rose-200' },
    { key: 'phone', label: 'Phones', data: result.phone, color: 'bg-cyan-100 text-cyan-700 border-cyan-200' },
    { key: 'skills', label: 'Whitelisted Skills', data: result.skills, color: 'bg-violet-100 text-violet-700 border-violet-200' },
  ];

  const getConfidenceColor = (score: number) => {
    if (score >= 0.9) return 'text-green-600';
    if (score >= 0.7) return 'text-amber-600';
    return 'text-red-500';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 overflow-hidden">
      <div className="flex justify-between items-center mb-6 border-b border-slate-50 pb-4">
        <h3 className="text-lg font-bold text-slate-800 flex items-center">
          <span className="w-2 h-6 bg-indigo-500 rounded-full mr-3"></span>
          {title || 'Extraction Results'}
        </h3>
        {timestamp && (
          <span className="text-xs text-slate-400 font-medium">
            {new Date(timestamp).toLocaleTimeString()}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6">
        {categories.map((cat) => (
          <div key={cat.key} className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center">
              {cat.label}
              <span className="ml-2 text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-500">
                {cat.data.length}
              </span>
            </h4>
            <div className="flex flex-wrap gap-2">
              {cat.data.length > 0 ? (
                cat.data.map((item: Entity, idx) => (
                  <div
                    key={idx}
                    className={`group relative flex items-center px-3 py-1.5 rounded-lg border text-sm font-medium transition-all hover:shadow-md ${cat.color}`}
                  >
                    <span>{item.value}</span>
                    <span className={`ml-2 text-[10px] font-bold opacity-70 border-l border-current pl-2 ${getConfidenceColor(item.confidence)}`}>
                      {Math.round(item.confidence * 100)}%
                    </span>
                  </div>
                ))
              ) : (
                <span className="text-xs text-slate-400 italic">No {cat.label.toLowerCase()} detected.</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExtractionCard;
