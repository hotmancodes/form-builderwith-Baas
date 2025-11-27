import { useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const useModeFromUrl = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const params = useMemo(
    () => new URLSearchParams(location.search),
    [location.search]
  );
  const mode = params.get('mode') === 'preview' ? 'preview' : 'edit';

  const setMode = useCallback(
    nextMode => {
      const nextParams = new URLSearchParams(location.search);
      nextParams.set('mode', nextMode);
      navigate({ search: nextParams.toString() }, { replace: true });
    },
    [location.search, navigate]
  );

  return { mode, setMode };
};

export default useModeFromUrl;

