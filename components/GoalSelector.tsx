import React from 'react';
import { FitnessGoal } from '../types';

interface GoalSelectorProps {
  selectedGoal: FitnessGoal | null;
  onSelectGoal: (goal: FitnessGoal) => void;
  allergies: string;
  onAllergiesChange: (val: string) => void;
}

const GoalSelector: React.FC<GoalSelectorProps> = ({ selectedGoal, onSelectGoal, allergies, onAllergiesChange }) => {
  const goals = [
    { type: FitnessGoal.MUSCLE_GAIN, label: 'Muscle Gain', sub: '增肌', icon: '💪' },
    { type: FitnessGoal.FAT_LOSS, label: 'Fat Loss', sub: '减脂', icon: '🔥' },
    { type: FitnessGoal.MAINTENANCE, label: 'Maintain', sub: '维持健康', icon: '⚖️' },
  ];

  return (
    <div className="flex flex-col gap-4">
       <div>
        <label className="text-sm font-semibold text-gray-700 uppercase tracking-wider block mb-3">
            Step 3: Your Goal
        </label>
        <div className="grid grid-cols-3 gap-3">
            {goals.map((g) => (
                <button
                    key={g.type}
                    onClick={() => onSelectGoal(g.type)}
                    className={`
                        flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all
                        ${selectedGoal === g.type 
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-500' 
                            : 'border-gray-200 bg-white text-gray-600 hover:border-emerald-200 hover:bg-gray-50'}
                    `}
                >
                    <span className="text-2xl mb-1">{g.icon}</span>
                    <span className="font-bold text-sm block">{g.sub}</span>
                    <span className="text-[10px] uppercase tracking-wide opacity-60">{g.label}</span>
                </button>
            ))}
        </div>
       </div>

       <div>
         <label className="text-sm font-semibold text-gray-700 uppercase tracking-wider block mb-2">
            Allergies / Restrictions (Optional)
        </label>
        <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-400">🚫</span>
            </div>
            <input 
                type="text"
                value={allergies}
                onChange={(e) => onAllergiesChange(e.target.value)}
                placeholder="e.g. Peanuts, Gluten, Shellfish... (无则留空)"
                className="w-full pl-10 p-3 rounded-xl border border-gray-200 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm text-gray-800 placeholder-gray-400"
            />
        </div>
       </div>
    </div>
  );
};
export default GoalSelector;