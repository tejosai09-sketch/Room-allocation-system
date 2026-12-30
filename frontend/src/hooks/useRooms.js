import { useCallback, useEffect, useState } from 'react';
import { getRooms } from '../api/roomApi';
import { getApiErrorMessage } from '../utils/constants';

export function useRooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refetch = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getRooms();
      setRooms(Array.isArray(data?.rooms) ? data.rooms : []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load rooms from the server.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    getRooms()
      .then((data) => {
        if (!active) return;
        setRooms(Array.isArray(data?.rooms) ? data.rooms : []);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Failed to load rooms from the server.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return {
    rooms,
    setRooms,
    loading,
    error,
    refetch,
  };
}
