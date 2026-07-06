import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Trash2, Upload } from 'lucide-react';
import { apiFetch } from '../utils/api';

const cuisines = [
  'American', 'British', 'Canadian', 'Chinese', 'French', 'Indian', 
  'Italian', 'Japanese', 'Mexican', 'Spanish', 'Thai', 'Other'
];

export default function SubmitRecipe() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [cuisine, setCuisine] = useState('Italian');
  const [category, setCategory] = useState('Main');
  const [isVeg, setIsVeg] = useState(true);
  const [ingredients, setIngredients] = useState([
    { id: 1, name: '', qty: '' },
    { id: 2, name: '', qty: '' },
  ]);
  const [instructions, setInstructions] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submittedRecipeId, setSubmittedRecipeId] = useState(null);

  const addIngredient = () => {
    const newId = ingredients.length > 0 ? Math.max(...ingredients.map(i => i.id)) + 1 : 1;
    setIngredients([...ingredients, { id: newId, name: '', qty: '' }]);
  };

  const removeIngredient = (id) => {
    setIngredients(ingredients.filter(i => i.id !== id));
  };

  const updateIngredient = (id, field, value) => {
    setIngredients(ingredients.map(i => {
      if (i.id === id) {
        return { ...i, [field]: value };
      }
      return i;
    }));
  };

  const onFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanedIngredients = ingredients.filter(i => i.name.trim());
    if (cleanedIngredients.length === 0) {
      setError('PLEASE ADD AT LEAST ONE INGREDIENT!');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess(false);
    setSubmittedRecipeId(null);

    try {
      let nutritionPayload = null;
      if (calories || protein || carbs || fat) {
        const parsedCal = calories ? parseFloat(calories) : 0.0;
        const parsedProt = protein ? parseFloat(protein) : 0.0;
        const parsedCarbs = carbs ? parseFloat(carbs) : 0.0;
        const parsedFat = fat ? parseFloat(fat) : 0.0;
        nutritionPayload = {
          calories: parsedCal,
          protein: parsedProt,
          carbs: parsedCarbs,
          fat: parsedFat,
          protein_g: parsedProt,
          carbs_g: parsedCarbs,
          fat_g: parsedFat,
          fiber_g: 0.0,
          sugar_g: 0.0,
          low_confidence: false
        };
      }

      // Step 1: Submit recipe metadata (JSON)
      const submitPayload = {
        name,
        cuisine,
        category,
        ingredients: cleanedIngredients.map(i => `${i.qty} ${i.name}`.trim()),
        instructions,
        is_veg: isVeg,
        source_url: sourceUrl || null,
        youtube_url: youtubeUrl || null,
        nutrition: nutritionPayload,
      };

      const recipeResponse = await apiFetch('/recipes/submit', {
        method: 'POST',
        body: submitPayload,
      });

      const recipeId = recipeResponse.recipe_id || recipeResponse.id;
      setSubmittedRecipeId(recipeId);

      // Step 2: Upload Cover Photo if selected
      if (recipeId && imageFile) {
        const formData = new FormData();
        formData.append('file', imageFile);

        await apiFetch(`/recipes/${recipeId}/image`, {
          method: 'POST',
          body: formData,
        });
      }

      setSuccess(true);
      setTimeout(() => {
        navigate('/');
      }, 4000);

    } catch (err) {
      setError(err.message || 'SUBMISSION REJECTED BY SERVER.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border-t-2 border-ink/10 select-none">
      <section className="mx-auto max-w-3xl px-6 py-16 md:py-24">
        <header className="mb-12 text-center">
          <p className="eyebrow text-tomato">Publish</p>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
            Share your creation.
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm text-muted-foreground">
            The community is built on unique, home-tested recipes. Be as specific as possible with
            your steps.
          </p>
        </header>

        {error && (
          <div className="bg-tomato text-white border-2 border-ink p-4 mb-8 font-bold uppercase tracking-wider text-xs md:text-sm shadow-[4px_4px_0px_0px_#000]">
            💥 Error: {error}
          </div>
        )}

        {success && (
          <div className="bg-olive text-white border-2 border-ink p-4 mb-8 font-bold uppercase tracking-wider text-xs md:text-sm shadow-[4px_4px_0px_0px_#000] flex flex-wrap items-center justify-between gap-4">
            <div>
              🎉 RECIPE PUBLISHED SUCCESSFULLY!{' '}
              {submittedRecipeId && (
                <Link to={`/recipe/${submittedRecipeId}`} className="underline font-black ml-1 hover:text-ink transition-colors">
                  VIEW YOUR RECIPE HERE
                </Link>
              )}
            </div>
            <div className="text-[10px] opacity-75 font-normal">Redirecting in a few seconds...</div>
          </div>
        )}

        <form className="space-y-10" onSubmit={handleSubmit}>
          {/* Basics */}
          <Fieldset step="01" label="The basics">
            <Field label="Recipe title">
              <input
                type="text"
                required
                disabled={loading}
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Grandma's Sunday Gravy"
                className="brut-input w-full bg-surface"
              />
            </Field>

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Cuisine">
                <select 
                  className="brut-input w-full bg-surface"
                  value={cuisine}
                  onChange={e => setCuisine(e.target.value)}
                >
                  {cuisines.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </Field>
              <Field label="Category">
                <select 
                  className="brut-input w-full bg-surface"
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                >
                  <option value="Main">Main</option>
                  <option value="Pasta">Pasta</option>
                  <option value="Salad">Salad</option>
                  <option value="Dessert">Dessert</option>
                  <option value="Soup">Soup</option>
                  <option value="Appetizer">Appetizer</option>
                  <option value="Breakfast">Breakfast</option>
                </select>
              </Field>
            </div>

            <Field label="Dietary type">
              <div className="flex border-2 border-ink select-none bg-background">
                <button
                  type="button"
                  onClick={() => setIsVeg(true)}
                  className={`flex-1 py-3 text-xs font-bold uppercase tracking-widest cursor-pointer transition-colors ${
                    isVeg ? "bg-olive text-background" : "bg-surface"
                  }`}
                >
                  <span className="mr-2 inline-block size-2 rounded-full bg-olive ring-1 ring-ink align-middle" />
                  Vegetarian
                </button>
                <button
                  type="button"
                  onClick={() => setIsVeg(false)}
                  className={`flex-1 border-l-2 border-ink py-3 text-xs font-bold uppercase tracking-widest cursor-pointer transition-colors ${
                    !isVeg ? "bg-tomato text-background" : "bg-surface"
                  }`}
                >
                  <span className="mr-2 inline-block size-2 rounded-full bg-tomato ring-1 ring-ink align-middle" />
                  Non-veg
                </button>
              </div>
            </Field>
          </Fieldset>

          {/* Cover Photo */}
          <Fieldset step="02" label="Cover photo">
            <label
              className={`block cursor-pointer border-2 border-dashed border-ink/30 bg-surface-muted p-8 text-center transition-all hover:border-ink hover:bg-surface ${
                preview ? "border-solid border-ink p-3" : ""
              }`}
            >
              <input 
                type="file" 
                accept="image/*" 
                onChange={onFileChange} 
                className="sr-only" 
                disabled={loading}
              />
              {preview ? (
                <div className="relative">
                  <img src={preview} alt="Preview" className="mx-auto max-h-72 border-2 border-ink object-cover shadow-brut-sm" />
                  <p className="mt-2 text-xs text-muted-foreground underline">Click to change photo</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <Upload className="size-6 text-ink" />
                  <p className="text-sm font-semibold text-foreground">Click to upload recipe cover photo</p>
                  <p className="text-xs">JPG or PNG · up to 8 MB</p>
                </div>
              )}
            </label>
          </Fieldset>

          {/* Ingredients */}
          <Fieldset step="03" label="Ingredients">
            <div className="space-y-3">
              {ingredients.map((ing, i) => (
                <div key={ing.id} className="flex gap-2">
                  <span className="grid w-8 shrink-0 place-items-center border-2 border-ink bg-background font-mono text-xs text-muted-foreground">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <input
                    type="text"
                    required
                    value={ing.name}
                    onChange={(e) => updateIngredient(ing.id, "name", e.target.value)}
                    placeholder="Ingredient name (e.g. Olive oil)"
                    className="brut-input flex-1 bg-surface"
                  />
                  <input
                    type="text"
                    required
                    value={ing.qty}
                    onChange={(e) => updateIngredient(ing.id, "qty", e.target.value)}
                    placeholder="Quantity (e.g. 2 tbsp)"
                    className="brut-input w-28 md:w-36 bg-surface"
                  />
                  <button
                    type="button"
                    onClick={() => removeIngredient(ing.id)}
                    aria-label="Remove Ingredient"
                    className="grid w-11 place-items-center border-2 border-ink bg-background hover:bg-surface-muted cursor-pointer"
                  >
                    <Trash2 className="size-4 text-ink" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addIngredient}
                className="inline-flex items-center gap-2 border-2 border-ink bg-background px-3 py-2 text-xs font-semibold uppercase tracking-widest hover:shadow-[3px_3px_0_0_var(--ink)] cursor-pointer"
              >
                <Plus className="size-3.5 text-ink" /> Add ingredient
              </button>
              <p className="mt-2 text-[11px] text-muted-foreground leading-relaxed">
                💡 Include a clear quantity and unit for each ingredient (e.g. "2 cups flour", "1 tsp salt") — whole items like eggs or onions don't need a unit.
              </p>
            </div>
          </Fieldset>

          {/* Instructions */}
          <Fieldset step="04" label="Instructions">
            <Field label="Step by step instructions">
              <textarea
                rows={8}
                required
                value={instructions}
                onChange={e => setInstructions(e.target.value)}
                placeholder="Write each instruction step here. Pro tip: Write each step on a new line."
                className="brut-input w-full resize-y bg-surface"
              />
              <p className="mt-2 text-[11px] text-muted-foreground leading-relaxed">
                💡 Write clear, sequential steps describing how to actually prepare the dish — vague or single-line instructions will be rejected by our recipe validator.
              </p>
            </Field>
          </Fieldset>

          {/* References */}
          <Fieldset step="05" label="References (optional)">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Source URL">
                <input 
                  type="url" 
                  value={sourceUrl}
                  onChange={e => setSourceUrl(e.target.value)}
                  placeholder="https://gordonramsay.com/recipes/gravy" 
                  className="brut-input w-full bg-surface" 
                />
              </Field>
              <Field label="YouTube URL">
                <input 
                  type="url" 
                  value={youtubeUrl}
                  onChange={e => setYoutubeUrl(e.target.value)}
                  placeholder="https://youtube.com/watch?v=..." 
                  className="brut-input w-full bg-surface" 
                />
              </Field>
            </div>
          </Fieldset>

          {/* Nutrition Info (optional) */}
          <Fieldset step="06" label="Nutrition per serving (optional)">
            <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
              <Field label="Calories (kcal)">
                <input 
                  type="number" 
                  min="0"
                  disabled={loading}
                  value={calories}
                  onChange={e => setCalories(e.target.value)}
                  placeholder="e.g. 350" 
                  className="brut-input w-full bg-surface" 
                />
              </Field>
              <Field label="Protein (g)">
                <input 
                  type="number" 
                  min="0"
                  disabled={loading}
                  value={protein}
                  onChange={e => setProtein(e.target.value)}
                  placeholder="e.g. 20" 
                  className="brut-input w-full bg-surface" 
                />
              </Field>
              <Field label="Carbs (g)">
                <input 
                  type="number" 
                  min="0"
                  disabled={loading}
                  value={carbs}
                  onChange={e => setCarbs(e.target.value)}
                  placeholder="e.g. 45" 
                  className="brut-input w-full bg-surface" 
                />
              </Field>
              <Field label="Fat (g)">
                <input 
                  type="number" 
                  min="0"
                  disabled={loading}
                  value={fat}
                  onChange={e => setFat(e.target.value)}
                  placeholder="e.g. 10" 
                  className="brut-input w-full bg-surface" 
                />
              </Field>
            </div>
          </Fieldset>

          {/* Submit publishing controls */}
          <div className="flex flex-col-reverse items-center gap-4 border-t-2 border-ink pt-8 sm:flex-row sm:justify-between select-none">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="text-xs font-semibold uppercase tracking-widest text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-full border-2 border-ink bg-ink px-8 py-4 font-display text-sm font-semibold uppercase tracking-widest text-background shadow-[4px_4px_0_0_var(--tomato)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 active:shadow-[2px_2px_0_0_var(--tomato)] sm:w-auto cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Publishing... ⏳' : 'Publish recipe'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function Fieldset({ step, label, children }) {
  return (
    <fieldset className="border-2 border-ink bg-surface p-6 md:p-8">
      <legend className="ml-3 flex items-center gap-3 bg-surface px-2 border-2 border-ink">
        <span className="bg-background px-2 py-0.5 font-mono text-[10px] font-bold border-r border-ink">
          {step}
        </span>
        <span className="eyebrow pr-1">{label}</span>
      </legend>
      <div className="mt-4 space-y-5">{children}</div>
    </fieldset>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="eyebrow mb-2 block">{label}</span>
      {children}
    </label>
  );
}
