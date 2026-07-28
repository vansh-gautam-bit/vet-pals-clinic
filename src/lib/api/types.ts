// Types generated strictly from the Veterinary Patient Management API OpenAPI schema.

export type UserRole = "ADMIN" | "VET" | "RECEPTIONIST";

export interface UserCreate {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface OwnerCreate {
  name: string;
  phone: string;
  email: string;
}

export type OwnerUpdate = OwnerCreate;

export interface OwnerResponse extends OwnerCreate {
  id: number;
  created_at: string;
  updated_at: string;
}

export interface PetCreate {
  name: string;
  species: string;
  breed: string;
  age: number;
  owner_id: number;
}

export type PetUpdate = PetCreate;

export interface PetResponse extends PetCreate {
  id: number;
  created_at: string;
  updated_at: string;
}

export interface PetQuery {
  species?: string;
  breed?: string;
  min_age?: number;
  max_age?: number;
  search?: string;
  sort_by?: string;
  sort_order?: string;
  limit?: number;
  page?: number;
}

export interface VisitCreate {
  reason: string;
  notes: string;
}

export interface VisitUpdate {
  reason: string;
  notes: string;
  visit_date: string;
  updated_at: string;
}

export interface VisitResponse {
  reason: string;
  notes: string;
  id: number;
  pet_id: number;
  visit_date: string;
  created_at: string;
}

export interface ValidationErrorItem {
  loc: (string | number)[];
  msg: string;
  type: string;
}
