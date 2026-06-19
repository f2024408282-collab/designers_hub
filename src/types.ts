export type UserRole = 'admin' | 'designer' | 'client';
export type MembershipStatus = 'free' | 'paid';
export type B2BOrderStatus = 'pending' | 'confirmed' | 'in_production' | 'delivered';
export type StandardOrderStatus = 'pending' | 'shipped' | 'delivered';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  membership_status: MembershipStatus;
  created_at: string;
  avatar_url?: string;
}

export interface Post {
  id: string;
  user_id: string;
  designer_name: string;
  designer_avatar?: string;
  image_url: string;
  caption: string;
  tags: string[]; // internally stored as string arrays or comma-separated
  likes_count: number;
  comments_count: number;
  created_at: string;
  has_liked?: boolean;
}

export interface Product {
  id: string;
  designer_id: string;
  designer_name: string;
  title: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  stock: number;
  created_at: string;
}

export interface Order {
  id: string;
  buyer_id: string;
  buyer_name: string;
  product_id: string;
  product_title: string;
  product_image?: string;
  quantity: number;
  total_price: number;
  status: StandardOrderStatus;
  created_at: string;
}

export interface B2BOrder {
  id: string;
  client_id: string;
  client_name: string;
  suit_color: string;
  print_design: string;
  embroidery_design: string;
  quantity: number;
  status: B2BOrderStatus;
  created_at: string;
}

export interface Membership {
  id: string;
  user_id: string;
  plan: 'free_tier' | 'designer_pro_monthly' | 'designer_pro_annual';
  start_date: string;
  end_date: string;
  payment_status: 'paid' | 'unpaid' | 'active';
}

export interface Like {
  id: string;
  user_id: string;
  post_id: string;
  created_at: string;
}

export interface Comment {
  id: string;
  user_id: string;
  user_name: string;
  user_avatar?: string;
  post_id: string;
  content: string;
  created_at: string;
}
