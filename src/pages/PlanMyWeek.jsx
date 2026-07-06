import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { apiFetch } from '../utils/api';
import { Plus, Trash2, Calendar, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';

export default function PlanMyWeek() {
  const { currentUser } = useAuth();
  
  // Form State
  const [numDays, setNumDays] = useState(7);
  const [dietaryPreference, setDietaryPreference] = useState('veg');
  const [cuisinePreference, setCuisinePreference] = useState('any');
  const [allergies, setAllergies] = useState([]);
  const [allergyInput, setAllergyInput] = useState('');
  const [budgetLevel, setBudgetLevel] = useState('medium');
  const [notes, setNotes] = useState('');
  const [servings, setServings] = useState(2);
  const [mealsToInclude, setMealsToInclude] = useState(['breakfast', 'lunch', 'dinner']);
  const [nutritionGoal, setNutritionGoal] = useState('general health');
  const [cookingTimeConstraint, setCookingTimeConstraint] = useState('no constraint');
  const [dislikes, setDislikes] = useState([]);
  const [dislikeInput, setDislikeInput] = useState('');
  const [ingredientsOnHand, setIngredientsOnHand] = useState([]);
  const [ingredientInput, setIngredientInput] = useState('');

  // UI State
  const [cuisines, setCuisines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [error, setError] = useState('');
  const [weeklyPlan, setWeeklyPlan] = useState(null);

  const isPlainObject = (value) => (
    value !== null && typeof value === 'object' && !Array.isArray(value)
  );

  const parsePossiblyWrappedJson = (text) => {
    if (!text || typeof text !== 'string') return null;
    const cleaned = text
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();

    try {
      return JSON.parse(cleaned);
    } catch (_) {
      return null;
    }
  };

  const unwrapWeeklyPlan = (value, seen = new Set()) => {
    if (!isPlainObject(value) || seen.has(value)) return null;
    seen.add(value);

    if (Array.isArray(value.days)) {
      return value;
    }

    const nestedKeys = [
      'weekly_plan',
      'weeklyPlan',
      'output',
      'result',
      'data',
      'state_delta',
      'stateDelta',
    ];

    for (const key of nestedKeys) {
      const nested = unwrapWeeklyPlan(value[key], seen);
      if (nested) return nested;
    }

    return null;
  };

  const extractWeeklyPlanFromEvent = (event) => {
    const directSources = [
      event?.output,
      event?.actions?.state_delta,
      event?.actions?.stateDelta,
      event?.state_delta,
      event?.stateDelta,
    ];

    for (const source of directSources) {
      const plan = unwrapWeeklyPlan(source);
      if (plan) return plan;
    }

    const textParts = event?.content?.parts || [];
    for (const part of textParts) {
      const parsed = parsePossiblyWrappedJson(part?.text);
      const plan = unwrapWeeklyPlan(parsed);
      if (plan) return plan;
    }

    return null;
  };

  const extractWeeklyPlanFromEvents = (events) => {
    let fallbackPlan = null;

    for (let i = events.length - 1; i >= 0; i--) {
      const plan = extractWeeklyPlanFromEvent(events[i]);
      if (!plan || !Array.isArray(plan.days)) continue;
      if (plan.days.length > 0) return plan;
      if (!fallbackPlan) fallbackPlan = plan;
    }

    return fallbackPlan;
  };

  // Load distinct cuisines from database on mount
  useEffect(() => {
    async function loadCuisines() {
      try {
        const data = await apiFetch('/recipes/cuisines');
        if (Array.isArray(data)) {
          setCuisines(data);
        }
      } catch (err) {
        console.error('Failed to load cuisines:', err);
        // Fallback cuisines if DB fetch fails
        setCuisines(['Indian', 'Italian', 'Mexican', 'French', 'African', 'Japanese', 'Mediterranean', 'Thai']);
      }
    }
    loadCuisines();
  }, []);

  // Handle adding an allergy tag
  const handleAddAllergy = (e) => {
    e.preventDefault();
    const val = allergyInput.trim();
    if (val && !allergies.includes(val)) {
      setAllergies([...allergies, val]);
      setAllergyInput('');
    }
  };
  const handleRemoveAllergy = (indexToRemove) => {
    setAllergies(allergies.filter((_, idx) => idx !== indexToRemove));
  };

  // Handle adding a dislike tag
  const handleAddDislike = (e) => {
    e.preventDefault();
    const val = dislikeInput.trim();
    if (val && !dislikes.includes(val)) {
      setDislikes([...dislikes, val]);
      setDislikeInput('');
    }
  };
  const handleRemoveDislike = (indexToRemove) => {
    setDislikes(dislikes.filter((_, idx) => idx !== indexToRemove));
  };

  // Handle adding an ingredient on hand tag
  const handleAddIngredient = (e) => {
    e.preventDefault();
    const val = ingredientInput.trim();
    if (val && !ingredientsOnHand.includes(val)) {
      setIngredientsOnHand([...ingredientsOnHand, val]);
      setIngredientInput('');
    }
  };
  const handleRemoveIngredient = (indexToRemove) => {
    setIngredientsOnHand(ingredientsOnHand.filter((_, idx) => idx !== indexToRemove));
  };

  // Toggle a meal in mealsToInclude
  const toggleMeal = (meal) => {
    setMealsToInclude(prev => {
      if (prev.includes(meal)) {
        if (prev.length <= 1) return prev; // Keep at least one meal
        return prev.filter(m => m !== meal);
      }
      return [...prev, meal];
    });
  };

  // Submit form to run agent
  const handleGeneratePlan = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setWeeklyPlan(null);
    
    try {
      // Step 1: Create an ADK session for the user
      setLoadingStep('Initializing planner session...');
      const sessionUrl = `/apps/app/users/${currentUser.id}/sessions`;
      const sessionData = await apiFetch(sessionUrl, {
        method: 'POST',
        body: { state: { visit_count: 1 } },
      });
      
      const sessionId = sessionData.id;
      if (!sessionId) {
        throw new Error('Failed to obtain session ID from backend.');
      }

      // Step 2: Call the /run endpoint to invoke the workflow
      setLoadingStep('Consulting meal-planner agent and computing nutrition summaries (takes 1-2 minutes)...');
      
      const payload = {
        app_name: 'app',
        user_id: String(currentUser.id),
        session_id: sessionId,
        new_message: {
          role: 'user',
          parts: [
            {
              text: JSON.stringify({
                num_days: numDays,
                dietary_preference: dietaryPreference,
                cuisine_preference: cuisinePreference,
                allergies: allergies,
                budget_level: budgetLevel,
                notes: notes,
                servings: servings,
                meals_to_include: mealsToInclude,
                nutrition_goal: nutritionGoal,
                cooking_time_constraint: cookingTimeConstraint,
                dislikes: dislikes,
                ingredients_on_hand: ingredientsOnHand,
              }),
            },
          ],
        },
      };

      const events = await apiFetch('/run', {
        method: 'POST',
        body: payload,
      });

      if (!Array.isArray(events) || events.length === 0) {
        throw new Error('Agent execution returned an empty response.');
      }

      // Step 3: Parse the WeeklyMealPlan from the returned events
      const parsedPlan = extractWeeklyPlanFromEvents(events);

      if (!parsedPlan || !Array.isArray(parsedPlan.days)) {
        console.warn('Could not parse clean weekly plan from events. Events list:', events);
        throw new Error('Agent succeeded but failed to output a structured weekly plan. Please try again.');
      }

      setWeeklyPlan(parsedPlan);
    } catch (err) {
      console.error('Agent run failed:', err);
      setError(err.message || 'An unexpected error occurred while generating your plan.');
    } finally {
      setLoading(false);
      setLoadingStep('');
    }
  };

  const [swapLoading, setSwapLoading] = useState(false);
  const [swapError, setSwapError] = useState('');

  const computeShoppingList = (days, recipes, userServings) => {
    const ingredientWeights = {};
    
    const cleanName = (name) => {
      let n = name.toLowerCase().trim();
      n = n.replace(/\b(cloves?|cups?|teaspoons?|tsps?|tablespoons?|tbsps?|ounces?|ozs?|pounds?|lbs?|grams?|kgs?|ml|milliliters?)\b/g, '');
      n = n.replace(/\b(cooked|fresh|dried|ground|canned|chopped|sliced|diced|raw|prepared|with|of|and)\b/g, '');
      n = n.replace(/\s+/g, ' ').trim();
      if (n.endsWith('es')) {
        n = n.slice(0, -2);
      } else if (n.endsWith('s') && !n.endsWith('ss')) {
        n = n.slice(0, -1);
      }
      return n;
    };

    const CATEGORY_KEYWORDS = {
      dairy: ["cheese", "yogurt", "milk", "cream", "butter", "feta", "paneer", "mozzarella", "parm"],
      protein: ["egg", "chicken", "beef", "pork", "lamb", "shrimp", "fish", "tofu", "chickpeas", "lentil", "beans", "salmon"],
      produce: ["tomato", "onion", "garlic", "ginger", "spinach", "cucumber", "lemon", "lime", "cilantro", "mint", "potato", "carrot", "peppers", "basil", "oregano", "parsley", "avocado", "peaches", "mango"],
      grains: ["rice", "flour", "macaroni", "pasta", "bread", "roti", "naan", "dough", "tortilla", "spaghetti", "noodles"],
    };

    const getDensity = (ing) => {
      if (/\b(flour|powder|cornstarch)\b/.test(ing)) return 0.5;
      if (/\b(rice|grain)\b/.test(ing)) return 0.77;
      if (/\b(dal|lentil|bean|pulse)\b/.test(ing)) return 0.83;
      if (/\b(sugar|sweetener)\b/.test(ing)) return 0.83;
      if (/\b(oil|butter|ghee)\b/.test(ing)) return 0.9;
      if (/\b(honey|syrup|molasses)\b/.test(ing)) return 1.4;
      return 1.0;
    };

    const parseFraction = (s) => {
      s = s.trim().toLowerCase();
      s = s.replace(/\u2044/g, '/');
      s = s.replace(/½/g, ' 1/2').replace(/¼/g, ' 1/4').replace(/¾/g, ' 3/4').replace(/⅓/g, ' 1/3').replace(/⅔/g, ' 2/3').replace(/⅛/g, ' 1/8');
      s = s.replace(/\s+/g, ' ').trim();
      
      if (s.includes('/')) {
        const parts = s.split('/');
        if (parts.length === 2) {
          const numParts = parts[0].trim().split(' ');
          if (numParts.length === 2) {
            const whole = parseFloat(numParts[0]);
            const frac = parseFloat(numParts[1]) / parseFloat(parts[1]);
            return whole + frac;
          } else {
            return parseFloat(parts[0]) / parseFloat(parts[1]);
          }
        }
      }
      return parseFloat(s) || 0;
    };

    const parseMeasureToGrams = (measureStr, ingName) => {
      if (!measureStr) return 0;
      const m = measureStr.trim().toLowerCase();
      const match = m.match(/^([\d\s/\u2044½¼¾⅓⅔⅛.]+)\s*(cups?|c\b|tbsp?|tablespoons?|tbs\b|tsp?|teaspoons?|ml|milliliters?|g\b|grams?|ozs?|ounces?|lbs?|pounds?|cloves?)?/);
      if (!match) return 0;
      
      const val = parseFraction(match[1]);
      const unit = match[2] || '';
      
      if (unit.startsWith('g')) return val;
      if (unit.startsWith('oz') || unit.startsWith('ounc')) return val * 28.35;
      if (unit.startsWith('lb') || unit.startsWith('pound')) return val * 453.6;
      
      let ml = 0;
      if (unit.startsWith('cup') || unit === 'c') ml = val * 240.0;
      else if (unit.startsWith('tbsp') || unit.startsWith('tablespoon') || unit === 'tbs') ml = val * 15.0;
      else if (unit.startsWith('tsp') || unit.startsWith('teaspoon')) ml = val * 5.0;
      else if (unit.startsWith('ml') || unit.startsWith('milliliter')) ml = val;
      else if (unit.startsWith('clove')) return val * 5.0;
      
      if (ml > 0) {
        return ml * getDensity(ingName.toLowerCase());
      }
      return 0;
    };

    const estimateWeight = (ing) => {
      const w = ing.toLowerCase();
      if (/\b(spice|spices|salt|chili|chilies|oil|oils|garlic|parsley|cilantro|basil|flakes|clove|cloves|cinnamon|cumin|turmeric|masala|coriander|fennel|fenugreek|pepper|peppers|cayenne|powder|mustard|seed|seeds)\b/.test(w)) return 5.0;
      if (/\b(butter|ghee)\b/.test(w)) return 15.0;
      if (/\b(cream)\b/.test(w)) return 30.0;
      if (/\b(chicken|paneer|tofu|dal|lentil|lentils|bean|beans|pork|salmon|fish|egg|eggs|chickpea|chickpeas)\b/.test(w)) return 150.0;
      if (/\b(rice|batter|bread|dough|spaghetti|tortilla|pasta|flour)\b/.test(w)) return 100.0;
      if (/\b(potato|potatoes|onion|onions|tomato|tomatoes|carrot|carrots|cucumber|cucumbers)\b/.test(w)) return 50.0;
      return 50.0;
    };

    days.forEach(dayPlan => {
      ['breakfast', 'lunch', 'dinner'].forEach(m => {
        const mName = dayPlan[m];
        if (!mName || mName === 'Not Included') return;
        
        const rec = recipes.find(r => r.name.toLowerCase() === mName.toLowerCase());
        if (!rec) return;
        
        const rServings = rec.servings || 4;
        const scale = parseFloat(userServings) / parseFloat(rServings);
        
        const ingredients = rec.ingredients || [];
        const measures = rec.measures || [];
        
        ingredients.forEach((ingredient, idx) => {
          const measureStr = measures[idx] ? String(measures[idx]) : '';
          
          let weight = parseMeasureToGrams(measureStr, ingredient);
          if (weight <= 0) {
            const numMatch = ingredient.match(/^([\d\s/\u2044½¼¾⅓⅔⅛.]+)\s*(.*)$/);
            if (numMatch) {
              weight = parseMeasureToGrams(numMatch[1], numMatch[2]);
            }
            if (weight <= 0) {
              weight = estimateWeight(ingredient);
            }
          }
          
          const scaledWeight = weight * scale;
          const clean = cleanName(ingredient);
          if (!clean) return;
          
          const display = clean.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
          
          if (!ingredientWeights[clean]) {
            ingredientWeights[clean] = {
              display,
              weight: 0,
              rawSet: new Set()
            };
          }
          
          if (weight > 0) {
            ingredientWeights[clean].weight += scaledWeight;
          } else {
            ingredientWeights[clean].rawSet.add(ingredient.trim());
          }
        });
      });
    });

    const list = {
      produce: [],
      dairy: [],
      protein: [],
      grains: [],
      'pantry/spices': []
    };

    Object.keys(ingredientWeights).sort().forEach(clean => {
      const data = ingredientWeights[clean];
      let assignedCat = 'pantry/spices';
      
      for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
        if (keywords.some(k => clean.includes(k))) {
          assignedCat = cat;
          break;
        }
      }
      
      let itemStr = '';
      if (data.weight > 0) {
        itemStr = `${data.display} (${Math.round(data.weight)}g)`;
      } else if (data.rawSet.size > 0) {
        itemStr = Array.from(data.rawSet)[0];
      } else {
        itemStr = data.display;
      }
      
      list[assignedCat].push(itemStr);
    });

    return list;
  };

  const recipeLookup = new Map(
    (weeklyPlan?.recipes || []).map((recipe) => [recipe.name.toLowerCase(), recipe])
  );

  const requestedCuisine = cuisinePreference.trim().toLowerCase() === 'any'
    ? ''
    : cuisinePreference.trim();

  const widenedRecipes = (weeklyPlan?.recipes || []).filter((recipe) => {
    if (!requestedCuisine) return false;
    return recipe?.cuisine_matched === false
      && recipe?.cuisine
      && recipe.cuisine.toLowerCase() !== requestedCuisine.toLowerCase();
  });

  const widenedCuisines = [...new Set(
    widenedRecipes.map((recipe) => recipe.cuisine).filter(Boolean)
  )];

  const getRecipeByMealName = (mealName) => {
    if (!mealName) return null;
    return recipeLookup.get(mealName.toLowerCase()) || null;
  };

  const renderInstructions = (instructions) => {
    if (!instructions) {
      return (
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
          No instructions were returned for this recipe.
        </p>
      );
    }

    const paragraphs = String(instructions)
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);

    return (
      <div className="space-y-2">
        {paragraphs.slice(0, 8).map((line, idx) => (
          <p key={idx} className="text-[11px] leading-relaxed text-foreground/90">
            {line}
          </p>
        ))}
        {paragraphs.length > 8 && (
          <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
            Instructions truncated for brevity.
          </p>
        )}
      </div>
    );
  };

  const handleSwapMeal = async (dayIndex, mealType, currentMealName) => {
    setSwapLoading(true);
    setSwapError('');
    try {
      const currentPlanNames = [];
      weeklyPlan.days.forEach(d => {
        ['breakfast', 'lunch', 'dinner'].forEach(m => {
          if (d[m] && d[m] !== 'Not Included') {
            currentPlanNames.push(d[m]);
          }
        });
      });

      const resRecipe = await apiFetch('/plan/swap-meal', {
        method: 'POST',
        body: JSON.stringify({
          cuisine: cuisinePreference,
          is_veg: dietaryPreference === 'veg',
          category: mealType,
          allergies: allergies,
          dislikes: dislikes,
          ingredients_on_hand: ingredientsOnHand,
          cooking_time_constraint: cookingTimeConstraint === 'no constraint' ? null : cookingTimeConstraint,
          exclude_names: currentPlanNames,
        }),
      });

      if (!resRecipe || !resRecipe.name) {
        throw new Error('No suitable replacement recipe found.');
      }

      const updatedDays = [...weeklyPlan.days];
      const dayPlan = { ...updatedDays[dayIndex] };
      dayPlan[mealType] = resRecipe.name;

      const updatedRecipes = [...(weeklyPlan.recipes || [])];
      const existingIdx = updatedRecipes.findIndex(r => r.name.toLowerCase() === resRecipe.name.toLowerCase());
      if (existingIdx >= 0) {
        updatedRecipes[existingIdx] = resRecipe;
      } else {
        updatedRecipes.push(resRecipe);
      }

      let totalCal = 0, totalProt = 0, totalCarb = 0, totalFat = 0;
      ['breakfast', 'lunch', 'dinner'].forEach(m => {
        const mName = dayPlan[m];
        if (mName && mName !== 'Not Included') {
          const rec = updatedRecipes.find(r => r.name.toLowerCase() === mName.toLowerCase());
          if (rec && rec.nutrition) {
            const rServings = rec.servings || 4;
            const scale = parseFloat(servings) / parseFloat(rServings);
            totalCal += (rec.nutrition.calories || 0) * scale;
            totalProt += (rec.nutrition.protein_g || 0) * scale;
            totalCarb += (rec.nutrition.carbs_g || 0) * scale;
            totalFat += (rec.nutrition.fat_g || 0) * scale;
          }
        }
      });

      dayPlan.nutrition_summary = `Total: ${Math.round(totalCal)} kcal, P: ${totalProt.toFixed(1)}g, C: ${totalCarb.toFixed(1)}g, F: ${totalFat.toFixed(1)}g`;
      updatedDays[dayIndex] = dayPlan;

      const nextPlan = {
        ...weeklyPlan,
        days: updatedDays,
        recipes: updatedRecipes,
      };

      nextPlan.shopping_list = computeShoppingList(updatedDays, updatedRecipes, servings);
      setWeeklyPlan(nextPlan);
    } catch (err) {
      console.error('Meal swap failed:', err);
      setSwapError(err.message || 'Could not swap meal. Please try again.');
    } finally {
      setSwapLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 md:py-16 select-none">
      {/* Hero Header */}
      <div className="mb-12 border-b-2 border-ink pb-8">
        <p className="eyebrow mb-2 text-tomato">ADK Planner Workflow · Active</p>
        <h1 className="font-display text-4xl font-semibold leading-tight md:text-5xl">
          Plan My <span className="text-tomato">Week.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-base text-muted-foreground">
          Let our multi-agent AI system plan your meals. It selects real recipes from our database, runs security screens, queries the USDA database for accurate ingredients nutrition, and compiles a daily breakdown.
        </p>
      </div>

      <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
        {/* Left Side: Planning Constraints Form */}
        <form onSubmit={handleGeneratePlan} className="space-y-6 lg:col-span-5 border-2 border-ink bg-surface p-6 shadow-[6px_6px_0_0_var(--ink)]">
          <div className="border-b border-ink/15 pb-4 mb-4">
            <h2 className="font-display text-xl font-bold tracking-tight text-foreground uppercase">
              Planning Options
            </h2>
          </div>

          {/* Number of Days */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-foreground mb-2">
              Number of Days
            </label>
            <select
              value={numDays}
              onChange={(e) => setNumDays(Number(e.target.value))}
              disabled={loading}
              className="w-full border-2 border-ink bg-background p-2.5 text-sm font-semibold focus:outline-none focus:ring-0"
            >
              {[1, 2, 3, 4, 5, 6, 7].map(d => (
                <option key={d} value={d}>{d} Day{d > 1 ? 's' : ''}</option>
              ))}
            </select>
          </div>

          {/* Diet Preferences */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-foreground mb-2">
              Dietary Preference
            </label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 'veg', label: 'Vegetarian Only' },
                { value: 'non-veg', label: 'All Diets' }
              ].map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDietaryPreference(opt.value)}
                  disabled={loading}
                  className={`border-2 border-ink p-3 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    dietaryPreference === opt.value
                      ? 'bg-tomato text-background shadow-[3px_3px_0_0_var(--ink)] -translate-x-0.5 -translate-y-0.5'
                      : 'bg-background hover:bg-surface-muted text-foreground'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Cuisine Preference */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-foreground mb-2">
              Cuisine Style
            </label>
            <select
              value={cuisinePreference}
              onChange={(e) => setCuisinePreference(e.target.value)}
              disabled={loading}
              className="w-full border-2 border-ink bg-background p-2.5 text-sm font-semibold capitalize focus:outline-none focus:ring-0"
            >
              <option value="any">Any / Balanced Mix</option>
              {cuisines.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Allergies / Avoid Tags */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-foreground mb-2">
              Allergies & Exclusions
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={allergyInput}
                onChange={(e) => setAllergyInput(e.target.value)}
                disabled={loading}
                placeholder="e.g. peanuts, dairy"
                className="flex-grow border-2 border-ink bg-background p-2.5 text-sm font-semibold focus:outline-none focus:ring-0"
              />
              <button
                onClick={handleAddAllergy}
                type="button"
                disabled={loading}
                className="border-2 border-ink bg-ink text-background hover:bg-tomato hover:text-background px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Add
              </button>
            </div>
            {allergies.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {allergies.map((allergy, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 border border-ink bg-brutal-green px-2 py-1 text-xs font-bold uppercase tracking-wider"
                  >
                    {allergy}
                    <button
                      type="button"
                      onClick={() => handleRemoveAllergy(index)}
                      className="ml-1 font-bold hover:text-tomato focus:outline-none text-[10px]"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Budget Level */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-foreground mb-2">
              Budget Tier
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['low', 'medium', 'high'].map(b => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBudgetLevel(b)}
                  disabled={loading}
                  className={`border-2 border-ink p-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    budgetLevel === b
                      ? 'bg-ink text-background shadow-[3px_3px_0_0_var(--tomato)] -translate-x-0.5 -translate-y-0.5'
                      : 'bg-background hover:bg-surface-muted text-foreground'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          {/* Servings */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-foreground mb-2">
              Servings / Household Size
            </label>
            <select
              value={servings}
              onChange={(e) => setServings(Number(e.target.value))}
              disabled={loading}
              className="w-full border-2 border-ink bg-background p-2.5 text-sm font-semibold focus:outline-none focus:ring-0"
            >
              {[1, 2, 3, 4, 5, 6].map(s => (
                <option key={s} value={s}>{s} serving{s > 1 ? 's' : ''}</option>
              ))}
            </select>
          </div>

          {/* Meals to Include */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-foreground mb-2">
              Meals to Plan
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['breakfast', 'lunch', 'dinner'].map(meal => (
                <button
                  key={meal}
                  type="button"
                  onClick={() => toggleMeal(meal)}
                  disabled={loading}
                  className={`border-2 border-ink p-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    mealsToInclude.includes(meal)
                      ? 'bg-tomato text-background shadow-[3px_3px_0_0_var(--ink)] -translate-x-0.5 -translate-y-0.5'
                      : 'bg-background hover:bg-surface-muted text-foreground'
                  }`}
                >
                  {meal}
                </button>
              ))}
            </div>
          </div>

          {/* Nutrition Goal */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-foreground mb-2">
              Nutrition Goal
            </label>
            <select
              value={nutritionGoal}
              onChange={(e) => setNutritionGoal(e.target.value)}
              disabled={loading}
              className="w-full border-2 border-ink bg-background p-2.5 text-sm font-semibold focus:outline-none focus:ring-0"
            >
              <option value="general health">General Health</option>
              <option value="weight loss">Weight Loss</option>
              <option value="maintenance">Maintenance</option>
              <option value="muscle gain">Muscle Gain</option>
            </select>
          </div>

          {/* Cooking Time Constraint */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-foreground mb-2">
              Cooking Time
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: 'quick', label: '< 30 min' },
                { value: 'moderate', label: '< 1 hr' },
                { value: 'no constraint', label: 'Any' },
              ].map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setCookingTimeConstraint(opt.value)}
                  disabled={loading}
                  className={`border-2 border-ink p-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    cookingTimeConstraint === opt.value
                      ? 'bg-ink text-background shadow-[3px_3px_0_0_var(--tomato)] -translate-x-0.5 -translate-y-0.5'
                      : 'bg-background hover:bg-surface-muted text-foreground'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Dislikes Tag List */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-foreground mb-2">
              Dislikes (Excluded)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={dislikeInput}
                onChange={(e) => setDislikeInput(e.target.value)}
                disabled={loading}
                placeholder="e.g. mushrooms, tofu"
                className="flex-grow border-2 border-ink bg-background p-2.5 text-sm font-semibold focus:outline-none focus:ring-0"
              />
              <button
                onClick={handleAddDislike}
                type="button"
                disabled={loading}
                className="border-2 border-ink bg-ink text-background hover:bg-tomato hover:text-background px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Add
              </button>
            </div>
            {dislikes.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {dislikes.map((item, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 border border-ink bg-tomato/10 px-2 py-1 text-xs font-bold uppercase tracking-wider"
                  >
                    {item}
                    <button
                      type="button"
                      onClick={() => handleRemoveDislike(index)}
                      className="ml-1 font-bold hover:text-tomato focus:outline-none text-[10px]"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Ingredients on Hand */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-foreground mb-2">
              Ingredients on Hand (Soft Preference)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={ingredientInput}
                onChange={(e) => setIngredientInput(e.target.value)}
                disabled={loading}
                placeholder="e.g. cheese, rice, tomatoes"
                className="flex-grow border-2 border-ink bg-background p-2.5 text-sm font-semibold focus:outline-none focus:ring-0"
              />
              <button
                onClick={handleAddIngredient}
                type="button"
                disabled={loading}
                className="border-2 border-ink bg-ink text-background hover:bg-tomato hover:text-background px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Add
              </button>
            </div>
            {ingredientsOnHand.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {ingredientsOnHand.map((item, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 border border-ink bg-brutal-green px-2 py-1 text-xs font-bold uppercase tracking-wider"
                  >
                    {item}
                    <button
                      type="button"
                      onClick={() => handleRemoveIngredient(index)}
                      className="ml-1 font-bold hover:text-tomato focus:outline-none text-[10px]"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-foreground mb-2">
              Custom Notes (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={loading}
              placeholder="e.g. high protein, low carb, simple recipes only..."
              rows="3"
              className="w-full border-2 border-ink bg-background p-2.5 text-sm font-semibold focus:outline-none focus:ring-0"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full border-2 border-ink bg-tomato py-3.5 font-display text-sm font-semibold uppercase tracking-widest text-background shadow-[4px_4px_0_0_var(--ink)] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 active:shadow-[2px_2px_0_0_var(--ink)] cursor-pointer disabled:opacity-50 transition-all"
          >
            {loading ? 'GENERATING WORKFLOW... ⏳' : 'PLAN MY WEEK 🍳'}
          </button>
        </form>

        {/* Right Side: Weekly Plan Output or Loading/Empty State */}
        <div className="lg:col-span-7">
          {loading && (
            <div className="border-2 border-ink bg-surface p-12 text-center shadow-[6px_6px_0_0_var(--ink)] animate-pulse select-none">
              <div className="flex justify-center mb-6">
                <RefreshCw className="size-10 text-tomato animate-spin" />
              </div>
              <p className="font-display text-xl font-bold uppercase tracking-wider text-foreground">
                Meal Planner System Active
              </p>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed max-w-md mx-auto">
                {loadingStep}
              </p>
              <div className="mt-8 border border-dashed border-ink/20 p-4 bg-background max-w-sm mx-auto text-[10px] text-muted-foreground uppercase tracking-widest leading-normal">
                ⚠️ Connection will remain open. Estimated computation time is 60 - 90 seconds. Please do not close this window.
              </div>
            </div>
          )}

          {error && (
            <div className="border-2 border-ink bg-brutal-green p-6 shadow-[6px_6px_0_0_var(--ink)] flex gap-4 select-none">
              <div className="text-tomato shrink-0">
                <AlertCircle className="size-6" />
              </div>
              <div>
                <h3 className="font-display font-black text-sm uppercase tracking-wider text-foreground">
                  Workflow Computation Failed
                </h3>
                <p className="mt-1 text-xs text-foreground uppercase tracking-wider font-semibold leading-relaxed">
                  {error}
                </p>
              </div>
            </div>
          )}

          {!loading && !error && !weeklyPlan && (
            <div className="border-2 border-dashed border-ink/30 bg-surface/50 p-16 text-center select-none shadow-brut-sm">
              <div className="flex justify-center mb-4 text-ink/35">
                <Calendar className="size-12" />
              </div>
              <p className="font-display text-lg font-bold text-foreground uppercase">
                No Plan Generated Yet
              </p>
              <p className="mt-2 text-sm text-muted-foreground max-w-sm mx-auto leading-relaxed">
                Configure your diet preference, cuisine style, and notes on the left, then click generate.
              </p>
            </div>
          )}

          {!loading && !error && weeklyPlan && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-2 border-ink bg-brutal-green p-4 shadow-[4px_4px_0_0_var(--ink)] select-none">
                <div className="flex items-center gap-2">
                  <Sparkles className="size-5 text-ink" />
                  <span className="font-display text-sm font-black uppercase tracking-wider">
                    Plan Generated Successfully!
                  </span>
                </div>
                <span className="eyebrow text-xs">
                  {Array.isArray(weeklyPlan.days) ? weeklyPlan.days.length : 0} Day Plan
                </span>
              </div>

              {widenedCuisines.length > 0 && (
                <div className="border-2 border-ink bg-amber-200 p-3 shadow-[4px_4px_0_0_var(--ink)] text-[11px] font-bold uppercase tracking-wider text-ink">
                  Note: {requestedCuisine || 'Your requested cuisine'} was limited, so some recipes use other cuisines: {widenedCuisines.join(', ')}.
                </div>
              )}

              {/* Days breakdown Grid */}
              <div className="space-y-6">
                {weeklyPlan.days.map((dayPlan, index) => (
                  <div
                    key={index}
                    className="border-2 border-ink bg-surface p-5 shadow-[4px_4px_0_0_var(--ink)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
                  >
                    <div className="border-b border-ink/15 pb-2 mb-3 flex items-center justify-between">
                      <h3 className="font-display text-lg font-black uppercase tracking-widest text-tomato">
                        {dayPlan.day}
                      </h3>
                      <span className="text-[10px] font-bold text-muted-foreground uppercase">
                        Day {index + 1}
                      </span>
                    </div>
                    {(() => {
                      const dayWidenedCuisines = [...new Set(
                        ['breakfast', 'lunch', 'dinner']
                          .map((mealType) => {
                            const mealName = dayPlan[mealType];
                            if (!mealName || mealName === 'Not Included') return null;
                            const recipe = recipeLookup.get(mealName.toLowerCase());
                            if (!recipe || recipe.cuisine_matched !== false || !recipe.cuisine) return null;
                            return recipe.cuisine;
                          })
                          .filter(Boolean)
                      )];

                      if (dayWidenedCuisines.length === 0) return null;

                      return (
                        <div className="mb-3 border border-dashed border-ink/30 bg-amber-100 px-3 py-2 text-[10px] font-black uppercase tracking-wider text-ink">
                          Cuisine flex: {dayWidenedCuisines.join(', ')}
                        </div>
                      );
                    })()}
                    <div className="space-y-3 mb-4 text-sm font-semibold">
                      {dayPlan.breakfast && dayPlan.breakfast !== 'Not Included' && (
                        <div className="flex items-center gap-2 justify-between w-full">
                          <div className="flex items-start gap-2">
                            <span className="font-mono text-xs text-muted-foreground uppercase tracking-widest pt-0.5 w-20 shrink-0">
                              Breakfast:
                            </span>
                            <span className="text-foreground">{dayPlan.breakfast}</span>
                          </div>
                          <button
                            type="button"
                            disabled={swapLoading}
                            onClick={() => handleSwapMeal(index, 'breakfast', dayPlan.breakfast)}
                            className="ml-auto inline-flex items-center gap-1 border border-ink bg-background px-1.5 py-0.5 text-[10px] font-bold uppercase hover:bg-tomato hover:text-white transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                          >
                            <RefreshCw className={`size-2.5 ${swapLoading ? 'animate-spin' : ''}`} />
                            Swap
                          </button>
                        </div>
                      )}
                      {dayPlan.lunch && dayPlan.lunch !== 'Not Included' && (
                        <div className="flex items-center gap-2 justify-between w-full">
                          <div className="flex items-start gap-2">
                            <span className="font-mono text-xs text-muted-foreground uppercase tracking-widest pt-0.5 w-20 shrink-0">
                              Lunch:
                            </span>
                            <span className="text-foreground">{dayPlan.lunch}</span>
                          </div>
                          <button
                            type="button"
                            disabled={swapLoading}
                            onClick={() => handleSwapMeal(index, 'lunch', dayPlan.lunch)}
                            className="ml-auto inline-flex items-center gap-1 border border-ink bg-background px-1.5 py-0.5 text-[10px] font-bold uppercase hover:bg-tomato hover:text-white transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                          >
                            <RefreshCw className={`size-2.5 ${swapLoading ? 'animate-spin' : ''}`} />
                            Swap
                          </button>
                        </div>
                      )}
                      {dayPlan.dinner && dayPlan.dinner !== 'Not Included' && (
                        <div className="flex items-center gap-2 justify-between w-full">
                          <div className="flex items-start gap-2">
                            <span className="font-mono text-xs text-muted-foreground uppercase tracking-widest pt-0.5 w-20 shrink-0">
                              Dinner:
                            </span>
                            <span className="text-foreground">{dayPlan.dinner}</span>
                          </div>
                          <button
                            type="button"
                            disabled={swapLoading}
                            onClick={() => handleSwapMeal(index, 'dinner', dayPlan.dinner)}
                            className="ml-auto inline-flex items-center gap-1 border border-ink bg-background px-1.5 py-0.5 text-[10px] font-bold uppercase hover:bg-tomato hover:text-white transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                          >
                            <RefreshCw className={`size-2.5 ${swapLoading ? 'animate-spin' : ''}`} />
                            Swap
                          </button>
                        </div>
                      )}
                    </div>

                    <details className="mb-4 border border-dashed border-ink/30 bg-background px-3 py-2">
                      <summary className="cursor-pointer list-none text-[10px] font-black uppercase tracking-widest text-tomato select-none">
                        Recipe Details
                      </summary>
                      <div className="mt-3 space-y-4">
                        {['breakfast', 'lunch', 'dinner'].map((mealType) => {
                          const mealName = dayPlan[mealType];
                          if (!mealName || mealName === 'Not Included') return null;

                          const recipe = getRecipeByMealName(mealName);
                          return (
                            <div key={`${index}-${mealType}`} className="border border-ink/15 bg-surface/70 p-3">
                              <div className="mb-2 flex items-start justify-between gap-3">
                                <div>
                                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                    {mealType}
                                  </p>
                                  <h4 className="font-display text-sm font-bold uppercase tracking-wider text-foreground">
                                    {mealName}
                                  </h4>
                                </div>
                                {recipe?.cuisine && (
                                  <span className="text-[10px] font-black uppercase tracking-widest text-tomato">
                                    {recipe.cuisine}
                                  </span>
                                )}
                              </div>

                              <div className="space-y-3">
                                <div>
                                  <p className="mb-1 text-[10px] font-black uppercase tracking-widest text-foreground">
                                    Ingredients
                                  </p>
                                  <div className="flex flex-wrap gap-2">
                                    {(recipe?.ingredients || []).length > 0 ? (
                                      recipe.ingredients.map((ingredient, ingredientIdx) => (
                                        <span
                                          key={ingredientIdx}
                                          className="border border-ink/15 bg-background px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-foreground"
                                        >
                                          {ingredient}
                                        </span>
                                      ))
                                    ) : (
                                      <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
                                        No ingredients available.
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div>
                                  <p className="mb-1 text-[10px] font-black uppercase tracking-widest text-foreground">
                                    Instructions
                                  </p>
                                  {renderInstructions(recipe?.instructions)}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </details>

                    {/* Nutrition Summary Box */}
                    <div className="border border-ink bg-background p-3 text-xs leading-relaxed uppercase tracking-wider font-semibold text-muted-foreground">
                      <span className="block text-[9px] font-black text-tomato uppercase tracking-widest mb-1">
                        Nutrition Checker:
                      </span>
                      {dayPlan.nutrition_summary}
                    </div>
                  </div>
                ))}
              </div>

              {/* Swap Error warning */}
              {swapError && (
                <div className="border-2 border-ink bg-tomato/10 text-tomato p-4 shadow-[3px_3px_0_0_var(--ink)] font-black uppercase tracking-wider text-xs flex items-center gap-2 select-none">
                  <AlertCircle className="size-4" />
                  <span>{swapError}</span>
                </div>
              )}

              {/* Shopping List Section */}
              {weeklyPlan.shopping_list && (
                <div className="border-4 border-ink bg-surface p-6 shadow-[8px_8px_0_0_var(--ink)] mt-8">
                  <div className="border-b-2 border-ink pb-3 mb-5 flex items-center justify-between select-none">
                    <h3 className="font-display text-2xl font-black uppercase tracking-wider text-foreground">
                      🛒 SHOPPING CHECKLIST
                    </h3>
                    <span className="eyebrow text-xs text-tomato">
                      Scaled for {servings} Servings
                    </span>
                  </div>

                  <div className="space-y-6">
                    {Object.entries(weeklyPlan.shopping_list).map(([category, items]) => {
                      if (!items || items.length === 0) return null;
                      return (
                        <div key={category} className="space-y-3">
                          <h4 className="font-heading font-black text-xs uppercase tracking-widest text-tomato border-b border-ink/15 pb-1">
                            {category}
                          </h4>
                          <div className="grid gap-2 grid-cols-1 sm:grid-cols-2">
                            {items.map((item, idx) => (
                              <label
                                key={idx}
                                className="flex items-center gap-3 border-2 border-ink bg-background p-3 shadow-[2px_2px_0_0_var(--ink)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0_0_var(--ink)] transition-all cursor-pointer font-semibold text-sm select-none"
                              >
                                <input
                                  type="checkbox"
                                  className="size-4 rounded-none border-2 border-ink text-tomato focus:ring-0 focus:ring-offset-0 cursor-pointer accent-tomato"
                                />
                                <span>{item}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
