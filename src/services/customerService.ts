import { Customer, FaceShape } from '../types';

const API_URL = import.meta.env.VITE_API_URL || '/api';

async function request<T>(path: string, init?: RequestInit): Promise<T | null> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
  });

  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API error ${res.status}`);
  if (res.status === 204) return null;
  return (await res.json()) as T;
}

export const saveCustomer = async (
  name: string,
  faceShape: FaceShape,
  confidence: number,
  photoUrl?: string
): Promise<Customer | null> => {
  try {
    return await request<Customer>('/customers', {
      method: 'POST',
      body: JSON.stringify({ name, faceShape, confidence, photoUrl }),
    });
  } catch (error) {
    console.error('Error saving customer:', error);
    return null;
  }
};

export const searchCustomerByName = async (
  name: string
): Promise<Customer | null> => {
  try {
    return await request<Customer>(
      `/customers/search?name=${encodeURIComponent(name)}`
    );
  } catch (error) {
    console.error('Error searching customer:', error);
    return null;
  }
};

export const getAllCustomers = async (): Promise<Customer[]> => {
  try {
    return (await request<Customer[]>('/customers')) ?? [];
  } catch (error) {
    console.error('Error fetching customers:', error);
    return [];
  }
};

export const updateCustomer = async (
  id: string,
  updates: Partial<Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<Customer | null> => {
  try {
    return await request<Customer>(`/customers/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  } catch (error) {
    console.error('Error updating customer:', error);
    return null;
  }
};
