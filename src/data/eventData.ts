export interface MediaAsset {
  src: string;
  fallback?: string;
  alt: string;
}

const driveImg = (id: string, width = 1200) =>
  `https://lh3.googleusercontent.com/d/${id}=w${width}`;

export const EVENT_INFO = {
  brand: 'RN',
  title: 'RN OFF DUTY',
  subtitle: 'Sun, river & good company',
  edition: 'NOVO AIRÃO 2026',
  tagline: 'Um tempo para celebrar juntos.',
  dateLabel: 'Sábado, 19/12/2026',
  dateRange: '19 — 20 de dezembro de 2026',
  departureLabel: 'Saída às 09h00 em ponto, do escritório',
  departureShort: '09h00 em ponto',
  returnLabel: 'Domingo, 20/12 às 16h00',
  venue: 'Açaí Eco Lodge',
  venueHouse: 'Casa Tucumã',
  venueAddress: 'R. Sérvulo Nascimento, 105 — Novo Airão/AM, 69730-000',
  venueRouteHint: 'Acesso via AM-070 • aprox. 2h30 saindo de Manaus',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=A%C3%A7a%C3%AD+Eco+Lodge,+R.+S%C3%A9rvulo+Nascimento,+105,+Novo+Air%C3%A3o+-+AM,+69730-000',
  mapsDirectionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=-2.6253416,-60.9458928',
  mapsEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3986.353345862366!2d-60.9458928!3d-2.6253416!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x921b0120492e727f%3A0x98c8cd5583f70ca0!2zQcOnYcOtIEVjbyBMb2RnZSB8IFBvdXNhZGEgTm92byBBaXLDo28!5e0!3m2!1spt-BR!2sbr!4v1708620000000!5m2!1spt-BR!2sbr',
  city: 'Novo Airão/AM',
  // Horário oficial do Amazonas (UTC-4)
  departureISO: '2026-12-19T09:00:00-04:00',
  returnISO: '2026-12-20T16:00:00-04:00',
  retroUnlockISO: '2026-12-18T14:00:00-04:00',
  studio: 'RN Arquitetura',
} as const;

export const MEDIA = {
  heroVideo: './media/acai-eco-lodge.mp4',
  heroPoster: './media/acai-eco-lodge-poster.jpg',
  story03Video: './media/stories/story-03.mp4',
  story03Poster: './media/stories/story-03-poster.jpg',
  logoBurgundy: './media/brand/logo-full-burgundy.png',
  logoOffwhite: './media/brand/logo-full-offwhite.png',
  logoNavy: './media/brand/logo-full-navy.png',
  charada: {
    src: './media/charada.png',
    fallback: driveImg('1rx8XpD_GqS7VzJWfiC6G6bJkgpYOUPa6'),
    alt: 'Pista visual misteriosa do que espera por vocês em Novo Airão',
  },

  story01: {
    src: './media/stories/story-01.jpg',
    fallback: driveImg('1vOYIGAH28iuMIYsN2i1H_rTqN_U6_xv7'),
    alt: 'Equipe RN Arquitetura reunida em selfie na sala antes da mudança',
  },
  story02: [
    {
      src: './media/stories/story-02-1.jpg',
      fallback: driveImg('11rJYx490jmfA910dv-sIs5oP362Io49w'),
      alt: 'Porta terracota com monograma RN durante a obra do novo escritório',
      caption: 'A porta RN',
    },
    {
      src: './media/stories/story-02-2.jpg',
      fallback: driveImg('1xHStUpJbZa8MweBgxyceGsVfQcyu986n'),
      alt: 'Divisórias de drywall em construção no novo escritório',
      caption: 'Primeiras paredes',
    },
    {
      src: './media/stories/story-02-3.jpg',
      fallback: driveImg('1AAWR_1e4NEbLfKJQxvUrfq4-w-WJAoAz'),
      alt: 'Instalação do painel ripado e marcenaria durante a obra',
      caption: 'Marcenaria & copa',
    },
    {
      src: './media/stories/story-02-4.jpg',
      fallback: driveImg('1uObNvGHMAuZM-NFfE-kNNnBYxF8yE2Jp'),
      alt: 'Pedra de mármore verde aguardando instalação na obra',
      caption: 'Mármore verde',
    },
    {
      src: './media/stories/story-02-5.jpg',
      fallback: driveImg('1hepscBnORL3SLHL67YH-QO8xsyZlcjAt'),
      alt: 'Mesa orgânica de reunião instalada em meio à obra',
      caption: 'Sala de reunião',
    },
    {
      src: './media/stories/story-02-6.jpg',
      fallback: driveImg('1Rj3woZqY3c1FuF3S8FsY8ANlkbtR-txZ'),
      alt: 'Corredor e vãos em fase de gesso e acabamento',
      caption: 'Em andamento',
    },
    {
      src: './media/stories/story-02-7.jpg',
      fallback: driveImg('1ZZUj1CkqeKzy--M8Y2cFy1t-E97TEnmh'),
      alt: 'Painel de madeira amadeirado e caixas na reta final da obra',
      caption: 'Painel em madeira',
    },
  ],
  story04: {
    src: './media/stories/story-04.jpg',
    fallback: driveImg('16Q-fe7VNMewLYpoMHf2Gj_dZERy_l5-D'),
    alt: 'Equipe recriando a foto icônica em frente ao painel ripado',
  },
  story05: {
    src: './media/stories/story-05.jpg',
    fallback: driveImg('1CeDXcFIa8N0t0EcKd8-3omHVEvwBF1fP'),
    alt: 'Equipe trabalhando na sala provisória durante os 80 dias',
  },
  story06: {
    src: './media/stories/story-06.jpg',
    fallback: driveImg('1P6juiBPwRZWG4pDQ_jqdISAEswq39kIR'),
    alt: 'Registro carinhoso com a responsável pelo café mais lembrado do ano',
  },
  story07: {
    src: './media/stories/story-07.jpg',
    fallback: driveImg('1eseZjYMbyHt0bHjYOi7D0kH6MJILYCFO'),
    alt: 'Homenagem bem-humorada "A Celebration of Life" com retrato de Lyzandra',
  },
  story08: {
    src: './media/stories/story-08.jpg',
    fallback: driveImg('1r8Va4_j4VxFSUgWhJ4zGDPsICmg-MMJC'),
    alt: 'Luan caracterizado como Guerreira do K-pop sob a lua cheia',
  },
  story10: [
    {
      src: './media/stories/story-10-1.jpg',
      fallback: driveImg('1ZNOPlMdpinTTeiipwp6aZSC7r0und6R4'),
      alt: 'Foto 01 do novo escritório RN Arquitetura',
    },
    {
      src: './media/stories/story-10-2.jpg',
      fallback: driveImg('1fKmpKPfTjj9dRLlv1J7DhUvpNUcb6oXt'),
      alt: 'Foto 02 do novo escritório RN Arquitetura',
    },
    {
      src: './media/stories/story-10-3.jpg',
      fallback: driveImg('1B0scyPqhT_3pkC2vplNyDYjjRNU7m_RO'),
      alt: 'Foto 03 do novo escritório RN Arquitetura',
    },
    {
      src: './media/stories/story-10-4.jpg',
      fallback: driveImg('1M7ILiAIi0jZWWDzOYe8N1XpAMNZHpSTr'),
      alt: 'Foto 04 do novo escritório RN Arquitetura',
    },
    {
      src: './media/stories/story-10-5.jpg',
      fallback: driveImg('1NWDJnLh4hudYYsIUsuTpFS5ek0O9CA2s'),
      alt: 'Foto 05 do novo escritório RN Arquitetura',
    },
  ],
  story11: {
    src: './media/stories/story-11.jpg',
    fallback: driveImg('1sCxTzHcW-z53WntUjjfPKRGIQAtO2jlW'),
    alt: 'Nova foto oficial da equipe RN Arquitetura reunida ao redor da mesa de reunião',
  },
  story18: {
    src: './media/stories/story-18.jpg',
    fallback: driveImg('1Fxl4Jeya4uVeEeGR-9GnQpccalMR2gi_'),
    alt: 'Déia Freitas, criadora e apresentadora do podcast Não Inviabilize',
  },
  story19: {
    src: './media/stories/story-19.jpg',
    fallback: driveImg('12CJlC4qB_NmSID6pefjzupuf9HRrMXUJ'),
    alt: 'Lorelay Fox, a vovozinha mais amada da internet',
  },
} as const;

/**
 * Chronological sequence of the unique renovation photos for Story 02's
 * cinematic carousel (keeps MEDIA.story02[0] untouched for the landing cover).
 */
export const STORY_02_SEQUENCE = [
  MEDIA.story02[1], // Story 02 (1).JPG — Primeiras paredes
  MEDIA.story02[5], // Story 02 (3).JPG — Em andamento
  MEDIA.story02[3], // Story 02 (2).JPG — Mármore verde
  MEDIA.story02[2], // Story 02 (2).jpeg — Marcenaria & copa
  MEDIA.story02[6], // Story 02 (4).jpeg — Painel em madeira
  MEDIA.story02[4], // Story 02 (3).jpeg — Sala de reunião
  MEDIA.story02[0], // Story 02 (5).jpeg (ex-Story 02 (1).jpeg) — A porta RN
] as const;

export interface TeamMember {
  id: string;
  name: string;
  fullLabel: string;
  index: string;
  src: string;
  headSrc: string;
  fallback: string;
  objectPosition: string;
  alt: string;
}

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'renan',
    name: 'Renan',
    fullLabel: 'Renan',
    index: '01',
    src: './media/team/renan.jpg',
    headSrc: './media/team/renan-head.jpg',
    fallback: driveImg('1IdBkylXsR2IKsXF-L86bcdbKsyz5P6qs'),
    objectPosition: '58% 44%',
    alt: 'Retrato editorial de Renan no novo escritório RN Arquitetura',
  },
  {
    id: 'sonyy',
    name: 'Sonyara',
    fullLabel: 'Sonyara',
    index: '02',
    src: './media/team/sonyy.jpg',
    headSrc: './media/team/sonyy-head.jpg',
    fallback: driveImg('1UC2xlNUIxON-QxcDOziFuuLBOk6BqmcY'),
    objectPosition: '50% 26%',
    alt: 'Retrato editorial de Sonyara no novo escritório RN Arquitetura',
  },
  {
    id: 'ju',
    name: 'Ju',
    fullLabel: 'Ju',
    index: '03',
    src: './media/team/ju.jpg',
    headSrc: './media/team/ju-head.jpg',
    fallback: driveImg('1On2Z9Iypxf_YiMfiT7-RQuBbWQMwAjmt'),
    objectPosition: '55% 34%',
    alt: 'Retrato editorial de Ju no novo escritório RN Arquitetura',
  },
  {
    id: 'cams',
    name: 'Cams',
    fullLabel: 'Cams',
    index: '04',
    src: './media/team/cams.jpg',
    headSrc: './media/team/cams-head.jpg',
    fallback: driveImg('19222KklSunLmSa-dIZTay9TTvC3IkBJ7'),
    objectPosition: '38% 24%',
    alt: 'Retrato editorial de Cams no novo escritório RN Arquitetura',
  },
  {
    id: 'luan',
    name: 'Luan',
    fullLabel: 'Luan',
    index: '05',
    src: './media/team/luan.jpg',
    headSrc: './media/team/luan-head.jpg',
    fallback: driveImg('1FMB8LZQJXLK9yNQDLoxL6pDMDckmfaOf'),
    objectPosition: '48% 38%',
    alt: 'Retrato editorial de Luan no novo escritório RN Arquitetura',
  },
  {
    id: 'gio',
    name: 'Giovana',
    fullLabel: 'Gio',
    index: '06',
    src: './media/team/gio.jpg',
    headSrc: './media/team/gio-head.jpg',
    fallback: driveImg('1SJVnKgAhXlDOxTYXNS5pALCcXHhZEATv'),
    objectPosition: '50% 22%',
    alt: 'Retrato editorial de Giovana no novo escritório RN Arquitetura',
  },
];

export const TEAM_BY_ID = Object.fromEntries(
  TEAM_MEMBERS.map((m) => [m.id, m])
) as Record<string, TeamMember>;

export interface ScheduleItem {
  time: string;
  title: string;
  detail: string;
  accent?: 'burgundy' | 'terracotta' | 'olive' | 'navy';
  highlight?: boolean;
}

export interface ScheduleDay {
  id: string;
  number: string;
  weekday: string;
  date: string;
  subtitle: string;
  tone: 'sand' | 'offwhite';
  items: ScheduleItem[];
}

export const SCHEDULE_DAYS: ScheduleDay[] = [
  {
    id: 'dia-1',
    number: 'Dia 01',
    weekday: 'Sábado',
    date: '19/12',
    subtitle: 'Partida, rio & noite reunidos',
    tone: 'sand',
    items: [
      {
        time: '09h00',
        title: 'Saída em ponto do escritório',
        detail: 'Encontro com as malas prontas para pegar a estrada rumo a Novo Airão.',
        accent: 'burgundy',
        highlight: true,
      },
      {
        time: '12h00',
        title: 'Chegada em Novo Airão + Almoço no Flutuante Flor do Luar',
        detail: 'Boas-vindas à beira do Rio Negro com almoço no flutuante.',
        accent: 'terracotta',
      },
      {
        time: 'Tarde',
        title: 'Tarde no hotel',
        detail: 'Check-in no Açaí Eco Lodge para curtir a piscina e uma sessão de filme.',
        accent: 'olive',
      },
      {
        time: 'Noite',
        title: 'Jantar + Noite de jogos',
        detail: 'Mesa cheia, boas risadas e partidas sem hora para acabar.',
        accent: 'navy',
      },
    ],
  },
  {
    id: 'dia-2',
    number: 'Dia 02',
    weekday: 'Domingo',
    date: '20/12',
    subtitle: 'Manhã calma & despedida',
    tone: 'offwhite',
    items: [
      {
        time: '09h30',
        title: 'Café da manhã',
        detail: 'Começo de domingo leve e sem despertador cedo no lodge.',
        accent: 'terracotta',
      },
      {
        time: 'Tarde',
        title: 'Tarde livre',
        detail: 'Tempo aberto para descansar, aproveitar o sol, a natureza e a piscina.',
        accent: 'olive',
      },
      {
        time: '16h00',
        title: 'Retorno',
        detail: 'Despedida de Novo Airão e volta para Manaus com as energias renovadas.',
        accent: 'burgundy',
        highlight: true,
      },
    ],
  },
];

export interface PackingItem {
  id: string;
  label: string;
  note: string;
  category: 'sol' | 'lazer';
  icon:
    | 'shirt'
    | 'waves'
    | 'sun'
    | 'wind'
    | 'droplets'
    | 'dices'
    | 'popcorn'
    | 'wine';
}

export const PACKING_ITEMS: PackingItem[] = [
  {
    id: 'roupas-leves',
    label: 'Roupas leves',
    note: 'Tecidos frescos no clima de verão e conforto para a estrada.',
    category: 'sol',
    icon: 'shirt',
  },
  {
    id: 'roupa-de-banho',
    label: 'Roupa de banho',
    note: 'Para aproveitar a piscina e o clima de rio o fim de semana inteiro.',
    category: 'sol',
    icon: 'waves',
  },
  {
    id: 'protetor-solar',
    label: 'Protetor solar',
    note: 'Indispensável para o sol de Novo Airão — rosto e corpo.',
    category: 'sol',
    icon: 'sun',
  },
  {
    id: 'canga',
    label: 'Canga',
    note: 'Prática para estender perto da piscina e relaxar na tarde livre.',
    category: 'sol',
    icon: 'wind',
  },
  {
    id: 'garrafinha',
    label: 'Garrafinha de água',
    note: 'Para se manter hidratado na viagem e ao longo do dia.',
    category: 'lazer',
    icon: 'droplets',
  },
  {
    id: 'jogos',
    label: 'Jogos (UNO, etc.)',
    note: 'Traga seus favoritos para animar a nossa noite de jogos.',
    category: 'lazer',
    icon: 'dices',
  },
  {
    id: 'guloseimas',
    label: 'Guloseimas para a tarde de filmes',
    note: 'Doces, salgadinhos e petiscos para dividir na sessão de cinema.',
    category: 'lazer',
    icon: 'popcorn',
  },
  {
    id: 'bebidas',
    label: 'Bebidas, drinks e álcool',
    note: 'Vai ter geladeira no local, caso queiram levar.',
    category: 'lazer',
    icon: 'wine',
  },
];

export type StoryMood = 'upbeat' | 'warm' | 'nostalgic' | 'dramatic' | 'mystery';

export interface AudioSearchQuery {
  term: string;
  /** Normalized substrings expected in the returned track title */
  expectedTitle?: string[];
  /** Normalized substrings expected in the returned artist name */
  expectedArtist?: string[];
  /** When true, accepts the first playable preview without strict title/artist match */
  allowAnyMatch?: boolean;
  /** When true, does not penalize instrumental tracks */
  allowInstrumental?: boolean;
}

export type StoryAudioMode = 'track' | 'local' | 'podcast-clip' | 'vignette' | 'silent';
export type VignetteId = 'oi-gentii' | 'jesus-nazareno';

export interface PodcastClipQuery {
  term: string;
  country?: string;
  expectedCollection: string;
  expectedEpisode: string;
  /** Start and end seconds inside the episode MP3 */
  startSec: number;
  endSec: number;
}

export interface StoryAudioSpec {
  /** Shared key keeps the same track playing smoothly across consecutive slides */
  key: string;
  /** Playback mode (defaults to 'track') */
  mode?: StoryAudioMode;
  /** Bundled local MP3 path (relative to dist/, used when mode === 'local') */
  localUrl?: string;
  /** Optional start offset in seconds for local audio (e.g. skip leading silence) */
  localStartSec?: number;
  /** Optional loop end point in seconds (e.g. skip trailing silence on loop) */
  loopEndSec?: number;
  /** Ordered normalized search queries (iTunes / Deezer with automatic fallback) */
  queries: AudioSearchQuery[];
  /** Preferred provider when its 30s official preview contains the requested chorus/hook */
  preferProvider?: 'itunes' | 'deezer';
  /** Verified cue-in offset (in seconds) inside each provider's 30s preview */
  startOffset?: {
    itunes?: number;
    deezer?: number;
  };
  /** Optional podcast episode clip (e.g. Story 18 Déia Freitas "Oi gente, cheguei") */
  podcastClip?: PodcastClipQuery;
  /** Synthesized editorial vignette id (used directly or as fallback for podcast-clip) */
  vignetteId?: VignetteId;
  /** Optional localStorage key for a user-attached custom audio file */
  customStorageKey?: string;
  /** Optional custom fade-out duration when entering this slide (e.g. 200ms on Story 24) */
  fadeOutMs?: number;
  /** Target playback volume (0..1) */
  volume: number;
  /** Approximate BPM used to pace the reactive editorial equalizer */
  bpm?: number;
  /** Concise editorial label used when displaying the track */
  displayTitle: string;
  displayArtist?: string;
  /** Optional cue note shown in tooltip */
  cueNote?: string;
}

const STORY_TRACK_VOLUME = 0.78;

const AUDIO_LOSER: StoryAudioSpec = {
  key: 'loser-tame-impala',
  queries: [
    {
      term: 'Loser Tame Impala',
      expectedTitle: ['loser'],
      expectedArtist: ['tame impala'],
    },
  ],
  startOffset: { itunes: 0, deezer: 0 },
  volume: STORY_TRACK_VOLUME,
  bpm: 108,
  displayTitle: 'Loser',
  displayArtist: 'Tame Impala',
};

const AUDIO_WORK_BITCH: StoryAudioSpec = {
  key: 'work-bitch-britney',
  preferProvider: 'deezer',
  queries: [
    {
      term: 'Work Bitch Britney Spears',
      expectedTitle: ['work bitch'],
      expectedArtist: ['britney spears'],
    },
  ],
  startOffset: { deezer: 0, itunes: 0 },
  volume: STORY_TRACK_VOLUME,
  bpm: 128,
  displayTitle: 'Work Bitch',
  displayArtist: 'Britney Spears',
};

const AUDIO_GOOD_LIFE: StoryAudioSpec = {
  key: 'good-life-onerepublic',
  queries: [
    {
      term: 'Good Life OneRepublic',
      expectedTitle: ['good life'],
      expectedArtist: ['onerepublic'],
    },
  ],
  // Verified chorus entry: "Oh, this has gotta be the good life"
  startOffset: { itunes: 5.6, deezer: 2.5 },
  volume: STORY_TRACK_VOLUME,
  bpm: 95,
  displayTitle: 'Good Life',
  displayArtist: 'OneRepublic',
};

const AUDIO_MISSION_IMPOSSIBLE: StoryAudioSpec = {
  key: 'mission-impossible-local',
  mode: 'local',
  localUrl: './media/audio/story-25-26.mp3',
  localStartSec: 0.42,
  queries: [],
  volume: 0.86,
  bpm: 164,
  displayTitle: 'Mission: Impossible',
  displayArtist: 'Lalo Schifrin',
};

export interface WrappedRankItem {
  /** 5 down to 1 */
  position: 5 | 4 | 3 | 2 | 1;
  rankLabel: string;
  artistLabel: string;
  songLabel: string;
  cueLabel: string;
  genre: string;
  bar: number;
  color: string;
  /** Duration before revealing the next position (ms); 1st place loops indefinitely */
  revealDurationMs: number;
  audio: StoryAudioSpec;
}

/**
 * Story 21 — Interactive Wrapped ranking revealed progressively from 5th to 1st place.
 */
export const WRAPPED_RANKING: WrappedRankItem[] = [
  {
    position: 5,
    rankLabel: '05',
    artistLabel: 'Summer Eletrohits',
    songLabel: "Can't Get Over (Kasino)",
    cueLabel: 'Refrão',
    genre: 'Eurodance',
    bar: 58,
    color: '#C8B08A',
    revealDurationMs: 9000,
    audio: {
      key: 'wrapped-5-kasino',
      queries: [
        {
          term: "Can't Get Over Kasino",
          expectedTitle: ['cant get over'],
          expectedArtist: ['kasino'],
        },
      ],
      startOffset: { itunes: 2.6, deezer: 0 },
      volume: STORY_TRACK_VOLUME,
      bpm: 132,
      displayTitle: "Can't Get Over",
      displayArtist: 'Kasino • Summer Eletrohits',
    },
  },
  {
    position: 4,
    rankLabel: '04',
    artistLabel: 'Anitta',
    songLabel: 'Você Já Sabe',
    cueLabel: 'Início',
    genre: 'Pop • BR',
    bar: 68,
    color: '#FAF7F2',
    revealDurationMs: 9000,
    audio: {
      key: 'wrapped-4-anitta',
      queries: [
        {
          term: 'Voce Ja Sabe Anitta',
          expectedTitle: ['voce ja sabe'],
          expectedArtist: ['anitta'],
        },
      ],
      startOffset: { itunes: 0, deezer: 0 },
      volume: STORY_TRACK_VOLUME,
      bpm: 120,
      displayTitle: 'Você Já Sabe',
      displayArtist: 'Anitta',
    },
  },
  {
    position: 3,
    rankLabel: '03',
    artistLabel: 'Arctic Monkeys',
    songLabel: 'Do I Wanna Know?',
    cueLabel: 'Riff inicial',
    genre: 'Indie Rock',
    bar: 78,
    color: '#A18C5D',
    revealDurationMs: 9000,
    audio: {
      key: 'wrapped-3-am',
      queries: [
        {
          term: 'Do I Wanna Know Arctic Monkeys',
          expectedTitle: ['do i wanna know'],
          expectedArtist: ['arctic monkeys'],
        },
      ],
      // iTunes preview starts right at the iconic opening drum & guitar riff
      startOffset: { itunes: 0, deezer: 0 },
      volume: STORY_TRACK_VOLUME,
      bpm: 85,
      displayTitle: 'Do I Wanna Know?',
      displayArtist: 'Arctic Monkeys',
    },
  },
  {
    position: 2,
    rankLabel: '02',
    artistLabel: 'Lady Gaga',
    songLabel: 'Abracadabra',
    cueLabel: 'Refrão',
    genre: 'Pop',
    bar: 90,
    color: '#B8632E',
    revealDurationMs: 9000,
    audio: {
      key: 'wrapped-2-gaga',
      queries: [
        {
          term: 'Abracadabra Lady Gaga',
          expectedTitle: ['abracadabra'],
          expectedArtist: ['lady gaga'],
        },
      ],
      // iTunes preview opens directly on the "Abracadabra" chorus
      startOffset: { itunes: 0, deezer: 12.8 },
      volume: STORY_TRACK_VOLUME,
      bpm: 126,
      displayTitle: 'Abracadabra',
      displayArtist: 'Lady Gaga',
    },
  },
  {
    position: 1,
    rankLabel: '01',
    artistLabel: 'Tame Impala',
    songLabel: 'The Less I Know The Better',
    cueLabel: 'Refrão',
    genre: 'Psych Pop',
    bar: 100,
    color: '#E9D5B8',
    revealDurationMs: 9500,
    audio: {
      key: 'wrapped-1-tame',
      preferProvider: 'deezer',
      queries: [
        {
          term: 'The Less I Know The Better Tame Impala',
          expectedTitle: ['the less i know the better'],
          expectedArtist: ['tame impala'],
        },
      ],
      // Deezer preview enters the iconic "Oh, the less I know the better" hook at ~5s
      startOffset: { deezer: 5.0, itunes: 0 },
      volume: 0.82,
      bpm: 117,
      displayTitle: 'The Less I Know The Better',
      displayArtist: 'Tame Impala',
    },
  },
];

export interface StoryMeta {
  id: number;
  code: string;
  chapter: string;
  /** Controls top bar / header icon contrast */
  chrome: 'light' | 'dark';
  isVideo?: boolean;
  /** True when the slide orchestrates multiple audio specs (Story 21 Wrapped) */
  dynamicAudio?: boolean;
  track: string;
  artist?: string;
  /** Optional original reference note from "Roteiro Site" (shown in tooltip) */
  trackNote?: string;
  audio: StoryAudioSpec;
  mood: StoryMood;
  preloadImages?: string[];
}

export const STORIES: StoryMeta[] = [
  {
    id: 1,
    code: '01',
    chapter: 'O Começo',
    chrome: 'light',
    track: 'One More Time',
    artist: 'Daft Punk',
    audio: {
      key: 'story-01-omt',
      preferProvider: 'deezer',
      queries: [
        {
          term: 'One More Time Daft Punk',
          expectedTitle: ['one more time'],
          expectedArtist: ['daft punk'],
        },
      ],
      // Verified chorus: "One more time, we're gonna celebrate"
      startOffset: { deezer: 14.5, itunes: 20.5 },
      volume: STORY_TRACK_VOLUME,
      bpm: 123,
      displayTitle: 'One More Time',
      displayArtist: 'Daft Punk',
    },
    mood: 'upbeat',
    preloadImages: [MEDIA.story01.src],
  },
  {
    id: 2,
    code: '02',
    chapter: 'A Obra',
    chrome: 'dark',
    track: 'Work from Home',
    artist: 'Fifth Harmony feat. Ty Dolla $ign',
    audio: {
      key: 'story-02-wfh',
      queries: [
        {
          term: 'Work from Home Fifth Harmony',
          expectedTitle: ['work from home'],
          expectedArtist: ['fifth harmony'],
        },
      ],
      startOffset: { itunes: 0, deezer: 0 },
      volume: STORY_TRACK_VOLUME,
      bpm: 105,
      displayTitle: 'Work from Home',
      displayArtist: 'Fifth Harmony feat. Ty Dolla $ign',
    },
    mood: 'upbeat',
    preloadImages: STORY_02_SEQUENCE.map((i) => i.src),
  },
  {
    id: 3,
    code: '03',
    chapter: 'A Mudança',
    chrome: 'light',
    isVideo: true,
    track: 'Loser',
    artist: 'Tame Impala',
    audio: AUDIO_LOSER,
    mood: 'nostalgic',
    preloadImages: [MEDIA.story03Poster],
  },
  {
    id: 4,
    code: '04',
    chapter: 'Arquivo RN',
    chrome: 'dark',
    track: 'Loser',
    artist: 'Tame Impala',
    trackNote: 'Continua do Story 03',
    audio: AUDIO_LOSER,
    mood: 'nostalgic',
    preloadImages: [MEDIA.story04.src],
  },
  {
    id: 5,
    code: '05',
    chapter: '80 Dias',
    chrome: 'light',
    track: 'Surrender',
    artist: 'Natalie Taylor',
    audio: {
      key: 'story-05-surrender',
      queries: [
        {
          term: 'Surrender Natalie Taylor',
          expectedTitle: ['surrender'],
          expectedArtist: ['natalie taylor'],
        },
      ],
      // Verified chorus: "Whenever you're ready... can we surrender?"
      startOffset: { itunes: 7.5, deezer: 7.5 },
      volume: STORY_TRACK_VOLUME,
      bpm: 76,
      displayTitle: 'Surrender',
      displayArtist: 'Natalie Taylor',
    },
    mood: 'dramatic',
    preloadImages: [MEDIA.story05.src],
  },
  {
    id: 6,
    code: '06',
    chapter: 'Saudades',
    chrome: 'dark',
    track: 'Dona da Banca',
    artist: 'Eletrosamba',
    audio: {
      key: 'story-06-dona',
      queries: [
        {
          term: 'Dona da Banca Eletrosamba',
          expectedTitle: ['dona da banca'],
          expectedArtist: ['eletrosamba'],
        },
      ],
      startOffset: { itunes: 0, deezer: 0 },
      volume: STORY_TRACK_VOLUME,
      bpm: 112,
      displayTitle: 'Dona da Banca',
      displayArtist: 'Eletrosamba',
    },
    mood: 'warm',
    preloadImages: [MEDIA.story06.src],
  },
  {
    id: 7,
    code: '07',
    chapter: 'Homenagem',
    chrome: 'light',
    track: 'Bye Bye',
    artist: 'Mariah Carey',
    trackNote: "This is for my people who's just lost somebody",
    audio: {
      key: 'story-07-local',
      mode: 'local',
      localUrl: './media/audio/story-07.mp3',
      loopEndSec: 14.55,
      queries: [],
      volume: 0.84,
      bpm: 88,
      displayTitle: 'Bye Bye',
      displayArtist: 'Mariah Carey',
    },
    mood: 'dramatic',
    preloadImages: [MEDIA.story07.src],
  },
  {
    id: 8,
    code: '08',
    chapter: 'Era Golden',
    chrome: 'light',
    track: 'Golden',
    artist: 'HUNTR/X',
    audio: {
      key: 'story-08-golden',
      preferProvider: 'deezer',
      queries: [
        {
          term: 'Golden Huntr/x',
          expectedTitle: ['golden'],
          expectedArtist: ['huntrx'],
        },
        {
          term: 'Golden HUNTRX',
          expectedTitle: ['golden'],
          expectedArtist: ['huntrx'],
        },
      ],
      // Verified chorus on Deezer: "We're goin' up, up, up, it's our moment... gonna be golden!"
      startOffset: { deezer: 13.4, itunes: 0 },
      volume: STORY_TRACK_VOLUME,
      bpm: 123,
      displayTitle: 'Golden',
      displayArtist: 'HUNTR/X',
    },
    mood: 'upbeat',
    preloadImages: [MEDIA.story08.src],
  },
  {
    id: 9,
    code: '09',
    chapter: 'MAO → GIG',
    chrome: 'dark',
    track: 'Bye Bye Bye',
    artist: '*NSYNC',
    audio: {
      key: 'story-09-bbb',
      queries: [
        {
          term: 'Bye Bye Bye NSYNC',
          expectedTitle: ['bye bye bye'],
          expectedArtist: ['nsync'],
        },
      ],
      // Verified hook: "I wanna see you out that door, baby, bye bye bye!"
      startOffset: { itunes: 0, deezer: 2.8 },
      volume: STORY_TRACK_VOLUME,
      bpm: 136,
      displayTitle: 'Bye Bye Bye',
      displayArtist: '*NSYNC',
    },
    mood: 'upbeat',
    preloadImages: [TEAM_BY_ID.gio.headSrc],
  },
  {
    id: 10,
    code: '10',
    chapter: 'Casa Nova',
    chrome: 'dark',
    track: 'Finally',
    artist: 'CeCe Peniston',
    audio: {
      key: 'story-10-finally',
      preferProvider: 'deezer',
      queries: [
        {
          term: 'Finally CeCe Peniston',
          expectedTitle: ['finally'],
          expectedArtist: ['cece peniston'],
        },
      ],
      // Verified chorus: "Finally it has happened to me, right in front of my face!"
      startOffset: { deezer: 8.4, itunes: 17.2 },
      volume: STORY_TRACK_VOLUME,
      bpm: 120,
      displayTitle: 'Finally',
      displayArtist: 'CeCe Peniston',
    },
    mood: 'upbeat',
    preloadImages: MEDIA.story10.map((i) => i.src),
  },
  {
    id: 11,
    code: '11',
    chapter: 'Novo Ensaio',
    chrome: 'light',
    track: 'Vogue',
    artist: 'Madonna',
    audio: {
      key: 'story-11-vogue',
      queries: [
        {
          term: 'Vogue Madonna',
          expectedTitle: ['vogue'],
          expectedArtist: ['madonna'],
        },
      ],
      // Verified chorus: "Come on, vogue! Let your body move to the music!"
      startOffset: { itunes: 6.8, deezer: 0 },
      volume: STORY_TRACK_VOLUME,
      bpm: 116,
      displayTitle: 'Vogue',
      displayArtist: 'Madonna',
    },
    mood: 'upbeat',
    preloadImages: [MEDIA.story11.src],
  },
  {
    id: 12,
    code: '12',
    chapter: 'Interlúdio',
    chrome: 'light',
    track: 'Work Bitch',
    artist: 'Britney Spears',
    audio: AUDIO_WORK_BITCH,
    mood: 'upbeat',
  },
  {
    id: 13,
    code: '13',
    chapter: 'Em Números',
    chrome: 'light',
    track: 'Work Bitch',
    artist: 'Britney Spears',
    trackNote: 'Trilha contínua (12–16)',
    audio: AUDIO_WORK_BITCH,
    mood: 'upbeat',
  },
  {
    id: 14,
    code: '14',
    chapter: 'Em Números',
    chrome: 'dark',
    track: 'Work Bitch',
    artist: 'Britney Spears',
    trackNote: 'Trilha contínua (12–16)',
    audio: AUDIO_WORK_BITCH,
    mood: 'upbeat',
  },
  {
    id: 15,
    code: '15',
    chapter: 'Em Números',
    chrome: 'dark',
    track: 'Work Bitch',
    artist: 'Britney Spears',
    trackNote: 'Trilha contínua (12–16)',
    audio: AUDIO_WORK_BITCH,
    mood: 'upbeat',
  },
  {
    id: 16,
    code: '16',
    chapter: 'Em Números',
    chrome: 'light',
    track: 'Work Bitch',
    artist: 'Britney Spears',
    trackNote: 'Trilha contínua (12–16)',
    audio: AUDIO_WORK_BITCH,
    mood: 'upbeat',
  },
  {
    id: 17,
    code: '17',
    chapter: 'No Fone',
    chrome: 'light',
    track: "Don't Stop The Music",
    artist: 'Rihanna',
    audio: {
      key: 'story-17-dstm',
      queries: [
        {
          term: "Don't Stop The Music Rihanna",
          expectedTitle: ['dont stop the music'],
          expectedArtist: ['rihanna'],
        },
      ],
      // Verified chorus: "I wanna take you away... please don't stop the music!"
      startOffset: { itunes: 15.2, deezer: 18.0 },
      volume: STORY_TRACK_VOLUME,
      bpm: 123,
      displayTitle: "Don't Stop The Music",
      displayArtist: 'Rihanna',
    },
    mood: 'upbeat',
    preloadImages: [MEDIA.story18.src],
  },
  {
    id: 18,
    code: '18',
    chapter: 'Não Inviabilize',
    chrome: 'light',
    track: '“Oi, gentii!”',
    artist: 'Déia Freitas • Não Inviabilize',
    audio: {
      key: 'story-18-oi-gentii',
      mode: 'podcast-clip',
      queries: [],
      podcastClip: {
        term: 'Nao Inviabilize DEDINHO',
        country: 'BR',
        expectedCollection: 'nao inviabilize',
        expectedEpisode: 'dedinho',
        startSec: 8.8,
        endSec: 13.25,
      },
      vignetteId: 'oi-gentii',
      customStorageKey: 'rn-off-duty-2026-audio-18',
      volume: 0.92,
      bpm: 98,
      displayTitle: '“Oi, gentii!”',
      displayArtist: 'Déia Freitas',
    },
    mood: 'warm',
    preloadImages: [MEDIA.story18.src],
  },
  {
    id: 19,
    code: '19',
    chapter: 'A Vovozinha',
    chrome: 'dark',
    track: '“Ai, Jesus Nazareno!”',
    artist: 'Lorelay Fox',
    audio: {
      key: 'story-19-local',
      mode: 'local',
      localUrl: './media/audio/story-19.mp3',
      queries: [],
      volume: 0.88,
      bpm: 104,
      displayTitle: '“Ai, Jesus Nazareno!”',
      displayArtist: 'Lorelay Fox',
    },
    mood: 'warm',
    preloadImages: [MEDIA.story19.src],
  },
  {
    id: 20,
    code: '20',
    chapter: 'Trilha de 2026',
    chrome: 'dark',
    track: 'Pump Up The Jam',
    artist: 'Technotronic',
    audio: {
      key: 'story-20-pump',
      preferProvider: 'deezer',
      queries: [
        {
          term: 'Pump Up The Jam Technotronic',
          expectedTitle: ['pump up the jam'],
          expectedArtist: ['technotronic'],
        },
      ],
      // Verified chorus on Deezer: "Pump up the jam, pump it up!"
      startOffset: { deezer: 12.2, itunes: 0 },
      volume: STORY_TRACK_VOLUME,
      bpm: 124,
      displayTitle: 'Pump Up The Jam',
      displayArtist: 'Technotronic',
    },
    mood: 'upbeat',
  },
  {
    id: 21,
    code: '21',
    chapter: 'RN Wrapped',
    chrome: 'light',
    dynamicAudio: true,
    track: WRAPPED_RANKING[0].audio.displayTitle,
    artist: WRAPPED_RANKING[0].audio.displayArtist,
    audio: WRAPPED_RANKING[0].audio,
    mood: 'upbeat',
  },
  {
    id: 22,
    code: '22',
    chapter: 'Juntos',
    chrome: 'dark',
    track: 'Good Life',
    artist: 'OneRepublic',
    audio: AUDIO_GOOD_LIFE,
    mood: 'warm',
    preloadImages: [
      MEDIA.story11.src,
      MEDIA.story10[0].src,
      MEDIA.story10[3].src,
      MEDIA.story01.src,
      MEDIA.story04.src,
    ],
  },
  {
    id: 23,
    code: '23',
    chapter: 'Gratidão',
    chrome: 'dark',
    track: 'Good Life',
    artist: 'OneRepublic',
    trackNote: 'Continua do Story 22',
    audio: AUDIO_GOOD_LIFE,
    mood: 'nostalgic',
    preloadImages: TEAM_MEMBERS.map((m) => m.headSrc),
  },
  {
    id: 24,
    code: '24',
    chapter: 'Um Instante',
    chrome: 'light',
    track: 'Um Instante…',
    artist: 'RN • 2026',
    audio: {
      key: 'story-24-local',
      mode: 'local',
      localUrl: './media/audio/story-24.mp3',
      loopEndSec: 10.1,
      queries: [],
      volume: 0.86,
      bpm: 84,
      displayTitle: 'Um Instante…',
      displayArtist: 'RN • 2026',
    },
    mood: 'mystery',
  },
  {
    id: 25,
    code: '25',
    chapter: 'A Missão',
    chrome: 'light',
    track: 'Mission: Impossible',
    artist: 'Lalo Schifrin',
    audio: AUDIO_MISSION_IMPOSSIBLE,
    mood: 'mystery',
  },
  {
    id: 26,
    code: '26',
    chapter: 'Sala de Reunião',
    chrome: 'light',
    track: 'Mission: Impossible',
    artist: 'Lalo Schifrin',
    trackNote: 'Continua do Story 25',
    audio: AUDIO_MISSION_IMPOSSIBLE,
    mood: 'mystery',
  },
];

export const STORY_CHAPTERS = [
  {
    label: 'A Mudança',
    range: '01—06',
    startIndex: 0,
    endIndex: 5,
    thumb: MEDIA.story01.src,
    fallback: MEDIA.story01.fallback,
  },
  {
    label: 'O Time',
    range: '07—09',
    startIndex: 6,
    endIndex: 8,
    thumb: MEDIA.story07.src,
    fallback: MEDIA.story07.fallback,
  },
  {
    label: 'Casa Nova',
    range: '10—11',
    startIndex: 9,
    endIndex: 10,
    thumb: MEDIA.story02[0].src,
    fallback: MEDIA.story02[0].fallback,
  },
  {
    label: '2026 Wrapped',
    range: '12—21',
    startIndex: 11,
    endIndex: 20,
    thumb: MEDIA.story02[4].src,
    fallback: MEDIA.story02[4].fallback,
  },
  {
    label: 'A Missão',
    range: '22—26',
    startIndex: 21,
    endIndex: 25,
    thumb: MEDIA.story04.src,
    fallback: MEDIA.story04.fallback,
  },
];
