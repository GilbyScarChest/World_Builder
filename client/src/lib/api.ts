import { apiRequest } from "./queryClient";
import type { World, Location, Settlement, Faction, Technology, Religion, MagicSystem } from "./types";

// Worlds
export const worldsApi = {
  getAll: async (): Promise<World[]> => {
    const res = await fetch("/api/worlds");
    return res.json();
  },
  get: async (id: string): Promise<World> => {
    const res = await fetch(`/api/worlds/${id}`);
    return res.json();
  },
  save: async (world: World): Promise<void> => {
    await apiRequest("POST", "/api/worlds", world);
  },
  delete: async (id: string): Promise<void> => {
    await apiRequest("DELETE", `/api/worlds/${id}`);
  },
};

// Locations
export const locationsApi = {
  getByWorld: async (worldId: string): Promise<Location[]> => {
    const res = await fetch(`/api/locations/${worldId}`);
    return res.json();
  },
  save: async (location: Location): Promise<void> => {
    await apiRequest("POST", "/api/locations", location);
  },
  delete: async (id: string): Promise<void> => {
    await apiRequest("DELETE", `/api/locations/${id}`);
  },
};

// Settlements
export const settlementsApi = {
  getByWorld: async (worldId: string): Promise<Settlement[]> => {
    const res = await fetch(`/api/settlements/${worldId}`);
    return res.json();
  },
  save: async (settlement: Settlement): Promise<void> => {
    await apiRequest("POST", "/api/settlements", settlement);
  },
  delete: async (id: string): Promise<void> => {
    await apiRequest("DELETE", `/api/settlements/${id}`);
  },
};

// Factions
export const factionsApi = {
  getByWorld: async (worldId: string): Promise<Faction[]> => {
    const res = await fetch(`/api/factions/${worldId}`);
    return res.json();
  },
  save: async (faction: Faction): Promise<void> => {
    await apiRequest("POST", "/api/factions", faction);
  },
  delete: async (id: string): Promise<void> => {
    await apiRequest("DELETE", `/api/factions/${id}`);
  },
};

// Technologies
export const technologiesApi = {
  getByWorld: async (worldId: string): Promise<Technology[]> => {
    const res = await fetch(`/api/technologies/${worldId}`);
    return res.json();
  },
  save: async (tech: Technology): Promise<void> => {
    await apiRequest("POST", "/api/technologies", tech);
  },
  delete: async (id: string): Promise<void> => {
    await apiRequest("DELETE", `/api/technologies/${id}`);
  },
};

// Religions
export const religionsApi = {
  getByWorld: async (worldId: string): Promise<Religion[]> => {
    const res = await fetch(`/api/religions/${worldId}`);
    return res.json();
  },
  save: async (religion: Religion): Promise<void> => {
    await apiRequest("POST", "/api/religions", religion);
  },
  delete: async (id: string): Promise<void> => {
    await apiRequest("DELETE", `/api/religions/${id}`);
  },
};

// Magic Systems
export const magicApi = {
  getByWorld: async (worldId: string): Promise<MagicSystem[]> => {
    const res = await fetch(`/api/magic/${worldId}`);
    return res.json();
  },
  save: async (magic: MagicSystem): Promise<void> => {
    await apiRequest("POST", "/api/magic", magic);
  },
  delete: async (id: string): Promise<void> => {
    await apiRequest("DELETE", `/api/magic/${id}`);
  },
};

// Image upload
export const imagesApi = {
  upload: async (file: File): Promise<{ id: string; url: string }> => {
    const formData = new FormData();
    formData.append("image", file);
    const res = await fetch("/api/images", {
      method: "POST",
      body: formData,
    });
    if (!res.ok) throw new Error("Upload failed");
    return res.json();
  },
  delete: async (id: string): Promise<void> => {
    await apiRequest("DELETE", `/api/images/${id}`);
  },
};
