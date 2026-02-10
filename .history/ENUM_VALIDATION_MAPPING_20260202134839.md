# Form-Validation Enum Mapping

## This document shows the exact mapping between form values and what the validator expects

### ✅ NIVEAU (Level) - NOW FIXED

| Display Label | Form Value | Validator Accepts |
|---|---|---|
| Débutant | `debutant` | ✅ Yes |
| Intermédiaire | `intermediaire` | ✅ Yes |
| Confirmé | `confirme` | ✅ Yes |
| Expert | `expert` | ✅ Yes |

**Validation Rule in utils/validation.js:**
```javascript
const VALID_LEVELS = ['debutant', 'intermediaire', 'confirme', 'expert'];
```

---

### ✅ DISPONIBILITÉ (Availability) - NOW FIXED

| Display Label | Form Value | Validator Accepts |
|---|---|---|
| Flexible | `flexible` | ✅ Yes |
| En semaine | `weekdays` | ✅ Yes |
| Week-end | `weekends` | ✅ Yes |
| Matin | `mornings` | ✅ Yes |
| Soir | `evenings` | ✅ Yes |

**Validation Rule in utils/validation.js:**
```javascript
const VALID_AVAILABILITY = ['flexible', 'weekdays', 'weekends', 'mornings', 'evenings'];
```

---

### ✅ CATÉGORIE (Category) - NOW FIXED

| Display Label | Form Value | Validator Accepts |
|---|---|---|
| 📚 Cours particuliers | `courses` | ✅ Yes |
| 🔧 Dépannage informatique | `tech` | ✅ Yes |
| 🎨 Design & Créatif | `design` | ✅ Yes |
| ✏️ Rédaction & Traduction | `redaction` | ✅ Yes |
| 🌍 Langues | `langues` | ✅ Yes |
| 📖 Traduction | `traduction` | ✅ Yes |
| 💻 Programmation | `programmation` | ✅ Yes |
| 📌 Autre | `autres` | ✅ Yes |

**Validation Rule in utils/validation.js:**
```javascript
const VALID_CATEGORIES = [
  'courses',
  'tech',
  'design',
  'langues',
  'traduction',
  'redaction',
  'programmation',
  'autres'
];
```

---

## How Validation Works

When you submit the form, the `validateProposition()` function checks:

```javascript
// Example from utils/validation.js
const validateLevel = (level) => {
  if (!level || typeof level !== 'string') return false;
  return VALID_LEVELS.includes(level.toLowerCase().trim());
};

const validateCategory = (category) => {
  if (!category || typeof category !== 'string') return false;
  return VALID_CATEGORIES.includes(category.toLowerCase().trim());
};

const validateAvailability = (dispo) => {
  if (!dispo || typeof dispo !== 'string') return false;
  return VALID_AVAILABILITY.includes(dispo.toLowerCase().trim());
};
```

### Key Points:
1. **Case-insensitive** - `.toLowerCase()` is called
2. **Whitespace trimmed** - `.trim()` is called
3. **Must be in array** - `.includes()` checks membership
4. **All three must pass** - Or validation fails and service isn't saved

---

## HTML Form Structure (After Fix)

```html
<!-- NIVEAU -->
<select id="niveau" name="niveau" required>
  <option value="">Sélectionner le niveau</option>
  <option value="debutant">Débutant</option>
  <option value="intermediaire">Intermédiaire</option>
  <option value="confirme">Confirmé</option>
  <option value="expert">Expert</option>
</select>

<!-- DISPONIBILITÉ -->
<select id="dispo" name="dispo" required>
  <option value="">Sélectionner la disponibilité</option>
  <option value="flexible">Flexible</option>
  <option value="weekdays">En semaine</option>
  <option value="weekends">Week-end</option>
  <option value="mornings">Matin</option>
  <option value="evenings">Soir</option>
</select>

<!-- CATÉGORIE -->
<select id="categorie" name="categorie" required>
  <option value="">-- Sélectionner une catégorie --</option>
  <option value="courses">📚 Cours particuliers</option>
  <option value="tech">🔧 Dépannage informatique</option>
  <option value="design">🎨 Design & Créatif</option>
  <option value="redaction">✏️ Rédaction & Traduction</option>
  <option value="langues">🌍 Langues</option>
  <option value="traduction">📖 Traduction</option>
  <option value="programmation">💻 Programmation</option>
  <option value="autres">📌 Autre</option>
</select>
```

---

## Debugging Commands

### Check what's being sent
Open browser DevTools → Network → Find the POST request to `/proposer` → Check the form data being sent

### Check if validation is passing
The console will now show:
```
Validation errors: []      ← Empty = good ✅
Validation errors: [...]   ← Has items = bad ❌
```

### List all valid values programmatically
```bash
node -e "
const v = require('./utils/validation');
console.log('Categories:', v.VALID_CATEGORIES);
console.log('Levels:', v.VALID_LEVELS);
console.log('Availability:', v.VALID_AVAILABILITY);
"
```

---

## Common Errors (Now Fixed ✅)

### Before: Form sent "Beginner"
- Validator received: "Beginner"
- Check: `['debutant', 'intermediaire', 'confirme', 'expert'].includes('beginner')`
- Result: `false` ❌ → Validation failed

### After: Form sends "debutant"
- Validator receives: "debutant"
- Check: `['debutant', 'intermediaire', 'confirme', 'expert'].includes('debutant')`
- Result: `true` ✅ → Validation passed

---

## Location of Files

- **Form Template:** `views/proposer.ejs` (lines 93-176)
- **Validation Rules:** `utils/validation.js` (lines 95-142)
- **Route Handler:** `app.js` (lines 585-622)
- **Model:** `models/Proposition.js`

---

Last Updated: After applying form enum fixes
Status: ✅ All mappings corrected and validated
