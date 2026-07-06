/**
 * Extracts and pairs ingredients with their measures from a meal object.
 * @param {Object} meal - The raw meal object from TheMealDB API
 * @returns {Array<{name: string, measure: string}>} Array of ingredient-measure pairs
 */
export function parseIngredients(meal) {
  const ingredients = [];
  if (!meal) return ingredients;

  // Handle backend database ingredients (list of strings/objects)
  let backendIngredients = meal.ingredients;
  if (typeof backendIngredients === 'string') {
    try {
      backendIngredients = JSON.parse(backendIngredients);
    } catch (e) {
      backendIngredients = null;
    }
  }

  if (Array.isArray(backendIngredients)) {
    return backendIngredients.map(ing => {
      if (typeof ing === 'string') {
        return { name: ing, measure: '' };
      }
      return { name: ing.name || '', measure: ing.measure || '' };
    });
  }

  // Fallback to TheMealDB's flat schema
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];

    if (ingredient && ingredient.trim() !== '') {
      ingredients.push({
        name: ingredient.trim(),
        measure: measure && measure.trim() !== '' ? measure.trim() : ''
      });
    }
  }
  return ingredients;
}

/**
 * Splits instructions text into clean, individual, numbered steps.
 * Removes hardcoded numbers or "Step 1:" prefixes from the raw strings.
 * @param {string} instructions - Raw instructions string
 * @returns {Array<string>} List of steps
 */
export function parseInstructions(instructions) {
  if (!instructions) return [];

  // Split by newlines first
  let steps = instructions
    .split(/\r?\n/)
    .map(step => step.trim())
    .filter(step => step.length > 0);

  // If newlines didn't split the steps (i.e. single-line instructions), split by sentences
  if (steps.length <= 1) {
    steps = instructions
      .split(/(?<=[.!?])\s+/)
      .map(step => step.trim())
      .filter(step => step.length > 0);
  }

  return steps
    .map(step => {
      // Remove starting numbers like "1. ", "Step 1 - ", "1) ", etc.
      return step.replace(/^(step\s+\d+[:.-]?\s*|\d+[:.-]?\s*|\d+\)\s*)/i, '').trim();
    })
    .filter(step => step.length > 2); // Filter out noise / short lines
}

/**
 * Normalizes YouTube video URLs to get watch and embed links.
 * @param {string} url - YouTube URL
 * @returns {{watch: string, embed: string}} Formatted URLs
 */
export function formatYoutubeUrl(url) {
  if (!url) return { watch: '', embed: '' };

  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);

  if (match && match[2].length === 11) {
    const videoId = match[2];
    return {
      watch: `https://www.youtube.com/watch?v=${videoId}`,
      embed: `https://www.youtube.com/embed/${videoId}`
    };
  }

  return { watch: url, embed: '' };
}
