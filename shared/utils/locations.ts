export type PakistanProvince =
  | 'Punjab'
  | 'Sindh'
  | 'Khyber Pakhtunkhwa'
  | 'Balochistan'
  | 'Islamabad Capital Territory'
  | 'Gilgit-Baltistan'
  | 'Azad Jammu & Kashmir'

export interface CityEntry {
  name: string
  province: PakistanProvince
  aliases?: string[]
}

/**
 * Curated list of Pakistani cities used for location reporting and checkout
 * suggestions. It is intentionally not a whitelist: an unknown city is kept
 * exactly as the customer typed it and is surfaced in the "unmapped" report.
 */
export const PK_CITIES: CityEntry[] = [
  // Islamabad
  { name: 'Islamabad', province: 'Islamabad Capital Territory', aliases: ['ISB', 'ICT', 'Islamabad Capital Territory'] },

  // Punjab
  { name: 'Lahore', province: 'Punjab', aliases: ['LHR', 'Lahore Cantt', 'DHA Lahore', 'Johar Town', 'Gulberg', 'Model Town', 'Iqbal Town', 'Wapda Town', 'Bahria Town Lahore', 'Askari Lahore', 'Valencia Lahore', 'Raiwind', 'Shahdara'] },
  { name: 'Faisalabad', province: 'Punjab', aliases: ['FSD', 'Lyallpur'] },
  { name: 'Rawalpindi', province: 'Punjab', aliases: ['RWP', 'Pindi', 'Rawalpindi Cantt', 'Chaklala', 'Satellite Town Rawalpindi', 'Scheme 3 Rawalpindi'] },
  { name: 'Multan', province: 'Punjab', aliases: ['Multan Cantt'] },
  { name: 'Gujranwala', province: 'Punjab', aliases: ['Gujranwala Cantt'] },
  { name: 'Sialkot', province: 'Punjab', aliases: ['Sialkot Cantt'] },
  { name: 'Bahawalpur', province: 'Punjab', aliases: ['BWP'] },
  { name: 'Sargodha', province: 'Punjab', aliases: ['Sargodha Cantt'] },
  { name: 'Sheikhupura', province: 'Punjab' },
  { name: 'Rahim Yar Khan', province: 'Punjab', aliases: ['RYK', 'Rahimyar Khan'] },
  { name: 'Jhang', province: 'Punjab', aliases: ['Jhang Sadar'] },
  { name: 'Dera Ghazi Khan', province: 'Punjab', aliases: ['DGK', 'DG Khan', 'Dera Gazi Khan'] },
  { name: 'Gujrat', province: 'Punjab' },
  { name: 'Sahiwal', province: 'Punjab', aliases: ['Montgomery'] },
  { name: 'Wah Cantonment', province: 'Punjab', aliases: ['Wah Cantt'] },
  { name: 'Kasur', province: 'Punjab' },
  { name: 'Okara', province: 'Punjab', aliases: ['Okara Cantt'] },
  { name: 'Chiniot', province: 'Punjab' },
  { name: 'Kamoke', province: 'Punjab', aliases: ['Kamoki'] },
  { name: 'Hafizabad', province: 'Punjab' },
  { name: 'Sadiqabad', province: 'Punjab' },
  { name: 'Burewala', province: 'Punjab' },
  { name: 'Jhelum', province: 'Punjab', aliases: ['Jhelum Cantt'] },
  { name: 'Khanewal', province: 'Punjab' },
  { name: 'Muzaffargarh', province: 'Punjab', aliases: ['Muzaffar Garh'] },
  { name: 'Mandi Bahauddin', province: 'Punjab', aliases: ['Mandi Bahaudin'] },
  { name: 'Shorkot', province: 'Punjab' },
  { name: 'Jaranwala', province: 'Punjab' },
  { name: 'Ahmadpur East', province: 'Punjab', aliases: ['Ahmedpur East'] },
  { name: 'Vehari', province: 'Punjab' },
  { name: 'Daska', province: 'Punjab' },
  { name: 'Kot Addu', province: 'Punjab' },
  { name: 'Wazirabad', province: 'Punjab' },
  { name: 'Murree', province: 'Punjab', aliases: ['Murree Hills'] },
  { name: 'Attock', province: 'Punjab', aliases: ['Campbellpur'] },
  { name: 'Bhakkar', province: 'Punjab' },
  { name: 'Layyah', province: 'Punjab' },
  { name: 'Mianwali', province: 'Punjab' },
  { name: 'Nankana Sahib', province: 'Punjab' },
  { name: 'Toba Tek Singh', province: 'Punjab' },
  { name: 'Pakpattan', province: 'Punjab' },
  { name: 'Narowal', province: 'Punjab' },
  { name: 'Rajanpur', province: 'Punjab' },
  { name: 'Lodhran', province: 'Punjab' },
  { name: 'Khanpur', province: 'Punjab' },
  { name: 'Gojra', province: 'Punjab' },
  { name: 'Ferozwala', province: 'Punjab', aliases: ['Ferozewala'] },
  { name: 'Chakwal', province: 'Punjab' },
  { name: 'Taxila', province: 'Punjab' },
  { name: 'Kamalia', province: 'Punjab' },
  { name: 'Hasilpur', province: 'Punjab' },
  { name: 'Chishtian', province: 'Punjab' },
  { name: 'Bahawalnagar', province: 'Punjab' },
  { name: 'Arifwala', province: 'Punjab' },
  { name: 'Depalpur', province: 'Punjab' },
  { name: 'Renala Khurd', province: 'Punjab', aliases: ['Renala'] },
  { name: 'Pattoki', province: 'Punjab' },
  { name: 'Chunian', province: 'Punjab' },
  { name: 'Kot Radha Kishan', province: 'Punjab' },
  { name: 'Mian Channu', province: 'Punjab' },
  { name: 'Kabirwala', province: 'Punjab' },
  { name: 'Shujaabad', province: 'Punjab' },
  { name: 'Jalalpur Pirwala', province: 'Punjab' },
  { name: 'Alipur', province: 'Punjab' },
  { name: 'Taunsa', province: 'Punjab', aliases: ['Taunsa Sharif'] },
  { name: 'Jampur', province: 'Punjab' },
  { name: 'Rojhan', province: 'Punjab' },
  { name: 'Darya Khan', province: 'Punjab' },
  { name: 'Kallur Kot', province: 'Punjab' },
  { name: 'Piplan', province: 'Punjab' },
  { name: 'Isa Khel', province: 'Punjab' },
  { name: 'Talagang', province: 'Punjab' },
  { name: 'Choa Saidan Shah', province: 'Punjab' },
  { name: 'Pind Dadan Khan', province: 'Punjab' },
  { name: 'Dina', province: 'Punjab' },
  { name: 'Kharian', province: 'Punjab' },
  { name: 'Sarai Alamgir', province: 'Punjab' },
  { name: 'Phalia', province: 'Punjab' },
  { name: 'Malakwal', province: 'Punjab' },
  { name: 'Kot Momin', province: 'Punjab' },
  { name: 'Bhalwal', province: 'Punjab' },
  { name: 'Shahpur', province: 'Punjab' },
  { name: 'Sillanwali', province: 'Punjab' },
  { name: 'Shakargarh', province: 'Punjab' },
  { name: 'Zafarwal', province: 'Punjab' },
  { name: 'Pasrur', province: 'Punjab' },
  { name: 'Sambrial', province: 'Punjab' },
  { name: 'Alipur Chatha', province: 'Punjab' },
  { name: 'Pindi Bhattian', province: 'Punjab' },
  { name: 'Jalalpur Bhattian', province: 'Punjab' },
  { name: 'Sukheke', province: 'Punjab' },
  { name: 'Sangla Hill', province: 'Punjab' },
  { name: 'Shahkot', province: 'Punjab' },
  { name: 'Safdarabad', province: 'Punjab' },
  { name: 'Muridke', province: 'Punjab' },
  { name: 'Narang', province: 'Punjab' },
  { name: 'Kot Abdul Malik', province: 'Punjab' },

  // Sindh
  { name: 'Karachi', province: 'Sindh', aliases: ['KHI', 'Karachi Cantt', 'Clifton', 'Gulshan-e-Iqbal', 'Gulshan', 'North Nazimabad', 'Nazimabad', 'DHA Karachi', 'Korangi', 'Landhi', 'Malir', 'Lyari', 'Orangi', 'Baldia', 'Keamari', 'Gadap'] },
  { name: 'Hyderabad', province: 'Sindh', aliases: ['Latifabad', 'Qasimabad'] },
  { name: 'Sukkur', province: 'Sindh' },
  { name: 'Larkana', province: 'Sindh' },
  { name: 'Nawabshah', province: 'Sindh', aliases: ['Shaheed Benazirabad'] },
  { name: 'Mirpur Khas', province: 'Sindh', aliases: ['Mirpurkhas'] },
  { name: 'Jacobabad', province: 'Sindh' },
  { name: 'Shikarpur', province: 'Sindh' },
  { name: 'Khairpur', province: 'Sindh', aliases: ['Khairpur Mirs'] },
  { name: 'Dadu', province: 'Sindh' },
  { name: 'Thatta', province: 'Sindh' },
  { name: 'Badin', province: 'Sindh' },
  { name: 'Ghotki', province: 'Sindh' },
  { name: 'Tando Allahyar', province: 'Sindh', aliases: ['Tando Allah Yar'] },
  { name: 'Tando Muhammad Khan', province: 'Sindh', aliases: ['TMK'] },
  { name: 'Umerkot', province: 'Sindh' },
  { name: 'Sanghar', province: 'Sindh' },
  { name: 'Naushahro Feroze', province: 'Sindh', aliases: ['Naushero Feroze'] },
  { name: 'Kashmore', province: 'Sindh' },
  { name: 'Qambar Shahdadkot', province: 'Sindh', aliases: ['Qambar', 'Shahdadkot'] },
  { name: 'Jamshoro', province: 'Sindh' },
  { name: 'Kotri', province: 'Sindh' },
  { name: 'Sehwan', province: 'Sindh' },
  { name: 'Hala', province: 'Sindh' },
  { name: 'Moro', province: 'Sindh' },
  { name: 'Rohri', province: 'Sindh' },
  { name: 'Pano Aqil', province: 'Sindh' },
  { name: 'Kandhkot', province: 'Sindh' },
  { name: 'Mithi', province: 'Sindh' },
  { name: 'Diplo', province: 'Sindh' },
  { name: 'Chhor', province: 'Sindh' },
  { name: 'Sakrand', province: 'Sindh' },
  { name: 'Shahdadpur', province: 'Sindh' },
  { name: 'Matiari', province: 'Sindh' },
  { name: 'Saeedabad', province: 'Sindh' },
  { name: 'Bhit Shah', province: 'Sindh' },
  { name: 'Khipro', province: 'Sindh' },
  { name: 'Kot Ghulam Muhammad', province: 'Sindh' },
  { name: 'Islamkot', province: 'Sindh' },
  { name: 'Nagarparkar', province: 'Sindh' },
  { name: 'Thul', province: 'Sindh' },
  { name: 'Kandiaro', province: 'Sindh' },
  { name: 'Mehrabpur', province: 'Sindh' },
  { name: 'Ranipur', province: 'Sindh' },
  { name: 'Gambat', province: 'Sindh' },
  { name: 'Pir Jo Goth', province: 'Sindh' },
  { name: 'Ratodero', province: 'Sindh' },
  { name: 'Dokri', province: 'Sindh' },
  { name: 'Warah', province: 'Sindh' },
  { name: 'Kamber', province: 'Sindh', aliases: ['Qambar'] },
  { name: 'Mehar', province: 'Sindh' },

  // Khyber Pakhtunkhwa
  { name: 'Peshawar', province: 'Khyber Pakhtunkhwa', aliases: ['Peshawar Cantt', 'Hayatabad', 'University Town Peshawar'] },
  { name: 'Mardan', province: 'Khyber Pakhtunkhwa' },
  { name: 'Mingora', province: 'Khyber Pakhtunkhwa', aliases: ['Swat', 'Mingora Swat'] },
  { name: 'Abbottabad', province: 'Khyber Pakhtunkhwa' },
  { name: 'Kohat', province: 'Khyber Pakhtunkhwa' },
  { name: 'Dera Ismail Khan', province: 'Khyber Pakhtunkhwa', aliases: ['DIK', 'D.I.Khan', 'D I Khan'] },
  { name: 'Bannu', province: 'Khyber Pakhtunkhwa' },
  { name: 'Swabi', province: 'Khyber Pakhtunkhwa' },
  { name: 'Nowshera', province: 'Khyber Pakhtunkhwa' },
  { name: 'Charsadda', province: 'Khyber Pakhtunkhwa' },
  { name: 'Mansehra', province: 'Khyber Pakhtunkhwa' },
  { name: 'Haripur', province: 'Khyber Pakhtunkhwa' },
  { name: 'Chitral', province: 'Khyber Pakhtunkhwa' },
  { name: 'Timergara', province: 'Khyber Pakhtunkhwa' },
  { name: 'Parachinar', province: 'Khyber Pakhtunkhwa' },
  { name: 'Hangu', province: 'Khyber Pakhtunkhwa' },
  { name: 'Karak', province: 'Khyber Pakhtunkhwa' },
  { name: 'Lakki Marwat', province: 'Khyber Pakhtunkhwa' },
  { name: 'Tank', province: 'Khyber Pakhtunkhwa' },
  { name: 'Battagram', province: 'Khyber Pakhtunkhwa' },
  { name: 'Shangla', province: 'Khyber Pakhtunkhwa' },
  { name: 'Buner', province: 'Khyber Pakhtunkhwa' },
  { name: 'Upper Dir', province: 'Khyber Pakhtunkhwa' },
  { name: 'Lower Dir', province: 'Khyber Pakhtunkhwa' },
  { name: 'Malakand', province: 'Khyber Pakhtunkhwa' },
  { name: 'Jamrud', province: 'Khyber Pakhtunkhwa' },
  { name: 'Landi Kotal', province: 'Khyber Pakhtunkhwa' },
  { name: 'Bara', province: 'Khyber Pakhtunkhwa' },
  { name: 'Havelian', province: 'Khyber Pakhtunkhwa' },
  { name: 'Hattar', province: 'Khyber Pakhtunkhwa' },
  { name: 'Topi', province: 'Khyber Pakhtunkhwa' },
  { name: 'Takht Bhai', province: 'Khyber Pakhtunkhwa' },
  { name: 'Katlang', province: 'Khyber Pakhtunkhwa' },
  { name: 'Razzar', province: 'Khyber Pakhtunkhwa' },
  { name: 'Ghazi', province: 'Khyber Pakhtunkhwa' },
  { name: 'Dargai', province: 'Khyber Pakhtunkhwa' },
  { name: 'Thana', province: 'Khyber Pakhtunkhwa' },
  { name: 'Batkhela', province: 'Khyber Pakhtunkhwa' },
  { name: 'Chakdara', province: 'Khyber Pakhtunkhwa' },
  { name: 'Madyan', province: 'Khyber Pakhtunkhwa' },
  { name: 'Kalam', province: 'Khyber Pakhtunkhwa' },
  { name: 'Bahrain', province: 'Khyber Pakhtunkhwa' },
  { name: 'Besham', province: 'Khyber Pakhtunkhwa' },
  { name: 'Dasu', province: 'Khyber Pakhtunkhwa' },

  // Balochistan
  { name: 'Quetta', province: 'Balochistan', aliases: ['Quetta Cantt'] },
  { name: 'Gwadar', province: 'Balochistan' },
  { name: 'Turbat', province: 'Balochistan' },
  { name: 'Khuzdar', province: 'Balochistan' },
  { name: 'Chaman', province: 'Balochistan' },
  { name: 'Sibi', province: 'Balochistan' },
  { name: 'Zhob', province: 'Balochistan' },
  { name: 'Loralai', province: 'Balochistan' },
  { name: 'Dera Murad Jamali', province: 'Balochistan', aliases: ['DMJ'] },
  { name: 'Jaffarabad', province: 'Balochistan' },
  { name: 'Naseerabad', province: 'Balochistan' },
  { name: 'Mastung', province: 'Balochistan' },
  { name: 'Kalat', province: 'Balochistan' },
  { name: 'Kharan', province: 'Balochistan' },
  { name: 'Panjgur', province: 'Balochistan' },
  { name: 'Pasni', province: 'Balochistan' },
  { name: 'Ormara', province: 'Balochistan' },
  { name: 'Hub', province: 'Balochistan' },
  { name: 'Lasbela', province: 'Balochistan' },
  { name: 'Duki', province: 'Balochistan' },
  { name: 'Harnai', province: 'Balochistan' },
  { name: 'Pishin', province: 'Balochistan' },
  { name: 'Killa Abdullah', province: 'Balochistan', aliases: ['Qilla Abdullah'] },
  { name: 'Killa Saifullah', province: 'Balochistan', aliases: ['Qilla Saifullah'] },
  { name: 'Musakhel', province: 'Balochistan' },
  { name: 'Barkhan', province: 'Balochistan' },
  { name: 'Bolan', province: 'Balochistan' },
  { name: 'Washuk', province: 'Balochistan' },
  { name: 'Awaran', province: 'Balochistan' },
  { name: 'Bela', province: 'Balochistan' },
  { name: 'Gandava', province: 'Balochistan' },
  { name: 'Jhal Magsi', province: 'Balochistan' },
  { name: 'Sohbatpur', province: 'Balochistan' },
  { name: 'Usta Muhammad', province: 'Balochistan', aliases: ['Usta Mohammad'] },

  // Gilgit-Baltistan
  { name: 'Gilgit', province: 'Gilgit-Baltistan', aliases: ['Gilgit City'] },
  { name: 'Skardu', province: 'Gilgit-Baltistan', aliases: ['Skardu City'] },
  { name: 'Hunza', province: 'Gilgit-Baltistan', aliases: ['Karimabad Hunza'] },
  { name: 'Ghizer', province: 'Gilgit-Baltistan' },
  { name: 'Diamer', province: 'Gilgit-Baltistan' },
  { name: 'Astore', province: 'Gilgit-Baltistan' },
  { name: 'Ghanche', province: 'Gilgit-Baltistan' },
  { name: 'Shigar', province: 'Gilgit-Baltistan' },
  { name: 'Kharmang', province: 'Gilgit-Baltistan' },
  { name: 'Nagar', province: 'Gilgit-Baltistan' },

  // Azad Jammu & Kashmir
  { name: 'Muzaffarabad', province: 'Azad Jammu & Kashmir' },
  { name: 'Mirpur', province: 'Azad Jammu & Kashmir' },
  { name: 'Kotli', province: 'Azad Jammu & Kashmir' },
  { name: 'Rawalakot', province: 'Azad Jammu & Kashmir' },
  { name: 'Bagh', province: 'Azad Jammu & Kashmir' },
  { name: 'Bhimber', province: 'Azad Jammu & Kashmir' },
  { name: 'Haveli', province: 'Azad Jammu & Kashmir' },
  { name: 'Neelum', province: 'Azad Jammu & Kashmir' },
  { name: 'Poonch', province: 'Azad Jammu & Kashmir' },
  { name: 'Sudhanoti', province: 'Azad Jammu & Kashmir' },
]

export const PK_CITY_NAMES = [...new Set(PK_CITIES.map((city) => city.name))].sort((a, b) => a.localeCompare(b))

export interface NormalizedLocation {
  city: string
  cityNormalized: string
  province: PakistanProvince | null
  countryCode: string | null
}

interface CountryEntry {
  name: string
  code: string | null
}

const COUNTRY_ALIASES: Record<string, CountryEntry> = {
  pakistan: { name: 'Pakistan', code: 'PK' },
  pk: { name: 'Pakistan', code: 'PK' },
  pak: { name: 'Pakistan', code: 'PK' },
  uae: { name: 'United Arab Emirates', code: 'AE' },
  'u a e': { name: 'United Arab Emirates', code: 'AE' },
  'united arab emirates': { name: 'United Arab Emirates', code: 'AE' },
  dubai: { name: 'United Arab Emirates', code: 'AE' },
  'abu dhabi': { name: 'United Arab Emirates', code: 'AE' },
  sharjah: { name: 'United Arab Emirates', code: 'AE' },
  'saudi arabia': { name: 'Saudi Arabia', code: 'SA' },
  ksa: { name: 'Saudi Arabia', code: 'SA' },
  riyadh: { name: 'Saudi Arabia', code: 'SA' },
  jeddah: { name: 'Saudi Arabia', code: 'SA' },
  qatar: { name: 'Qatar', code: 'QA' },
  doha: { name: 'Qatar', code: 'QA' },
  oman: { name: 'Oman', code: 'OM' },
  muscat: { name: 'Oman', code: 'OM' },
  kuwait: { name: 'Kuwait', code: 'KW' },
  bahrain: { name: 'Bahrain', code: 'BH' },
  uk: { name: 'United Kingdom', code: 'GB' },
  'united kingdom': { name: 'United Kingdom', code: 'GB' },
  england: { name: 'United Kingdom', code: 'GB' },
  scotland: { name: 'United Kingdom', code: 'GB' },
  wales: { name: 'United Kingdom', code: 'GB' },
  britain: { name: 'United Kingdom', code: 'GB' },
  london: { name: 'United Kingdom', code: 'GB' },
  usa: { name: 'United States', code: 'US' },
  us: { name: 'United States', code: 'US' },
  'united states': { name: 'United States', code: 'US' },
  america: { name: 'United States', code: 'US' },
  canada: { name: 'Canada', code: 'CA' },
  australia: { name: 'Australia', code: 'AU' },
  germany: { name: 'Germany', code: 'DE' },
  deutschland: { name: 'Germany', code: 'DE' },
  norway: { name: 'Norway', code: 'NO' },
  sweden: { name: 'Sweden', code: 'SE' },
  denmark: { name: 'Denmark', code: 'DK' },
  netherlands: { name: 'Netherlands', code: 'NL' },
  holland: { name: 'Netherlands', code: 'NL' },
  france: { name: 'France', code: 'FR' },
  italy: { name: 'Italy', code: 'IT' },
  spain: { name: 'Spain', code: 'ES' },
  ireland: { name: 'Ireland', code: 'IE' },
  turkey: { name: 'Turkey', code: 'TR' },
  turkiye: { name: 'Turkey', code: 'TR' },
  malaysia: { name: 'Malaysia', code: 'MY' },
  singapore: { name: 'Singapore', code: 'SG' },
  china: { name: 'China', code: 'CN' },
  japan: { name: 'Japan', code: 'JP' },
  'south korea': { name: 'South Korea', code: 'KR' },
  'new zealand': { name: 'New Zealand', code: 'NZ' },
  'south africa': { name: 'South Africa', code: 'ZA' },
}

function normalizeKey(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function titleCase(value: string): string {
  return value
    .toLowerCase()
    .replace(/\b[a-z]/g, (letter) => letter.toUpperCase())
}

const CITY_ALIASES = new Map<string, CityEntry>()
for (const city of PK_CITIES) {
  CITY_ALIASES.set(normalizeKey(city.name), city)
  for (const alias of city.aliases ?? []) {
    CITY_ALIASES.set(normalizeKey(alias), city)
  }
}

export function normalizeCountry(rawCountry: string): CountryEntry {
  const cleaned = String(rawCountry ?? '').trim().replace(/\s+/g, ' ')
  if (!cleaned) return { name: 'Pakistan', code: 'PK' }
  return COUNTRY_ALIASES[normalizeKey(cleaned)] ?? {
    name: titleCase(cleaned),
    code: null,
  }
}

/** Returns the country code when known, otherwise null. */
export function countryCodeFor(rawCountry: string): string | null {
  const cleaned = String(rawCountry ?? '').trim().replace(/\s+/g, ' ')
  if (!cleaned) return 'PK'
  return COUNTRY_ALIASES[normalizeKey(cleaned)]?.code ?? null
}

/**
 * Normalises a free-text city without rejecting anything. Known Pakistani
 * cities and aliases get a canonical name + province; unknown cities keep the
 * customer's text (title-cased) and a null province for the unmapped report.
 */
export function normalizeLocation(rawCity: string, rawCountry: string): NormalizedLocation {
  const city = String(rawCity ?? '').trim().replace(/\s+/g, ' ')
  const countryCode = countryCodeFor(rawCountry)
  const cityKey = normalizeKey(city)
  const countryKey = normalizeKey(rawCountry)

  if (countryCode === 'PK') {
    const exact = CITY_ALIASES.get(cityKey)
    if (exact) {
      return {
        city,
        cityNormalized: exact.name,
        province: exact.province,
        countryCode: 'PK',
      }
    }

    // Handle common entries such as "Lahore, Pakistan", "DHA Lahore, Punjab"
    // and "Karachi, Sindh" without rejecting the city.
    let stripped = cityKey
    if (countryKey && stripped.endsWith(` ${countryKey}`)) {
      stripped = stripped.slice(0, -(countryKey.length + 1)).trim()
    }
    stripped = stripped
      .replace(/\b(pakistan|punjab|sindh|khyber pakhtunkhwa|balochistan|islamabad capital territory|gilgit baltistan|azad jammu kashmir)\b/g, '')
      .replace(/\s+/g, ' ')
      .trim()

    const match = CITY_ALIASES.get(stripped)
    if (match) {
      return {
        city,
        cityNormalized: match.name,
        province: match.province,
        countryCode: 'PK',
      }
    }

    return {
      city,
      cityNormalized: titleCase(stripped || city),
      province: null,
      countryCode: 'PK',
    }
  }

  let display = cityKey
  if (countryKey && display.endsWith(` ${countryKey}`)) {
    display = display.slice(0, -(countryKey.length + 1)).trim()
  }

  return {
    city,
    cityNormalized: titleCase(display || city),
    province: null,
    countryCode,
  }
}

export const HEAR_ABOUT_US_OPTIONS = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'google', label: 'Google search' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'friend_family', label: 'Friend or family' },
  { value: 'doctor_hakeem', label: 'Doctor / Hakeem' },
  { value: 'returning_customer', label: 'Returning customer' },
  { value: 'other', label: 'Other' },
] as const

export type HearAboutUs = (typeof HEAR_ABOUT_US_OPTIONS)[number]['value']

export function isHearAboutUs(value: string): value is HearAboutUs {
  return HEAR_ABOUT_US_OPTIONS.some((option) => option.value === value)
}

export function hearAboutUsLabel(value: string | null | undefined): string {
  if (!value) return 'Not answered'
  return HEAR_ABOUT_US_OPTIONS.find((option) => option.value === value)?.label ?? value
}
