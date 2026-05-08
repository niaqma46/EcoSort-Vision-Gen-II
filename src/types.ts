export interface Student {
  uid: string;
  student_id: string;
  full_name: string;
  email: string;
  points_balance: number;
  created_at: string;
  isAdmin?: boolean;
}

export interface RecyclableItem {
  id: string;
  name: string;
  points: number;
  description: string;
  status: 'active' | 'inactive';
}

export interface Transaction {
  id: string;
  student_uid: string;
  item_id: string;
  item_name: string;
  points_earned: number;
  confidence: number;
  image_url?: string;
  status: 'pending' | 'verified' | 'rejected';
  created_at: string;
}

export interface Reward {
  id: string;
  name: string;
  points_required: number;
  stock: number;
  description: string;
  image_url?: string;
  status: 'active' | 'inactive';
}

export interface Redemption {
  id: string;
  student_uid: string;
  reward_id: string;
  reward_name: string;
  points_used: number;
  created_at: string;
}
