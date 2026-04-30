const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function post<T>(path: string, body: object): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(err.message || `HTTP ${res.status}`);
  }
  return res.json();
}

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ValidateResponse {
  valid: boolean;
  message?: string;
  data?: Record<string, string>;
}

export interface ApiResult {
  success: boolean;
  message?: string;
  data?: Record<string, string>;
}

export interface ChatResponse {
  reply: string;
  sessionId: string;
  escalated: boolean;
}

// ── API functions ─────────────────────────────────────────────────────────────

export function validateIdentity(id: string, email: string, idType: 'order' | 'return') {
  return post<ValidateResponse>('/api/validate', { id, email, idType });
}

export function getOrderStatus(orderId: string, email: string) {
  return post<ApiResult>('/api/order-status', { orderId, email });
}

export function initiateReturn(orderId: string, email: string) {
  return post<ApiResult>('/api/return', { orderId, email });
}

export function rescheduleDelivery(orderId: string, email: string, newDeliveryDate: string) {
  return post<ApiResult>('/api/reschedule', { orderId, email, newDeliveryDate });
}

export function getRefundStatus(returnId: string, email: string) {
  return post<ApiResult>('/api/refund-status', { returnId, email });
}

export function sendChatMessage(message: string, sessionId?: string) {
  return post<ChatResponse>('/api/chat', { message, sessionId });
}
