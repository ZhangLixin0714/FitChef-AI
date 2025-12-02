import React, { useState } from 'react';
import { Dish, LoadingState } from '../types';

interface MenuDisplayProps {
  dishes: Dish[];
  quote?: string;
  quoteSource?: string; // Added source prop (though we can append it to quote string if easier, but separation is cleaner if available in types)
  loadingState: LoadingState;
}

const MenuDisplay: React.FC<MenuDisplayProps> = ({ dishes, quote, loadingState }) => {
  // State to track which card is expanded
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const toggleExpand = (index: number) => {
    if (expandedIndex === index) {
      setExpandedIndex(null);
    } else {
      setExpandedIndex(index);
    }
  };

  if (loadingState === 'generating_menu') {
    return (
      <div className="w-full py-20 flex flex-col items-center justify-center text-center animate-pulse">
        <div className="w-16 h-16 bg-emerald-200 rounded-full mb-4"></div>
        <h3 className="text-xl font-bold text-gray-700">Designing your menu...</h3>
        <p className="text-gray-500 max-w-sm mt-2">Our AI chef is calculating macros and creating detailed recipes based on your goal.</p>
      </div>
    );
  }

  // If dishes are present but images are still loading/generating
  const isImageGenerating = loadingState === 'generating_images';

  if (dishes.length === 0 && loadingState !== 'error') return null;

  return (
    <div className="w-full space-y-8 animate-fade-in-up">
      
      {/* Motivational Quote Banner */}
      {quote && (
        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl p-6 text-white text-center shadow-lg transform hover:scale-[1.01] transition-transform">
          <p className="text-sm uppercase tracking-widest opacity-80 mb-2">今日台词</p>
          <p className="text-xl md:text-2xl font-serif italic mb-2">"{quote}"</p>
          {/* We assume the quote might come with source, if strictly separated we'd need to pass source in props. 
              Currently types.ts MenuResponse defines quote and quoteSource.
              Let's handle it gracefully if passed via parent or if embedded. 
              (Note: App.tsx passes `quote` string currently, we might need to update App.tsx to pass source or combine them).
              For now, let's assume the quote string might contain it or just display quote.
          */}
        </div>
      )}

      <div className="flex items-center justify-between px-2">
        <h2 className="text-2xl font-bold text-gray-800">Chef's Recommendations</h2>
        {isImageGenerating && (
          <span className="flex items-center text-xs font-medium text-amber-600 bg-amber-50 px-3 py-1 rounded-full border border-amber-100">
            <svg className="animate-spin -ml-1 mr-2 h-3 w-3 text-amber-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Painting delicious photos...
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {dishes.map((dish, index) => {
          const isExpanded = expandedIndex === index;
          
          return (
            <div 
              key={index} 
              onClick={() => toggleExpand(index)}
              className={`
                bg-white rounded-2xl overflow-hidden shadow-lg border border-gray-100 flex flex-col 
                transform transition-all duration-300 cursor-pointer
                ${isExpanded ? 'ring-2 ring-emerald-500 scale-[1.02] md:col-span-3' : 'hover:-translate-y-1'}
              `}
            >
              {/* Image Section */}
              <div className={`w-full bg-gray-200 relative overflow-hidden group ${isExpanded ? 'h-64 md:h-80' : 'h-56'}`}>
                {dish.imageUrl ? (
                  <img 
                    src={dish.imageUrl} 
                    alt={dish.name} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                     {isImageGenerating ? (
                       <div className="flex flex-col items-center p-4 text-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mb-2"></div>
                          <span className="text-xs text-gray-400">Drawing...</span>
                       </div>
                     ) : (
                      <span className="text-gray-400 text-sm">Image unavailable</span>
                     )}
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-16">
                   <h3 className="text-white font-bold text-lg leading-tight flex justify-between items-end">
                     {dish.name}
                     {!isExpanded && <span className="text-xs font-normal bg-white/20 backdrop-blur-sm px-2 py-1 rounded-md">Tap for Recipe</span>}
                   </h3>
                </div>
              </div>

              {/* Content Section */}
              <div className="p-5 flex flex-col flex-grow">
                {/* Basic Info */}
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{dish.description}</p>
                
                {/* Macros */}
                <div className="grid grid-cols-4 gap-2 mb-4">
                  <div className="flex flex-col items-center bg-emerald-50 rounded-lg p-2">
                    <span className="text-[10px] text-emerald-600 font-bold uppercase">Cal</span>
                    <span className="text-sm font-bold text-gray-800">{dish.macros.calories}</span>
                  </div>
                  <div className="flex flex-col items-center bg-blue-50 rounded-lg p-2">
                    <span className="text-[10px] text-blue-600 font-bold uppercase">Pro</span>
                    <span className="text-sm font-bold text-gray-800">{dish.macros.protein}</span>
                  </div>
                  <div className="flex flex-col items-center bg-orange-50 rounded-lg p-2">
                    <span className="text-[10px] text-orange-600 font-bold uppercase">Carb</span>
                    <span className="text-sm font-bold text-gray-800">{dish.macros.carbs}</span>
                  </div>
                   <div className="flex flex-col items-center bg-yellow-50 rounded-lg p-2">
                    <span className="text-[10px] text-yellow-600 font-bold uppercase">Fat</span>
                    <span className="text-sm font-bold text-gray-800">{dish.macros.fat}</span>
                  </div>
                </div>

                {/* Recipe Hint (Always Visible) */}
                <div className="bg-gray-50 rounded-lg p-3 border border-gray-100 mb-2">
                    <p className="text-xs font-semibold text-gray-500 uppercase mb-1">👨‍🍳 Chef's Hint</p>
                    <p className="text-sm text-gray-700 italic">"{dish.recipeHint}"</p>
                 </div>

                 {/* Expanded Recipe Details */}
                 {isExpanded && (
                   <div className="mt-4 pt-4 border-t border-gray-100 animate-fade-in-up">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <h4 className="font-bold text-gray-800 mb-2 flex items-center">
                            <span className="mr-2">🥕</span> Ingredients
                          </h4>
                          <ul className="text-sm text-gray-600 space-y-1 list-disc pl-5">
                            {dish.ingredients?.map((ing, i) => (
                              <li key={i}>{ing}</li>
                            )) || <li>Details unavailable</li>}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-800 mb-2 flex items-center">
                             <span className="mr-2">🍳</span> Instructions
                          </h4>
                          <ol className="text-sm text-gray-600 space-y-2 list-decimal pl-5">
                            {dish.instructions?.map((step, i) => (
                              <li key={i}>{step}</li>
                            )) || <li>Details unavailable</li>}
                          </ol>
                        </div>
                      </div>
                      <div className="mt-6 text-center">
                        <button 
                          onClick={(e) => { e.stopPropagation(); setExpandedIndex(null); }}
                          className="text-sm text-emerald-600 font-medium hover:text-emerald-700"
                        >
                          Close Recipe ▲
                        </button>
                      </div>
                   </div>
                 )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MenuDisplay;
