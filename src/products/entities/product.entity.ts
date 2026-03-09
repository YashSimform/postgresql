export interface ProductEntity {
  id: number;
  name: string;
  description: string;
  price: number;
  category_id: number;
  user_id: number;
  created_at: Date;
}

export interface ProductWithRelations extends ProductEntity {
  category_name: string;
  category_description: string;
  user_name: string;
  user_email: string;
}
