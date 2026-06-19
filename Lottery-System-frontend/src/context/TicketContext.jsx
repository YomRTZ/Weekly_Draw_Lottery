import  { createContext, useState, useContext, useCallback } from 'react';
import TicketService from '../services/ticket.service';

const TicketContext = createContext(null);

export const useTicket = () => {
  const context = useContext(TicketContext);
  if (!context) throw new Error('useTicket must be used within TicketProvider');
  return context;
};

export const TicketProvider = ({ children }) => {
  const [tickets, setTickets] = useState([]);
  const [myTickets, setMyTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const purchaseTickets = useCallback(async (packageId, quantity) => {
    setLoading(true);
    try {
      const response = await TicketService.buyTicket({ packageId, quantity });
      if (response.success) {
        setTickets(prev => [...prev, ...(response.data ? [response.data] : [])]);
        setError(null);
        return { success: true, tickets: response.data };
      } else {
        setError(response.message);
        return { success: false, error: response.message };
      }
    } catch (err) {
      const errorMsg = err.message || 'Failed to purchase tickets';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMyTickets = useCallback(async () => {
    setLoading(true);
    try {
      const response = await TicketService.getMyTickets(50, 1, 'all');
      if (response.success) {
        setMyTickets(response.data || []);
        setError(null);
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch tickets');
      console.error('Error fetching my tickets:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const value = {
    tickets,
    myTickets,
    loading,
    error,
    purchaseTickets,
    fetchMyTickets
  };

  return <TicketContext.Provider value={value}>{children}</TicketContext.Provider>;
};