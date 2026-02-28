type Program = {
  programId: number;
  title: string;
  start: number;
  end: number;
};

type EPGData = Record<string, Program[]>;

// --- Seeded PRNG (mulberry32) for deterministic generation ---

function mulberry32(seed: number): () => number {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// --- Configuration ---

const CHANNEL_COUNT = 1000;

const PROGRAM_TITLES = [
  "Journal télévisé",
  "Météo",
  "Télématin",
  "C dans l'air",
  "28 Minutes",
  "Flash Info",
  "Le Grand Échiquier",
  "Tout le monde veut prendre sa place",
  "N'oubliez pas les paroles",
  "Les 12 Coups de Midi",
  "Danse avec les stars",
  "The Voice",
  "Koh-Lanta",
  "Fort Boyard",
  "Plus Belle La Vie",
  "Demain Nous Appartient",
  "Ici Tout Commence",
  "Section de recherches",
  "Candice Renoir",
  "Profilage",
  "Alice Nevers",
  "Commissaire Magellan",
  "Meurtres à...",
  "Capitaine Marleau",
  "Capital",
  "Zone Interdite",
  "Thalassa",
  "Ushuaïa Nature",
  "Des racines et des ailes",
  "Échappées Belles",
  "Secrets d'Histoire",
  "La Grande Librairie",
  "Quotidien",
  "Touche pas à mon poste",
  "Les Schtroumpfs",
  "Miraculous",
  "Trotro",
  "Peppa Pig",
  "Ninjago",
  "Dragon Ball Super",
  "Les Mystères de l'Ouest",
  "Inspecteur Derrick",
  "Columbo",
  "Navarro",
  "Julie Lescaut",
  "Rex",
  "Football: Ligue 1",
  "Rugby: Top 14",
  "Tennis: Open",
  "Magazine Sportif",
  "Cyclisme: Tour de France",
  "Infopublicité",
  "Programmes de nuit",
  "Cinéma de l'après-midi",
  "Téléfilm du dimanche",
  "Film de la soirée",
  "Les Experts",
  "NCIS",
  "Grey's Anatomy",
  "Good Doctor",
  "La Casa de Papel",
  "Top Chef",
  "Masterchef",
  "Un dîner presque parfait",
  "Recherche appartement ou maison",
  "Maison à vendre",
  "Chasseurs d'appart'",
  "L'Amour est dans le pré",
  "Les Marseillais",
  "C'est pas sorcier",
  "Il était une fois... la Vie",
  "Questions pour un champion",
  "Motus",
  "Slam",
  "Le Juste Prix",
  "La Roue de la Fortune",
  "Money Drop",
];

const DURATIONS_MINUTES = [
  10, 20, 25, 30, 30, 30, 30, 40, 45, 45, 60, 60, 60, 60, 90, 90, 120,
];

// --- Schedule generation ---

function getMidnight(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

const REFERENCE_TIME = Date.now();
const RANGE_START = getMidnight(REFERENCE_TIME) - 2 * 24 * 3_600_000;
const RANGE_END = getMidnight(REFERENCE_TIME) + 3 * 24 * 3_600_000;

const scheduleCache = new Map<number, Program[]>();

function generateChannelSchedule(channel: number): Program[] {
  const rng = mulberry32(channel * 7919 + 5381);
  const programs: Program[] = [];
  let time = RANGE_START;
  let id = channel * 1_000_000;

  while (time < RANGE_END) {
    const durMinutes =
      DURATIONS_MINUTES[Math.floor(rng() * DURATIONS_MINUTES.length)];
    const durMs = durMinutes * 60_000;
    const title = PROGRAM_TITLES[Math.floor(rng() * PROGRAM_TITLES.length)];

    programs.push({
      programId: id++,
      title,
      start: time,
      end: Math.min(time + durMs, RANGE_END),
    });

    time += durMs;
  }

  return programs;
}

function getSchedule(channel: number): Program[] {
  let schedule = scheduleCache.get(channel);
  if (!schedule) {
    schedule = generateChannelSchedule(channel);
    scheduleCache.set(channel, schedule);
  }
  return schedule;
}

// --- Public API ---

export async function fetchEpg(timestamp: number): Promise<EPGData> {
  const ONE_HOUR = 3_600_000;

  if (timestamp % ONE_HOUR !== 0) {
    throw new Error(
      "Le timestamp doit être aligné à l'heure (ex: 12:00:00.000, pas 12:01:02.005)",
    );
  }

  if (timestamp < RANGE_START || timestamp >= RANGE_END) {
    throw new Error("Timestamp hors de la plage disponible (±2 jours)");
  }

  await new Promise((resolve) =>
    setTimeout(resolve, 100 + Math.random() * 200),
  );

  const windowStart = timestamp;
  const windowEnd = timestamp + ONE_HOUR;
  const result: EPGData = {};

  for (let ch = 1; ch <= CHANNEL_COUNT; ch++) {
    const schedule = getSchedule(ch);
    result[String(ch)] = schedule.filter(
      (p) => p.start < windowEnd && p.end > windowStart,
    );
  }

  return result;
}
