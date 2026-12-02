import { useState, useEffect } from 'react';
import TabBar              from './components/TabBar';
import DiscoverScreen      from './components/DiscoverScreen';
import ModeSelectScreen    from './components/ModeSelectScreen';
import RecipeBuilderScreen from './components/RecipeBuilderScreen';
import FreezerScreen       from './components/FreezerScreen';
import LibraryScreen       from './components/LibraryScreen';
import ProfileScreen       from './components/ProfileScreen';
import SetupGuideScreen    from './components/SetupGuideScreen';
import { getHistory, saveRecipe } from './utils/storage';

// Screens that suppress the tab bar (creation flow)
const FLOW_SCREENS = ['mode-select', 'recipe-builder', 'freezer'];

export default function App() {
  // Tab navigation
  const [activeTab, setActiveTab]         = useState('discover');
  // Flow screen (overlaid above tabs when in creation flow)
  const [flowScreen, setFlowScreen]       = useState(null); // null | 'mode-select' | 'recipe-builder' | 'freezer'
  const [animClass, setAnimClass]         = useState('anim-slide-right');

  // Recipe creation state
  const [flavorInput, setFlavorInput]     = useState('');
  const [selectedModes, setSelectedModes] = useState(new Set(['ice-cream']));
  const [preloadedIngredients, setPreloadedIngredients] = useState(null);
  const [fridgeItems, setFridgeItems]     = useState('');
  const [avoidItems, setAvoidItems]       = useState('');
  const [dietaryPrefs, setDietaryPrefs]   = useState('');
  const [defaultPintSize, setDefaultPintSize] = useState('standard');
  // Bumped whenever a (new or historical) recipe enters the builder, forcing a
  // clean remount so stale ingredients/pint-size state never carries over.
  const [recipeKey, setRecipeKey]         = useState(0);
  // Whether the current recipe-builder session was entered via Library/history
  // rather than the mode-select flow — changes what "back" should do.
  const [cameFromHistory, setCameFromHistory] = useState(false);

  // Shared state
  const [history, setHistory]             = useState([]);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  // Navigate into a flow screen
  const pushFlow = (screen) => {
    setAnimClass('anim-slide-right');
    setFlowScreen(screen);
  };

  const popFlow = () => {
    setAnimClass('anim-slide-left');
    if (flowScreen === 'recipe-builder' && !cameFromHistory) {
      setFlowScreen('mode-select');
    } else {
      setFlowScreen(null);
    }
  };

  const popToTabs = () => {
    setAnimClass('anim-slide-left');
    setFlowScreen(null);
  };

  // Start creation: set flavor and go to mode-select
  const handleCreateRecipe = (flavor) => {
    setFlavorInput(flavor);
    setPreloadedIngredients(null);
    pushFlow('mode-select');
  };

  // Generation is free & unlimited — go straight to the builder.
  const handleGoToRecipe = () => {
    setCameFromHistory(false);
    setRecipeKey(k => k + 1);
    pushFlow('recipe-builder');
  };

  const handleSave = (recipe) => setHistory(saveRecipe(recipe));

  // Load a recipe from history
  const handleLoadFromHistory = (recipe) => {
    setFlavorInput(recipe.flavor);
    setSelectedModes(new Set(recipe.modes || ['ice-cream']));
    setPreloadedIngredients(recipe.ingredients || null);
    setActiveTab('library');
    setCameFromHistory(true);
    setRecipeKey(k => k + 1);
    pushFlow('recipe-builder');
  };

  // Tab changes clear the flow
  const handleTabSelect = (tab) => {
    if (tab === 'create') {
      // Create tab jumps directly into flavor input on discover
      setActiveTab('discover');
      return;
    }
    setFlowScreen(null);
    setActiveTab(tab);
    setAnimClass('anim-fade-in');
  };

  const showTabBar = !flowScreen;

  const renderTab = () => {
    switch (activeTab) {
      case 'discover':
        return (
          <DiscoverScreen
            flavorInput={flavorInput}
            setFlavorInput={setFlavorInput}
            onCreateRecipe={handleCreateRecipe}
            onNavigateFreezer={() => pushFlow('freezer')}
            onNavigateProfile={() => handleTabSelect('profile')}
            onNavigateSetup={() => pushFlow('setup')}
            fridgeItems={fridgeItems}
            setFridgeItems={setFridgeItems}
            avoidItems={avoidItems}
            setAvoidItems={setAvoidItems}
          />
        );
      case 'library':
        return <LibraryScreen history={history} onLoad={handleLoadFromHistory} />;
      case 'profile':
        return (
          <ProfileScreen
            avoidItems={avoidItems}
            setAvoidItems={setAvoidItems}
            dietaryPrefs={dietaryPrefs}
            setDietaryPrefs={setDietaryPrefs}
            defaultPintSize={defaultPintSize}
            setDefaultPintSize={setDefaultPintSize}
            onNavigateSetup={() => pushFlow('setup')}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex justify-center min-h-screen bg-[#E8E5E0]">
      <div className="relative w-full max-w-[390px] min-h-screen bg-[#F8F7F4] overflow-hidden shadow-2xl">

        {/* Tab content */}
        {!flowScreen && (
          <div key={activeTab} className={animClass}>
            {renderTab()}
          </div>
        )}

        {/* Flow screens (slide over tabs) */}
        {flowScreen === 'mode-select' && (
          <div key="mode-select" className={animClass}>
            <ModeSelectScreen
              selectedModes={selectedModes}
              setSelectedModes={setSelectedModes}
              onBack={popToTabs}
              onNext={handleGoToRecipe}
            />
          </div>
        )}

        {flowScreen === 'recipe-builder' && (
          <div key={`recipe-builder-${recipeKey}`} className={animClass}>
            <RecipeBuilderScreen
              flavorInput={flavorInput}
              selectedModes={selectedModes}
              onBack={popFlow}
              onSave={handleSave}
              history={history}
              onLoadFromHistory={handleLoadFromHistory}
              preloadedIngredients={preloadedIngredients}
              fridgeItems={fridgeItems}
              avoidItems={avoidItems}
              dietaryPrefs={dietaryPrefs}
              defaultPintSize={defaultPintSize}
            />
          </div>
        )}

        {flowScreen === 'freezer' && (
          <div key="freezer" className={animClass}>
            <FreezerScreen onBack={popToTabs} />
          </div>
        )}

        {flowScreen === 'setup' && (
          <div key="setup" className={animClass}>
            <SetupGuideScreen onBack={popToTabs} />
          </div>
        )}

        {/* Tab bar */}
        {showTabBar && (
          <TabBar active={activeTab} onSelect={handleTabSelect} />
        )}
      </div>
    </div>
  );
}
