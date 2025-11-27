import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { supabase } from '../supabase/client';
import { hydrateSchema } from '../state/formSlice';

const DEFAULT_FORM_ID = '00000000-0000-0000-0000-000000000001';

const useSchemaLifecycle = () => {
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const supabaseAvailable = !!supabase;

  useEffect(() => {
    const loadSchema = async () => {
      if (supabaseAvailable && supabase) {
        setIsLoading(true);
        try {
          const { data, error } = await supabase
            .from('forms')
            .select('title, fields')
            .eq('id', DEFAULT_FORM_ID)
            .single();

          if (error) {
            loadFromLocalStorage();
          } else if (data) {
            dispatch(hydrateSchema(data));
          }
        } catch (err) {
          loadFromLocalStorage();
        } finally {
          setIsLoading(false);
        }
      } else {
        loadFromLocalStorage();
      }
    };

    const loadFromLocalStorage = () => {
      const saved = localStorage.getItem('formSchema');
      if (saved) {
        try {
          dispatch(hydrateSchema(JSON.parse(saved)));
        } catch (err) {
          // Failed to load from localStorage
        }
      }
    };

    loadSchema();
  }, [dispatch, supabaseAvailable]);

  const updateFieldMutation = async ({ fieldId, updates }) => {
    if (supabaseAvailable && supabase) {
      try {
        const { data: currentForm, error: fetchError } = await supabase
          .from('forms')
          .select('fields')
          .eq('id', DEFAULT_FORM_ID)
          .single();

        if (fetchError) throw fetchError;

        let updatedFields = { ...currentForm.fields };

        if (fieldId === 'formTitle') {
          const { error: titleError } = await supabase
            .from('forms')
            .update({ title: updates.title })
            .eq('id', DEFAULT_FORM_ID);
          if (titleError) throw titleError;
        } else if (updatedFields[fieldId]) {
          updatedFields[fieldId] = { ...updatedFields[fieldId], ...updates };
          const { error: fieldsError } = await supabase
            .from('forms')
            .update({ fields: updatedFields })
            .eq('id', DEFAULT_FORM_ID);
          if (fieldsError) throw fieldsError;
        }
      } catch (err) {
        // Mutation failed, state already updated optimistically
      }
    }
  };

  const submitFormData = async (formData) => {
    if (!supabase) {
      return { success: false, error: 'Supabase client not initialized. Check .env file.' };
    }

    try {
      const { data, error } = await supabase
        .from('form_submissions')
        .insert({
          form_id: DEFAULT_FORM_ID,
          form_data: formData
        })
        .select()
        .single();

      if (error) throw error;
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err.message || 'Unknown error occurred' };
    }
  };

  const persistToLocalStorage = (schema) => {
    if (!supabaseAvailable || !supabase) {
      try {
        localStorage.setItem('formSchema', JSON.stringify(schema));
      } catch (err) {
        // Failed to save to localStorage
      }
    }
  };

  return { 
    updateFieldMutation,
    isLoading,
    persistToLocalStorage,
    submitFormData
  };
};

export default useSchemaLifecycle;

