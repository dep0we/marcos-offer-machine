import Database from 'better-sqlite3';
import { faker } from '@faker-js/faker';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// ---------------------------------------------------------------------------
// Database setup
// ---------------------------------------------------------------------------
const dataDir = path.join(__dirname, '..', 'data');
fs.mkdirSync(dataDir, { recursive: true });

const dbPath = path.join(dataDir, 'marcos.db');

// Remove existing DB to start fresh
if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
}

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

// Read and execute the schema
const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
db.exec(schema);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function isoDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

function addDays(d: Date, n: number): Date {
  const result = new Date(d);
  result.setDate(result.getDate() + n);
  return result;
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// ---------------------------------------------------------------------------
// 1. STORES (20 stores across 4 markets)
// ---------------------------------------------------------------------------
interface StoreData {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  market: string;
  open_date: string;
  trade_area_income: number;
  population_density: string;
  college_nearby: number;
  store_format: string;
  delivery_radius: number;
  avg_weekly_volume: number;
  performance_tier: string;
  competitor_count: number;
}

const stores: StoreData[] = [
  // ---- Chicago (6 stores) ----
  {
    id: 'CHI_001', name: "Marco's Lincoln Park", address: '2541 N Clark St',
    city: 'Chicago', state: 'IL', zip: '60614', market: 'Chicago',
    open_date: '2017-03-15', trade_area_income: 78000,
    population_density: 'Urban', college_nearby: 1, store_format: 'Strip Mall',
    delivery_radius: 3.0, avg_weekly_volume: 28000, performance_tier: 'Top 25%',
    competitor_count: 5,
  },
  {
    id: 'CHI_002', name: "Marco's Naperville", address: '87 W Jackson Ave',
    city: 'Naperville', state: 'IL', zip: '60540', market: 'Chicago',
    open_date: '2016-06-01', trade_area_income: 105000,
    population_density: 'Suburban', college_nearby: 0, store_format: 'Strip Mall',
    delivery_radius: 4.5, avg_weekly_volume: 32000, performance_tier: 'Top 25%',
    competitor_count: 3,
  },
  {
    id: 'CHI_003', name: "Marco's Hyde Park", address: '1453 E 53rd St',
    city: 'Chicago', state: 'IL', zip: '60615', market: 'Chicago',
    open_date: '2019-09-10', trade_area_income: 52000,
    population_density: 'Urban', college_nearby: 1, store_format: 'Standalone',
    delivery_radius: 2.5, avg_weekly_volume: 19000, performance_tier: 'Bottom 25%',
    competitor_count: 6,
  },
  {
    id: 'CHI_004', name: "Marco's Schaumburg", address: '330 E Golf Rd',
    city: 'Schaumburg', state: 'IL', zip: '60173', market: 'Chicago',
    open_date: '2018-01-20', trade_area_income: 82000,
    population_density: 'Suburban', college_nearby: 0, store_format: 'Strip Mall',
    delivery_radius: 5.0, avg_weekly_volume: 27000, performance_tier: 'Average',
    competitor_count: 4,
  },
  {
    id: 'CHI_005', name: "Marco's Wicker Park", address: '1834 W Division St',
    city: 'Chicago', state: 'IL', zip: '60622', market: 'Chicago',
    open_date: '2020-02-14', trade_area_income: 71000,
    population_density: 'Urban', college_nearby: 0, store_format: 'Standalone',
    delivery_radius: 2.5, avg_weekly_volume: 25000, performance_tier: 'Average',
    competitor_count: 7,
  },
  {
    id: 'CHI_006', name: "Marco's Evanston", address: '601 Davis St',
    city: 'Evanston', state: 'IL', zip: '60201', market: 'Chicago',
    open_date: '2015-08-05', trade_area_income: 88000,
    population_density: 'Suburban', college_nearby: 1, store_format: 'Strip Mall',
    delivery_radius: 4.0, avg_weekly_volume: 30000, performance_tier: 'Top 25%',
    competitor_count: 3,
  },

  // ---- Dallas (5 stores) ----
  {
    id: 'DAL_001', name: "Marco's Plano", address: '3948 Legacy Dr',
    city: 'Plano', state: 'TX', zip: '75024', market: 'Dallas',
    open_date: '2016-11-01', trade_area_income: 95000,
    population_density: 'Suburban', college_nearby: 0, store_format: 'Strip Mall',
    delivery_radius: 5.0, avg_weekly_volume: 31000, performance_tier: 'Top 25%',
    competitor_count: 3,
  },
  {
    id: 'DAL_002', name: "Marco's Arlington", address: '1201 W Randol Mill',
    city: 'Arlington', state: 'TX', zip: '76012', market: 'Dallas',
    open_date: '2018-04-15', trade_area_income: 67000,
    population_density: 'Suburban', college_nearby: 1, store_format: 'Standalone',
    delivery_radius: 4.5, avg_weekly_volume: 24000, performance_tier: 'Average',
    competitor_count: 4,
  },
  {
    id: 'DAL_003', name: "Marco's Frisco", address: '8500 Gaylord Pkwy',
    city: 'Frisco', state: 'TX', zip: '75034', market: 'Dallas',
    open_date: '2019-07-20', trade_area_income: 110000,
    population_density: 'Suburban', college_nearby: 0, store_format: 'Strip Mall',
    delivery_radius: 5.5, avg_weekly_volume: 35000, performance_tier: 'Top 25%',
    competitor_count: 2,
  },
  {
    id: 'DAL_004', name: "Marco's Deep Ellum", address: '2812 Main St',
    city: 'Dallas', state: 'TX', zip: '75226', market: 'Dallas',
    open_date: '2021-01-10', trade_area_income: 58000,
    population_density: 'Urban', college_nearby: 0, store_format: 'Standalone',
    delivery_radius: 3.0, avg_weekly_volume: 22000, performance_tier: 'Average',
    competitor_count: 5,
  },
  {
    id: 'DAL_005', name: "Marco's Denton", address: '420 S Loop 288',
    city: 'Denton', state: 'TX', zip: '76205', market: 'Dallas',
    open_date: '2017-05-22', trade_area_income: 48000,
    population_density: 'Suburban', college_nearby: 1, store_format: 'Strip Mall',
    delivery_radius: 5.0, avg_weekly_volume: 18000, performance_tier: 'Bottom 25%',
    competitor_count: 4,
  },

  // ---- Houston (5 stores) ----
  {
    id: 'HOU_001', name: "Marco's The Woodlands", address: '1950 Hughes Landing',
    city: 'The Woodlands', state: 'TX', zip: '77380', market: 'Houston',
    open_date: '2016-02-28', trade_area_income: 102000,
    population_density: 'Suburban', college_nearby: 0, store_format: 'Strip Mall',
    delivery_radius: 5.5, avg_weekly_volume: 33000, performance_tier: 'Top 25%',
    competitor_count: 2,
  },
  {
    id: 'HOU_002', name: "Marco's Montrose", address: '1415 Westheimer Rd',
    city: 'Houston', state: 'TX', zip: '77006', market: 'Houston',
    open_date: '2019-10-05', trade_area_income: 65000,
    population_density: 'Urban', college_nearby: 0, store_format: 'Standalone',
    delivery_radius: 3.0, avg_weekly_volume: 23000, performance_tier: 'Average',
    competitor_count: 6,
  },
  {
    id: 'HOU_003', name: "Marco's Katy", address: '20501 Katy Fwy',
    city: 'Katy', state: 'TX', zip: '77449', market: 'Houston',
    open_date: '2017-08-12', trade_area_income: 88000,
    population_density: 'Suburban', college_nearby: 0, store_format: 'Strip Mall',
    delivery_radius: 5.0, avg_weekly_volume: 29000, performance_tier: 'Average',
    competitor_count: 3,
  },
  {
    id: 'HOU_004', name: "Marco's Pearland", address: '11200 Broadway St',
    city: 'Pearland', state: 'TX', zip: '77584', market: 'Houston',
    open_date: '2018-12-01', trade_area_income: 75000,
    population_density: 'Suburban', college_nearby: 0, store_format: 'Strip Mall',
    delivery_radius: 5.0, avg_weekly_volume: 26000, performance_tier: 'Average',
    competitor_count: 3,
  },
  {
    id: 'HOU_005', name: "Marco's Rice Village", address: '2401 University Blvd',
    city: 'Houston', state: 'TX', zip: '77005', market: 'Houston',
    open_date: '2020-06-15', trade_area_income: 70000,
    population_density: 'Urban', college_nearby: 1, store_format: 'Standalone',
    delivery_radius: 3.0, avg_weekly_volume: 21000, performance_tier: 'Bottom 25%',
    competitor_count: 5,
  },

  // ---- Indianapolis (4 stores) ----
  {
    id: 'IND_001', name: "Marco's Carmel", address: '14300 Clay Terrace Blvd',
    city: 'Carmel', state: 'IN', zip: '46032', market: 'Indianapolis',
    open_date: '2015-11-20', trade_area_income: 92000,
    population_density: 'Suburban', college_nearby: 0, store_format: 'Strip Mall',
    delivery_radius: 5.0, avg_weekly_volume: 28000, performance_tier: 'Top 25%',
    competitor_count: 2,
  },
  {
    id: 'IND_002', name: "Marco's Broad Ripple", address: '6259 N College Ave',
    city: 'Indianapolis', state: 'IN', zip: '46220', market: 'Indianapolis',
    open_date: '2018-03-10', trade_area_income: 56000,
    population_density: 'Urban', college_nearby: 1, store_format: 'Standalone',
    delivery_radius: 3.0, avg_weekly_volume: 20000, performance_tier: 'Average',
    competitor_count: 4,
  },
  {
    id: 'IND_003', name: "Marco's Fishers", address: '11675 Commercial Dr',
    city: 'Fishers', state: 'IN', zip: '46038', market: 'Indianapolis',
    open_date: '2017-07-04', trade_area_income: 85000,
    population_density: 'Suburban', college_nearby: 0, store_format: 'Strip Mall',
    delivery_radius: 5.0, avg_weekly_volume: 27000, performance_tier: 'Average',
    competitor_count: 2,
  },
  {
    id: 'IND_004', name: "Marco's Greenwood", address: '1675 W Stones Crossing',
    city: 'Greenwood', state: 'IN', zip: '46143', market: 'Indianapolis',
    open_date: '2022-01-15', trade_area_income: 62000,
    population_density: 'Suburban', college_nearby: 0, store_format: 'Strip Mall',
    delivery_radius: 5.5, avg_weekly_volume: 17000, performance_tier: 'Bottom 25%',
    competitor_count: 3,
  },
];

// ---------------------------------------------------------------------------
// 2. OFFER CATALOG (15 templates)
// ---------------------------------------------------------------------------
interface OfferTemplate {
  id: string;
  name: string;
  offer_type: string;
  discount_value: string;
  items_eligible: string;
  min_purchase: string;
  estimated_cogs_impact: number;
  target_margin: number;
  performance_tier: string;
  best_use_case: string;
}

const offerCatalog: OfferTemplate[] = [
  {
    id: 'BOGO_LARGE', name: 'Buy One Get One Large', offer_type: 'BOGO',
    discount_value: '50%', items_eligible: 'Large Pizzas',
    min_purchase: '1 Large Pizza', estimated_cogs_impact: 22, target_margin: 28,
    performance_tier: 'Top', best_use_case: 'High traffic weekends, volume-focused stores',
  },
  {
    id: 'BOGO_MED', name: 'Buy One Get One Medium', offer_type: 'BOGO',
    discount_value: '50%', items_eligible: 'Medium Pizzas',
    min_purchase: '1 Medium Pizza', estimated_cogs_impact: 20, target_margin: 30,
    performance_tier: 'Top', best_use_case: 'Mid-week traffic boost',
  },
  {
    id: 'PCT_30', name: '30% Off Any Order', offer_type: 'Percentage Off',
    discount_value: '30%', items_eligible: 'Entire Order',
    min_purchase: '$15 minimum', estimated_cogs_impact: 8, target_margin: 35,
    performance_tier: 'Average', best_use_case: 'Broad appeal, new customer acquisition',
  },
  {
    id: 'PCT_25_ONLINE', name: '25% Off Online Orders', offer_type: 'Percentage Off',
    discount_value: '25%', items_eligible: 'Online Orders Only',
    min_purchase: '$12 minimum', estimated_cogs_impact: 6, target_margin: 38,
    performance_tier: 'Top', best_use_case: 'Digital channel growth',
  },
  {
    id: 'DOLLAR_5_OFF', name: '$5 Off $25+', offer_type: 'Dollar Off',
    discount_value: '$5', items_eligible: 'Entire Order',
    min_purchase: '$25 minimum', estimated_cogs_impact: 5, target_margin: 40,
    performance_tier: 'Average', best_use_case: 'Upsell to larger orders',
  },
  {
    id: 'DOLLAR_3_OFF', name: '$3 Off Any Pizza', offer_type: 'Dollar Off',
    discount_value: '$3', items_eligible: 'Any Pizza',
    min_purchase: 'None', estimated_cogs_impact: 4, target_margin: 42,
    performance_tier: 'Under', best_use_case: 'Low-barrier trial offer',
  },
  {
    id: 'COMBO_LARGE', name: 'Large Combo $19.99', offer_type: 'Combo',
    discount_value: '$19.99', items_eligible: '1 Large + Breadsticks + 2L Soda',
    min_purchase: 'None', estimated_cogs_impact: 18, target_margin: 32,
    performance_tier: 'Top', best_use_case: 'Family occasions, game days',
  },
  {
    id: 'COMBO_FAMILY', name: 'Family Meal Deal $29.99', offer_type: 'Combo',
    discount_value: '$29.99', items_eligible: '2 Large + Breadsticks + Dessert',
    min_purchase: 'None', estimated_cogs_impact: 20, target_margin: 30,
    performance_tier: 'Average', best_use_case: 'Weekend family dinners',
  },
  {
    id: 'FREE_BREAD', name: 'Free Breadsticks', offer_type: 'Free Item',
    discount_value: 'Free', items_eligible: 'Breadsticks with any Large',
    min_purchase: '1 Large Pizza', estimated_cogs_impact: 10, target_margin: 38,
    performance_tier: 'Average', best_use_case: 'Add-on value perception',
  },
  {
    id: 'FREE_2LITER', name: 'Free 2-Liter', offer_type: 'Free Item',
    discount_value: 'Free', items_eligible: '2-Liter Soda with $20+',
    min_purchase: '$20 minimum', estimated_cogs_impact: 5, target_margin: 42,
    performance_tier: 'Under', best_use_case: 'Slight upsell driver',
  },
  {
    id: 'STUDENT_20', name: 'Student Special 20% Off', offer_type: 'Percentage Off',
    discount_value: '20%', items_eligible: 'Entire Order',
    min_purchase: 'Valid Student ID', estimated_cogs_impact: 5, target_margin: 40,
    performance_tier: 'Average', best_use_case: 'College areas, weeknight traffic',
  },
  {
    id: 'CARRYOUT_999', name: 'Carryout Special $9.99', offer_type: 'Combo',
    discount_value: '$9.99', items_eligible: 'Any Medium 1-Topping Carryout',
    min_purchase: 'Carryout only', estimated_cogs_impact: 12, target_margin: 45,
    performance_tier: 'Top', best_use_case: 'Compete with national chains',
  },
  {
    id: 'LATE_BOGO', name: 'Late Night BOGO Slices', offer_type: 'BOGO',
    discount_value: '50%', items_eligible: 'Pizza Slices',
    min_purchase: 'After 9PM', estimated_cogs_impact: 15, target_margin: 25,
    performance_tier: 'Untested', best_use_case: 'Late night college/bar areas',
  },
  {
    id: 'LUNCH_COMBO', name: 'Lunch Combo $7.99', offer_type: 'Combo',
    discount_value: '$7.99', items_eligible: 'Personal Pizza + Drink',
    min_purchase: '11AM-2PM', estimated_cogs_impact: 14, target_margin: 35,
    performance_tier: 'Average', best_use_case: 'Weekday lunch capture',
  },
  {
    id: 'NEW_CUST_40', name: 'New Customer 40% Off', offer_type: 'Percentage Off',
    discount_value: '40%', items_eligible: 'First Order',
    min_purchase: 'New customers only', estimated_cogs_impact: 10, target_margin: 25,
    performance_tier: 'Top', best_use_case: 'Customer acquisition, all stores',
  },
];

// ---------------------------------------------------------------------------
// Market helpers
// ---------------------------------------------------------------------------
const markets = ['Chicago', 'Dallas', 'Houston', 'Indianapolis'] as const;

const storesByMarket: Record<string, StoreData[]> = {};
for (const market of markets) {
  storesByMarket[market] = stores.filter((s) => s.market === market);
}

// ---------------------------------------------------------------------------
// 3. HISTORICAL CAMPAIGNS (30)
// ---------------------------------------------------------------------------
interface CampaignDef {
  offer_catalog_id: string;
  start_date: Date;
  duration_days: number;
  channel: string;
  geographic_scope: string;
  target_audience: string;
  creative_theme: string;
}

const channels = ['Email', 'App Push', 'Mass Media', 'Direct Mail', 'In-Store POS'];
const audiences = ['All Customers', 'Lapsed Customers', 'New Customers', 'Loyal Customers', 'Families', 'Students'];
const themes = [
  'Game Day Special', 'Summer Sizzle', 'Back to School', 'Holiday Feast',
  'New Year New Pizza', 'Spring Fling', 'Family Night', 'Weekend Warriors',
  'March Madness Deal', 'Fall Kickoff', 'Winter Warmer', 'Taste of Summer',
  'Pizza Party', 'Midweek Rescue', 'Friday Frenzy',
];

// Pre-define 30 campaigns spanning Jan 2024 - Dec 2025
const campaignDefs: CampaignDef[] = [
  // 2024 campaigns (18)
  { offer_catalog_id: 'NEW_CUST_40', start_date: new Date('2024-01-05'), duration_days: 14, channel: 'Email', geographic_scope: 'All Stores', target_audience: 'New Customers', creative_theme: 'New Year New Pizza' },
  { offer_catalog_id: 'BOGO_LARGE', start_date: new Date('2024-01-26'), duration_days: 7, channel: 'Mass Media', geographic_scope: 'All Stores', target_audience: 'All Customers', creative_theme: 'Game Day Special' },
  { offer_catalog_id: 'COMBO_FAMILY', start_date: new Date('2024-02-09'), duration_days: 10, channel: 'Direct Mail', geographic_scope: 'Chicago', target_audience: 'Families', creative_theme: 'Winter Warmer' },
  { offer_catalog_id: 'PCT_25_ONLINE', start_date: new Date('2024-02-28'), duration_days: 14, channel: 'App Push', geographic_scope: 'All Stores', target_audience: 'Loyal Customers', creative_theme: 'Spring Fling' },
  { offer_catalog_id: 'CARRYOUT_999', start_date: new Date('2024-03-15'), duration_days: 21, channel: 'Mass Media', geographic_scope: 'All Stores', target_audience: 'All Customers', creative_theme: 'March Madness Deal' },
  { offer_catalog_id: 'STUDENT_20', start_date: new Date('2024-03-22'), duration_days: 10, channel: 'App Push', geographic_scope: 'Dallas', target_audience: 'Students', creative_theme: 'Spring Fling' },
  { offer_catalog_id: 'DOLLAR_5_OFF', start_date: new Date('2024-04-12'), duration_days: 14, channel: 'Email', geographic_scope: 'Houston', target_audience: 'Lapsed Customers', creative_theme: 'Midweek Rescue' },
  { offer_catalog_id: 'FREE_BREAD', start_date: new Date('2024-05-03'), duration_days: 10, channel: 'In-Store POS', geographic_scope: 'All Stores', target_audience: 'All Customers', creative_theme: 'Pizza Party' },
  { offer_catalog_id: 'BOGO_MED', start_date: new Date('2024-05-24'), duration_days: 14, channel: 'Email', geographic_scope: 'Indianapolis', target_audience: 'Families', creative_theme: 'Family Night' },
  { offer_catalog_id: 'PCT_30', start_date: new Date('2024-06-14'), duration_days: 14, channel: 'Mass Media', geographic_scope: 'All Stores', target_audience: 'New Customers', creative_theme: 'Summer Sizzle' },
  { offer_catalog_id: 'COMBO_LARGE', start_date: new Date('2024-07-01'), duration_days: 7, channel: 'App Push', geographic_scope: 'All Stores', target_audience: 'All Customers', creative_theme: 'Game Day Special' },
  { offer_catalog_id: 'LUNCH_COMBO', start_date: new Date('2024-07-22'), duration_days: 21, channel: 'In-Store POS', geographic_scope: 'Chicago', target_audience: 'All Customers', creative_theme: 'Summer Sizzle' },
  { offer_catalog_id: 'LATE_BOGO', start_date: new Date('2024-08-09'), duration_days: 14, channel: 'App Push', geographic_scope: 'Dallas', target_audience: 'Students', creative_theme: 'Taste of Summer' },
  { offer_catalog_id: 'FREE_2LITER', start_date: new Date('2024-09-02'), duration_days: 14, channel: 'Direct Mail', geographic_scope: 'Houston', target_audience: 'Families', creative_theme: 'Back to School' },
  { offer_catalog_id: 'BOGO_LARGE', start_date: new Date('2024-09-20'), duration_days: 10, channel: 'Mass Media', geographic_scope: 'All Stores', target_audience: 'All Customers', creative_theme: 'Fall Kickoff' },
  { offer_catalog_id: 'NEW_CUST_40', start_date: new Date('2024-10-18'), duration_days: 14, channel: 'Email', geographic_scope: 'Indianapolis', target_audience: 'New Customers', creative_theme: 'Fall Kickoff' },
  { offer_catalog_id: 'DOLLAR_3_OFF', start_date: new Date('2024-11-08'), duration_days: 10, channel: 'In-Store POS', geographic_scope: 'All Stores', target_audience: 'All Customers', creative_theme: 'Weekend Warriors' },
  { offer_catalog_id: 'COMBO_FAMILY', start_date: new Date('2024-12-13'), duration_days: 14, channel: 'Direct Mail', geographic_scope: 'All Stores', target_audience: 'Families', creative_theme: 'Holiday Feast' },

  // 2025 campaigns (12)
  { offer_catalog_id: 'PCT_25_ONLINE', start_date: new Date('2025-01-06'), duration_days: 14, channel: 'App Push', geographic_scope: 'All Stores', target_audience: 'Loyal Customers', creative_theme: 'New Year New Pizza' },
  { offer_catalog_id: 'BOGO_LARGE', start_date: new Date('2025-02-07'), duration_days: 7, channel: 'Mass Media', geographic_scope: 'All Stores', target_audience: 'All Customers', creative_theme: 'Game Day Special' },
  { offer_catalog_id: 'CARRYOUT_999', start_date: new Date('2025-03-07'), duration_days: 21, channel: 'Mass Media', geographic_scope: 'Dallas', target_audience: 'All Customers', creative_theme: 'March Madness Deal' },
  { offer_catalog_id: 'STUDENT_20', start_date: new Date('2025-03-20'), duration_days: 10, channel: 'App Push', geographic_scope: 'Chicago', target_audience: 'Students', creative_theme: 'Spring Fling' },
  { offer_catalog_id: 'COMBO_LARGE', start_date: new Date('2025-04-25'), duration_days: 10, channel: 'Email', geographic_scope: 'Houston', target_audience: 'Families', creative_theme: 'Family Night' },
  { offer_catalog_id: 'PCT_30', start_date: new Date('2025-05-16'), duration_days: 14, channel: 'Mass Media', geographic_scope: 'All Stores', target_audience: 'New Customers', creative_theme: 'Summer Sizzle' },
  { offer_catalog_id: 'FREE_BREAD', start_date: new Date('2025-06-13'), duration_days: 10, channel: 'In-Store POS', geographic_scope: 'Indianapolis', target_audience: 'All Customers', creative_theme: 'Summer Sizzle' },
  { offer_catalog_id: 'BOGO_MED', start_date: new Date('2025-07-11'), duration_days: 14, channel: 'Email', geographic_scope: 'All Stores', target_audience: 'All Customers', creative_theme: 'Taste of Summer' },
  { offer_catalog_id: 'DOLLAR_5_OFF', start_date: new Date('2025-08-22'), duration_days: 14, channel: 'Direct Mail', geographic_scope: 'Dallas', target_audience: 'Lapsed Customers', creative_theme: 'Back to School' },
  { offer_catalog_id: 'NEW_CUST_40', start_date: new Date('2025-09-15'), duration_days: 14, channel: 'Email', geographic_scope: 'All Stores', target_audience: 'New Customers', creative_theme: 'Fall Kickoff' },
  { offer_catalog_id: 'COMBO_FAMILY', start_date: new Date('2025-10-31'), duration_days: 10, channel: 'App Push', geographic_scope: 'All Stores', target_audience: 'Families', creative_theme: 'Friday Frenzy' },
  { offer_catalog_id: 'BOGO_LARGE', start_date: new Date('2025-12-05'), duration_days: 14, channel: 'Mass Media', geographic_scope: 'All Stores', target_audience: 'All Customers', creative_theme: 'Holiday Feast' },
];

// ---------------------------------------------------------------------------
// Lookup helpers for campaign metric generation
// ---------------------------------------------------------------------------
const offerMap = new Map(offerCatalog.map((o) => [o.id, o]));

function liftForTier(tier: string): number {
  switch (tier) {
    case 'Top': return randomFloat(0.20, 0.40);
    case 'Average': return randomFloat(0.10, 0.25);
    case 'Under': return randomFloat(0.05, 0.15);
    case 'Untested': return randomFloat(0.08, 0.20);
    default: return randomFloat(0.10, 0.20);
  }
}

function ticketMultiplier(offerType: string): number {
  // BOGO / Combo tends to raise ticket; Percentage Off / Dollar Off / Free Item may lower it
  switch (offerType) {
    case 'BOGO': return randomFloat(1.00, 1.15);
    case 'Combo': return randomFloat(0.95, 1.10);
    case 'Percentage Off': return randomFloat(0.85, 1.00);
    case 'Dollar Off': return randomFloat(0.90, 1.05);
    case 'Free Item': return randomFloat(0.92, 1.05);
    default: return randomFloat(0.90, 1.05);
  }
}

function marginMultiplier(cogsImpact: number): number {
  // Higher COGS impact = lower margin multiplier
  if (cogsImpact >= 18) return randomFloat(0.75, 0.85);
  if (cogsImpact >= 10) return randomFloat(0.82, 0.92);
  if (cogsImpact >= 6) return randomFloat(0.88, 0.96);
  return randomFloat(0.92, 1.00);
}

// ---------------------------------------------------------------------------
// BEGIN INSERTS
// ---------------------------------------------------------------------------
console.log('Seeding Marco\'s Pizza Offer Machine database...');
db.exec('BEGIN TRANSACTION');

// ---- Insert stores ----
const insertStore = db.prepare(`
  INSERT INTO stores (id, name, address, city, state, zip, market, open_date,
    trade_area_income, population_density, college_nearby, store_format,
    delivery_radius, avg_weekly_volume, performance_tier, competitor_count)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

for (const s of stores) {
  insertStore.run(
    s.id, s.name, s.address, s.city, s.state, s.zip, s.market, s.open_date,
    s.trade_area_income, s.population_density, s.college_nearby, s.store_format,
    s.delivery_radius, s.avg_weekly_volume, s.performance_tier, s.competitor_count,
  );
}
console.log(`  Stores inserted: ${stores.length}`);

// ---- Insert offer catalog ----
const insertOffer = db.prepare(`
  INSERT INTO offer_catalog (id, name, offer_type, discount_value, items_eligible,
    min_purchase, estimated_cogs_impact, target_margin, performance_tier, best_use_case)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

for (const o of offerCatalog) {
  insertOffer.run(
    o.id, o.name, o.offer_type, o.discount_value, o.items_eligible,
    o.min_purchase, o.estimated_cogs_impact, o.target_margin, o.performance_tier, o.best_use_case,
  );
}
console.log(`  Offer catalog inserted: ${offerCatalog.length}`);

// ---- Insert historical campaigns + junction rows ----
const insertCampaign = db.prepare(`
  INSERT INTO historical_offers (offer_catalog_id, start_date, end_date, channel,
    geographic_scope, stores_count, total_redemptions, total_revenue, baseline_revenue,
    incremental_revenue, avg_ticket_with_offer, avg_ticket_baseline, margin_with_offer,
    margin_baseline, new_customer_pct, repeat_rate_post, target_audience, creative_theme)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const insertCampaignStore = db.prepare(`
  INSERT INTO historical_offer_stores (historical_offer_id, store_id) VALUES (?, ?)
`);

interface CampaignRecord {
  id: number;
  offer_catalog_id: string;
  start_date: string;
  end_date: string;
  storeIds: string[];
}

const campaignRecords: CampaignRecord[] = [];

for (const c of campaignDefs) {
  const offer = offerMap.get(c.offer_catalog_id)!;
  const endDate = addDays(c.start_date, c.duration_days);
  const startStr = isoDate(c.start_date);
  const endStr = isoDate(endDate);

  // Determine participating stores
  let participatingStores: StoreData[];
  if (c.geographic_scope === 'All Stores') {
    participatingStores = stores;
  } else {
    participatingStores = storesByMarket[c.geographic_scope] || stores;
  }

  const storesCount = participatingStores.length;
  const weeks = c.duration_days / 7;

  // Compute avg weekly volume across participating stores
  const avgWeeklyVol = participatingStores.reduce((sum, s) => sum + s.avg_weekly_volume, 0) / storesCount;
  const baselineRevenue = Math.round(storesCount * avgWeeklyVol * weeks);

  const lift = liftForTier(offer.performance_tier);
  const totalRevenue = Math.round(baselineRevenue * (1 + lift));
  const incrementalRevenue = totalRevenue - baselineRevenue;

  // Redemptions scale with stores, duration, and lift
  const totalRedemptions = Math.round(randomFloat(200, 5000) * (storesCount / 10) * (weeks / 2));

  const avgTicketBaseline = randomFloat(18, 24);
  const avgTicketWithOffer = Math.round(avgTicketBaseline * ticketMultiplier(offer.offer_type) * 100) / 100;

  const marginBaseline = randomFloat(42, 48);
  const marginWithOffer = Math.round(marginBaseline * marginMultiplier(offer.estimated_cogs_impact) * 100) / 100;

  const newCustPct = Math.round(randomFloat(5, 25) * 100) / 100;
  const repeatRatePost = Math.round(randomFloat(15, 45) * 100) / 100;

  const result = insertCampaign.run(
    c.offer_catalog_id, startStr, endStr, c.channel,
    c.geographic_scope, storesCount,
    Math.max(totalRedemptions, 200),
    totalRevenue, baselineRevenue, incrementalRevenue,
    Math.round(avgTicketWithOffer * 100) / 100,
    Math.round(avgTicketBaseline * 100) / 100,
    Math.round(marginWithOffer * 100) / 100,
    Math.round(marginBaseline * 100) / 100,
    newCustPct, repeatRatePost,
    c.target_audience, c.creative_theme,
  );

  const campaignId = Number(result.lastInsertRowid);
  const storeIds = participatingStores.map((s) => s.id);

  // Insert junction rows
  for (const storeId of storeIds) {
    insertCampaignStore.run(campaignId, storeId);
  }

  campaignRecords.push({
    id: campaignId,
    offer_catalog_id: c.offer_catalog_id,
    start_date: startStr,
    end_date: endStr,
    storeIds,
  });
}
console.log(`  Historical campaigns inserted: ${campaignDefs.length}`);

// ---------------------------------------------------------------------------
// 4. DAILY SALES (Jan 1 2024 - Dec 31 2025)
// ---------------------------------------------------------------------------
const dayOfWeekNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const dayMultipliers: Record<string, number> = {
  Sunday: 1.1,
  Monday: 0.7,
  Tuesday: 0.75,
  Wednesday: 0.8,
  Thursday: 0.85,
  Friday: 1.3,
  Saturday: 1.4,
};

// Seasonal multiplier based on month (0-indexed)
function seasonalMultiplier(month: number): number {
  // Jun(5), Jul(6), Aug(7) -> dip
  if (month >= 5 && month <= 7) return 0.92;
  // Sep(8), Oct(9), Nov(10), Dec(11), Jan(0) -> boost
  if (month >= 8 || month === 0) return 1.08;
  return 1.0;
}

// Build a quick lookup: for each store, which date ranges have active offers
interface ActiveOffer {
  offer_catalog_id: string;
  start: Date;
  end: Date;
}

const storeActiveOffers: Record<string, ActiveOffer[]> = {};
for (const s of stores) {
  storeActiveOffers[s.id] = [];
}
for (const cr of campaignRecords) {
  for (const sid of cr.storeIds) {
    storeActiveOffers[sid].push({
      offer_catalog_id: cr.offer_catalog_id,
      start: new Date(cr.start_date),
      end: new Date(cr.end_date),
    });
  }
}

const insertDailySale = db.prepare(`
  INSERT INTO daily_sales (store_id, date, day_of_week, total_revenue,
    transaction_count, avg_ticket, offer_code, discount_amount,
    new_customer_count, returning_customer_count)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const startDate = new Date('2024-01-01');
const endDate = new Date('2025-12-31');
let dailySalesCount = 0;

for (const store of stores) {
  const baseDailyRevenue = store.avg_weekly_volume / 7;
  let currentDate = new Date(startDate);

  while (currentDate <= endDate) {
    const dateStr = isoDate(currentDate);
    const dayName = dayOfWeekNames[currentDate.getDay()];
    const month = currentDate.getMonth();

    const dowMult = dayMultipliers[dayName];
    const seasonMult = seasonalMultiplier(month);
    const noise = 0.85 + Math.random() * 0.30; // +/- 15%

    let revenue = baseDailyRevenue * dowMult * seasonMult * noise;

    // Check if an offer is active for this store on this date
    let activeOfferCode: string | null = null;
    for (const ao of storeActiveOffers[store.id]) {
      if (currentDate >= ao.start && currentDate <= ao.end) {
        activeOfferCode = ao.offer_catalog_id;
        // Boost revenue by 10-30%
        revenue *= 1.0 + randomFloat(0.10, 0.30);
        break; // Use first matching offer
      }
    }

    revenue = Math.round(revenue * 100) / 100;

    const avgTicket = randomFloat(18, 24);
    const transactionCount = Math.max(1, Math.round(revenue / avgTicket));
    const actualAvgTicket = Math.round((revenue / transactionCount) * 100) / 100;

    const discountAmount = activeOfferCode
      ? Math.round(revenue * randomFloat(0.08, 0.15) * 100) / 100
      : 0;

    const newCustomerCount = activeOfferCode
      ? randomInt(5, 15)
      : randomInt(2, 8);

    const returningCustomerCount = Math.max(0, transactionCount - newCustomerCount);

    insertDailySale.run(
      store.id, dateStr, dayName, revenue, transactionCount, actualAvgTicket,
      activeOfferCode, discountAmount, newCustomerCount, returningCustomerCount,
    );

    dailySalesCount++;
    currentDate = addDays(currentDate, 1);
  }
}
console.log(`  Daily sales inserted: ${dailySalesCount}`);

// ---------------------------------------------------------------------------
// 5. EXTERNAL FACTORS (weather, holidays, events per market per day)
// ---------------------------------------------------------------------------
const insertExternalFactor = db.prepare(`
  INSERT INTO external_factors (date, market, temperature_high, precipitation,
    is_holiday, holiday_name, school_status, local_event)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

// Temperature curves per market: [winterLow, winterHigh, summerLow, summerHigh]
const tempRanges: Record<string, [number, number, number, number]> = {
  Chicago:       [20, 35, 75, 90],
  Dallas:        [45, 60, 90, 105],
  Houston:       [50, 65, 88, 100],
  Indianapolis:  [25, 40, 78, 92],
};

// Holidays (month is 0-indexed) keyed by "MM-DD"
const holidays: Record<string, string> = {
  '01-01': "New Year's Day",
  '01-20': 'MLK Day',       // approximate
  '02-17': "Presidents' Day", // approximate
  '05-27': 'Memorial Day',  // approximate (2024)
  '07-04': '4th of July',
  '09-02': 'Labor Day',     // approximate (2024)
  '10-31': 'Halloween',
  '11-28': 'Thanksgiving',  // approximate (2024)
  '12-25': 'Christmas',
};

// Additional holiday dates for 2025 (slightly shifted)
const holidays2025: Record<string, string> = {
  '01-01': "New Year's Day",
  '01-20': 'MLK Day',
  '02-17': "Presidents' Day",
  '05-26': 'Memorial Day',
  '07-04': '4th of July',
  '09-01': 'Labor Day',
  '10-31': 'Halloween',
  '11-27': 'Thanksgiving',
  '12-25': 'Christmas',
};

// Super Bowl Sunday & March Madness
const specialDates: Record<string, string> = {
  '2024-02-11': 'Super Bowl Sunday',
  '2024-03-21': 'March Madness (Round 1)',
  '2024-03-22': 'March Madness (Round 1)',
  '2024-03-23': 'March Madness (Round 2)',
  '2024-03-24': 'March Madness (Round 2)',
  '2025-02-09': 'Super Bowl Sunday',
  '2025-03-20': 'March Madness (Round 1)',
  '2025-03-21': 'March Madness (Round 1)',
  '2025-03-22': 'March Madness (Round 2)',
  '2025-03-23': 'March Madness (Round 2)',
};

// Local events scattered across markets
interface LocalEvent {
  date: string;
  market: string;
  event: string;
}

const localEvents: LocalEvent[] = [
  { date: '2024-03-17', market: 'Chicago', event: "St. Patrick's Day Parade" },
  { date: '2024-06-15', market: 'Chicago', event: 'Taste of Chicago' },
  { date: '2024-08-02', market: 'Chicago', event: 'Lollapalooza Weekend' },
  { date: '2024-10-05', market: 'Dallas', event: 'State Fair of Texas' },
  { date: '2024-04-20', market: 'Dallas', event: 'Dallas Marathon Weekend' },
  { date: '2024-03-09', market: 'Houston', event: 'Houston Rodeo' },
  { date: '2024-11-03', market: 'Houston', event: 'Houston Marathon' },
  { date: '2024-05-25', market: 'Indianapolis', event: 'Indianapolis 500' },
  { date: '2024-09-14', market: 'Indianapolis', event: 'Gen Con Gaming Festival' },
  { date: '2025-03-16', market: 'Chicago', event: "St. Patrick's Day Parade" },
  { date: '2025-06-14', market: 'Chicago', event: 'Taste of Chicago' },
  { date: '2025-08-01', market: 'Chicago', event: 'Lollapalooza Weekend' },
  { date: '2025-10-04', market: 'Dallas', event: 'State Fair of Texas' },
  { date: '2025-03-08', market: 'Houston', event: 'Houston Rodeo' },
  { date: '2025-05-25', market: 'Indianapolis', event: 'Indianapolis 500' },
];

const localEventMap = new Map<string, string>(); // "date|market" -> event name
for (const le of localEvents) {
  localEventMap.set(`${le.date}|${le.market}`, le.event);
}

function getSchoolStatus(month: number, day: number): string {
  // Summer Break: Jun-Aug
  if (month >= 5 && month <= 7) return 'Summer Break';
  // Winter Break: Dec 20-31
  if (month === 11 && day >= 20) return 'Winter Break';
  // Spring Break: mid-March (roughly Mar 10-17)
  if (month === 2 && day >= 10 && day <= 17) return 'Spring Break';
  return 'In Session';
}

function getPrecipitation(market: string, month: number): string {
  const rand = Math.random();
  const isWinter = month === 11 || month === 0 || month === 1 || month === 2;

  if (market === 'Chicago' || market === 'Indianapolis') {
    if (isWinter) {
      if (rand < 0.15) return 'Snow';
      if (rand < 0.30) return 'Light Rain';
      return 'None';
    }
    if (rand < 0.10) return 'Heavy Rain';
    if (rand < 0.25) return 'Light Rain';
    return 'None';
  }

  if (market === 'Houston') {
    // More rain overall
    if (rand < 0.15) return 'Heavy Rain';
    if (rand < 0.35) return 'Light Rain';
    return 'None';
  }

  // Dallas
  if (isWinter) {
    if (rand < 0.05) return 'Snow';
    if (rand < 0.20) return 'Light Rain';
    return 'None';
  }
  if (rand < 0.08) return 'Heavy Rain';
  if (rand < 0.22) return 'Light Rain';
  return 'None';
}

let externalFactorsCount = 0;
let currentDay = new Date(startDate);

while (currentDay <= endDate) {
  const dateStr = isoDate(currentDay);
  const month = currentDay.getMonth();
  const dayOfMonth = currentDay.getDate();
  const dayOfYear = Math.floor(
    (currentDay.getTime() - new Date(currentDay.getFullYear(), 0, 0).getTime()) / 86400000,
  );
  const year = currentDay.getFullYear();

  const mmdd = `${String(month + 1).padStart(2, '0')}-${String(dayOfMonth).padStart(2, '0')}`;

  // Check holidays
  const holidayLookup = year === 2024 ? holidays : holidays2025;
  let holidayName: string | null = holidayLookup[mmdd] || null;
  let isHoliday = holidayName ? 1 : 0;

  // Check special dates (Super Bowl, March Madness)
  if (specialDates[dateStr]) {
    holidayName = specialDates[dateStr];
    isHoliday = 1;
  }

  const schoolStatus = getSchoolStatus(month, dayOfMonth);

  for (const market of markets) {
    const [winterLow, winterHigh, summerLow, summerHigh] = tempRanges[market];

    // Sine wave for temperature: coldest around day 15 (mid-Jan), warmest around day 196 (mid-Jul)
    // sin peaks at pi/2, so shift: sin((dayOfYear - 105) * 2*PI / 365)
    // This gives minimum around day 15 and maximum around day 196
    const sineVal = Math.sin(((dayOfYear - 105) * 2 * Math.PI) / 365);
    // sineVal ranges from -1 to 1
    // Map -1 -> winter range center, +1 -> summer range center
    const winterCenter = (winterLow + winterHigh) / 2;
    const summerCenter = (summerLow + summerHigh) / 2;
    const tempCenter = (winterCenter + summerCenter) / 2;
    const tempAmplitude = (summerCenter - winterCenter) / 2;
    const baseTemp = tempCenter + tempAmplitude * sineVal;

    // Add some daily noise
    const tempNoise = randomFloat(-5, 5);
    const tempHigh = Math.round(baseTemp + tempNoise);

    const precipitation = getPrecipitation(market, month);
    const localEvent = localEventMap.get(`${dateStr}|${market}`) || null;

    insertExternalFactor.run(
      dateStr, market, tempHigh, precipitation,
      isHoliday, holidayName, schoolStatus, localEvent,
    );
    externalFactorsCount++;
  }

  currentDay = addDays(currentDay, 1);
}
console.log(`  External factors inserted: ${externalFactorsCount}`);

// ---------------------------------------------------------------------------
// COMMIT & Summary
// ---------------------------------------------------------------------------
db.exec('COMMIT');

// Count rows in each table for verification
const counts = {
  stores: (db.prepare('SELECT COUNT(*) as c FROM stores').get() as { c: number }).c,
  offer_catalog: (db.prepare('SELECT COUNT(*) as c FROM offer_catalog').get() as { c: number }).c,
  historical_offers: (db.prepare('SELECT COUNT(*) as c FROM historical_offers').get() as { c: number }).c,
  historical_offer_stores: (db.prepare('SELECT COUNT(*) as c FROM historical_offer_stores').get() as { c: number }).c,
  daily_sales: (db.prepare('SELECT COUNT(*) as c FROM daily_sales').get() as { c: number }).c,
  external_factors: (db.prepare('SELECT COUNT(*) as c FROM external_factors').get() as { c: number }).c,
};

console.log('\n=== Seed Summary ===');
console.log(`  stores:                 ${counts.stores}`);
console.log(`  offer_catalog:          ${counts.offer_catalog}`);
console.log(`  historical_offers:      ${counts.historical_offers}`);
console.log(`  historical_offer_stores: ${counts.historical_offer_stores}`);
console.log(`  daily_sales:            ${counts.daily_sales}`);
console.log(`  external_factors:       ${counts.external_factors}`);
console.log(`\nDatabase written to: ${dbPath}`);

db.close();
process.exit(0);
