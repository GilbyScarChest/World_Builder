import { useState, useEffect, useRef } from "react";
import { useLocation, useRoute } from "wouter";
import {
  ArrowLeft, Save, Trash2, Plus, X, Globe, Map, Users, AlertTriangle, Building2,
  Cpu, Star, Wand2, Camera,
} from "lucide-react";
import { ExpandingTextarea } from "@/components/ui/expanding-textarea";
import { ImageCarousel } from "@/components/ui/image-carousel";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose,
} from "@/components/ui/dialog";
import { cn, generateId } from "@/lib/utils";
import { worldsApi, locationsApi, settlementsApi, factionsApi, technologiesApi, religionsApi, magicApi, imagesApi } from "@/lib/api";
import type { World, Location, Settlement, Faction, Technology, Religion, MagicSystem, Scale, LocationType } from "@/lib/types";
import {
  INITIAL_WORLD, INITIAL_LOCATION, INITIAL_SETTLEMENT, INITIAL_FACTION,
  INITIAL_TECHNOLOGY, INITIAL_RELIGION, INITIAL_MAGIC,
  SCALES, LOCATION_TYPES, SETTLEMENT_TYPES, CLASS_STATUSES,
  TECH_AVAILABILITY, RELIGION_TYPES, MAGIC_AVAILABILITY,
} from "@/lib/types";

// ─── Tag Input ────────────────────────────────────────────
function TagInput({
  tags, onChange, placeholder,
}: {
  tags: string[]; onChange: (t: string[]) => void; placeholder?: string;
}) {
  const [input, setInput] = useState("");
  const addTag = () => {
    const tag = input.trim();
    if (tag && !tags.includes(tag)) onChange([...tags, tag]);
    setInput("");
  };
  return (
    <div className="flex flex-wrap gap-2 items-center min-h-[42px]">
      {tags.map((tag) => (
        <span key={tag} className="bg-leather/10 text-leather px-2 py-1 rounded text-sm font-heading flex items-center gap-1">
          {tag}
          <button onClick={() => onChange(tags.filter((t) => t !== tag))} className="hover:text-red-ink cursor-pointer">
            <X className="w-3 h-3" />
          </button>
        </span>
      ))}
      <div className="relative flex items-center">
        <input
          type="text" value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
          placeholder={placeholder || "+ Tag"}
          className="bg-transparent border-b border-dashed border-leather/30 w-28 text-sm font-body focus:border-leather focus:outline-none px-1"
        />
        {input && (
          <button onClick={addTag} className="absolute right-0 text-leather hover:text-leather-light cursor-pointer">
            <Plus className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Field Definition ─────────────────────────────────────
type FieldDef = {
  key: string;
  label: string;
  type: "text" | "textarea" | "select" | "select-with-other" | "tags" | "images" | "checkbox";
  placeholder?: string;
  options?: string[];
};

// ─── Sub-Object Editor Dialog ─────────────────────────────
function SubObjectDialog<T extends Record<string, any>>({
  open, onOpenChange, title, item, fields, onSave,
}: {
  open: boolean; onOpenChange: (o: boolean) => void; title: string;
  item: T; fields: FieldDef[]; onSave: (item: T) => void;
}) {
  const [draft, setDraft] = useState<T>(item);
  // Track which "select-with-other" fields are in custom-text mode
  const [otherMode, setOtherMode] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!open) return;
    setDraft(item);
    // For each select-with-other field, detect if the current value is not in the known options
    const initial: Record<string, boolean> = {};
    fields.forEach((f) => {
      if (f.type === "select-with-other" && f.options) {
        const val = (item as any)[f.key];
        if (val && val !== "" && !f.options.includes(val)) {
          initial[f.key] = true;
        }
      }
    });
    setOtherMode(initial);
  }, [open, item]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateField = (key: string, value: any) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-paper border-leather/20">
        <DialogHeader>
          <DialogTitle className="text-2xl font-heading text-leather font-bold">{title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-4">
          {fields.map((f) => {
            // ── plain text ──
            if (f.type === "text") {
              return (
                <div key={f.key} className="space-y-1 group">
                  <label className="font-heading font-bold text-leather opacity-80 group-hover:opacity-100 transition-opacity uppercase text-xs tracking-widest">
                    {f.label}
                  </label>
                  <input
                    className="w-full bg-paper-dark border-b-2 border-leather/20 focus:border-leather px-3 py-2 font-body transition-colors outline-none"
                    value={draft[f.key] || ""}
                    onChange={(e) => updateField(f.key, e.target.value)}
                    placeholder={f.placeholder}
                  />
                </div>
              );
            }

            // ── textarea ──
            if (f.type === "textarea") {
              return (
                <ExpandingTextarea
                  key={f.key}
                  label={f.label}
                  value={draft[f.key] || ""}
                  onChange={(e) => updateField(f.key, e.target.value)}
                  placeholder={f.placeholder}
                />
              );
            }

            // ── plain select ──
            if (f.type === "select") {
              return (
                <div key={f.key} className="space-y-1 group">
                  <label className="font-heading font-bold text-leather opacity-80 group-hover:opacity-100 transition-opacity uppercase text-xs tracking-widest">
                    {f.label}
                  </label>
                  <select
                    className="w-full bg-paper-dark border border-leather/20 rounded px-3 py-2 font-heading text-ink focus:border-leather focus:outline-none cursor-pointer"
                    value={draft[f.key] || ""}
                    onChange={(e) => updateField(f.key, e.target.value)}
                  >
                    {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              );
            }

            // ── select-with-other ──
            if (f.type === "select-with-other") {
              const isOther = !!otherMode[f.key];
              // The display value in the select: "Other" when in custom mode, else the draft value
              const selectVal = isOther ? "Other" : (draft[f.key] || "");
              // The text input value when in "Other" mode
              const customVal = isOther ? (draft[f.key] === "Other" ? "" : draft[f.key]) : "";

              return (
                <div key={f.key} className="space-y-1 group">
                  <label className="font-heading font-bold text-leather opacity-80 group-hover:opacity-100 transition-opacity uppercase text-xs tracking-widest">
                    {f.label}
                  </label>
                  <select
                    className="w-full bg-paper-dark border border-leather/20 rounded px-3 py-2 font-heading text-ink focus:border-leather focus:outline-none cursor-pointer"
                    value={selectVal}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "Other") {
                        setOtherMode((prev) => ({ ...prev, [f.key]: true }));
                        updateField(f.key, ""); // clear until user types
                      } else {
                        setOtherMode((prev) => ({ ...prev, [f.key]: false }));
                        updateField(f.key, val);
                      }
                    }}
                  >
                    {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>

                  {/* Custom type text input — only shown when "Other" is selected */}
                  {isOther && (
                    <input
                      autoFocus
                      className="w-full bg-paper-dark border-b-2 border-leather/30 focus:border-leather px-3 py-2 font-body transition-colors outline-none mt-2"
                      value={customVal || ""}
                      onChange={(e) => updateField(f.key, e.target.value)}
                      placeholder="Describe the type..."
                    />
                  )}
                </div>
              );
            }

            // ── tags ──
            if (f.type === "tags") {
              return (
                <div key={f.key} className="space-y-1">
                  <label className="font-heading font-bold text-leather opacity-80 uppercase text-xs tracking-widest">
                    {f.label}
                  </label>
                  <TagInput
                    tags={draft[f.key] || []}
                    onChange={(t) => updateField(f.key, t)}
                    placeholder={f.placeholder}
                  />
                </div>
              );
            }

            // ── images ──
            if (f.type === "images") {
              return (
                <ImageCarousel
                  key={f.key}
                  label={f.label}
                  images={draft[f.key] || []}
                  onImagesChange={(imgs) => updateField(f.key, imgs)}
                />
              );
            }

            // ── checkbox ──
            if (f.type === "checkbox") {
              return (
                <div key={f.key} className="flex items-center gap-2">
                  <Checkbox
                    checked={!!draft[f.key]}
                    onCheckedChange={(c) => updateField(f.key, !!c)}
                  />
                  <label className="font-heading font-bold text-leather opacity-80 uppercase text-xs tracking-widest">
                    {f.label}
                  </label>
                </div>
              );
            }

            return null;
          })}
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <button className="px-4 py-2 font-heading text-ink/50 hover:text-ink transition-colors cursor-pointer">
              Cancel
            </button>
          </DialogClose>
          <button
            onClick={() => { onSave(draft); onOpenChange(false); }}
            className="px-6 py-2 bg-leather text-paper font-heading font-bold rounded-md hover:bg-leather-light transition-colors shadow-sm cursor-pointer"
          >
            Save
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Field Definitions ────────────────────────────────────

const locationFields: FieldDef[] = [
  { key: "name",            label: "Name",            type: "text",              placeholder: "e.g. The Ashlands" },
  { key: "type",            label: "Type",            type: "select-with-other", options: LOCATION_TYPES as unknown as string[] },
  { key: "terrain_tags",   label: "Terrain",         type: "tags",              placeholder: "Mountainous, Coastal..." },
  { key: "climate",        label: "Climate",          type: "tags",              placeholder: "Tropical, Arid..." },
  { key: "flora",          label: "Flora",            type: "textarea",          placeholder: "Notable plant life..." },
  { key: "fauna",          label: "Fauna",            type: "textarea",          placeholder: "Notable creatures..." },
  { key: "description",    label: "Description",      type: "textarea",          placeholder: "Atmospheric and sensory description..." },
  { key: "notable_history",label: "Notable History",  type: "textarea",          placeholder: "Key historical events..." },
  { key: "resources_tags", label: "Resources",        type: "tags",              placeholder: "Gold, Lumber..." },
  { key: "image_uris",     label: "Reference Images", type: "images" },
];

const settlementFields: FieldDef[] = [
  { key: "name",                   label: "Name",                  type: "text",     placeholder: "e.g. Ember Keep" },
  { key: "type",                   label: "Type",                  type: "select",   options: SETTLEMENT_TYPES as unknown as string[] },
  { key: "inhabitant_tags",        label: "Inhabitants",           type: "tags",     placeholder: "Humans, Elves..." },
  { key: "political_affiliation",  label: "Political Affiliation", type: "tags",     placeholder: "Empire, Republic..." },
  { key: "wealth_status",          label: "Wealth & Status",       type: "textarea", placeholder: "Prosperous trade hub..." },
  { key: "reputation",             label: "Reputation",            type: "textarea", placeholder: "How it is perceived..." },
  { key: "notable_history",        label: "Notable History",       type: "textarea", placeholder: "Key events..." },
  { key: "is_capital",             label: "Capital City",          type: "checkbox" },
  { key: "image_uris",             label: "Reference Images",      type: "images" },
];

const factionFields: FieldDef[] = [
  { key: "name",                     label: "Name",                     type: "text",     placeholder: "e.g. The Iron Vanguard" },
  { key: "class_status",             label: "Class / Status",           type: "select",   options: CLASS_STATUSES as unknown as string[] },
  { key: "disposition_tags",         label: "Disposition",              type: "tags",     placeholder: "Warlike, Honorable..." },
  { key: "skills_trades",            label: "Skills & Trades",          type: "tags",     placeholder: "Miners, Scholars..." },
  { key: "beliefs",                  label: "Beliefs",                  type: "tags",     placeholder: "Monotheistic, Animist..." },
  { key: "fashion_description",      label: "Fashion Description",      type: "textarea", placeholder: "Typical dress, colors, materials..." },
  { key: "fashion_images",           label: "Fashion Images",           type: "images" },
  { key: "architecture_description", label: "Architecture Description", type: "textarea", placeholder: "Building style, materials..." },
  { key: "architecture_images",      label: "Architecture Images",      type: "images" },
  { key: "notable_history",          label: "Notable History",          type: "textarea", placeholder: "Origin, key conflicts..." },
];

const technologyFields: FieldDef[] = [
  { key: "name",         label: "Name",              type: "text",     placeholder: "e.g. Steam Engines" },
  { key: "era_tags",     label: "Era / Age",         type: "tags",     placeholder: "Industrial, Ancient, Future..." },
  { key: "availability", label: "Availability",      type: "select",   options: TECH_AVAILABILITY },
  { key: "description",  label: "Description",       type: "textarea", placeholder: "How it works, its role in society..." },
  { key: "limitations",  label: "Limitations",       type: "textarea", placeholder: "Drawbacks, costs, failure modes..." },
  { key: "image_uris",   label: "Reference Images",  type: "images" },
];

const religionFields: FieldDef[] = [
  { key: "name",          label: "Name",              type: "text",              placeholder: "e.g. The Order of the Eternal Flame" },
  { key: "type",          label: "Type",              type: "select-with-other", options: RELIGION_TYPES as unknown as string[] },
  { key: "deity_focus",   label: "Deity / Focus",     type: "text",              placeholder: "e.g. The Sun God Ra, Nature spirits..." },
  { key: "adherent_tags", label: "Adherents",         type: "tags",              placeholder: "Merchants, Warriors..." },
  { key: "description",   label: "Description",       type: "textarea",          placeholder: "Core beliefs, rituals, symbols..." },
  { key: "history",       label: "History",           type: "textarea",          placeholder: "Origin, schisms, holy wars..." },
  { key: "image_uris",    label: "Reference Images",  type: "images" },
];

const magicFields: FieldDef[] = [
  { key: "name",         label: "Name",             type: "text",     placeholder: "e.g. Runic Binding" },
  { key: "source_tags",  label: "Source / Origin",  type: "tags",     placeholder: "Arcane, Divine, Nature, Blood..." },
  { key: "availability", label: "Availability",     type: "select",   options: MAGIC_AVAILABILITY },
  { key: "description",  label: "Description",      type: "textarea", placeholder: "How it works, what it can do..." },
  { key: "limitations",  label: "Limitations",      type: "textarea", placeholder: "Cost, side effects, restrictions..." },
  { key: "image_uris",   label: "Reference Images", type: "images" },
];

// ─── Map Gallery ─────────────────────────────────────────
function MapGallery({
  images,
  onImagesChange,
}: {
  images: string[];
  onImagesChange: (images: string[]) => void;
}) {
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const result = await imagesApi.upload(file);
      onImagesChange([...images, result.url]);
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemove = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    const url = images[index];
    const imageId = url.split("/").pop();
    if (imageId) imagesApi.delete(imageId).catch(() => {});
    onImagesChange(images.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      {images.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-leather/15 rounded-xl">
          <Camera className="w-12 h-12 mx-auto mb-3 text-leather/20" />
          <p className="text-ink/30 font-body italic mb-4">No maps uploaded yet</p>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="px-5 py-2 bg-leather text-paper font-heading font-bold rounded-md hover:bg-leather-light transition-colors text-sm cursor-pointer shadow-sm"
          >
            {uploading ? "Uploading…" : "Upload First Map"}
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {images.map((url, i) => (
              <div key={i} className="relative group rounded-xl overflow-hidden border border-leather/20 bg-paper-dark aspect-[4/3] cursor-zoom-in"
                onClick={() => setLightboxUrl(url)}>
                <img src={url} alt={`Map ${i + 1}`} className="w-full h-full object-contain" />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors pointer-events-none" />
                <button
                  onClick={(e) => handleRemove(e, i)}
                  className="absolute top-2 right-2 p-1 bg-red-ink text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity pointer-events-auto z-10 shadow-md"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                <div className="absolute bottom-2 left-2 text-xs text-white/60 font-heading bg-black/30 px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  Map {i + 1}
                </div>
              </div>
            ))}

            {/* Add more maps tile */}
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="rounded-xl border-2 border-dashed border-leather/20 hover:border-leather/50 aspect-[4/3] flex flex-col items-center justify-center gap-2 text-leather/40 hover:text-leather transition-colors cursor-pointer"
            >
              {uploading ? (
                <div className="w-6 h-6 border-2 border-leather/30 border-t-leather rounded-full animate-spin" />
              ) : (
                <>
                  <Plus className="w-8 h-8" />
                  <span className="text-sm font-heading font-bold">Add Map</span>
                </>
              )}
            </button>
          </div>
        </>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleUpload}
        className="hidden"
      />

      {/* Lightbox */}
      <Dialog open={!!lightboxUrl} onOpenChange={() => setLightboxUrl(null)}>
        <DialogContent className="max-w-6xl w-[98vw] max-h-[95vh] p-0 bg-black border-none shadow-2xl overflow-hidden">
          <DialogTitle className="sr-only">Map preview</DialogTitle>
          {lightboxUrl && (
            <div
              className="flex items-center justify-center w-full h-full min-h-[70vh] cursor-zoom-out"
              onClick={() => setLightboxUrl(null)}
            >
              <img
                src={lightboxUrl}
                alt=""
                className="max-w-full max-h-[93vh] object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Settlement Mini-Card ─────────────────────────────────
function SettlementCard({
  settlement,
  onEdit,
  onDelete,
}: {
  settlement: Settlement;
  onEdit: (s: Settlement) => void;
  onDelete: (s: Settlement) => void;
}) {
  return (
    <div
      onClick={() => onEdit(settlement)}
      className="flex items-center justify-between gap-3 px-3 py-2 bg-paper rounded-md border border-leather/10 hover:border-leather/30 cursor-pointer group transition-colors"
    >
      <div className="flex items-center gap-2 min-w-0">
        <Building2 className="w-3.5 h-3.5 text-leather/50 shrink-0" />
        <span className="font-heading text-sm font-bold text-ink group-hover:text-leather transition-colors truncate">
          {settlement.name || "Unnamed Settlement"}
        </span>
        <span className="text-xs text-ink/40 font-body shrink-0">
          {settlement.type}{settlement.is_capital ? " · Capital" : ""}
        </span>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); onDelete(settlement); }}
        className="p-1 text-red-ink/30 hover:text-red-ink transition-colors cursor-pointer shrink-0"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

// ─── Location Card with nested settlements ────────────────
function LocationCard({
  location,
  settlements,
  onEditLocation,
  onDeleteLocation,
  onEditSettlement,
  onDeleteSettlement,
  onAddSettlement,
}: {
  location: Location;
  settlements: Settlement[];
  onEditLocation: (l: Location) => void;
  onDeleteLocation: (l: Location) => void;
  onEditSettlement: (s: Settlement) => void;
  onDeleteSettlement: (s: Settlement) => void;
  onAddSettlement: (locationId: string) => void;
}) {
  return (
    <div className="paper-card rounded-lg border border-leather/10 overflow-hidden">
      {/* Location header — clickable to edit */}
      <div
        onClick={() => onEditLocation(location)}
        className="p-4 cursor-pointer hover:bg-paper/60 transition-colors group"
      >
        <div className="flex justify-between items-start">
          <div>
            <span className="text-xs font-heading text-leather/60 uppercase tracking-wider">
              {location.type}
            </span>
            <h4 className="text-lg font-heading font-bold text-ink group-hover:text-leather transition-colors">
              {location.name || "Unnamed Location"}
            </h4>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onDeleteLocation(location); }}
            className="p-1 text-red-ink/40 hover:text-red-ink transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {location.terrain_tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {location.terrain_tags.slice(0, 4).map((t) => (
              <span key={t} className="text-xs bg-leather/10 text-leather px-1.5 py-0.5 rounded font-heading">{t}</span>
            ))}
          </div>
        )}
        {location.description && (
          <p className="text-sm text-ink/60 mt-2 line-clamp-2 font-body">{location.description}</p>
        )}
      </div>

      {/* Settlements nested section */}
      <div className="border-t border-leather/10 bg-paper-dark/40 px-4 py-3 space-y-2">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-heading font-bold text-leather/60 uppercase tracking-wider flex items-center gap-1">
            <Building2 className="w-3 h-3" /> Settlements
          </span>
          <button
            onClick={(e) => { e.stopPropagation(); onAddSettlement(location.id); }}
            className="flex items-center gap-1 text-xs text-leather hover:text-leather-light font-heading font-bold cursor-pointer transition-colors"
          >
            <Plus className="w-3 h-3" /> Add
          </button>
        </div>

        {settlements.length === 0 ? (
          <p className="text-xs text-ink/30 font-body italic py-1">No settlements yet</p>
        ) : (
          <div className="space-y-1.5">
            {settlements.map((s) => (
              <SettlementCard
                key={s.id}
                settlement={s}
                onEdit={onEditSettlement}
                onDelete={onDeleteSettlement}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main World Editor ────────────────────────────────────
export default function WorldEditor() {
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/world/:id");
  const isNew = params?.id === "new";

  const [world, setWorld] = useState<World | null>(null);
  const [locations, setLocations] = useState<Location[]>([]);
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [factions, setFactions] = useState<Faction[]>([]);
  const [technologies, setTechnologies] = useState<Technology[]>([]);
  const [religions, setReligions] = useState<Religion[]>([]);
  const [magicSystems, setMagicSystems] = useState<MagicSystem[]>([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [isDeleteWorldOpen, setIsDeleteWorldOpen] = useState(false);

  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [editingSettlement, setEditingSettlement] = useState<Settlement | null>(null);
  const [editingFaction, setEditingFaction] = useState<Faction | null>(null);
  const [editingTechnology, setEditingTechnology] = useState<Technology | null>(null);
  const [editingReligion, setEditingReligion] = useState<Religion | null>(null);
  const [editingMagic, setEditingMagic] = useState<MagicSystem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ type: string; id: string; name: string } | null>(null);

  useEffect(() => {
    if (isNew) {
      setWorld({ ...INITIAL_WORLD, id: generateId(), created_at: Date.now(), updated_at: Date.now() });
    } else if (params?.id) {
      worldsApi.get(params.id).then(setWorld).catch(() => setLocation("/404"));
      locationsApi.getByWorld(params.id).then(setLocations);
      settlementsApi.getByWorld(params.id).then(setSettlements);
      factionsApi.getByWorld(params.id).then(setFactions);
      technologiesApi.getByWorld(params.id).then(setTechnologies);
      religionsApi.getByWorld(params.id).then(setReligions);
      magicApi.getByWorld(params.id).then(setMagicSystems);
    }
  }, [isNew, params?.id, setLocation]);

  const updateField = (field: keyof World, value: any) => {
    if (world) setWorld({ ...world, [field]: value });
  };

  const handleSave = async () => {
    if (world) { await worldsApi.save(world); setLocation("/"); }
  };

  // ── Location CRUD ──
  const saveLocation = async (loc: Location) => {
    if (!world) return;
    const toSave = { ...loc, world_id: world.id };
    await locationsApi.save(toSave);
    setLocations((prev) => {
      const idx = prev.findIndex((l) => l.id === toSave.id);
      if (idx >= 0) { const next = [...prev]; next[idx] = toSave; return next; }
      return [...prev, toSave];
    });
  };
  const newLocation = () => {
    if (!world) return;
    setEditingLocation({ ...INITIAL_LOCATION, id: generateId(), world_id: world.id, created_at: Date.now(), updated_at: Date.now() });
  };

  // ── Settlement CRUD ──
  const saveSettlement = async (s: Settlement) => {
    if (!world) return;
    const toSave = { ...s, world_id: world.id };
    await settlementsApi.save(toSave);
    setSettlements((prev) => {
      const idx = prev.findIndex((x) => x.id === toSave.id);
      if (idx >= 0) { const next = [...prev]; next[idx] = toSave; return next; }
      return [...prev, toSave];
    });
  };
  // Creates a new settlement pre-assigned to the given locationId
  const newSettlement = (locationId: string) => {
    if (!world) return;
    setEditingSettlement({
      ...INITIAL_SETTLEMENT,
      id: generateId(),
      world_id: world.id,
      location_id: locationId,
      created_at: Date.now(),
      updated_at: Date.now(),
    });
  };

  // ── Faction CRUD ──
  const saveFaction = async (f: Faction) => {
    if (!world) return;
    const toSave = { ...f, world_id: world.id };
    await factionsApi.save(toSave);
    setFactions((prev) => {
      const idx = prev.findIndex((x) => x.id === toSave.id);
      if (idx >= 0) { const next = [...prev]; next[idx] = toSave; return next; }
      return [...prev, toSave];
    });
  };
  const newFaction = () => {
    if (!world) return;
    setEditingFaction({ ...INITIAL_FACTION, id: generateId(), world_id: world.id, created_at: Date.now(), updated_at: Date.now() });
  };

  // ── Technology CRUD ──
  const saveTechnology = async (tech: Technology) => {
    if (!world) return;
    const toSave = { ...tech, world_id: world.id };
    await technologiesApi.save(toSave);
    setTechnologies((prev) => {
      const idx = prev.findIndex((t) => t.id === toSave.id);
      if (idx >= 0) { const next = [...prev]; next[idx] = toSave; return next; }
      return [...prev, toSave];
    });
  };
  const newTechnology = () => {
    if (!world) return;
    setEditingTechnology({ ...INITIAL_TECHNOLOGY, id: generateId(), world_id: world.id, created_at: Date.now(), updated_at: Date.now() });
  };

  // ── Religion CRUD ──
  const saveReligion = async (religion: Religion) => {
    if (!world) return;
    const toSave = { ...religion, world_id: world.id };
    await religionsApi.save(toSave);
    setReligions((prev) => {
      const idx = prev.findIndex((r) => r.id === toSave.id);
      if (idx >= 0) { const next = [...prev]; next[idx] = toSave; return next; }
      return [...prev, toSave];
    });
  };
  const newReligion = () => {
    if (!world) return;
    setEditingReligion({ ...INITIAL_RELIGION, id: generateId(), world_id: world.id, created_at: Date.now(), updated_at: Date.now() });
  };

  // ── Magic CRUD ──
  const saveMagic = async (magic: MagicSystem) => {
    if (!world) return;
    const toSave = { ...magic, world_id: world.id };
    await magicApi.save(toSave);
    setMagicSystems((prev) => {
      const idx = prev.findIndex((m) => m.id === toSave.id);
      if (idx >= 0) { const next = [...prev]; next[idx] = toSave; return next; }
      return [...prev, toSave];
    });
  };
  const newMagic = () => {
    if (!world) return;
    setEditingMagic({ ...INITIAL_MAGIC, id: generateId(), world_id: world.id, created_at: Date.now(), updated_at: Date.now() });
  };

  // ── Delete any sub-object ──
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === "location") {
      await locationsApi.delete(deleteTarget.id);
      setLocations((prev) => prev.filter((l) => l.id !== deleteTarget.id));
      // Orphan settlements that belonged to this location
      setSettlements((prev) => prev.map((s) =>
        s.location_id === deleteTarget.id ? { ...s, location_id: null } : s
      ));
    } else if (deleteTarget.type === "settlement") {
      await settlementsApi.delete(deleteTarget.id);
      setSettlements((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    } else if (deleteTarget.type === "faction") {
      await factionsApi.delete(deleteTarget.id);
      setFactions((prev) => prev.filter((f) => f.id !== deleteTarget.id));
    } else if (deleteTarget.type === "technology") {
      await technologiesApi.delete(deleteTarget.id);
      setTechnologies((prev) => prev.filter((t) => t.id !== deleteTarget.id));
    } else if (deleteTarget.type === "religion") {
      await religionsApi.delete(deleteTarget.id);
      setReligions((prev) => prev.filter((r) => r.id !== deleteTarget.id));
    } else if (deleteTarget.type === "magic") {
      await magicApi.delete(deleteTarget.id);
      setMagicSystems((prev) => prev.filter((m) => m.id !== deleteTarget.id));
    }
    setDeleteTarget(null);
  };

  if (!world) return null;

  // Group settlements by location_id for the Geography tab
  const settlementsByLocation = settlements.reduce<Record<string, Settlement[]>>((acc, s) => {
    const key = s.location_id ?? "__none__";
    if (!acc[key]) acc[key] = [];
    acc[key].push(s);
    return acc;
  }, {});
  const unassignedSettlements = settlementsByLocation["__none__"] ?? [];

  return (
    <div className="min-h-screen pb-20 md:pb-8 max-w-5xl mx-auto bg-paper shadow-2xl md:my-8 md:rounded-lg overflow-hidden border border-leather/10">

      {/* Toolbar */}
      <div className="bg-paper-dark border-b border-leather/20 p-4 sticky top-0 z-50 flex justify-between items-center shadow-sm">
        <button onClick={() => setLocation("/")} className="flex items-center gap-2 text-ink hover:text-leather transition-colors font-heading font-bold cursor-pointer">
          <ArrowLeft className="w-5 h-5" /> Back to Atlas
        </button>
        <div className="flex gap-2">
          {!isNew && (
            <>
              <button onClick={() => setIsDeleteWorldOpen(true)} className="p-2 text-red-ink hover:bg-red-50 rounded-full transition-colors cursor-pointer">
                <Trash2 className="w-5 h-5" />
              </button>
              <AlertDialog open={isDeleteWorldOpen} onOpenChange={setIsDeleteWorldOpen}>
                <AlertDialogContent className="bg-white border-2 border-leather/20 shadow-2xl">
                  <AlertDialogHeader>
                    <div className="flex items-center gap-3 text-red-ink mb-2">
                      <AlertTriangle className="w-8 h-8" />
                      <AlertDialogTitle className="text-2xl font-heading font-bold">Erase This World?</AlertDialogTitle>
                    </div>
                    <AlertDialogDescription className="font-body text-ink text-lg">
                      All locations, settlements, and factions will be permanently lost.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter className="mt-6">
                    <AlertDialogCancel className="font-heading border-leather/20 text-ink hover:bg-leather/5">Keep it</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={async () => { await worldsApi.delete(world.id); setLocation("/"); }}
                      className="font-heading bg-red-ink text-paper hover:bg-red-800 shadow-md"
                    >Erase it</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
          <button onClick={handleSave} className="flex items-center gap-2 bg-leather text-paper px-6 py-2 rounded-md font-heading font-bold hover:bg-leather-light transition-colors shadow-sm cursor-pointer">
            <Save className="w-5 h-5" /> Save World
          </button>
        </div>
      </div>

      {/* World Header */}
      <div className="p-8 pb-4 bg-paper relative">
        <div className="flex-1 space-y-6 w-full">
          <input
            type="text" placeholder="World Name" value={world.name}
            onChange={(e) => updateField("name", e.target.value)}
            className="w-full bg-transparent border-b-2 border-leather/20 text-4xl md:text-5xl font-heading font-bold text-ink placeholder:text-ink/20 focus:border-leather focus:outline-none pb-2 transition-colors"
          />
          <div className="flex flex-wrap gap-4">
            <div className="w-full md:w-auto">
              <label className="block text-xs font-bold text-leather uppercase tracking-widest mb-1">Scale</label>
              <select
                value={world.scale} onChange={(e) => updateField("scale", e.target.value as Scale)}
                className="w-full md:w-48 bg-paper-dark border border-leather/20 rounded px-3 py-2 font-heading text-ink focus:border-leather focus:outline-none cursor-pointer"
              >
                {SCALES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs font-bold text-leather uppercase tracking-widest mb-1">Genre Tags</label>
              <TagInput tags={world.genre_tags} onChange={(t) => updateField("genre_tags", t)} placeholder="Fantasy, Sci-Fi..." />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-leather uppercase tracking-widest mb-1">Tone Tags</label>
            <TagInput tags={world.tone_tags} onChange={(t) => updateField("tone_tags", t)} placeholder="Dark, Epic..." />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-4 md:px-8 mt-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full flex justify-start gap-1 bg-transparent border-b border-leather/20 p-0 pb-[1px] h-auto rounded-none overflow-x-auto">
            {[
              { label: "Overview",   value: "overview",   icon: Globe },
              { label: "Geography",  value: "geography",  icon: Map },
              { label: "People",     value: "people",     icon: Users },
              { label: "Technology", value: "technology", icon: Cpu },
              { label: "Religion",   value: "religion",   icon: Star },
              { label: "Magic",      value: "magic",      icon: Wand2 },
              { label: "Maps",       value: "maps",       icon: Camera },
            ].map(({ label, value, icon: Icon }) => (
              <TabsTrigger
                key={value} value={value}
                className={cn(
                  "px-6 py-3 rounded-t-lg font-heading font-bold text-lg border-t border-x border-transparent relative top-[1px] data-[state=active]:bg-paper data-[state=active]:border-leather/20 data-[state=active]:border-b-paper data-[state=active]:text-leather text-ink/50 hover:text-ink transition-all cursor-pointer whitespace-nowrap flex items-center gap-2",
                  activeTab === value ? "z-10 shadow-sm" : "hover:bg-paper-dark/50"
                )}
              >
                <Icon className="w-4 h-4" /> {label}
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="bg-paper min-h-[500px] p-6 pt-8 space-y-8">

            {/* ── Overview ── */}
            <TabsContent value="overview" className="space-y-6 mt-0 animate-in fade-in duration-500">
              <ExpandingTextarea
                label="World Summary"
                placeholder="A one-paragraph overview of your world..."
                value={world.summary}
                onChange={(e) => updateField("summary", e.target.value)}
                className="min-h-[150px]"
              />
            </TabsContent>

            {/* ── Geography ── */}
            <TabsContent value="geography" className="space-y-6 mt-0 animate-in fade-in duration-500">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-heading font-bold text-leather flex items-center gap-2">
                  <Map className="w-6 h-6" /> Locations & Regions
                </h3>
                <button
                  onClick={newLocation}
                  className="flex items-center gap-1 px-4 py-2 bg-leather text-paper font-heading font-bold rounded-md hover:bg-leather-light transition-colors text-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Location
                </button>
              </div>

              {locations.length === 0 ? (
                <p className="text-center py-10 text-ink/40 font-body italic">No locations charted yet...</p>
              ) : (
                <div className="space-y-4">
                  {locations.map((loc) => (
                    <LocationCard
                      key={loc.id}
                      location={loc}
                      settlements={settlementsByLocation[loc.id] ?? []}
                      onEditLocation={setEditingLocation}
                      onDeleteLocation={(l) => setDeleteTarget({ type: "location", id: l.id, name: l.name })}
                      onEditSettlement={setEditingSettlement}
                      onDeleteSettlement={(s) => setDeleteTarget({ type: "settlement", id: s.id, name: s.name })}
                      onAddSettlement={newSettlement}
                    />
                  ))}
                </div>
              )}

              {/* Unassigned settlements (edge case — shouldn't normally appear) */}
              {unassignedSettlements.length > 0 && (
                <div>
                  <h4 className="text-sm font-heading font-bold text-ink/40 uppercase tracking-wider mb-2">Unassigned Settlements</h4>
                  <div className="space-y-1.5">
                    {unassignedSettlements.map((s) => (
                      <SettlementCard
                        key={s.id}
                        settlement={s}
                        onEdit={setEditingSettlement}
                        onDelete={(s) => setDeleteTarget({ type: "settlement", id: s.id, name: s.name })}
                      />
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            {/* ── People ── */}
            <TabsContent value="people" className="space-y-8 mt-0 animate-in fade-in duration-500">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-heading font-bold text-leather flex items-center gap-2">
                  <Users className="w-6 h-6" /> Factions & Peoples
                </h3>
                <button
                  onClick={newFaction}
                  className="flex items-center gap-1 px-4 py-2 bg-leather text-paper font-heading font-bold rounded-md hover:bg-leather-light transition-colors text-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Faction
                </button>
              </div>
              {factions.length === 0 ? (
                <p className="text-center py-10 text-ink/40 font-body italic">No factions or peoples recorded yet...</p>
              ) : (
                <div className="space-y-4">
                  {factions.map((f) => (
                    <div
                      key={f.id}
                      onClick={() => setEditingFaction(f)}
                      className="paper-card p-5 rounded-lg border border-leather/10 hover:border-leather/30 transition-colors cursor-pointer group"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-xs font-heading text-leather/60 uppercase">{f.class_status || "Unknown Class"}</span>
                          <h4 className="text-xl font-heading font-bold text-ink group-hover:text-leather transition-colors">{f.name || "Unnamed Faction"}</h4>
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); setDeleteTarget({ type: "faction", id: f.id, name: f.name }); }}
                          className="p-1 text-red-ink/40 hover:text-red-ink transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {f.disposition_tags.slice(0, 4).map((t) => (
                          <span key={t} className="text-xs bg-leather/10 text-leather px-1.5 py-0.5 rounded font-heading">{t}</span>
                        ))}
                        {f.skills_trades.slice(0, 3).map((t) => (
                          <span key={t} className="text-xs bg-ink/5 text-ink/60 px-1.5 py-0.5 rounded font-heading">{t}</span>
                        ))}
                      </div>
                      {f.fashion_description && (
                        <p className="text-sm text-ink/60 mt-2 line-clamp-2 font-body">{f.fashion_description}</p>
                      )}
                      {f.fashion_images.length > 0 && (
                        <div className="flex gap-2 mt-3">
                          {f.fashion_images.slice(0, 4).map((url, i) => (
                            <img key={i} src={url} alt="" className="w-12 h-12 object-cover rounded border border-leather/20" />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* ── Technology ── */}
            <TabsContent value="technology" className="space-y-6 mt-0 animate-in fade-in duration-500">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-heading font-bold text-leather flex items-center gap-2">
                  <Cpu className="w-6 h-6" /> Technologies
                </h3>
                <button
                  onClick={newTechnology}
                  className="flex items-center gap-1 px-4 py-2 bg-leather text-paper font-heading font-bold rounded-md hover:bg-leather-light transition-colors text-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Technology
                </button>
              </div>
              {technologies.length === 0 ? (
                <p className="text-center py-10 text-ink/40 font-body italic">No technologies documented yet...</p>
              ) : (
                <div className="space-y-4">
                  {technologies.map((tech) => (
                    <div
                      key={tech.id}
                      onClick={() => setEditingTechnology(tech)}
                      className="paper-card p-5 rounded-lg border border-leather/10 hover:border-leather/30 transition-colors cursor-pointer group"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-xl font-heading font-bold text-ink group-hover:text-leather transition-colors">{tech.name || "Unnamed Technology"}</h4>
                            {tech.availability && (
                              <span className="text-xs bg-leather/10 text-leather px-2 py-0.5 rounded-full font-heading">{tech.availability}</span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {tech.era_tags.slice(0, 4).map((t) => (
                              <span key={t} className="text-xs bg-ink/5 text-ink/60 px-1.5 py-0.5 rounded font-heading">{t}</span>
                            ))}
                          </div>
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); setDeleteTarget({ type: "technology", id: tech.id, name: tech.name }); }}
                          className="p-1 text-red-ink/40 hover:text-red-ink transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      {tech.description && (
                        <p className="text-sm text-ink/60 mt-2 line-clamp-2 font-body">{tech.description}</p>
                      )}
                      {tech.image_uris.length > 0 && (
                        <div className="flex gap-2 mt-3">
                          {tech.image_uris.slice(0, 4).map((url, i) => (
                            <img key={i} src={url} alt="" className="w-12 h-12 object-cover rounded border border-leather/20" />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* ── Religion ── */}
            <TabsContent value="religion" className="space-y-6 mt-0 animate-in fade-in duration-500">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-heading font-bold text-leather flex items-center gap-2">
                  <Star className="w-6 h-6" /> Religions & Belief Systems
                </h3>
                <button
                  onClick={newReligion}
                  className="flex items-center gap-1 px-4 py-2 bg-leather text-paper font-heading font-bold rounded-md hover:bg-leather-light transition-colors text-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Religion
                </button>
              </div>
              {religions.length === 0 ? (
                <p className="text-center py-10 text-ink/40 font-body italic">No religions or beliefs recorded yet...</p>
              ) : (
                <div className="space-y-4">
                  {religions.map((rel) => (
                    <div
                      key={rel.id}
                      onClick={() => setEditingReligion(rel)}
                      className="paper-card p-5 rounded-lg border border-leather/10 hover:border-leather/30 transition-colors cursor-pointer group"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-xs font-heading text-leather/60 uppercase">{rel.type || "Unknown Type"}</span>
                          <h4 className="text-xl font-heading font-bold text-ink group-hover:text-leather transition-colors">{rel.name || "Unnamed Religion"}</h4>
                          {rel.deity_focus && (
                            <p className="text-sm text-ink/50 font-body mt-0.5 italic">{rel.deity_focus}</p>
                          )}
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); setDeleteTarget({ type: "religion", id: rel.id, name: rel.name }); }}
                          className="p-1 text-red-ink/40 hover:text-red-ink transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      {rel.adherent_tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {rel.adherent_tags.slice(0, 4).map((t) => (
                            <span key={t} className="text-xs bg-leather/10 text-leather px-1.5 py-0.5 rounded font-heading">{t}</span>
                          ))}
                        </div>
                      )}
                      {rel.description && (
                        <p className="text-sm text-ink/60 mt-2 line-clamp-2 font-body">{rel.description}</p>
                      )}
                      {rel.image_uris.length > 0 && (
                        <div className="flex gap-2 mt-3">
                          {rel.image_uris.slice(0, 4).map((url, i) => (
                            <img key={i} src={url} alt="" className="w-12 h-12 object-cover rounded border border-leather/20" />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* ── Magic ── */}
            <TabsContent value="magic" className="space-y-6 mt-0 animate-in fade-in duration-500">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-heading font-bold text-leather flex items-center gap-2">
                  <Wand2 className="w-6 h-6" /> Magic Systems
                </h3>
                <button
                  onClick={newMagic}
                  className="flex items-center gap-1 px-4 py-2 bg-leather text-paper font-heading font-bold rounded-md hover:bg-leather-light transition-colors text-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Magic System
                </button>
              </div>
              {magicSystems.length === 0 ? (
                <p className="text-center py-10 text-ink/40 font-body italic">No magic systems defined yet...</p>
              ) : (
                <div className="space-y-4">
                  {magicSystems.map((m) => (
                    <div
                      key={m.id}
                      onClick={() => setEditingMagic(m)}
                      className="paper-card p-5 rounded-lg border border-leather/10 hover:border-leather/30 transition-colors cursor-pointer group"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-xl font-heading font-bold text-ink group-hover:text-leather transition-colors">{m.name || "Unnamed System"}</h4>
                            {m.availability && (
                              <span className="text-xs bg-leather/10 text-leather px-2 py-0.5 rounded-full font-heading">{m.availability}</span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {m.source_tags.slice(0, 4).map((t) => (
                              <span key={t} className="text-xs bg-ink/5 text-ink/60 px-1.5 py-0.5 rounded font-heading">{t}</span>
                            ))}
                          </div>
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); setDeleteTarget({ type: "magic", id: m.id, name: m.name }); }}
                          className="p-1 text-red-ink/40 hover:text-red-ink transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      {m.description && (
                        <p className="text-sm text-ink/60 mt-2 line-clamp-2 font-body">{m.description}</p>
                      )}
                      {m.limitations && (
                        <p className="text-xs text-red-ink/60 mt-1 line-clamp-1 font-body italic">Limitations: {m.limitations}</p>
                      )}
                      {m.image_uris.length > 0 && (
                        <div className="flex gap-2 mt-3">
                          {m.image_uris.slice(0, 4).map((url, i) => (
                            <img key={i} src={url} alt="" className="w-12 h-12 object-cover rounded border border-leather/20" />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* ── Maps ── */}
            <TabsContent value="maps" className="space-y-4 mt-0 animate-in fade-in duration-500">
              <div>
                <h3 className="text-2xl font-heading font-bold text-leather flex items-center gap-2">
                  <Camera className="w-6 h-6" /> World Maps
                </h3>
                <p className="text-sm text-ink/50 font-body mt-1">
                  Upload maps, concept art, and reference images. Click any image to view full-screen.
                </p>
              </div>
              <MapGallery
                images={world.map_images}
                onImagesChange={(imgs) => updateField("map_images", imgs)}
              />
            </TabsContent>

          </div>
        </Tabs>
      </div>

      {/* ── Edit Dialogs ── */}
      {editingLocation && (
        <SubObjectDialog
          open={!!editingLocation}
          onOpenChange={(o) => !o && setEditingLocation(null)}
          title={editingLocation.name || "New Location"}
          item={editingLocation}
          fields={locationFields}
          onSave={saveLocation}
        />
      )}
      {editingSettlement && (
        <SubObjectDialog
          open={!!editingSettlement}
          onOpenChange={(o) => !o && setEditingSettlement(null)}
          title={editingSettlement.name || "New Settlement"}
          item={editingSettlement}
          fields={settlementFields}
          onSave={saveSettlement}
        />
      )}
      {editingFaction && (
        <SubObjectDialog
          open={!!editingFaction}
          onOpenChange={(o) => !o && setEditingFaction(null)}
          title={editingFaction.name || "New Faction"}
          item={editingFaction}
          fields={factionFields}
          onSave={saveFaction}
        />
      )}
      {editingTechnology && (
        <SubObjectDialog
          open={!!editingTechnology}
          onOpenChange={(o) => !o && setEditingTechnology(null)}
          title={editingTechnology.name || "New Technology"}
          item={editingTechnology}
          fields={technologyFields}
          onSave={saveTechnology}
        />
      )}
      {editingReligion && (
        <SubObjectDialog
          open={!!editingReligion}
          onOpenChange={(o) => !o && setEditingReligion(null)}
          title={editingReligion.name || "New Religion"}
          item={editingReligion}
          fields={religionFields}
          onSave={saveReligion}
        />
      )}
      {editingMagic && (
        <SubObjectDialog
          open={!!editingMagic}
          onOpenChange={(o) => !o && setEditingMagic(null)}
          title={editingMagic.name || "New Magic System"}
          item={editingMagic}
          fields={magicFields}
          onSave={saveMagic}
        />
      )}

      {/* ── Delete Confirmation ── */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent className="bg-white border-2 border-leather/20 shadow-2xl">
          <AlertDialogHeader>
            <div className="flex items-center gap-3 text-red-ink mb-2">
              <AlertTriangle className="w-8 h-8" />
              <AlertDialogTitle className="text-2xl font-heading font-bold">
                Delete {deleteTarget?.name || "this entry"}?
              </AlertDialogTitle>
            </div>
            <AlertDialogDescription className="font-body text-ink text-lg">
              This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-6">
            <AlertDialogCancel className="font-heading border-leather/20 text-ink hover:bg-leather/5">Keep it</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="font-heading bg-red-ink text-paper hover:bg-red-800 shadow-md">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
