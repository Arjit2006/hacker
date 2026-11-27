import { GeoLocation } from './types';

export const INDIAN_CITY_ALIASES: Record<string, string> = {
  bangalore: 'Bengaluru',
  bengaluru: 'Bengaluru',
  gurgaon: 'Gurugram',
  gurugram: 'Gurugram',
  bombay: 'Mumbai',
  mumbai: 'Mumbai',
  calcutta: 'Kolkata',
  kolkata: 'Kolkata',
  madras: 'Chennai',
  chennai: 'Chennai',
  poona: 'Pune',
  pune: 'Pune',
  trivandrum: 'Thiruvananthapuram',
  cochin: 'Kochi',
  kochi: 'Kochi',
  baroda: 'Vadodara',
  vadodara: 'Vadodara',
  banaras: 'Varanasi',
  kashi: 'Varanasi',
  varanasi: 'Varanasi',
  mysore: 'Mysuru',
  mangalore: 'Mangaluru',
  pondicherry: 'Puducherry',
  simla: 'Shimla',
  calicut: 'Kozhikode',
  trichy: 'Tiruchirappalli',
  vizag: 'Visakhapatnam',
  cawnpore: 'Kanpur',
  gauhati: 'Guwahati',
  ambala: 'Ambala',
  sohna: 'Sohna',
  delhi: 'Delhi',
};

export const KNOWN_INDIAN_CITIES = [
  'Ambala', 'Amritsar', 'Agra', 'Ahmedabad', 'Ahmednagar', 'Ajmer', 'Aligarh', 'Allahabad', 'Prayagraj',
  'Alwar', 'Amravati', 'Anand', 'Asansol', 'Aurangabad', 'Bareilly', 'Belgaum', 'Bengaluru',
  'Bhavnagar', 'Bhilai', 'Bhiwandi', 'Bhopal', 'Bhubaneswar', 'Bikaner', 'Bilaspur', 'Bokaro',
  'Chandigarh', 'Chennai', 'Coimbatore', 'Cuttack', 'Dehradun', 'Delhi', 'New Delhi', 'Dhanbad',
  'Faridabad', 'Firozabad', 'Gandhinagar', 'Ghaziabad', 'Gorakhpur', 'Guntur', 'Gurugram',
  'Guwahati', 'Gwalior', 'Haridwar', 'Hubli', 'Hyderabad', 'Indore', 'Jabalpur', 'Jaipur',
  'Jalandhar', 'Jammu', 'Jamnagar', 'Jamshedpur', 'Jhansi', 'Jodhpur', 'Kanpur', 'Karnal',
  'Kochi', 'Kolhapur', 'Kolkata', 'Kollam', 'Kota', 'Kozhikode', 'Kurnool', 'Lucknow',
  'Ludhiana', 'Madurai', 'Mangalore', 'Mathura', 'Meerut', 'Moradabad', 'Mumbai', 'Mysuru',
  'Nagpur', 'Nanded', 'Nashik', 'Navi Mumbai', 'Noida', 'Panipat', 'Patiala', 'Patna', 'Pune',
  'Raipur', 'Rajkot', 'Ranchi', 'Rishikesh', 'Rohtak', 'Rourkela', 'Saharanpur', 'Salem',
  'Shimla', 'Siliguri', 'Solapur', 'Sohna', 'Srinagar', 'Surat', 'Thane', 'Thiruvananthapuram',
  'Tiruchirappalli', 'Tirupati', 'Udaipur', 'Ujjain', 'Vadodara', 'Varanasi', 'Vijayawada', 'Visakhapatnam'
];

export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1].toLowerCase() === b[j - 1].toLowerCase()) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
  }
  return dp[m][n];
}

export function findNearbySpellings(query: string, limit = 3): string[] {
  const q = query.trim().toLowerCase();
  return KNOWN_INDIAN_CITIES
    .map((city) => ({ city, dist: levenshteinDistance(q, city) }))
    .sort((a, b) => a.dist - b.dist)
    .slice(0, limit)
    .map((m) => m.city);
}

export const COMMON_GENERAL_TOPICS = new Set([
  'photosynthesis', 'python', 'javascript', 'typescript', 'coding', 'programming',
  'science', 'physics', 'chemistry', 'biology', 'mathematics', 'math', 'algebra',
  'climate', 'sustainability', 'ecology', 'biodiversity', 'environment', 'conservation',
  'carbon', 'footprint', 'plastic', 'recycle', 'recycling', 'compost', 'composting',
  'solar', 'wind', 'geothermal', 'hydro', 'nuclear', 'energy', 'electricity',
  'greenhouse', 'warming', 'ozone', 'atmosphere', 'ecosystem', 'forest', 'ocean',
  'nature', 'animal', 'plant', 'tree', 'trees', 'water', 'air', 'waste', 'pollution',
  'ai', 'artificial', 'intelligence', 'gemini', 'chat', 'help', 'hi', 'hello', 'hey',
  'thanks', 'thank', 'ok', 'okay', 'test', 'explain', 'what', 'why', 'how', 'when',
  'who', 'where', 'joke', 'poem', 'essay', 'advice', 'tips', 'guide', 'summary',
  'cells', 'cell', 'dna', 'mitochondria', 'bacteria', 'virus', 'weather', 'rain',
  'clouds', 'cloud', 'battery', 'batteries', 'car', 'cars', 'electric', 'ev'
]);

export interface ExtractedCityIntent {
  type: 'compare' | 'single' | 'none';
  places: string[];
  isExplicitPlacePattern: boolean;
  queryType?: 'comparison' | 'city_query' | 'local_environmental' | 'general';
}

function cleanCandidate(s: string): string {
  const stops = new Set([
    'aqi', 'air', 'quality', 'water', 'weather', 'waste', 'energy', 'today', 'now', 'pollution', 'forecast',
    'the', 'is', 'in', 'at', 'for', 'of', 'and', 'vs', 'what', 'how', 'safe', 'status'
  ]);
  const parts = s
    .replace(/[?!.,;:]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((w) => !stops.has(w.toLowerCase()));
  return parts.join(' ').trim();
}

export function extractCityIntent(question: string): ExtractedCityIntent {
  const clean = question.trim().replace(/[?!.,]+$/, '');
  const lower = clean.toLowerCase();

  // 1. Comparison patterns: "compare X and Y", "compare X with Y", "difference between X and Y", "X vs Y"
  const compMatch = clean.match(/\b(?:compare|difference between|contrast)\b\s+([a-zA-Z0-9\s.-]+?)\s+\b(?:and|with|to|vs\.?|versus)\b\s+([a-zA-Z0-9\s.-]+?)(?:\s+(?:aqi|air|water|weather|pollution|today|now))?$/i);
  if (compMatch) {
    const p1 = cleanCandidate(compMatch[1]);
    const p2 = cleanCandidate(compMatch[2]);
    if (p1 && p2) {
      return { type: 'compare', places: [p1, p2], isExplicitPlacePattern: true, queryType: 'comparison' };
    }
  }

  const vsMatch = clean.match(/^([a-zA-Z0-9\s.-]+?)\s+\b(?:vs\.?|versus)\b\s+([a-zA-Z0-9\s.-]+?)(?:\s+(?:aqi|air|water|weather|pollution|today|now))?$/i);
  if (vsMatch) {
    const p1 = cleanCandidate(vsMatch[1]);
    const p2 = cleanCandidate(vsMatch[2]);
    if (p1 && p2) {
      return { type: 'compare', places: [p1, p2], isExplicitPlacePattern: true, queryType: 'comparison' };
    }
  }

  // 2. Prepositional patterns:
  // Direct preposition at sentence start: e.g. "in Pune", "in Ambala aqi", "at Sohna"
  const directPrepMatch = clean.match(/^(?:in|at|around|near)\s+([a-zA-Z0-9\s.-]+?)(?:\s+(?:aqi|air|water|waste|energy|weather|today|now|right now|currently|forecast|report|readings?))?$/i);
  if (directPrepMatch) {
    const p = cleanCandidate(directPrepMatch[1]);
    if (p && p.length >= 2 && !COMMON_GENERAL_TOPICS.has(p.toLowerCase())) {
      return { type: 'single', places: [p], isExplicitPlacePattern: true, queryType: 'city_query' };
    }
  }

  // Explicit environmental metric with preposition: e.g. "aqi in Pune", "water quality in Pune", "what is the air quality in Ambala?"
  const envMetricPrepMatch = clean.match(/\b(?:aqi|air quality|air|water quality|water|waste|weather|pollution|pm2\.?5|pm10|wqi|wmi|temperature|smog|forecast|conditions?|readings?)\b.*?\b(?:in|at|for|around|near|of)\b\s+([a-zA-Z0-9\s.-]+?)(?:\s+(?:today|now|right now|currently|forecast|report|readings?))?$/i);
  if (envMetricPrepMatch) {
    const p = cleanCandidate(envMetricPrepMatch[1]);
    if (p && p.length >= 2 && !COMMON_GENERAL_TOPICS.has(p.toLowerCase())) {
      return { type: 'single', places: [p], isExplicitPlacePattern: true, queryType: 'city_query' };
    }
  }

  // 3. Prefix pattern: "X aqi", "X air quality", "X weather", "X water" (only if not an interrogative question)
  const isQuestionStart = /^(?:what|how|why|when|who|which|where|is|can|could|would|should|tell|show|give|check|are|do|does)\b/i.test(clean);
  if (!isQuestionStart) {
    const prefixMatch = clean.match(/^([a-zA-Z0-9\s.-]+?)\s+(?:aqi|air quality|air|water quality|water|weather|waste|pollution|pm2\.?5|pm10|wqi|wmi|forecast|status|now)$/i);
    if (prefixMatch) {
      const p = cleanCandidate(prefixMatch[1]);
      if (p && p.length >= 2 && !COMMON_GENERAL_TOPICS.has(p.toLowerCase())) {
        return { type: 'single', places: [p], isExplicitPlacePattern: true, queryType: 'city_query' };
      }
    }
  }

  // 4. Postfix pattern: "aqi of X", "weather in X", "water of X"
  const postMatch = clean.match(/(?:aqi|air quality|water quality|weather|waste|pollution|pm2\.?5|pm10|status)\s+\b(?:in|for|of|at)\b\s+([a-zA-Z0-9\s.-]+)$/i);
  if (postMatch) {
    const p = cleanCandidate(postMatch[1]);
    if (p && p.length >= 2 && !COMMON_GENERAL_TOPICS.has(p.toLowerCase())) {
      return { type: 'single', places: [p], isExplicitPlacePattern: true, queryType: 'city_query' };
    }
  }

  // 5. Standalone single word / place name like "ambala", "pune", "xyznonexistentplace123"
  const singleWord = clean.trim();
  if (/^[a-zA-Z0-9.-]+$/.test(singleWord)) {
    const swLower = singleWord.toLowerCase();
    if (INDIAN_CITY_ALIASES[swLower] || KNOWN_INDIAN_CITIES.some((c) => c.toLowerCase() === swLower)) {
      return { type: 'single', places: [singleWord], isExplicitPlacePattern: true, queryType: 'city_query' };
    }
    // If not a common general knowledge topic or generic filler word, check as candidate place
    if (!COMMON_GENERAL_TOPICS.has(swLower)) {
      return { type: 'single', places: [singleWord], isExplicitPlacePattern: true, queryType: 'city_query' };
    }
  }

  // Check if query is about the current location's environmental data vs a general knowledge question
  const asksLocalEnv = /\b(aqi|air|pm2\.?5|pm10|pollut|smog|breath|water|wqi|wawqi|drink|waste|wmi|garbage|recycl|landfill|energy|solar|electric|anomal|spike|alert|warning|temperature|humidity|wind|weather|forecast|today|current|now|metric|reading|guidance|safe|condition)\b/i.test(lower);

  return {
    type: 'none',
    places: [],
    isExplicitPlacePattern: false,
    queryType: asksLocalEnv ? 'local_environmental' : 'general',
  };
}

export interface ResolvedLocationOutcome {
  status: 'resolved' | 'ambiguous' | 'not_found';
  location?: GeoLocation;
  ambiguousMessage?: string;
  ambiguousOptions?: string[];
  suggestions?: string[];
  queryName: string;
}

export async function resolveLocationWithOpenMeteo(placeQuery: string): Promise<ResolvedLocationOutcome> {
  const rawClean = placeQuery.trim();
  const lower = rawClean.toLowerCase();
  const searchName = INDIAN_CITY_ALIASES[lower] || rawClean;

  // Build spelling variations
  const variations: string[] = [
    searchName,
    searchName.replace(/aa/gi, 'a'),
    searchName.replace(/(.)\1+/g, '$1'),
    searchName.replace(/ee/gi, 'i'),
    searchName.replace(/oo/gi, 'u'),
    searchName.replace(/dh/gi, 'd'),
    searchName.replace(/th/gi, 't'),
  ];
  const uniqueVars = Array.from(new Set(variations));

  for (const v of uniqueVars) {
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(v)}&count=10&language=en&format=json`;
      const res = await fetch(url, { headers: { 'User-Agent': 'EcoIntelligence/1.0' } });
      if (!res.ok) continue;

      const data = (await res.json()) as {
        results?: Array<{
          id: number;
          name: string;
          admin1?: string;
          admin2?: string;
          country?: string;
          country_code?: string;
          latitude: number;
          longitude: number;
          population?: number;
          timezone?: string;
        }>;
      };

      const results = data.results || [];
      if (results.length === 0) continue;

      // Prefer India results
      const inResults = results.filter((r) => r.country_code?.toUpperCase() === 'IN');
      const candidateList = inResults.length > 0 ? inResults : results;

      // Check ambiguity: multiple distinct Indian states with significant populations
      if (inResults.length > 1) {
        const topStatePop = inResults.filter((r) => (r.population || 0) >= 12000);
        const distinctStates = Array.from(new Set(topStatePop.map((r) => r.admin1).filter(Boolean)));
        if (distinctStates.length >= 2) {
          const options = distinctStates.map((s) => `${inResults[0].name} in ${s}`);
          return {
            status: 'ambiguous',
            queryName: rawClean,
            ambiguousOptions: options,
            ambiguousMessage: `There are multiple prominent locations named "${rawClean}". Did you mean ${options.slice(0, 3).join(' or ')}? Please specify your state or district.`,
          };
        }
      }

      const best = candidateList[0];
      const displayName = [best.name, best.admin1, best.country].filter(Boolean).join(', ');
      return {
        status: 'resolved',
        queryName: rawClean,
        location: {
          id: `loc-${best.id}`,
          name: displayName,
          city: best.name,
          state: best.admin1,
          district: best.admin2,
          country: best.country || (best.country_code === 'IN' ? 'India' : 'Unknown'),
          countryCode: (best.country_code || 'IN').toUpperCase(),
          latitude: best.latitude,
          longitude: best.longitude,
          population: best.population,
          timezone: best.timezone,
        },
      };
    } catch {
      // Continue to next variation
    }
  }

  // If geocoding fails, suggest nearby spellings
  const suggestions = findNearbySpellings(rawClean);
  return {
    status: 'not_found',
    queryName: rawClean,
    suggestions,
  };
}
