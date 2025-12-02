import React from 'react';
import { CuisineType } from '../types';

interface CuisineSelectorProps {
  selected: CuisineType | null;
  onSelect: (cuisine: CuisineType) => void;
}

const CuisineSelector: React.FC<CuisineSelectorProps> = ({ selected, onSelect }) => {
  
  const options = [
    { 
      type: CuisineType.CHINESE, 
      label: 'Chinese', 
      emoji: '🥡',
      desc: 'Stir-frys, steamed dishes, balanced flavors.' 
    },
    { 
      type: CuisineType.WESTERN, 
      label: 'Western', 
      emoji: '🥗',
      desc: 'Grilled proteins, salads, roasted veggies.' 
    },
    { 
      type: CuisineType.JAPANESE, 
      label: 'Japanese', 
      emoji: '🍱',
      desc: 'Fresh ingredients, light seasoning, umami.' 
    },
  ];

  return (
    <div className="flex flex-col gap-3">
      <label className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
        Step 2: Choose Cuisine
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {options.map((option) => (
          <button
            key={option.type}
            onClick={() => onSelect(option.type)}
            className={`
              relative flex flex-col items-center p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer
              ${selected === option.type 
                ? 'border-emerald-500 bg-emerald-50 shadow-md transform scale-[1.02]' 
                : 'border-white bg-white hover:border-emerald-200 hover:bg-gray-50 shadow-sm'}
            `}
          >
            <span className="text-3xl mb-2">{option.emoji}</span>
            <span className={`font-bold ${selected === option.type ? 'text-emerald-800' : 'text-gray-700'}`}>
              {option.label}
            </span>
            <span className="text-xs text-center text-gray-500 mt-1">{option.desc}</span>
            
            {selected === option.type && (
               <div className="absolute top-2 right-2 text-emerald-500">
                 <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                    <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z" clipRule="evenodd" />
                  </svg>
               </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CuisineSelector;
