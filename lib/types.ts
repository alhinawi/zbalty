export type PickupStatus = 'new' | 'accepted' | 'onway' | 'done' | 'cancelled';

export interface PickupEvent {
  status: PickupStatus;
  at: string;
}

export interface Pickup {
  id: string;
  name: string;
  phone?: string;
  area: string;
  address: string;
  landmark?: string;
  date: string; // YYYY-MM-DD
  slot: string; // morning | afternoon | evening
  bags: number;
  shilas: number;
  notes?: string;
  price: number;
  collectorShare: number;
  appShare: number;
  status: PickupStatus;
  createdAt: string;
  updatedAt: string;
  history: PickupEvent[];
}

export interface NewPickupInput {
  name: string;
  phone: string;
  area: string;
  address: string;
  landmark?: string;
  date: string;
  slot: string;
  bags: number;
  notes?: string;
}
