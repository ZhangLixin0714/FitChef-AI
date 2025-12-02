import React, { useState } from 'react';
import IngredientInput from './components/IngredientInput';
import CuisineSelector from './components/CuisineSelector';
import GoalSelector from './components/GoalSelector';
import MenuDisplay from './components/MenuDisplay';
import { CuisineType, FitnessGoal, Dish, LoadingState } from './types';
import { identifyIngredientsFromImage, generateMenu, generateDishImage } from './services/geminiService';

const App: React.FC = () => {
  const [ingredients, setIngredients] = useState<string>("");
  const [cuisine, setCuisine] = useState<CuisineType | null>(null);
  const [goal, setGoal] = useState<FitnessGoal | null>(null);
  const [allergies, setAllergies] = useState<string>("");
  
  const [loadingState, setLoadingState] = useState<LoadingState>('idle');
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [quote, setQuote] = useState<string>("");
  // const [quoteSource, setQuoteSource] = useState<string>(""); // We can combine into quote string for simplicity in display or handle separately. 
  // Let's just append source to quote string for the simple prop pass-down for now, or update state to hold both.
  
  const [error, setError] = useState<string | null>(null);

  // Helper to convert File to Base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          // Remove Data URL prefix to get raw base64 for API
          const base64Content = reader.result.split(',')[1];
          resolve(base64Content);
        } else {
          reject(new Error("Failed to read file"));
        }
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleImageUpload = async (file: File) => {
    if (loadingState !== 'idle') return;
    
    setLoadingState('analyzing_image');
    setError(null);
    try {
      const base64Data = await fileToBase64(file);
      const detectedIngredients = await identifyIngredientsFromImage(base64Data);
      setIngredients(detectedIngredients);
      setLoadingState('idle');
    } catch (err) {
      console.error(err);
      setError("Failed to identify ingredients. Please try again or type manually.");
      setLoadingState('idle');
    }
  };

  const handleGenerateMenu = async () => {
    if (!ingredients.trim()) {
      setError("Please enter or upload some ingredients first.");
      return;
    }
    if (!cuisine) {
      setError("Please select a cuisine style.");
      return;
    }
    if (!goal) {
      setError("Please select your fitness goal.");
      return;
    }

    setLoadingState('generating_menu');
    setError(null);
    setDishes([]);
    setQuote("");

    try {
      // 1. Generate the Menu Text
      const result = await generateMenu(ingredients, cuisine, goal, allergies);
      setDishes(result.dishes);
      // Format quote with source if available
      const fullQuote = result.quoteSource ? `${result.quote} ——《${result.quoteSource}》` : result.quote;
      setQuote(fullQuote);
      
      // 2. Trigger Image Generation in background
      setLoadingState('generating_images');
      
      // Generate images in parallel
      const dishesWithImages = await Promise.all(
        result.dishes.map(async (dish) => {
           // Small delay/stagger might be needed if rate limits are tight, 
           // but keeping it simple for now.
           const imageUrl = await generateDishImage(dish.name, dish.description);
           return { ...dish, imageUrl };
        })
      );
      
      setDishes(dishesWithImages);
      setLoadingState('completed');

    } catch (err) {
      console.error(err);
      setError("Something went wrong while creating your menu. Please try again.");
      setLoadingState('error');
    }
  };

  const handleReset = () => {
    setIngredients("");
    setCuisine(null);
    setGoal(null);
    setAllergies("");
    setDishes([]);
    setQuote("");
    setLoadingState('idle');
    setError(null);
  };

  return (
    <div className="min-h-screen pb-12 bg-gray-50">
      {/* Header / Hero */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-4 md:py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-emerald-600 p-2 rounded-lg shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-white">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5M9 11.25v1.5M12 9v3.75m3-6v6" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight leading-none">FitChef AI</h1>
                <p className="text-xs text-gray-500 hidden md:block">Turn your fridge contents into fitness goals</p>
              </div>
            </div>
            {dishes.length > 0 && (
              <button 
                onClick={handleReset}
                className="text-sm font-medium px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Start Over
              </button>
            )}
          </div>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-6 mt-8">
        
        {/* Input Section - Only show if no results yet (or if loading) */}
        {(loadingState === 'idle' || loadingState === 'analyzing_image' || loadingState === 'error') && (
          <div className="space-y-6 animate-fade-in-up">
            
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100">
               <IngredientInput 
                 value={ingredients} 
                 onChange={setIngredients} 
                 onImageUpload={handleImageUpload}
                 loadingState={loadingState}
               />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100">
                    <CuisineSelector 
                        selected={cuisine} 
                        onSelect={setCuisine} 
                    />
                </div>

                <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100">
                    <GoalSelector 
                        selectedGoal={goal} 
                        onSelectGoal={setGoal}
                        allergies={allergies}
                        onAllergiesChange={setAllergies}
                    />
                </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm flex items-center shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 mr-2 flex-shrink-0">
                  <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            )}

            <button
              onClick={handleGenerateMenu}
              disabled={!ingredients || !cuisine || !goal || loadingState !== 'idle'}
              className={`
                w-full py-4 rounded-xl text-lg font-bold shadow-lg transition-all duration-300 transform
                ${!ingredients || !cuisine || !goal || loadingState !== 'idle' 
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none' 
                  : 'bg-emerald-600 text-white hover:bg-emerald-700 hover:shadow-emerald-200/50 hover:-translate-y-1 active:scale-95'}
              `}
            >
              Generate My Menu
            </button>
          </div>
        )}

        {/* Results Section */}
        <MenuDisplay dishes={dishes} quote={quote} loadingState={loadingState} />

      </main>
    </div>
  );
};

export default App;
