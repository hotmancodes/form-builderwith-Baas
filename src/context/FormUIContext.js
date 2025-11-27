import React, { createContext, useContext, useMemo, useState } from 'react';

const ActiveFieldContext = createContext();
const DirtyContext = createContext();

export const FormUIProvider = ({ children }) => {
  const [activeField, setActiveField] = useState(null);
  const [isDirty, setIsDirty] = useState(false);

  const activeValue = useMemo(
    () => ({
      activeField,
      setActiveField
    }),
    [activeField]
  );

  const dirtyValue = useMemo(
    () => ({
      isDirty,
      markAsDirty: () => setIsDirty(true),
      resetDirty: () => setIsDirty(false)
    }),
    [isDirty]
  );

  return (
    <ActiveFieldContext.Provider value={activeValue}>
      <DirtyContext.Provider value={dirtyValue}>
        {children}
      </DirtyContext.Provider>
    </ActiveFieldContext.Provider>
  );
};

export const useActiveField = () => useContext(ActiveFieldContext);
export const useDirtyFlag = () => useContext(DirtyContext);

