export const FIELD_TYPES = [
  { id: 'SHORT_TEXT', label: 'Short text', category: 'Text', defaultConfig: { label: 'Short answer', placeholder: 'Type your answer', required: false } },
  { id: 'LONG_TEXT', label: 'Long text', category: 'Text', defaultConfig: { label: 'Long answer', placeholder: 'Type your answer', required: false } },
  { id: 'EMAIL', label: 'Email', category: 'Contact', defaultConfig: { label: 'Email address', placeholder: 'you@example.com', required: false } },
  { id: 'PHONE', label: 'Phone', category: 'Contact', defaultConfig: { label: 'Phone number', placeholder: 'Enter a phone number', required: false } },
  { id: 'NUMBER', label: 'Number', category: 'Text', defaultConfig: { label: 'Number', placeholder: 'Enter a number', required: false } },
  { id: 'DATE', label: 'Date', category: 'Date & time', defaultConfig: { label: 'Date', required: false } },
  { id: 'SINGLE_SELECT', label: 'Dropdown', category: 'Choice', defaultConfig: { label: 'Choose one', required: false, options: ['Option 1', 'Option 2'] } },
  { id: 'MULTIPLE_SELECT', label: 'Multiple choice', category: 'Choice', defaultConfig: { label: 'Choose all that apply', required: false, options: ['Option 1', 'Option 2'] } },
  { id: 'CHECKBOX', label: 'Checkboxes', category: 'Choice', defaultConfig: { label: 'Select options', required: false, options: ['Option 1', 'Option 2'] } },
  { id: 'RADIO', label: 'Radio buttons', category: 'Choice', defaultConfig: { label: 'Choose one', required: false, options: ['Option 1', 'Option 2'] } },
];

export const getAllFieldTypes = () => FIELD_TYPES;
export const getFieldTypesByCategory = (category) => FIELD_TYPES.filter((field) => field.category === category);
export const getFieldTypeById = (id) => FIELD_TYPES.find((field) => field.id === id);
export const FIELD_TYPES_MAP = Object.fromEntries(FIELD_TYPES.map((field) => [field.id, field]));
