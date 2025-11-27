import {
  configureStore,
  createAsyncThunk,
  createSelector,
  createSlice
} from '@reduxjs/toolkit';

const cloneSchema = schema => JSON.parse(JSON.stringify(schema));

const baseSchema = {
  title: 'My Form',
  fields: {
    field1: { id: 'field1', type: 'text', label: 'Name' },
    field2: { id: 'field2', type: 'email', label: 'Email' }
  }
};

export const persistSchema = createAsyncThunk(
  'form/persistSchema',
  async schema => {
    await new Promise(resolve => setTimeout(resolve, 250));
    try {
      localStorage.setItem('formSchema', JSON.stringify(schema));
      return schema;
    } catch (err) {
      throw new Error('Unable to persist schema locally.');
    }
  }
);

const formSlice = createSlice({
  name: 'form',
  initialState: {
    schema: cloneSchema(baseSchema),
    data: {},
    lastSavedSchema: cloneSchema(baseSchema),
    persistStatus: 'idle',
    error: null
  },
  reducers: {
    updateField: (state, action) => {
      const { fieldId, updates } = action.payload;
      if (fieldId === 'formTitle') {
        state.schema.title = updates.title;
        return;
      }
      if (state.schema.fields[fieldId]) {
        Object.assign(state.schema.fields[fieldId], updates);
      }
    },
    updateFormData: (state, action) => {
      state.data = { ...state.data, ...action.payload };
    },
    clearFormData: (state) => {
      state.data = {};
    },
    hydrateSchema: (state, action) => {
      const hydrated = cloneSchema(action.payload);
      state.schema = hydrated;
      state.lastSavedSchema = hydrated;
      state.error = null;
    }
  },
  extraReducers: builder => {
    builder
      .addCase(persistSchema.pending, state => {
        state.persistStatus = 'saving';
        state.error = null;
      })
      .addCase(persistSchema.fulfilled, (state, action) => {
        state.persistStatus = 'idle';
        state.lastSavedSchema = action.payload;
      })
      .addCase(persistSchema.rejected, (state, action) => {
        state.persistStatus = 'error';
        state.error = action.error.message || 'Failed to persist schema.';
        state.schema = cloneSchema(state.lastSavedSchema || state.schema);
      });
  }
});

const selectFormState = state => state.form;

export const selectSchema = createSelector(
  [selectFormState],
  form => form.schema
);

export const selectFields = createSelector([selectSchema], schema =>
  Object.values(schema.fields)
);

export const selectFormData = createSelector(
  [selectFormState],
  form => form.data
);

export const selectPersistMeta = createSelector([selectFormState], form => ({
  status: form.persistStatus,
  error: form.error
}));

export const { updateField, updateFormData, clearFormData, hydrateSchema } = formSlice.actions;

export const store = configureStore({
  reducer: { form: formSlice.reducer }
});

