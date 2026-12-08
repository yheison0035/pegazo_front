import apiFetch from '../../auth/client';

// Moderación de reseñas de la tienda online (panel del dueño).

export async function getStoreReviews(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== '' && v !== null && v !== undefined) query.set(k, String(v));
  });
  const qs = query.toString();
  return apiFetch(`/store-reviews${qs ? `?${qs}` : ''}`);
}

export async function getStoreReviewsSummary() {
  return apiFetch('/store-reviews/summary');
}

export async function setStoreReviewStatus(id, status) {
  return apiFetch(`/store-reviews/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function replyStoreReview(id, reply) {
  return apiFetch(`/store-reviews/${id}/reply`, {
    method: 'PATCH',
    body: JSON.stringify({ reply }),
  });
}

export async function deleteStoreReview(id) {
  return apiFetch(`/store-reviews/${id}`, { method: 'DELETE' });
}
