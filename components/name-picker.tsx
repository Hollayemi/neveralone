/* eslint-disable react-hooks/set-state-in-effect */
"use client";
import { RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

const first = [
  "quiet", "gentle", "steady", "morning", "still", "bright", "humble", "patient", "open", "kind",
  "soft", "warm", "calm", "clear", "slow", "deep", "wide", "tall", "small", "fair",
  "true", "wise", "bold", "free", "wild", "sweet", "pale", "cool", "fresh", "old",
  "young", "early", "late", "sunny", "misty", "cloudy", "windy", "snowy", "rainy", "golden",
  "silver", "amber", "copper", "rustic", "velvet", "silent", "hollow", "narrow", "distant", "near",
  "lonely", "lively", "merry", "solemn", "tender", "sturdy", "humble", "noble", "simple", "plain",
  "bright", "dim", "shady", "leafy", "mossy", "stony", "sandy", "grassy", "woody", "earthy",
  "salty", "breezy", "smoky", "dusty", "foggy", "hazy", "crisp", "mild", "raw", "sheer",
  "vast", "tiny", "great", "little", "long", "short", "high", "low", "inner", "outer",
  "upper", "lower", "forward", "backward", "eastern", "western", "northern", "southern", "central", "local"
];

const second = [
  "river", "cedar", "harbour", "meadow", "lantern", "olive", "path", "shore", "garden", "dawn",
  "brook", "stream", "creek", "pond", "lake", "bay", "cove", "inlet", "marsh", "fen",
  "glade", "grove", "thicket", "hedge", "orchard", "vineyard", "field", "pasture", "prairie", "heath",
  "hill", "ridge", "crest", "slope", "vale", "hollow", "glen", "ravine", "cliff", "bluff",
  "peak", "summit", "crag", "stone", "boulder", "pebble", "sand", "dune", "soil", "clay",
  "root", "branch", "bough", "trunk", "leaf", "bloom", "blossom", "petal", "seed", "sprout",
  "fern", "moss", "reed", "sedge", "rush", "willow", "birch", "aspen", "alder", "maple",
  "oak", "pine", "spruce", "fir", "larch", "yew", "ash", "elm", "linden", "hazel",
  "hawthorn", "juniper", "laurel", "myrtle", "ivy", "bramble", "briar", "thistle", "clover", "sorrel",
  "wind", "breeze", "gust", "cloud", "mist", "fog", "dew", "rain", "snow", "frost",
  "hail", "sleet", "storm", "thunder", "lightning", "rainbow", "sun", "moon", "star", "comet",
  "sky", "horizon", "dawn", "dusk", "twilight", "midnight", "noon", "eve", "morn", "day",
  "night", "season", "spring", "summer", "autumn", "winter", "harvest", "seedtime", "solstice", "equinox",
  "hearth", "chimney", "roof", "eave", "porch", "gate", "fence", "wall", "bridge", "ford",
  "well", "spring", "fountain", "cistern", "mill", "barn", "shed", "cottage", "cabin", "lodge",
  "tower", "spire", "steeple", "arch", "pillar", "post", "beam", "rafter", "plank", "board",
  "brick", "tile", "slate", "thatch", "shingle", "lattice", "trellis", "arbor", "pergola", "veranda",
  "window", "door", "stair", "step", "landing", "hall", "room", "nook", "corner", "alcove",
  "hearth", "kitchen", "pantry", "cellar", "attic", "loft", "study", "library", "parlor", "den"
];

const pick = (n: number) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const suggest = () =>
  `${first[pick(first.length)]}-${second[pick(second.length)]}`;

const makeIdeas = (count = 3): string[] => {
  const out: string[] = [];
  while (out.length < count) {
    const idea = suggest();
    if (!out.includes(idea)) out.push(idea);
  }
  return out;
};

export function NamePicker() {
  const [ideas, setIdeas] = useState<string[]>([]);
  const [name, setName] = useState("");

  // Generate suggestions only after mount (client-side) to avoid
  // hydration mismatches and to keep the initial render deterministic.
  useEffect(() => {
    setIdeas(makeIdeas(3));
  }, []);

  const more = useCallback(() => {
    setIdeas((prev) => {
      const next = makeIdeas(3);
      // Avoid repeating the currently shown ideas when possible.
      return next.some((idea) => prev.includes(idea))
        ? Array.from(new Set([...prev, ...next])).slice(-3)
        : next;
    });
  }, []);

  return (
    <div className="space-y-2 text-xs text-muted">
      <label className="block">Choose a sign-in name
        <input name="loginName" required minLength={4} maxLength={24} value={name} onChange={(e) => setName(e.target.value.toLowerCase())}
          autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="Pick one below or write your own"
          className="well mt-2 w-full rounded-xl px-4 py-2.5 text-sm text-text outline-none focus:border-primary/50" />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        {ideas.map((idea, i) => (
          <button type="button" key={i} aria-pressed={name === idea} onClick={() => setName(idea)} className={`btn ${name === idea ? "raised text-primary" : "well"}`}>{idea}</button>
        ))}
        <button type="button" onClick={more} aria-label="More suggestions" className="p-2 hover:text-text"><RefreshCw size={14} /></button>
      </div>
      <p>Only you see this. Do not use your real name, email or phone number.</p>
    </div>
  );
}