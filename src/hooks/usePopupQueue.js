import { useState, useEffect, useCallback, useRef } from 'react';
import { useActivePopupQueue } from './usePopupHero';

/**
 * Hook to manage a queue of popups
 * - Maintains a queue of active popups
 * - Shows only the first popup in the queue
 * - Automatically shows the next popup when current is closed
 */
export const usePopupQueue = () => {
  const { data: activePopups = [], isLoading, error } = useActivePopupQueue();
  const [queue, setQueue] = useState([]);
  const [currentPopup, setCurrentPopup] = useState(null);

  // Use ref to track the current state for callbacks without dependencies
  const queueRef = useRef(queue);
  const currentPopupRef = useRef(currentPopup);

  // Update refs when state changes
  useEffect(() => {
    queueRef.current = queue;
    currentPopupRef.current = currentPopup;
  }, [queue, currentPopup]);

  // Initialize or update queue when popups change
  useEffect(() => {
    if (activePopups && activePopups.length > 0) {
      // Update queue with new popups
      setQueue(activePopups);

      // If no current popup is set, show the first one
      if (!currentPopup) {
        setCurrentPopup(activePopups[0]);
      }
    } else {
      // No active popups
      setQueue([]);
      setCurrentPopup(null);
    }
  }, [activePopups]);

  /**
   * Close current popup and move to next in queue
   * Stable reference - uses refs to access current state
   */
  const closeCurrentAndShowNext = useCallback(() => {
    const currentQueue = queueRef.current;
    const currentPopupData = currentPopupRef.current;

    if (currentQueue.length === 0) {
      setCurrentPopup(null);
      return;
    }

    if (currentPopupData && currentQueue.length > 1) {
      // Remove current popup from queue and show next
      const newQueue = currentQueue.filter((p) => p.id !== currentPopupData.id);
      setQueue(newQueue);

      if (newQueue.length > 0) {
        setCurrentPopup(newQueue[0]);
      } else {
        setCurrentPopup(null);
      }
    } else {
      // Only one or no popups left
      setCurrentPopup(null);
      setQueue([]);
    }
  }, []);

  /**
   * Close all popups in queue
   * Stable reference - no dependencies
   */
  const closeAllPopups = useCallback(() => {
    setQueue([]);
    setCurrentPopup(null);
  }, []);

  return {
    currentPopup,
    queue,
    queueLength: queue.length,
    remainingCount: Math.max(0, queue.length - 1), // Remaining after current
    closeCurrentAndShowNext,
    closeAllPopups,
    isLoading,
    error,
  };
};
