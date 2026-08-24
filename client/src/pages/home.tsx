import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Globe, Plus, Search, Tag, Trash2, Bookmark, AlertTriangle, Edit2 } from "lucide-react";
import { worldsApi } from "@/lib/api";
import { generateId } from "@/lib/utils";
import { World, INITIAL_WORLD } from "@/lib/types";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function Home() {
  const [worlds, setWorlds] = useState<World[]>([]);
  const [search, setSearch] = useState("");
  const [subtitle, setSubtitle] = useState('"An atlas of infinite possibility."');
  const [editingSubtitle, setEditingSubtitle] = useState(false);
  const [tempSubtitle, setTempSubtitle] = useState(subtitle);
  const [, setLocation] = useLocation();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    worldsApi.getAll().then((data) => {
      setWorlds(data);
      setLoading(false);
    });
    const savedSubtitle = localStorage.getItem("worldBuilderSubtitle");
    if (savedSubtitle) {
      setSubtitle(savedSubtitle);
      setTempSubtitle(savedSubtitle);
    }
  }, []);

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDeleteId(id);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (deleteId) {
      await worldsApi.delete(deleteId);
      setWorlds(worlds.filter((w) => w.id !== deleteId));
      setIsDeleteDialogOpen(false);
      setDeleteId(null);
    }
  };

  const handleNewWorld = async () => {
    const newWorld: World = {
      ...INITIAL_WORLD,
      id: generateId(),
      created_at: Date.now(),
      updated_at: Date.now(),
    };
    await worldsApi.save(newWorld);
    setLocation(`/world/${newWorld.id}`);
  };

  const saveSubtitle = () => {
    localStorage.setItem("worldBuilderSubtitle", tempSubtitle);
    setSubtitle(tempSubtitle);
    setEditingSubtitle(false);
  };

  const filteredWorlds = worlds.filter((world) => {
    const searchLower = search.toLowerCase();
    const matchesName = world.name?.toLowerCase().includes(searchLower);
    const matchesTag = world.genre_tags?.some((t: string) => t.toLowerCase().includes(searchLower));
    const matchesScale = world.scale?.toLowerCase().includes(searchLower);
    return matchesName || matchesTag || matchesScale;
  });

  return (
    <div className="min-h-screen leather-cover p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8 bg-black/10 p-6 md:p-10 rounded-3xl shadow-2xl border-x-4 border-black/20">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b-2 border-paper/10 pb-6">
          <div>
            <h1
              className="text-4xl md:text-5xl font-heading font-bold embossed-text mb-2 text-white"
              style={{ color: "white" }}
            >
              World Builder
            </h1>
            {editingSubtitle ? (
              <div className="flex gap-2 items-center">
                <input
                  type="text"
                  value={tempSubtitle}
                  onChange={(e) => setTempSubtitle(e.target.value.slice(0, 50))}
                  maxLength={50}
                  className="font-body text-white italic text-lg bg-white/20 border border-white/40 rounded px-3 py-1 focus:outline-none focus:border-white"
                  autoFocus
                />
                <button onClick={saveSubtitle} className="text-white/70 hover:text-white transition-colors">
                  &#10003;
                </button>
                <button
                  onClick={() => { setTempSubtitle(subtitle); setEditingSubtitle(false); }}
                  className="text-white/70 hover:text-white transition-colors"
                >
                  &#10005;
                </button>
              </div>
            ) : (
              <div className="flex gap-2 items-center group cursor-pointer">
                <p className="font-body text-white/60 italic text-lg">{subtitle}</p>
                <button
                  onClick={() => setEditingSubtitle(true)}
                  className="text-white/40 hover:text-white/70 transition-colors"
                  title="Edit subtitle"
                >
                  <Edit2 className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

          <button
            onClick={handleNewWorld}
            className="group flex items-center gap-2 embossed-button px-6 py-3 rounded-lg font-heading font-bold text-xl text-white hover:brightness-110 transition-all cursor-pointer"
          >
            <Plus className="w-6 h-6 opacity-50" />
            New World
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/70 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by Name, Tag, or Scale..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/20 border-2 border-white/30 rounded-xl py-4 pl-12 pr-4 text-xl font-heading text-white placeholder:text-white/50 focus:border-white focus:ring-0 transition-all shadow-lg"
          />
        </div>

        {/* Grid */}
        {loading ? (
          <div className="text-center py-20">
            <Globe className="w-12 h-12 mx-auto text-white/40 animate-spin" />
          </div>
        ) : filteredWorlds.length === 0 ? (
          <div className="text-center py-20 opacity-30 space-y-4">
            <Globe className="w-16 h-16 mx-auto text-white" />
            <h2 className="text-2xl font-heading text-white">No worlds discovered</h2>
            <p className="font-body text-white/80">Begin charting your first world above.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWorlds.map((world) => (
              <Link key={world.id} href={`/world/${world.id}`}>
                <div className="group relative notecard p-6 rounded-lg cursor-pointer hover:border-leather/30 transition-all hover:-translate-y-1 shadow-xl flex flex-col h-full overflow-hidden">
                  {/* Decorative bookmark */}
                  <div className="absolute top-0 right-4 w-8 h-12 bg-leather/10 rounded-b-lg group-hover:bg-leather/20 transition-colors flex items-end justify-center pb-2">
                    <Bookmark className="w-4 h-4 text-leather opacity-50" />
                  </div>

                  <div className="mb-4">
                    <span className="inline-block px-2 py-1 bg-leather/5 text-leather text-xs font-bold uppercase tracking-wider rounded font-heading mb-2">
                      {world.scale}
                    </span>
                    <h2 className="text-3xl font-heading font-bold text-ink group-hover:text-leather transition-colors line-clamp-1">
                      {world.name || "Unnamed World"}
                    </h2>
                  </div>

                  <div className="flex-1 space-y-4 font-body text-sm text-ink/80 relative">
                    <div className="absolute inset-0 notebook-lines opacity-30 pointer-events-none" />
                    <p className="line-clamp-3 relative z-10 leading-[1.75rem]">
                      {world.summary || "No description provided yet..."}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-dashed border-leather/20 flex justify-between items-center">
                    <div className="flex flex-wrap gap-2">
                      {world.genre_tags?.slice(0, 3).map((tag: string) => (
                        <span key={tag} className="flex items-center gap-1 text-xs text-ink/60 font-body italic">
                          <Tag className="w-3 h-3" /> {tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => handleDelete(e, world.id)}
                        className="p-2 text-red-ink/50 hover:text-red-ink hover:bg-red-50 rounded-full transition-colors cursor-pointer"
                        title="Delete world"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <span className="text-xs text-ink/40 font-heading">
                        {formatDistanceToNow(world.updated_at, { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="bg-white border-2 border-leather/20 shadow-2xl">
          <AlertDialogHeader>
            <div className="flex items-center gap-3 text-red-ink mb-2">
              <AlertTriangle className="w-8 h-8" />
              <AlertDialogTitle className="text-2xl font-heading font-bold">
                Erase This World?
              </AlertDialogTitle>
            </div>
            <AlertDialogDescription className="font-body text-ink text-lg">
              Are you sure you want to delete this world? All locations, settlements, and factions within it will be permanently lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-6">
            <AlertDialogCancel className="font-heading border-leather/20 text-ink hover:bg-leather/5">
              Keep it
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="font-heading bg-red-ink text-paper hover:bg-red-800 shadow-md"
            >
              Erase it
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
