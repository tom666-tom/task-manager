import { useEffect, useState } from 'react';
import { api } from './api';

export function useResource(path, token, onExpired) {
  const [data, setData] = useState([]);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);
  const reload = () => setVersion((v) => v + 1);

  useEffect(() => {
    api(path, { token })
      .then(setData)
      .catch((e) => (e.status === 401 ? onExpired() : setError(e.message)));
  }, [path, token, version, onExpired]);

  async function run(url, options) {
    try {
      setError('');
      await api(url, { ...options, token });
      reload();
      return true;
    } catch (e) {
      if (e.status === 401) onExpired();
      else setError(e.message);
      return false;
    }
  }

  return { data, error, run, reload };
}