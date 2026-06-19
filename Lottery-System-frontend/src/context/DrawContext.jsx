import{ createContext, useState, useContext, useCallback } from 'react';
import DrawService from '../services/draw.service';

const DrawContext = createContext(null);

export const useDraw = () => {
  const context = useContext(DrawContext);
  if (!context) throw new Error('useDraw must be used within DrawProvider');
  return context;
};

export const DrawProvider = ({ children }) => {
  const [draws, setDraws] = useState([]);
  const [currentDraw, setCurrentDraw] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDraws = useCallback(async () => {
    setLoading(true);
    try {
      const response = await DrawService.getDrawHistory(50, 1);
      if (response.success) {
        setDraws(response.data || []);
        setError(null);
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch draws');
      console.error('Error fetching draws:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCurrentDraw = useCallback(async () => {
    setLoading(true);
    try {
      const response = await DrawService.getCurrentDraw();
      if (response.success) {
        setCurrentDraw(response.data);
        setError(null);
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch current draw');
      console.error('Error fetching current draw:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const triggerDraw = useCallback(async (drawId) => {
    setLoading(true);
    try {
      const response = await DrawService.runDraw(drawId);
      if (response.success) {
        setError(null);
        return { success: true, data: response.data };
      } else {
        setError(response.message);
        return { success: false, error: response.message };
      }
    } catch (err) {
      const errorMsg = err.message || 'Failed to run draw';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, []);

  const createDraw = useCallback(async () => {
    setLoading(true);
    try {
      const response = await DrawService.createDraw({});
      if (response.success) {
        setError(null);
        // refresh history so UI updates
        await fetchDraws();
        return { success: true, data: response.data };
      } else {
        setError(response.message);
        return { success: false, error: response.message };
      }
    } catch (err) {
      const errorMsg = err.message || 'Failed to create draw';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, [fetchDraws]);

  const value = {
    draws,
    currentDraw,
    loading,
    error,
    fetchDraws,
    fetchCurrentDraw,
    triggerDraw,
    createDraw
  };

  return <DrawContext.Provider value={value}>{children}</DrawContext.Provider>;
};