'use client';

import { useCallback, useState } from 'react';
import {
  getStoreReviews,
  getStoreReviewsSummary,
  setStoreReviewStatus,
  replyStoreReview,
  deleteStoreReview,
} from '@/lib/api/routes/storeReviews';

export default function useStoreReviews() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const wrap = useCallback(async (fn, ...args) => {
    setError(null);
    try {
      return await fn(...args);
    } catch (err) {
      setError(err.message || 'Error en la operación');
      throw err;
    }
  }, []);

  const list = useCallback(
    async (params) => {
      setLoading(true);
      try {
        return await wrap(getStoreReviews, params);
      } finally {
        setLoading(false);
      }
    },
    [wrap],
  );

  const summary = useCallback(() => wrap(getStoreReviewsSummary), [wrap]);
  const setStatus = useCallback(
    (id, status) => wrap(setStoreReviewStatus, id, status),
    [wrap],
  );
  const reply = useCallback((id, text) => wrap(replyStoreReview, id, text), [wrap]);
  const remove = useCallback((id) => wrap(deleteStoreReview, id), [wrap]);

  return { list, summary, setStatus, reply, remove, loading, error };
}
