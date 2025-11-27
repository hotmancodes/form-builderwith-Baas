import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  selectFields,
  selectFormData,
  selectPersistMeta,
  selectSchema,
  updateField,
  updateFormData,
  clearFormData
} from '../state/formSlice';
import { useActiveField, useDirtyFlag } from '../context/FormUIContext';
import { useAuth } from '../context/AuthContext';
import useModeFromUrl from '../hooks/useModeFromUrl';
import useSchemaLifecycle from '../hooks/useSchemaLifecycle';
import Login from './Login';

const FormBuilder = () => {
  const { updateFieldMutation, isLoading, persistToLocalStorage, submitFormData } = useSchemaLifecycle();
  const schema = useSelector(selectSchema);
  const fields = useSelector(selectFields);
  const data = useSelector(selectFormData);
  const { error } = useSelector(selectPersistMeta);
  const dispatch = useDispatch();
  const { mode, setMode } = useModeFromUrl();
  const { activeField, setActiveField } = useActiveField();
  const { isDirty, markAsDirty } = useDirtyFlag();
  const { user, loading: authLoading, signOut } = useAuth();
  const [submitStatus, setSubmitStatus] = React.useState({ type: null, message: '' });
  const [showLogin, setShowLogin] = React.useState(false);

  const handleFieldUpdate = async (fieldId, updates) => {
    dispatch(updateField({ fieldId, updates }));
    markAsDirty();
    if (updateFieldMutation) {
      try {
        await updateFieldMutation({ fieldId, updates });
      } catch (err) {
        // if mutation failed
      }
    } else if (persistToLocalStorage) {
      persistToLocalStorage(schema);
    }
  };

  const handleDataChange = (fieldId, value) => {
    dispatch(updateFormData({ [fieldId]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitStatus({ type: 'loading', message: 'Submitting...' });

    const result = await submitFormData(data);
    
    if (result.success) {
      setSubmitStatus({ type: 'success', message: 'Form submitted successfully!' });
      setTimeout(() => {
        dispatch(clearFormData());
        setSubmitStatus({ type: null, message: '' });
      }, 2000);
    } else {
      setSubmitStatus({ type: 'error', message: result.error || 'Failed to submit form' });
    }
  };

  const handleEditModeClick = () => {
    if (!user) {
      setShowLogin(true);
      return;
    }
    setMode('edit');
  };

  const handleSignOut = async () => {
    await signOut();
    if (mode === 'edit') {
      setMode('preview');
    }
  };

  React.useEffect(() => {
    if (!authLoading && mode === 'edit' && !user) {
      setMode('preview');
    }
  }, [authLoading, mode, user, setMode]);

  if (authLoading) {
    return (
      <div className="fb-container">
        <p>Loading...</p>
      </div>
    );
  }

  const isEditModeProtected = mode === 'edit' && !user;

  return (
    <div className="fb-container">
      <div className="fb-auth-header">
        <h1>Form Builder</h1>
        {user ? (
          <div className="fb-auth-user">
            <span className="fb-auth-user-email">{user.email}</span>
            <button onClick={handleSignOut} className="fb-logout-btn">
              Sign Out
            </button>
          </div>
        ) : (
          <button onClick={() => setShowLogin(true)} className="fb-logout-btn">
            Sign In
          </button>
        )}
      </div>
      <div className="fb-mode-buttons">
        <button
          onClick={handleEditModeClick}
          className={mode === 'edit' ? 'fb-btn fb-btn-active' : 'fb-btn'}
        >
          Edit Mode
        </button>
        <button
          onClick={() => setMode('preview')}
          className={mode === 'preview' ? 'fb-btn fb-btn-active' : 'fb-btn'}
        >
          Preview Mode
        </button>
      </div>
      <div className={`fb-status ${isDirty ? 'fb-status-dirty' : 'fb-status-clean'}`}>
        Active Field: {activeField || 'none'} | Mode: {mode} | Dirty:{' '}
        {isDirty ? 'Yes' : 'No'} | Backend: {isLoading ? 'Loading...' : 'Supabase'}
      </div>
      {error && <div className="fb-error">{error}</div>}
      {isEditModeProtected ? (
        <div className="fb-auth-protected">
          <h2>Authentication Required</h2>
          <p>You need to sign in to access edit mode.</p>
          <button onClick={() => setShowLogin(true)} className="fb-submit-btn">
            Sign In
          </button>
        </div>
      ) : mode === 'edit' ? (
        <input
          className="fb-title-input"
          value={schema.title}
          onChange={e =>
            handleFieldUpdate('formTitle', { title: e.target.value })
          }
        />
      ) : (
        <form onSubmit={handleSubmit}>
          <h2>{schema.title}</h2>
          {fields.map(field => (
            <div
              key={field.id}
              className="fb-field-container"
            >
              <label className="fb-field-label">{field.label}</label>
              <input
                className="fb-field-input"
                type={field.type}
                value={data[field.id] || ''}
                onChange={e =>
                  handleDataChange(field.id, e.target.value)
                }
                placeholder={`Enter ${field.label.toLowerCase()}...`}
                required
              />
            </div>
          ))}
          <button type="submit" className="fb-submit-btn" disabled={submitStatus.type === 'loading'}>
            {submitStatus.type === 'loading' ? 'Submitting...' : 'Submit'}
          </button>
          {submitStatus.type === 'success' && (
            <div className="fb-success">{submitStatus.message}</div>
          )}
          {submitStatus.type === 'error' && (
            <div className="fb-error">{submitStatus.message}</div>
          )}
        </form>
      )}
      {mode === 'edit' && fields.map(field => (
        <div
          key={field.id}
          className={`fb-field-container${activeField === field.id ? ' fb-field-active' : ''}`}
          onClick={() => setActiveField(field.id)}
        >
          <input
            className="fb-field-label-input"
            value={field.label}
            onChange={e =>
              handleFieldUpdate(field.id, { label: e.target.value })
            }
            placeholder="Field label"
          />
          <select
            className="fb-field-type-select"
            value={field.type}
            onChange={e =>
              handleFieldUpdate(field.id, { type: e.target.value })
            }
          >
            <option value="text">Text</option>
            <option value="email">Email</option>
            <option value="number">Number</option>
          </select>
        </div>
      ))}
      {showLogin && <Login onClose={() => setShowLogin(false)} />}
    </div>
  );
};

export default FormBuilder;

