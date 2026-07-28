import { api } from "./client";
import type {
  OwnerCreate,
  OwnerResponse,
  OwnerUpdate,
  PetCreate,
  PetQuery,
  PetResponse,
  PetUpdate,
  UserCreate,
  UserResponse,
  VisitCreate,
  VisitResponse,
  VisitUpdate,
} from "./types";

/* ---------------------------------- Auth --------------------------------- */

export interface LoginTokenResponse {
  access_token?: string;
  token?: string;
  token_type?: string;
  [key: string]: unknown;
}

export const authService = {
  /** POST /auth/login (application/x-www-form-urlencoded) */
  async login(username: string, password: string) {
    const body = new URLSearchParams();
    body.set("grant_type", "password");
    body.set("username", username);
    body.set("password", password);
    const { data } = await api.post<LoginTokenResponse>("/auth/login", body, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });
    return data;
  },
  /** POST /auth/register */
  async register(payload: UserCreate) {
    const { data } = await api.post<UserResponse>("/auth/register", payload);
    return data;
  },
  /** GET /auth/user-context */
  async userContext() {
    const { data } = await api.get<Record<string, unknown>>("/auth/user-context");
    return data;
  },
};

/* --------------------------------- Owners -------------------------------- */

export const ownersService = {
  async list() {
    const { data } = await api.get<OwnerResponse[]>("/owners/");
    return data;
  },
  async get(ownerId: number) {
    const { data } = await api.get<OwnerResponse>(`/owners/${ownerId}`);
    return data;
  },
  async create(payload: OwnerCreate) {
    const { data } = await api.post<OwnerResponse>("/owners/", payload);
    return data;
  },
  async update(ownerId: number, payload: OwnerUpdate) {
    const { data } = await api.put<OwnerResponse>(`/owners/${ownerId}`, payload);
    return data;
  },
  async remove(ownerId: number) {
    const { data } = await api.delete(`/owners/${ownerId}`);
    return data;
  },
};

/* ---------------------------------- Pets --------------------------------- */

export const petsService = {
  async list(params: PetQuery = {}) {
    const { data } = await api.get<PetResponse[]>("/pets/", { params });
    return data;
  },
  async get(petId: number) {
    const { data } = await api.get<PetResponse>(`/pets/${petId}`);
    return data;
  },
  async create(payload: PetCreate) {
    const { data } = await api.post<PetResponse>("/pets/", payload);
    return data;
  },
  async update(petId: number, payload: PetUpdate) {
    const { data } = await api.put<PetResponse>(`/pets/${petId}`, payload);
    return data;
  },
  async remove(petId: number) {
    const { data } = await api.delete(`/pets/${petId}`);
    return data;
  },
};

/* --------------------------------- Visits -------------------------------- */

export const visitsService = {
  async listByPet(petId: number) {
    const { data } = await api.get<VisitResponse[]>(`/visits/${petId}/visits`);
    return data;
  },
  async create(petId: number, payload: VisitCreate) {
    const { data } = await api.post<VisitResponse>(`/visits/${petId}/visits`, payload);
    return data;
  },
  async update(visitId: number, payload: VisitUpdate) {
    const { data } = await api.put<VisitResponse>(`/visits/${visitId}`, payload);
    return data;
  },
  async remove(visitId: number) {
    const { data } = await api.delete(`/visits/${visitId}`);
    return data;
  },
};
