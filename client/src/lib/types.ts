export type Scale =
  | "Universe"
  | "Galaxy"
  | "Solar System"
  | "Planet"
  | "Continent"
  | "Country"
  | "Region"
  | "City"
  | "Building"
  | "Other";

export const SCALES: Scale[] = [
  "Universe",
  "Galaxy",
  "Solar System",
  "Planet",
  "Continent",
  "Country",
  "Region",
  "City",
  "Building",
  "Other",
];

export interface World {
  id: string;
  name: string;
  scale: Scale;
  summary: string;
  genre_tags: string[];
  tone_tags: string[];
  world_tags: string[];
  story_ids: string[];
  map_images: string[];
  created_at: number;
  updated_at: number;
}

export const INITIAL_WORLD: Omit<World, "id" | "created_at" | "updated_at"> = {
  name: "",
  scale: "Planet",
  summary: "",
  genre_tags: [],
  tone_tags: [],
  world_tags: [],
  story_ids: [],
  map_images: [],
};

// Geography

export type LocationType =
  | "Solar System"
  | "Planet"
  | "Continent"
  | "Country"
  | "Region"
  | "Other";

export const LOCATION_TYPES: LocationType[] = [
  "Solar System",
  "Planet",
  "Continent",
  "Country",
  "Region",
  "Other",
];

export interface Location {
  id: string;
  world_id: string;
  name: string;
  type: LocationType;
  terrain_tags: string[];
  climate: string[];
  flora: string;
  fauna: string;
  description: string;
  notable_history: string;
  resources_tags: string[];
  image_uris: string[];
  created_at: number;
  updated_at: number;
}

export const INITIAL_LOCATION: Omit<Location, "id" | "world_id" | "created_at" | "updated_at"> = {
  name: "",
  type: "Region",
  terrain_tags: [],
  climate: [],
  flora: "",
  fauna: "",
  description: "",
  notable_history: "",
  resources_tags: [],
  image_uris: [],
};

export type SettlementType =
  | "City"
  | "Village"
  | "Outpost"
  | "Fortress"
  | "Ruin"
  | "Other";

export const SETTLEMENT_TYPES: SettlementType[] = [
  "City",
  "Village",
  "Outpost",
  "Fortress",
  "Ruin",
  "Other",
];

export interface Settlement {
  id: string;
  world_id: string;
  location_id: string | null;
  name: string;
  type: SettlementType;
  inhabitant_tags: string[];
  political_affiliation: string[];
  wealth_status: string;
  reputation: string;
  notable_history: string;
  image_uris: string[];
  is_capital: boolean;
  created_at: number;
  updated_at: number;
}

export const INITIAL_SETTLEMENT: Omit<Settlement, "id" | "world_id" | "created_at" | "updated_at"> = {
  location_id: null,
  name: "",
  type: "City",
  inhabitant_tags: [],
  political_affiliation: [],
  wealth_status: "",
  reputation: "",
  notable_history: "",
  image_uris: [],
  is_capital: false,
};

// Technology

export interface Technology {
  id: string;
  world_id: string;
  name: string;
  era_tags: string[];
  availability: string;
  description: string;
  limitations: string;
  image_uris: string[];
  created_at: number;
  updated_at: number;
}

export const TECH_AVAILABILITY = ["Universal", "Common", "Uncommon", "Rare", "Secret", "Lost"];

export const INITIAL_TECHNOLOGY: Omit<Technology, "id" | "world_id" | "created_at" | "updated_at"> = {
  name: "",
  era_tags: [],
  availability: "Common",
  description: "",
  limitations: "",
  image_uris: [],
};

// Religion

export type ReligionType =
  | "Monotheistic"
  | "Polytheistic"
  | "Pantheon"
  | "Animist"
  | "Ancestor Worship"
  | "Cult"
  | "Philosophy"
  | "Nature-based"
  | "Other";

export const RELIGION_TYPES: ReligionType[] = [
  "Monotheistic",
  "Polytheistic",
  "Pantheon",
  "Animist",
  "Ancestor Worship",
  "Cult",
  "Philosophy",
  "Nature-based",
  "Other",
];

export interface Religion {
  id: string;
  world_id: string;
  name: string;
  type: string;
  deity_focus: string;
  description: string;
  history: string;
  adherent_tags: string[];
  image_uris: string[];
  created_at: number;
  updated_at: number;
}

export const INITIAL_RELIGION: Omit<Religion, "id" | "world_id" | "created_at" | "updated_at"> = {
  name: "",
  type: "Polytheistic",
  deity_focus: "",
  description: "",
  history: "",
  adherent_tags: [],
  image_uris: [],
};

// Magic

export interface MagicSystem {
  id: string;
  world_id: string;
  name: string;
  source_tags: string[];
  availability: string;
  description: string;
  limitations: string;
  image_uris: string[];
  created_at: number;
  updated_at: number;
}

export const MAGIC_AVAILABILITY = ["Widespread", "Common", "Uncommon", "Rare", "Secret", "Forbidden", "Lost"];

export const INITIAL_MAGIC: Omit<MagicSystem, "id" | "world_id" | "created_at" | "updated_at"> = {
  name: "",
  source_tags: [],
  availability: "Rare",
  description: "",
  limitations: "",
  image_uris: [],
};

// People / Factions

export type ClassStatus =
  | "Ruling Elite"
  | "Merchant Class"
  | "Slave Caste"
  | "Outcasts"
  | "Wanderers"
  | "Other";

export const CLASS_STATUSES: ClassStatus[] = [
  "Ruling Elite",
  "Merchant Class",
  "Slave Caste",
  "Outcasts",
  "Wanderers",
  "Other",
];

export interface Faction {
  id: string;
  world_id: string;
  name: string;
  class_status: string;
  disposition_tags: string[];
  skills_trades: string[];
  beliefs: string[];
  fashion_description: string;
  fashion_images: string[];
  architecture_description: string;
  architecture_images: string[];
  notable_history: string;
  created_at: number;
  updated_at: number;
}

export const INITIAL_FACTION: Omit<Faction, "id" | "world_id" | "created_at" | "updated_at"> = {
  name: "",
  class_status: "",
  disposition_tags: [],
  skills_trades: [],
  beliefs: [],
  fashion_description: "",
  fashion_images: [],
  architecture_description: "",
  architecture_images: [],
  notable_history: "",
};
