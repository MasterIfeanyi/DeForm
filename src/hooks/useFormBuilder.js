'use client';

import { useCallback, useMemo, useReducer } from 'react';
import { nanoid } from 'nanoid';
import { getFieldTypeById } from '@/lib/builder/fieldRegistry';

function createState(initialFields = []) {
  const fieldsById = Object.fromEntries(initialFields.map((field) => [field.id, field]));
  return {
    fieldsById,
    fieldIds: initialFields.map((field) => field.id),
    selectedFieldId: null,
    isDirty: false,
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'add': {
      if (state.fieldIds.length >= 100) return state;
      const { field } = action;
      const fieldIds = [...state.fieldIds];
      const insertAt = action.index < 0 ? fieldIds.length : action.index;
      fieldIds.splice(insertAt, 0, field.id);
      return {
        ...state,
        fieldIds,
        fieldsById: { ...state.fieldsById, [field.id]: field },
        selectedFieldId: field.id,
        isDirty: true,
      };
    }
    case 'update': {
      const field = state.fieldsById[action.id];
      if (!field) return state;
      return {
        ...state,
        fieldsById: {
          ...state.fieldsById,
          [action.id]: { ...field, config: { ...field.config, ...action.updates } },
        },
        isDirty: true,
      };
    }
    case 'remove': {
      if (!state.fieldsById[action.id]) return state;
      const fieldsById = { ...state.fieldsById };
      delete fieldsById[action.id];
      return {
        ...state,
        fieldsById,
        fieldIds: state.fieldIds.filter((id) => id !== action.id),
        selectedFieldId: state.selectedFieldId === action.id ? null : state.selectedFieldId,
        isDirty: true,
      };
    }
    case 'duplicate': {
      if (state.fieldIds.length >= 100) return state;
      const original = state.fieldsById[action.id];
      if (!original) return state;
      const field = {
        ...original,
        id: action.newId,
        config: { ...original.config, label: `${original.config.label} (copy)` },
      };
      const index = state.fieldIds.indexOf(action.id);
      const fieldIds = [...state.fieldIds];
      fieldIds.splice(index + 1, 0, field.id);
      return {
        ...state,
        fieldIds,
        fieldsById: { ...state.fieldsById, [field.id]: field },
        selectedFieldId: field.id,
        isDirty: true,
      };
    }
    case 'move': {
      const from = state.fieldIds.indexOf(action.activeId);
      const to = state.fieldIds.indexOf(action.overId);
      if (from < 0 || to < 0 || from === to) return state;
      const fieldIds = [...state.fieldIds];
      fieldIds.splice(to, 0, fieldIds.splice(from, 1)[0]);
      return { ...state, fieldIds, isDirty: true };
    }
    case 'select':
      return { ...state, selectedFieldId: action.id };
    case 'saved':
      return { ...state, isDirty: false };
    case 'dirty':
      return state.isDirty ? state : { ...state, isDirty: true };
    case 'load':
      return { ...createState(action.fields), isDirty: false };
    default:
      return state;
  }
}

export function useFormBuilder(initialFields = []) {
  const [state, dispatch] = useReducer(reducer, initialFields, createState);
  const fields = useMemo(
    () => state.fieldIds.map((id) => state.fieldsById[id]).filter(Boolean),
    [state.fieldIds, state.fieldsById]
  );

  const addField = useCallback((type, index = -1) => {
    const definition = getFieldTypeById(type);
    if (!definition) return;
    dispatch({
      type: 'add',
      index,
      field: { id: nanoid(), type, config: structuredClone(definition.defaultConfig) },
    });
  }, []);

  const updateField = useCallback((id, updates) => dispatch({ type: 'update', id, updates }), []);
  const removeField = useCallback((id) => dispatch({ type: 'remove', id }), []);
  const duplicateField = useCallback((id) => dispatch({ type: 'duplicate', id, newId: nanoid() }), []);
  const reorderFields = useCallback((activeId, overId) => {
    dispatch({ type: 'move', activeId, overId });
  }, []);
  const selectField = useCallback((id) => dispatch({ type: 'select', id }), []);
  const markSaved = useCallback(() => dispatch({ type: 'saved' }), []);
  const markDirty = useCallback(() => dispatch({ type: 'dirty' }), []);
  const loadFields = useCallback((loadedFields) => dispatch({ type: 'load', fields: loadedFields }), []);

  return {
    fields,
    fieldIds: state.fieldIds,
    fieldsById: state.fieldsById,
    selectedField: state.fieldsById[state.selectedFieldId] ?? null,
    selectedFieldId: state.selectedFieldId,
    addField,
    updateField,
    removeField,
    duplicateField,
    reorderFields,
    selectField,
    markSaved,
    markDirty,
    loadFields,
    isDirty: state.isDirty,
  };
}
