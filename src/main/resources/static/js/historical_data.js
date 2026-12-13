/**
 * ============================================================================
 * MahaCane Tracker — Historical & Regional Data
 * File: src/data/historical_data.js
 * Contains:
 *   1. Graph/Table 1: Pacific Climate Anomalies (ENSO) & Weather Correlation (2015-2026)
 *   2. Graph/Table 2: Historical Annual Rainfall in Maharashtra (2012-2026)
 *   3. Graph/Table 3: Historical Sugar Production Trends (12-13 to 25-26)
 *   4. Graph/Table 4: Historical Ethanol Production Trends (12-13 to 25-26)
 *   5. Graph/Table 5: Maharashtra Annual Sugarcane Harvest vs. Mill Crushing (2012-13 to 2025-26)
 *   6. Authentic Maharashtra Sugar Mills, Plot Locations & Weather Forecasts
 * ============================================================================
 */

window.MahaData = (function () {
  // --------------------------------------------------------------------------
  // DATASET 1: Pacific Climate Anomalies (ENSO) & Weather Correlation (2015-2026)
  // Baseline References: >= +0.5°C El Niño | <= -0.5°C La Niña
  // Intensity: Neutral (-0.4 to +0.4), Weak (0.5-0.9), Moderate (1.0-1.4),
  //            Strong (1.5-1.9), Very Strong (>= 2.0)
  // --------------------------------------------------------------------------
  const ENSO_BASELINE_RULES = {
    elNinoThreshold: 0.5,
    laNinaThreshold: -0.5,
    categories: [
      { label: 'Neutral', range: '-0.4°C to +0.4°C' },
      { label: 'Weak', range: '±0.5°C to ±0.9°C' },
      { label: 'Moderate', range: '±1.0°C to ±1.4°C' },
      { label: 'Strong', range: '±1.5°C to ±1.9°C' },
      { label: 'Very Strong', range: '≥ ±2.0°C' }
    ]
  };

  function classifyEnsoIntensity(oni) {
    const abs = Math.abs(oni);
    if (abs >= 2.0) return 'Very Strong';
    if (abs >= 1.5) return 'Strong';
    if (abs >= 1.0) return 'Moderate';
    if (abs >= 0.5) return 'Weak';
    return 'Neutral';
  }

  const ENSO_RAW = [
    {
      year: 2015,
      oniPeak: 2.6,
      statusBadge: 'Super El Niño',
      phaseType: 'el-nino-super',
      regionalCorrelation: 'Severe southwest monsoon failure (-24.0% state rainfall deficit); acute reservoir depletion in Marathwada & Solapur triggered massive 2016-17 cane acreage collapse.'
    },
    {
      year: 2016,
      oniPeak: 2.5,
      statusBadge: 'El Niño',
      phaseType: 'el-nino',
      regionalCorrelation: 'Lingering Q1-Q2 thermal stress & soil moisture deficit from decaying 2015-16 event; subsequent monsoon recovery (+10.4% rain) revived late Suru planting.'
    },
    {
      year: 2017,
      oniPeak: 0.4,
      statusBadge: 'Neutral',
      phaseType: 'neutral',
      regionalCorrelation: 'Stable ENSO-neutral phase (-2.0% rainfall deviation); balanced moisture distribution supported vigorous ratoon & Adsali sucrose accumulation.'
    },
    {
      year: 2018,
      oniPeak: 1.1,
      statusBadge: 'El Niño',
      phaseType: 'el-nino',
      regionalCorrelation: 'Early monsoon withdrawal (-13.2% annual rainfall) & October heat anomaly in Ahmadnagar, Beed, and Solapur reduced fresh planting for the 2019-20 cycle.'
    },
    {
      year: 2019,
      oniPeak: 1.0,
      statusBadge: 'El Niño',
      phaseType: 'el-nino',
      regionalCorrelation: 'Biphasic anomaly: delayed June onset followed by extreme August cloudbursts & flooding in Krishna-Panchganga basin (+35.0% state excess rain) alongside eastern drought.'
    },
    {
      year: 2020,
      oniPeak: 0.7,
      statusBadge: 'El Niño',
      phaseType: 'el-nino',
      regionalCorrelation: 'Weak Pacific warming overridden by favorable Indian Ocean Dipole; +11.4% above-normal rainfall replenished Ujjani, Koyna & Jayakwadi dams.'
    },
    {
      year: 2021,
      oniPeak: -0.3,
      statusBadge: 'Neutral',
      phaseType: 'neutral',
      regionalCorrelation: 'Cool-neutral Pacific conditions (+16.3% excess-leaning monsoon); optimal diurnal temperature range boosted cane stalk elongation across Western Maharashtra.'
    },
    {
      year: 2022,
      oniPeak: -0.9,
      statusBadge: 'La Niña',
      phaseType: 'la-nina',
      regionalCorrelation: 'Active La Niña walker circulation sustained a 4th consecutive wet monsoon (+17.8% deviation), fueling all-time high state cane availability.'
    },
    {
      year: 2023,
      oniPeak: 2.0,
      statusBadge: 'Super El Niño',
      phaseType: 'el-nino-super',
      regionalCorrelation: 'Prolonged August break-monsoon dry spell (-16.9% annual deficit) and elevated heatwave frequency reduced stalk weight & 2024-25 harvestable tonnage.'
    },
    {
      year: 2024,
      oniPeak: 1.8,
      statusBadge: 'El Niño',
      phaseType: 'el-nino',
      regionalCorrelation: 'Intense pre-monsoon heatwaves (42°C+ in interior districts) transitioned to strong late-monsoon recharge (+13.9% rainfall), aiding 2025-26 cane recovery.'
    },
    {
      year: 2025,
      oniPeak: 0.0,
      statusBadge: 'Neutral',
      phaseType: 'neutral',
      regionalCorrelation: 'Equilibrium Pacific phase (+6.2% normal rainfall); steady reservoir levels and minimal unseasonal hail/rain disruptions during peak crushing.'
    },
    {
      year: 2026,
      oniPeak: 1.4,
      statusBadge: 'El Niño Active',
      phaseType: 'el-nino-active',
      regionalCorrelation: 'Active Moderate El Niño (+1.4°C ONI) driving YTD monsoonal deficit (-26.7% at 845.0 mm); requires tight cut-to-crush scheduling to prevent moisture & dextran loss.'
    }
  ];

  const ENSO_DATA = ENSO_RAW.map(function (item) {
    return {
      year: item.year,
      oniPeak: item.oniPeak,
      statusBadge: item.statusBadge,
      phaseType: item.phaseType,
      intensityCategory: classifyEnsoIntensity(item.oniPeak),
      regionalCorrelation: item.regionalCorrelation
    };
  });

  // --------------------------------------------------------------------------
  // DATASET 2: Historical Annual Rainfall in Maharashtra (2012-2026)
  // State Baseline = 1,152.7 mm
  // Category: Deficient (< -19%), Normal (-19% to +19%), Excess (> +19%)
  // --------------------------------------------------------------------------
  const RAINFALL_BASELINE_MM = 1152.7;

  const RAINFALL_RAW = [
    { year: '2012', rainfallMm: 992.4, patternNote: 'Sub-normal interior monsoon; early stress in Solapur & Marathwada' },
    { year: '2013', rainfallMm: 1409.8, patternNote: 'Strong Excess (+22.3%); recharged major irrigation command areas' },
    { year: '2014', rainfallMm: 1001.6, patternNote: 'Late onset & dry spells across central cane belt' },
    { year: '2015', rainfallMm: 875.7, patternNote: 'Driest Full Year (-24.0%): Super El Niño drought across Maharashtra', highlight: 'driest' },
    { year: '2016', rainfallMm: 1272.8, patternNote: 'Post-drought recovery rains; normal spatial distribution' },
    { year: '2017', rainfallMm: 1129.6, patternNote: 'Near-baseline monsoon (-2.0%); stable dam storage' },
    { year: '2018', rainfallMm: 1000.8, patternNote: 'Early September withdrawal; moisture deficit in rainfed zones' },
    { year: '2019', rainfallMm: 1555.8, patternNote: 'Wettest Year (+35.0%): Extreme Krishna-Panchganga floods; start of 4-yr wet cycle', highlight: 'wettest' },
    { year: '2020', rainfallMm: 1284.5, patternNote: 'Multi-Year Wet Spell (Yr 2): Full reservoir levels statewide' },
    { year: '2021', rainfallMm: 1341.0, patternNote: 'Multi-Year Wet Spell (Yr 3): High soil moisture boosted Adsali acreage' },
    { year: '2022', rainfallMm: 1358.2, patternNote: 'Multi-Year Wet Spell (Yr 4): Sustained surplus under La Niña influence' },
    { year: '2023', rainfallMm: 958.4, patternNote: 'El Niño dip (-16.9%); borderline deficient in Marathwada & Sangli east' },
    { year: '2024', rainfallMm: 1312.6, patternNote: 'Strong rebound (+13.9%); late September replenishment' },
    { year: '2025', rainfallMm: 1224.0, patternNote: 'Balanced Normal monsoon (+6.2%); optimal harvesting conditions' },
    { year: '2026 YTD', rainfallMm: 845.0, patternNote: 'Active YTD Deficit (-26.7%): El Niño suppression; irrigation priority alert', highlight: 'ytd-dry' }
  ];

  const RAINFALL_DATA = RAINFALL_RAW.map(function (row) {
    const dev = ((row.rainfallMm - RAINFALL_BASELINE_MM) / RAINFALL_BASELINE_MM) * 100;
    let category = 'Normal';
    if (dev < -19.0) {
      category = 'Deficient';
    } else if (dev > 19.0) {
      category = 'Excess';
    }
    return {
      year: row.year,
      rainfallMm: row.rainfallMm,
      pctDeviation: Number(dev.toFixed(2)),
      category: category,
      patternNote: row.patternNote,
      highlight: row.highlight || null
    };
  });

  // --------------------------------------------------------------------------
  // DATASET 3: Historical Sugar Production Trends (12-13 to 25-26)
  // State Baseline = 90.0 LMT (Lakh Metric Tonnes)
  // --------------------------------------------------------------------------
  const SUGAR_BASELINE_LMT = 90.0;

  const SUGAR_RAW = [
    { season: '12-13', prodLmt: 79.95, cycleTag: 'Moderate Deficit', notes: 'Below-baseline output following 2012 dry monsoon bias (-13.9% rain) in central zones.' },
    { season: '13-14', prodLmt: 77.16, cycleTag: 'Transitional Dip', notes: 'Lagged planting recovery; localized hailstorms moderated mid-season crushing.' },
    { season: '14-15', prodLmt: 105.14, cycleTag: 'Cyclical Peak', notes: 'Strong expansion (+16.8%) propelled by 2013 excess monsoon (+22.3%) and higher recovery.' },
    { season: '15-16', prodLmt: 84.11, cycleTag: 'Early Contraction', notes: 'Onset of 2015 Super El Niño water stress shortened crushing days in Marathwada.' },
    { season: '16-17', prodLmt: 42.00, cycleTag: 'Severe Drought Trough', notes: 'Severe Drought: Acute cane scarcity post-2015 rainfall collapse; 53.3% below state baseline.', highlight: 'deficit' },
    { season: '17-18', prodLmt: 107.21, cycleTag: 'Cyclical Peak', notes: 'V-shaped rebound (+155% YoY) driven by 2016-17 normal rains and fresh Co 86032 planting.' },
    { season: '18-19', prodLmt: 107.19, cycleTag: 'Sustained Peak', notes: 'High sucrose recovery (11.26%) across Kolhapur-Karad belt maintained 107+ LMT plateau.' },
    { season: '19-20', prodLmt: 61.68, cycleTag: 'Flood/Drought Deficit', notes: 'Flood/Drought: Dual shock of 2018 dry planting lag and Aug 2019 Krishna basin inundation.', highlight: 'deficit' },
    { season: '20-21', prodLmt: 106.40, cycleTag: 'Recovery Surge', notes: 'Full irrigation reservoirs from 2019-20 rains restored crushing above 106 LMT.' },
    { season: '21-22', prodLmt: 137.28, cycleTag: 'All-Time Record Peak', notes: 'Record: 4-year wet cycle produced historic 137.28 LMT (+52.5% vs baseline) & extended season.', highlight: 'record' },
    { season: '22-23', prodLmt: 105.30, cycleTag: 'Diversion-Adjusted High', notes: 'Strong gross cane crush (~1,053 LMT) with ~18 LMT sugar equivalent diverted to ethanol.' },
    { season: '23-24', prodLmt: 110.20, cycleTag: 'Resilient Output', notes: 'Dec 2023 central curbs on syrup/B-heavy diversion channeled higher sucrose back into crystal sugar.' },
    { season: '24-25', prodLmt: 81.00, cycleTag: 'El Niño Lag Dip', notes: 'Cyclical contraction (-10.0% vs baseline) reflecting 2023 Super El Niño rainfall deficit.' },
    { season: '25-26', prodLmt: 99.20, cycleTag: 'Rebound Cycle', notes: 'Healthy recovery (+10.2% vs baseline) backed by 2024-25 normal monsoons & balanced diversion.' }
  ];

  const SUGAR_DATA = SUGAR_RAW.map(function (row) {
    const dev = ((row.prodLmt - SUGAR_BASELINE_LMT) / SUGAR_BASELINE_LMT) * 100;
    return {
      season: row.season,
      prodLmt: row.prodLmt,
      pctDeviation: Number(dev.toFixed(2)),
      cycleTag: row.cycleTag,
      notes: row.notes,
      highlight: row.highlight || null
    };
  });

  // --------------------------------------------------------------------------
  // DATASET 4: Historical Ethanol Production Trends (12-13 to 25-26)
  // Baseline = 120.0 Cr Litres
  // --------------------------------------------------------------------------
  const ETHANOL_BASELINE_CR_L = 120.0;

  const ETHANOL_RAW = [
    { season: '12-13', prodCrL: 4.8, policyTag: 'C-Heavy Only', notes: 'Pre-reform era; ethanol restricted to residual C-heavy molasses (~1.5% OMC blending).' },
    { season: '13-14', prodCrL: 7.2, policyTag: 'Tender Pricing', notes: 'Gradual OMC off-take improvement; limited standalone distillery capacity in cooperatives.' },
    { season: '14-15', prodCrL: 12.5, policyTag: 'Fixed Depot Price', notes: 'Introduction of fixed delivered price mechanism encouraged seasonal molasses distillation.' },
    { season: '15-16', prodCrL: 18.0, policyTag: 'Excise Duty Waiver', notes: 'Temporary central excise waiver lifted supply before drought curtailed molasses stocks.' },
    { season: '16-17', prodCrL: 9.5, policyTag: 'Drought Feedstock Crunch', notes: 'Severe 16-17 cane drought (42 LMT sugar) starved attached distilleries of molasses.' },
    { season: '17-18', prodCrL: 28.0, policyTag: 'Biofuel Policy 2018', notes: 'National Policy on Biofuels (May 2018) unlocked B-heavy molasses & direct cane juice pathways.' },
    { season: '18-19', prodCrL: 48.5, policyTag: 'EBP Subvention Launch', notes: 'EBP Subvention Launch: DFPD interest subvention scheme catalyzed massive distillery expansion.', highlight: 'policy' },
    { season: '19-20', prodCrL: 56.0, policyTag: 'Differential Feedstock Pricing', notes: 'Remunerative B-heavy & syrup procurement prices buffered revenue despite lower cane crush.' },
    { season: '20-21', prodCrL: 100.4, policyTag: 'Juice Diversion Scale-Up', notes: 'Direct sugarcane juice/syrup distillation scaled rapidly; state crossed 100 Cr L milestone.' },
    { season: '21-22', prodCrL: 134.0, policyTag: 'E10 Milestone Achieved', notes: 'Surpassed 120 Cr L state baseline (+11.7%); helped India achieve 10% EBP target 5 months early.' },
    { season: '22-23', prodCrL: 142.5, policyTag: 'Aggressive Syrup Diversion', notes: 'Peak B-heavy & cane juice diversion absorbed surplus sucrose and stabilized mill liquidity.' },
    { season: '23-24', prodCrL: 81.4, policyTag: 'Syrup Curbs Imposed', notes: 'Syrup curbs: Dec 2023 DFPD cap on juice/syrup & B-heavy diversion cut output by 42.9% YoY.', highlight: 'deficit' },
    { season: '24-25', prodCrL: 115.0, policyTag: 'Calibrated Quota Lifting', notes: 'Removal of feedstock caps for 2024-25 restored B-heavy & syrup allocation near baseline (-4.2%).' },
    { season: '25-26', prodCrL: 145.0, policyTag: 'E20 National Mandate Peak', notes: 'All-time record 145.0 Cr L (+20.8% vs baseline) driven by unrestricted juice diversion & E20 blending.', highlight: 'record' }
  ];

  const ETHANOL_DATA = ETHANOL_RAW.map(function (row) {
    const dev = ((row.prodCrL - ETHANOL_BASELINE_CR_L) / ETHANOL_BASELINE_CR_L) * 100;
    return {
      season: row.season,
      prodCrL: row.prodCrL,
      pctDeviation: Number(dev.toFixed(2)),
      policyTag: row.policyTag,
      notes: row.notes,
      highlight: row.highlight || null
    };
  });

  // --------------------------------------------------------------------------
  // DATASET 5: Maharashtra Annual Sugarcane Harvest vs. Mill Crushing (2012-13 to 2025-26)
  // State Long-Term Average Baseline = 85.0 MMT (Million Metric Tonnes)
  // Surplus Years (> 85.0 MMT) vs Deficit Years (< 85.0 MMT)
  // --------------------------------------------------------------------------
  const HARVEST_CRUSH_BASELINE_MMT = 85.0;

  const HARVEST_CRUSH_RAW = [
    { season: '2012–13', harvestedMmt: 69.65, crushedMmt: 70.16, eventLabel: 'Deficit Cycle', notes: 'Sub-baseline farm harvest (69.65 MMT) & mill crush (70.16 MMT) following 2012 dry monsoon.' },
    { season: '2013–14', harvestedMmt: 76.90, crushedMmt: 77.60, eventLabel: 'Gradual Recovery', notes: 'Improved cane availability across Western Maharashtra; 9.0% below long-term 85 MMT baseline.' },
    { season: '2014–15', harvestedMmt: 84.70, crushedMmt: 93.04, eventLabel: 'Mill Crush Surge', notes: 'Strong cross-border & regional mill draw pushed crushing to 93.04 MMT (+9.5% vs baseline).' },
    { season: '2015–16', harvestedMmt: 73.68, crushedMmt: 74.51, eventLabel: 'El Niño Contraction', notes: 'Moisture stress during 2015 Super El Niño curtailed both farm gate tonnage and crushing.' },
    { season: '2016–17', harvestedMmt: 52.26, crushedMmt: 37.31, eventLabel: 'Severe Drought', notes: 'Lowest Drought Trough: Farm harvest fell to 52.26 MMT & mill crushing plunged to 37.31 MMT due to acute fodder/seed diversion and drought.', highlight: 'trough' },
    { season: '2017–18', harvestedMmt: 82.98, crushedMmt: 95.39, eventLabel: 'V-Shaped Mill Rebound', notes: 'Aggressive mill procurement & high Adsali yields lifted crushing to 95.39 MMT.' },
    { season: '2018–19', harvestedMmt: 89.77, crushedMmt: 95.21, eventLabel: 'Surplus Plateau', notes: 'Both farm harvest (89.77 MMT) and mill crushing (95.21 MMT) exceeded the 85.0 MMT state baseline.' },
    { season: '2019–20', harvestedMmt: 69.31, crushedMmt: 54.53, eventLabel: 'Flood Impact', notes: 'Flood Impact: August 2019 Krishna-Panchganga inundation & 2018 dry planting lag reduced crushing to 54.53 MMT.', highlight: 'flood' },
    { season: '2020–21', harvestedMmt: 105.14, crushedMmt: 101.34, eventLabel: 'Strong Surplus', notes: 'Ample reservoir storage propelled harvest past 105 MMT (+23.7% above baseline).' },
    { season: '2021–22', harvestedMmt: 123.97, crushedMmt: 132.03, eventLabel: 'All-Time Record Peak', notes: 'All-Time Record Peak: Bumper harvest of 123.97 MMT and historic 132.03 MMT mill crush (+55.3% vs baseline).', highlight: 'peak' },
    { season: '2022–23', harvestedMmt: 112.09, crushedMmt: 105.53, eventLabel: 'Sustained High Volume', notes: '4th consecutive wet monsoon maintained harvest at 112.09 MMT and mill crushing at 105.53 MMT.' },
    { season: '2023–24', harvestedMmt: 109.97, crushedMmt: 107.62, eventLabel: 'Resilient Surplus', notes: 'High cane retention supported 109.97 MMT harvest and 107.62 MMT mill crush.' },
    { season: '2024–25', harvestedMmt: 85.23, crushedMmt: 85.44, eventLabel: 'Baseline Equilibrium', notes: 'Lagged 2023 El Niño impact brought harvest (85.23 MMT) and crush (85.44 MMT) right to the 85.0 MMT baseline.' },
    { season: '2025–26', harvestedMmt: 104.50, crushedMmt: 99.50, eventLabel: 'Strong Expansion', notes: '2024–25 normal monsoon recovery lifted farm harvest to 104.50 MMT and mill crushing to 99.50 MMT.' }
  ];

  const HARVEST_CRUSH_DATA = HARVEST_CRUSH_RAW.map(function (row) {
    const harvestDevPct = ((row.harvestedMmt - HARVEST_CRUSH_BASELINE_MMT) / HARVEST_CRUSH_BASELINE_MMT) * 100;
    const crushDevPct = ((row.crushedMmt - HARVEST_CRUSH_BASELINE_MMT) / HARVEST_CRUSH_BASELINE_MMT) * 100;
    const utilizationPct = (row.crushedMmt / row.harvestedMmt) * 100;
    const isSurplus = row.harvestedMmt >= HARVEST_CRUSH_BASELINE_MMT;
    return {
      season: row.season,
      harvestedMmt: row.harvestedMmt,
      crushedMmt: row.crushedMmt,
      harvestDevPct: Number(harvestDevPct.toFixed(2)),
      crushDevPct: Number(crushDevPct.toFixed(2)),
      utilizationPct: Number(utilizationPct.toFixed(1)),
      status: isSurplus ? 'Surplus (> 85 MMT)' : 'Deficit (< 85 MMT)',
      isSurplus: isSurplus,
      eventLabel: row.eventLabel,
      notes: row.notes,
      highlight: row.highlight || null
    };
  });

  // --------------------------------------------------------------------------
  // AUTHENTIC MAHARASHTRA SUGAR MILLS & GEOGRAPHIC PLOTS
  // --------------------------------------------------------------------------
  const SUGAR_MILLS = [
    {
        "millId":  "MILL-001",
        "id":  "MILL-001",
        "name":  "Mahatma Cooperative Sugar Factory Ltd. Dinakaranagar, Jamanee, Tal. Seloo, Dist. Vardha-441 115",
        "nameMr":  "महात्मा सहकारी साखर कारखाना लि. दिनकरनगर, जामणी, ता.सेलू, जि.वर्धा-441 115",
        "district":  "Wardha",
        "districtMr":  "वर्धा",
        "lat":  20.7453,
        "lng":  78.6022,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-002",
        "id":  "MILL-002",
        "name":  "Late Bapooravajee Deshamukh Cooperative Sugar Factory Ltd., Vela, Tal. Hinganaghat Dist. Vardha",
        "nameMr":  "स्व. बापूरावजी देशमुख सहकारी साखर कारखाना लि.,वेळा, ता.हिंगणघाट जि.वर्धा",
        "district":  "Wardha",
        "districtMr":  "वर्धा",
        "lat":  20.7453,
        "lng":  78.6022,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-003",
        "id":  "MILL-003",
        "name":  "Shri Tatyasaheb Kore Varana Cooperative Sugar Factory Ltd. Varananagar, Tal. Panhala, Dist. Kolhapoor 416116",
        "nameMr":  "श्री.तात्यासाहेब कोरे वारणा  सहकारी साखर कारखाना लि. वारणानगर,ता.पन्हाळा,जि.कोल्हापूर 416116",
        "district":  "Kolhapur",
        "districtMr":  "कोल्हापूर",
        "lat":  16.705,
        "lng":  74.2433,
        "capacityTcd":  12000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-004",
        "id":  "MILL-004",
        "name":  "Deshbhakt Ratnappa Anna Kunbhar Panchaganga Cooperative Sugar Factory Ltd. Ganganagar, Ichalakaranjee, Tal. Hatakanangale, Dist. Kolhapoor 416116",
        "nameMr":  "देशभक्त रत्नाप्पा अण्णा कुंभार पंचगंगा सहकारी साखर कारखाना लि. गंगानगर,इचलकरंजी,ता. हातकणंगले , जि.कोल्हापूर 416116",
        "district":  "Kolhapur",
        "districtMr":  "कोल्हापूर",
        "lat":  16.705,
        "lng":  74.2433,
        "capacityTcd":  5000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-005",
        "id":  "MILL-005",
        "name":  "Bhogavatee Cooperative Sugar Factory Li. Parite, Tal. Karaveer, Dist. Kolhapoor 416211",
        "nameMr":  "भोगावती सहकारी साखर कारखाना  लि. परिते, ता. करवीर, जि.कोल्हापूर 416211",
        "district":  "Kolhapur",
        "districtMr":  "कोल्हापूर",
        "lat":  16.705,
        "lng":  74.2433,
        "capacityTcd":  4000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-006",
        "id":  "MILL-006",
        "name":  "Doodhaganga Vedaganga Cooperative Sugar Factory Ltd.Bidree, Tal. Kagal, Dist. Kolhapoor 416208",
        "nameMr":  "दूधगंगा वेदगंगा सहकारी साखर कारखाना लि.बिद्री, ता. कागल , जि.कोल्हापूर 416208",
        "district":  "Kolhapur",
        "districtMr":  "कोल्हापूर",
        "lat":  16.705,
        "lng":  74.2433,
        "capacityTcd":  7500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-007",
        "id":  "MILL-007",
        "name":  "Kunbhee Kasaree Cooperative Sugar Factory Ltd.Kuditre, Tal. Karaveer, Dist. Kolhapoor 416204",
        "nameMr":  "कुंभी कासारी सहकारी साखर कारखाना लि.कुडित्रे,ता.करवीर,जि.कोल्हापूर 416204",
        "district":  "Kolhapur",
        "districtMr":  "कोल्हापूर",
        "lat":  16.705,
        "lng":  74.2433,
        "capacityTcd":  5000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-008",
        "id":  "MILL-008",
        "name":  "Shri Datt Cooperative Sugar Factory Ltd.Asoorleporle, Tal. Panhala Dist. Kolhapoor 416229",
        "nameMr":  "श्री दत्त सहकारी साखर कारखाना लि.असूर्लेपोर्ले,ता. पन्हाळा जि.कोल्हापूर 416229",
        "district":  "Kolhapur",
        "districtMr":  "कोल्हापूर",
        "lat":  16.705,
        "lng":  74.2433,
        "capacityTcd":  10000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-009",
        "id":  "MILL-009",
        "name":  "Daulat Shetkari Cooperative Sugar Factory Ltd.Halakarnee, Tal. Chandagad, Dist. Kolhapoor 416552",
        "nameMr":  "दौलत शेतकरी सहकारी साखर कारखाना लि.हलकर्णी, ता.चंदगड,जि.कोल्हापूर 416552",
        "district":  "Kolhapur",
        "districtMr":  "कोल्हापूर",
        "lat":  16.705,
        "lng":  74.2433,
        "capacityTcd":  3500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-010",
        "id":  "MILL-010",
        "name":  "Aappasaheb Nalavade Gadahinglaj Taluka Cooperative Sugar Factory Ltd.Haralee Tal. Gadahinglaj Dist. Kolhapoor-416502",
        "nameMr":  "आप्पासाहेब नलावडे गडहिंग्लज तालुका सहकारी साखर कारखाना लि.हरळी ता.गडहिंग्लज जि.कोल्हापूर-416502",
        "district":  "Kolhapur",
        "districtMr":  "कोल्हापूर",
        "lat":  16.705,
        "lng":  74.2433,
        "capacityTcd":  2000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-011",
        "id":  "MILL-011",
        "name":  "Shri Datt Shetkari Cooperative Sugar Factory Ltd.Shirol, Tal. Shirol Dist. Kolhapoor-416120",
        "nameMr":  "श्री दत्त शेतकरी सहकारी साखर कारखाना लि.शिरोळ , ता.शिरोळ जि.कोल्हापूर-416120",
        "district":  "Kolhapur",
        "districtMr":  "कोल्हापूर",
        "lat":  16.705,
        "lng":  74.2433,
        "capacityTcd":  12000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-012",
        "id":  "MILL-012",
        "name":  "Chhatrapatee Shahoo Cooperative Sugar Factory Ltd. Kagal, Tal. Kagal, Dist. Kolhapoor 416126",
        "nameMr":  "छत्रपती शाहू सहकारी साखर कारखाना लि. कागल,ता.कागल,जि.कोल्हापूर 416126",
        "district":  "Kolhapur",
        "districtMr":  "कोल्हापूर",
        "lat":  16.705,
        "lng":  74.2433,
        "capacityTcd":  7500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-013",
        "id":  "MILL-013",
        "name":  "Chhatrapatee Rajaram Cooperative Sugar Factory Ltd., KasababavadaTal. Karaveer, Dist. Kolhapoor 416006",
        "nameMr":  "छत्रपती राजाराम सहकारी साखर कारखाना म,कसबाबावडाता.करवीर,जि.कोल्हापूर 416006",
        "district":  "Kolhapur",
        "districtMr":  "कोल्हापूर",
        "lat":  16.705,
        "lng":  74.2433,
        "capacityTcd":  3500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-014",
        "id":  "MILL-014",
        "name":  "Kallappanna Aavade Javahar Shetkari Cooperative Sugar Factory Ltd.Hooparee, Tal. Hatakanangale, Dist. Kolhapoor 416203",
        "nameMr":  "कल्लाप्पाण्णा आवाडे जवाहर शेतकरी सहकारी साखर कारखाना लि.हूपरी ,ता.हातकनंगले,जि.कोल्हापूर 416203",
        "district":  "Kolhapur",
        "districtMr":  "कोल्हापूर",
        "lat":  16.705,
        "lng":  74.2433,
        "capacityTcd":  16000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-015",
        "id":  "MILL-015",
        "name":  "Aajara Shetkari Cooperative Sugar Factory Ltd.Gavase, Tal. Aajara, Dist. Kolhapoor 416505",
        "nameMr":  "आजरा शेतकरी सहकारी साखर कारखाना लि.गवसे,ता.आजरा,जि.कोल्हापूर 416505",
        "district":  "Kolhapur",
        "districtMr":  "कोल्हापूर",
        "lat":  16.705,
        "lng":  74.2433,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-016",
        "id":  "MILL-016",
        "name":  "PadmaShri Do.Dee.Vay. Patil Cooperative Sugar Factory Ltd.Jnyanashanteenagar, Tal. Gaganabavada, Dist. Kolhapoor",
        "nameMr":  "पद्मश्री डॉ.डी.वाय. पाटिल सहकारी साखर कारखाना लि.ज्ञानशांतीनगर, ता.गगनबावडा, जि.कोल्हापूर",
        "district":  "Kolhapur",
        "districtMr":  "कोल्हापूर",
        "lat":  16.705,
        "lng":  74.2433,
        "capacityTcd":  5000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-017",
        "id":  "MILL-017",
        "name":  "Udayasinh Gayakavad Cooperative Sugar Factory Ltd.Sonavade-Banbavade, Tal. Shahoovadee, Dist. Kolhapoor",
        "nameMr":  "उदयसिंह गायकवाड सहकारी साखर कारखाना लि.सोनवडे-बांबवडे,ता.शाहूवाडी ,जि.कोल्हापूर",
        "district":  "Kolhapur",
        "districtMr":  "कोल्हापूर",
        "lat":  16.705,
        "lng":  74.2433,
        "capacityTcd":  6000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-018",
        "id":  "MILL-018",
        "name":  "Sahayadree Cooperative Sugar Factory Ltd.Indumateenagar, Post Dhamod, Tal. Radhanagaree, Dist. Kolhapoor- 416211",
        "nameMr":  "सहयाद्री सहकारी साखर कारखाना लि.इंदुमतीनगर, पो.धामोड, ता.राधानगरी , जि.कोल्हापूर- 416211",
        "district":  "Kolhapur",
        "districtMr":  "कोल्हापूर",
        "lat":  16.705,
        "lng":  74.2433,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-019",
        "id":  "MILL-019",
        "name":  "Sharad Cooperative Sugar Factory Ltd. Post Narande, Tal. Hatakanangale, Dist. Kolhapoor 416110",
        "nameMr":  "शरद सहकारी साखर कारखाना लि. पो.नरंदे, ता.हातकणंगले, जि.कोल्हापूर 416110",
        "district":  "Kolhapur",
        "districtMr":  "कोल्हापूर",
        "lat":  16.705,
        "lng":  74.2433,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-020",
        "id":  "MILL-020",
        "name":  "Sadashivarav Mandalik Cooperative Sugar Factory Ltd.Sadashivanagar, Hameedavada-Kaulage, Tal. Kagal, Dist. Kolhapoor 416235",
        "nameMr":  "सदाशिवराव मंडलिक सहकारी साखर कारखाना लि.सदाशिवनगर,हमीदवाडा-कौलगे,ता.कागल,जि.कोल्हापूर 416235",
        "district":  "Kolhapur",
        "districtMr":  "कोल्हापूर",
        "lat":  16.705,
        "lng":  74.2433,
        "capacityTcd":  4000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-021",
        "id":  "MILL-021",
        "name":  "Indira Gandhee Mahila Cooperative Sugar Factory Ltd.Tanbhale, Tal. Bhudaragad, Dist. Kolhapoor",
        "nameMr":  "इंदिरा गांधी महिला सहकारी साखर कारखाना लि.तांभाळे, ता.भुदरगड,जि.कोल्हापूर",
        "district":  "Kolhapur",
        "districtMr":  "कोल्हापूर",
        "lat":  16.705,
        "lng":  74.2433,
        "capacityTcd":  4000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-022",
        "id":  "MILL-022",
        "name":  "Bhudaragad Talooka Cooperative Sugar Factory Ltd. Navale, Tal. Bhudaragad, Dist. Kolhapoor",
        "nameMr":  "भुदरगड तालूका सहकारी साखर कारखाना म. नवले, ता.भुदरगड,जि.कोल्हापूर",
        "district":  "Kolhapur",
        "districtMr":  "कोल्हापूर",
        "lat":  16.705,
        "lng":  74.2433,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-023",
        "id":  "MILL-023",
        "name":  "Bhudaragad Talooka Cooperative Sugar Factory Ltd. Devarde Tal. Bhudaragad, Dist. Kolhapoor",
        "nameMr":  "भुदरगड तालूका सहकारी साखर कारखाना म. देवर्डे ता.भुदरगड ,जि.कोल्हापूर",
        "district":  "Kolhapur",
        "districtMr":  "कोल्हापूर",
        "lat":  16.705,
        "lng":  74.2433,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-024",
        "id":  "MILL-024",
        "name":  "Kha.Balasaheb Mane Cooperative Sugar Factory Ltd., Shirol, Tal. Shirol, Dist. Kolhapoor",
        "nameMr":  "खा.बाळासाहेब माने सहकारी साखर कारखाना म,शिरोळ, ता.शिरोळ,जि.कोल्हापूर",
        "district":  "Kolhapur",
        "districtMr":  "कोल्हापूर",
        "lat":  16.705,
        "lng":  74.2433,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-025",
        "id":  "MILL-025",
        "name":  "Parashooram Cooperative Sugar Factory Ltd., Chipaloon, Tal. Chipaloon, Dist. Ratnagiree",
        "nameMr":  "परशूराम सहकारी साखर कारखाना म,चिपळूण, ता.चिपळूण,जि.रत्नागिरी",
        "district":  "Ratnagiri",
        "districtMr":  "रत्नागिरी",
        "lat":  16.9902,
        "lng":  73.312,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-026",
        "id":  "MILL-026",
        "name":  "Lakshmee Cooperative Sugar Factory Ltd.Kodabire, Tal. Sangameshvar, Dist. Ratnagiree",
        "nameMr":  "लक्ष्मी सहकारी साखर कारखाना म.कोडबिरे, ता.संगमेश्वर, जि.रत्नागिरी",
        "district":  "Ratnagiri",
        "districtMr":  "रत्नागिरी",
        "lat":  16.9902,
        "lng":  73.312,
        "capacityTcd":  300,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-027",
        "id":  "MILL-027",
        "name":  "Vasantadada Shetkari Cooperative Sugar Factory Ltd. Tal. Miraj, Dist. Sangalee 416 416",
        "nameMr":  "वसंतदादा शेतकरी सहकारी साखर कारखाना लि. ता.मिरज , जि.सांगली 416 416",
        "district":  "Sangli",
        "districtMr":  "सांगली",
        "lat":  16.8524,
        "lng":  74.5815,
        "capacityTcd":  7500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-028",
        "id":  "MILL-028",
        "name":  "Vishvasarav Naeek Cooperative Sugar Factory Ltd. Yashavantanagar, Tal. Shirala, Dist. Sangalee 415408",
        "nameMr":  "विश्वासराव नाईक सहकारी साखर कारखाना लि. यशवंतनगर, ता.शिराळा,जि.सांगली 415408",
        "district":  "Sangli",
        "districtMr":  "सांगली",
        "lat":  16.8524,
        "lng":  74.5815,
        "capacityTcd":  7000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-029",
        "id":  "MILL-029",
        "name":  "Rajaramabapoo Patil Cooperative Sugar Factory Ltd. Rajaramanagar, Post Sakharale, Tal. Valava, Dist. Sangalee -415414",
        "nameMr":  "राजारामबापू पाटिल सहकारी साखर कारखाना लि. राजारामनगर,पो. साखराळे ,ता.वाळवा,जि.सांगली -415414",
        "district":  "Sangli",
        "districtMr":  "सांगली",
        "lat":  16.8524,
        "lng":  74.5815,
        "capacityTcd":  7000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-030",
        "id":  "MILL-030",
        "name":  "Padamabhooshan Krateeveer Do.Naganathaanna Naeekavadee Hootatma Kisan Aahir Cooperative Sugar Factory Ltd. Naganathaannanagar, At Post Naganathaannanagar, Tal. Valava District-Sangalee",
        "nameMr":  "पदमभूषण क्रातीवीर डॉ.नागनाथअण्णा नाईकवडी हूतात्मा किसन आहिर सहकारी साखर कारखाना लि. नागनाथअण्णानगर, मु.पो.नागनाथअण्णानगर , ता.वाळवा जिल्हा-सांगली",
        "district":  "Sangli",
        "districtMr":  "सांगली",
        "lat":  16.8524,
        "lng":  74.5815,
        "capacityTcd":  5000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-031",
        "id":  "MILL-031",
        "name":  "Managanga Cooperative Sugar Factory Ltd. Sonarasidhdanagar, Tal. Aatapadee, Dist. Sangalee415 301",
        "nameMr":  "माणगंगा सहकारी साखर कारखाना लि. सोनारसिध्दनगर, ता.आटपाडी ,जि.सांगली415 301",
        "district":  "Sangli",
        "districtMr":  "सांगली",
        "lat":  16.8524,
        "lng":  74.5815,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-032",
        "id":  "MILL-032",
        "name":  "Shri Mahankalee Cooperative Sugar Factory Ltd. Kavathemahankal, Tal. Kavathemahankal, Dist. Sangalee",
        "nameMr":  "श्री महांकाली सहकारी साखर कारखाना लि. कवठेमहांकाळ , ता.कवठेमहांकाळ,जि.सांगली",
        "district":  "Sangli",
        "districtMr":  "सांगली",
        "lat":  16.8524,
        "lng":  74.5815,
        "capacityTcd":  2000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-033",
        "id":  "MILL-033",
        "name":  "Yashavant Cooperative Sugar Factory Ltd.Nagevadee, Tal. Khanapoor Dist. Sangalee-415 311",
        "nameMr":  "यशवंत सहकारी साखर कारखाना लि.नागेवाडी, ता.खानापूर जि.सांगली-415 311",
        "district":  "Sangli",
        "districtMr":  "सांगली",
        "lat":  16.8524,
        "lng":  74.5815,
        "capacityTcd":  1750,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-034",
        "id":  "MILL-034",
        "name":  "Tasagav Taluka Cooperative Sugar Factory Ltd.Turachee Tal. Tasaganv Dist. Sangalee- 416312",
        "nameMr":  "तासगाव तालुका सहकारी साखर कारखाना लि.तुरची ता.तासगांव जि.सांगली- 416312",
        "district":  "Sangli",
        "districtMr":  "सांगली",
        "lat":  16.8524,
        "lng":  74.5815,
        "capacityTcd":  2700,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-035",
        "id":  "MILL-035",
        "name":  "Do. Patangarav Kadam Sonahira Cooperative Sugar Factory Ltd. Mohanarav Kadamanagar, Vangee, Tal. Kadeganv, Dist. Sangalee 415 305",
        "nameMr":  "डॉ. पतंगराव कदम सोनहिरा सहकारी साखर कारखाना लि. मोहनराव कदमनगर, वांगी,ता.कडेगांव, जि.सांगली 415 305",
        "district":  "Sangli",
        "districtMr":  "सांगली",
        "lat":  16.8524,
        "lng":  74.5815,
        "capacityTcd":  5500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-036",
        "id":  "MILL-036",
        "name":  "Raje Vijayasinh Daphale Talooka Cooperative Sugar Factory Ltd.Tipehalalee, Tal. Jat, Dist. Sangalee-416 404",
        "nameMr":  "राजे विजयसिंह डफळे  तालूका सहकारी साखर कारखाना लि.तिपेहळळी,ता.जत, जि.सांगली-416 404",
        "district":  "Sangli",
        "districtMr":  "सांगली",
        "lat":  16.8524,
        "lng":  74.5815,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-037",
        "id":  "MILL-037",
        "name":  "Dongaraee Sagareshvaree Shetkari Sahakaree Sakhrar Karakhana Li. Rayaganv, Post Hinganaganv, Tal. Kadeganv, Dist. Sangalee.",
        "nameMr":  "डोंगराई सागरेश्वरी शेतकरी सहकारी साख्रर कारखाना लि. रायगांव,पो.हिंगणगांव,ता.कडेगांव, जि. सांगली.",
        "district":  "Sangli",
        "districtMr":  "सांगली",
        "lat":  16.8524,
        "lng":  74.5815,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-038",
        "id":  "MILL-038",
        "name":  "Mohanarav Shinde Cooperative Sugar Factory Ltd. Mohananagar, Post Aarag, Tal. Miraj Dist. Sangalee 416 401",
        "nameMr":  "मोहनराव शिंदे सहकारी साखर कारखाना लि. मोहननगर, पो.आरग, ता. मिरज जि.सांगली 416 401",
        "district":  "Sangli",
        "districtMr":  "सांगली",
        "lat":  16.8524,
        "lng":  74.5815,
        "capacityTcd":  4000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-039",
        "id":  "MILL-039",
        "name":  "Ninaeedevee Cooperative Sugar Factory Ltd.Kokarud, Karungalee, Tal. Shirala, Dist. Sangalee 415 405",
        "nameMr":  "निनाईदेवी सहकारी साखर कारखाना लि.कोकरुड, करुंगळी, ता.शिराळा, जि.सांगली 415 405",
        "district":  "Sangli",
        "districtMr":  "सांगली",
        "lat":  16.8524,
        "lng":  74.5815,
        "capacityTcd":  5000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-040",
        "id":  "MILL-040",
        "name":  "Krantiagranee Do.Jee.Dee.Bapoo Lad Cooperative Sugar Factory Ltd.Kundal, Tal. Paloos, Dist. Sangalee - 416309",
        "nameMr":  "क्रांतिअग्रणी डॉ.जी.डी.बापू लाड सहकारी साखर कारखाना लि.कुंडल ,ता.पलूस, जि.सांगली - 416309",
        "district":  "Sangli",
        "districtMr":  "सांगली",
        "lat":  16.8524,
        "lng":  74.5815,
        "capacityTcd":  7500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-041",
        "id":  "MILL-041",
        "name":  "Shetkari Cooperative Sugar Factory Ltd.Sonee Kokale, Tal. Kavathemahankal, Dist. Sangalee.",
        "nameMr":  "शेतकरी सहकारी साखर कारखाना लि.सोनी कोकळे, ता.कवठेमहांकाळ,जि.सांगली.",
        "district":  "Sangli",
        "districtMr":  "सांगली",
        "lat":  16.8524,
        "lng":  74.5815,
        "capacityTcd":  2700,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-042",
        "id":  "MILL-042",
        "name":  "Sarvoday Cooperative Sugar Factory Ltd.Karandavadee, Tal. Valava, Dist. Sangalee-41 301",
        "nameMr":  "सर्वोदय सहकारी साखर कारखाना लि.कारंदवाडी, ता. वाळवा, जि.सांगली-41 301",
        "district":  "Sangli",
        "districtMr":  "सांगली",
        "lat":  16.8524,
        "lng":  74.5815,
        "capacityTcd":  3500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-043",
        "id":  "MILL-043",
        "name":  "Janata Cooperative Sugar Factory Ltd., Shirashee, Dist. Sangalee",
        "nameMr":  "जनता सहकारी साखर कारखाना म,शिरशी,  जि.सांगली",
        "district":  "Sangli",
        "districtMr":  "सांगली",
        "lat":  16.8524,
        "lng":  74.5815,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-044",
        "id":  "MILL-044",
        "name":  "Malegav Cooperative Sugar Factory Ltd. Shivanagara(Bu.), Tal. Baramatee Dist. Pune-413 116",
        "nameMr":  "माळेगाव सहकारी साखर कारखाना लि. शिवनगर(बु.),ता.बारामती जि.पुणे-413 116",
        "district":  "Pune",
        "districtMr":  "पुणे",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  7500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-045",
        "id":  "MILL-045",
        "name":  "Chhatrapatee Cooperative Sugar Factory Ltd.Bhavaneenagar, Tal. Indapoor, Dist. Pune 413 104.",
        "nameMr":  "छत्रपती सहकारी साखर कारखाना लि.भवानीनगर, ता.इंदापूर,जि.पुणे 413 104.",
        "district":  "Pune",
        "districtMr":  "पुणे",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  6500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-046",
        "id":  "MILL-046",
        "name":  "Someshvar Cooperative Sugar Factory Ltd.Someshvaranagar, Tal. Baramatee, Dist. Pune 412 306",
        "nameMr":  "सोमेश्वर सहकारी साखर कारखाना लि.सोमेश्वरनगर, ता.बारामती,जि.पुणे 412 306",
        "district":  "Pune",
        "districtMr":  "पुणे",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  7500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-047",
        "id":  "MILL-047",
        "name":  "Yashavant Cooperative Sugar Factory Ltd.Theoor, Tal. Havelee, Dist. Pune",
        "nameMr":  "यशवंत सहकारी साखर कारखाना लि.थेऊर,ता.हवेली, जि.पुणे",
        "district":  "Pune",
        "districtMr":  "पुणे",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-048",
        "id":  "MILL-048",
        "name":  "Bhima Cooperative Sugar Factory Ltd. Madhukaranagar, Patas, Tal. Daud, Dist. Pune-412 219",
        "nameMr":  "भिमा सहकारी साखर कारखाना लि. मधुकरनगर,पाटस,ता.दौड,जि.पुणे-412 219",
        "district":  "Pune",
        "districtMr":  "पुणे",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  5000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-049",
        "id":  "MILL-049",
        "name":  "Shri Vighnahar Cooperative Sugar Factory Ltd.Nivrutteenagar (Dhalevadee), Post Shirolee, Tal. Joonnar, Dist. Pune 410511",
        "nameMr":  "श्री विघ्नहर सहकारी साखर कारखाना लि.निवृत्तीनगर (ढालेवाडी), पो.शिरोली, ता.जून्नर ,जि.पुणे 410511",
        "district":  "Pune",
        "districtMr":  "पुणे",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  7500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-050",
        "id":  "MILL-050",
        "name":  "Karmayogi Shankararavajee Pateel Cooperative Sugar Factory Ltd. Mahatma Phulenagar, Post Bijavadee, Tal. Indapoor, Dist. Pune 413 106.",
        "nameMr":  "कर्मयोगी शंकररावजी पाटील  सहकारी साखर कारखाना लि.  महात्मा फुलेनगर, पो.बिजवडी, ता.इंदापूर, जि.पुणे 413 106.",
        "district":  "Pune",
        "districtMr":  "पुणे",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  8000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-051",
        "id":  "MILL-051",
        "name":  "Rajagad Cooperative Sugar Factory Ltd. Anantanagar-Nigade, Tal. Bhor, Dist. Pune-412205",
        "nameMr":  "राजगड सहकारी साखर कारखाना लि. अनंतनगर-निगडे, ता.भोर, जि.पुणे-412205",
        "district":  "Pune",
        "districtMr":  "पुणे",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-052",
        "id":  "MILL-052",
        "name":  "Ravasahebadada Pavar Ghodaganga Cooperative Sugar Factory Ltd.Ravasahebanagar, Post Nhavare, Tal. Shirur, Dist. Pune 412 211.",
        "nameMr":  "रावसाहेबदादा पवार घोडगंगा सहकारी साखर कारखाना लि.रावसाहेबनगर,पो.न्हावरे,ता.शिरुर,जि.पुणे 412 211.",
        "district":  "Pune",
        "districtMr":  "पुणे",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  5000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-053",
        "id":  "MILL-053",
        "name":  "Shri Sant Tukaram Cooperative Sugar Factory Ltd. Kasarasaee Darunbre, Tal. Mulashee, Dist. Pune 410 506.",
        "nameMr":  "श्री संत तुकाराम सहकारी साखर कारखाना लि. कासारसाई दारुंब्रे ,ता.मुळशी,जि.पुणे 410 506.",
        "district":  "Pune",
        "districtMr":  "पुणे",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-054",
        "id":  "MILL-054",
        "name":  "Bhimashankar Cooperative Sugar Factory Ltd. Dattatrayanagar, Paraganv Tarphe Avasaree Bu. Tal. Aanbegav, Dist. Pune 412 406.",
        "nameMr":  "भिमाशंकर सहकारी साखर कारखाना लि. दत्तात्रयनगर, पारगांव तर्फे अवसरी बु. ता.आंबेगाव,जि.पुणे 412 406.",
        "district":  "Pune",
        "districtMr":  "पुणे",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  6000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-055",
        "id":  "MILL-055",
        "name":  "Nira Bhima Cooperative Sugar Factory Ltd.Shahajeenagar, Post Redanee, Tal. Indapoor, Dist. Pune 413 114.",
        "nameMr":  "निरा भिमा सहकारी साखर कारखाना लि.शहाजीनगर, पो.रेडणी,ता. इंदापूर,जि.पुणे 413  114.",
        "district":  "Pune",
        "districtMr":  "पुणे",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  3500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-056",
        "id":  "MILL-056",
        "name":  "Daud Cooperative Sugar Factory Ltd., Daud, Tal. Daud, Dist. Pune",
        "nameMr":  "दौड सहकारी साखर कारखाना म,दौड,ता.दौड,जि.पुणे",
        "district":  "Pune",
        "districtMr":  "पुणे",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-057",
        "id":  "MILL-057",
        "name":  "Shreeram Cooperative Sugar Factory Ltd. Phalatan, Dist. Satara- 415 523.",
        "nameMr":  "श्रीराम सहकारी साखर कारखाना लि.  फलटण,जि.सातारा- 415 523.",
        "district":  "Satara",
        "districtMr":  "सातारा",
        "lat":  17.6805,
        "lng":  74.0183,
        "capacityTcd":  4950,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-058",
        "id":  "MILL-058",
        "name":  "Yashavantarav Mohite Krushna Cooperative Sugar Factory Ltd. Rethare Bu., Tal. Karad, Dist. Satara-415 108.",
        "nameMr":  "यशवंतराव मोहिते कृष्णा सहकारी साखर कारखाना लि. रेठरे बु., ता.कराड,जि.सातारा-415 108.",
        "district":  "Satara",
        "districtMr":  "सातारा",
        "lat":  17.6805,
        "lng":  74.0183,
        "capacityTcd":  12000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-059",
        "id":  "MILL-059",
        "name":  "Kisanaveer Satara Cooperative Sugar Factory Ltd. Mu.P. Kisanaveeranagar, Tal. Vaee, Dist. Satara-415 530.",
        "nameMr":  "किसनवीर सातारा सहकारी साखर कारखाना लि. मु.प. किसनवीरनगर, ता.वाई,जि.सातारा-415 530.",
        "district":  "Satara",
        "districtMr":  "सातारा",
        "lat":  17.6805,
        "lng":  74.0183,
        "capacityTcd":  4000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-060",
        "id":  "MILL-060",
        "name":  "Sahayadree Cooperative Sugar Factory Ltd. Yashavantanagar, Tal. Karad Dist. Satara-415 115.",
        "nameMr":  "सहयाद्री सहकारी साखर कारखाना लि. यशवंतनगर,ता.कराड जि.सातारा-415 115.",
        "district":  "Satara",
        "districtMr":  "सातारा",
        "lat":  17.6805,
        "lng":  74.0183,
        "capacityTcd":  11000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-061",
        "id":  "MILL-061",
        "name":  "Loknete Balasaheb Desaee Cooperative Sugar Factory Ltd. At Post Daulatanagar, Maralee, Tal. Patan, Dist. Satara-415 211",
        "nameMr":  "लोकनेते बाळासाहेब देसाई सहकारी साखर कारखाना लि. मु.पो.दौलतनगर,मरळी,ता.पाटण,जि.सातारा-415 211",
        "district":  "Satara",
        "districtMr":  "सातारा",
        "lat":  17.6805,
        "lng":  74.0183,
        "capacityTcd":  3500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-062",
        "id":  "MILL-062",
        "name":  "Ajinkyatara Cooperative Sugar Factory Li. Shahoonagar, Post Shendre, Tal. Dist. Satara-415 519",
        "nameMr":  "अजिंक्यतारा सहकारी साखर कारखाना  लि. शाहूनगर,पो.शेंद्रे, ता.जि.सातारा-415 519",
        "district":  "Satara",
        "districtMr":  "सातारा",
        "lat":  17.6805,
        "lng":  74.0183,
        "capacityTcd":  4500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-063",
        "id":  "MILL-063",
        "name":  "Jarandeshvar Cooperative Sugar Factory Ltd. Chimanaganv, Tal. Koreganv, Dist. Satara",
        "nameMr":  "जरंडेश्वर सहकारी साखर कारखाना लि. चिमणगांव,ता.कोरेगांव,जि.सातारा",
        "district":  "Satara",
        "districtMr":  "सातारा",
        "lat":  17.6805,
        "lng":  74.0183,
        "capacityTcd":  10000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-064",
        "id":  "MILL-064",
        "name":  "Khandala Taluka Shetkari Cooperative Sugar Factory Ltd. Mhavashee, Tal. Khandala, Dist. Satara",
        "nameMr":  "खंडाळा तालुका शेतकरी सहकारी साखर कारखाना लि.  म्हावशी, ता. खंडाळा,जि.सातारा",
        "district":  "Satara",
        "districtMr":  "सातारा",
        "lat":  17.6805,
        "lng":  74.0183,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-065",
        "id":  "MILL-065",
        "name":  "Rayat Cooperative Sugar Factory Ltd. Shevalevadee, Mhasolee, Tal. Karad, Dist. Satara-415 111",
        "nameMr":  "रयत सहकारी साखर कारखाना लि. शेवाळेवाडी,म्हासोली,ता.कराड,जि.सातारा-415 111",
        "district":  "Satara",
        "districtMr":  "सातारा",
        "lat":  17.6805,
        "lng":  74.0183,
        "capacityTcd":  6000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-066",
        "id":  "MILL-066",
        "name":  "Pratapagad Cooperative Sugar Factory Ltd.At Post Sonaganv, Karandoshee, Tal. Javalee Dist. Satara-415 530",
        "nameMr":  "प्रतापगड सहकारी साखर कारखाना लि.मु.पो.सोनगांव, करंदोशी, ता.जावळी जि.सातारा-415 530",
        "district":  "Satara",
        "districtMr":  "सातारा",
        "lat":  17.6805,
        "lng":  74.0183,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-067",
        "id":  "MILL-067",
        "name":  "Tulajabhavaneedevee Cooperative Sugar Factory",
        "nameMr":  "तुळजाभवानीदेवी सहकारी साखर कारखाना",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-068",
        "id":  "MILL-068",
        "name":  "Sanpatarav Deshamukh Cooperative Sugar Factory, Khatav",
        "nameMr":  "संपतराव देशमुख सहकारी साखर कारखाना, खटाव",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-069",
        "id":  "MILL-069",
        "name":  "Phalatan Taluka Cooperative Sugar Factory, Sakharavadee",
        "nameMr":  "फलटण तालुका सहकारी साखर कारखाना, साखरवाडी",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-070",
        "id":  "MILL-070",
        "name":  "Deedeeen Esaephae Li., Havaragav, Dist. Dharashiv",
        "nameMr":  "डीडीएन एसएफए लि., हावरगाव, जि. धाराशिव",
        "district":  "Dharashiv",
        "districtMr":  "धाराशिव",
        "lat":  18.186,
        "lng":  76.0419,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-071",
        "id":  "MILL-071",
        "name":  "Dharashiv Shugar Mils Li., , Chorakhalee, Tal. Kalanb, Dist. Dharashiv",
        "nameMr":  "धाराशिव शुगर मिल्स लि., , चोराखळी, ता.कळंब, जि. धाराशिव",
        "district":  "Dharashiv",
        "districtMr":  "धाराशिव",
        "lat":  18.186,
        "lng":  76.0419,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-072",
        "id":  "MILL-072",
        "name":  "Necharal Shugar ॲnd Alaeed Indastreej Li., Ranjanee, Tal. Kalanb, Dist. Dharashiv",
        "nameMr":  "नॅचरल शुगर ॲन्ड अलाईड इंडस्ट्रीज लि. , रांजनी, ता. कळंब, जि.धाराशिव",
        "district":  "Dharashiv",
        "districtMr":  "धाराशिव",
        "lat":  18.186,
        "lng":  76.0419,
        "capacityTcd":  5000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-073",
        "id":  "MILL-073",
        "name":  "Lokamangal Maoolee Indastreej Li., Khed Bu., Tal. Lohara, Dist. Dharashiv",
        "nameMr":  "लोकमंगल माऊली इंडस्ट्रीज लि. , खेड बु., ता. लोहारा, जि. धाराशिव",
        "district":  "Dharashiv",
        "districtMr":  "धाराशिव",
        "lat":  18.186,
        "lng":  76.0419,
        "capacityTcd":  6000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-074",
        "id":  "MILL-074",
        "name":  "Bhairavanath Shugar Varks Li., Sonaree, Tal. Paranda, Dist. Dharashiv",
        "nameMr":  "भैरवनाथ शुगर वर्क्स लि. , सोनारी, ता. परंडा, जि. धाराशिव",
        "district":  "Dharashiv",
        "districtMr":  "धाराशिव",
        "lat":  18.186,
        "lng":  76.0419,
        "capacityTcd":  3500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-075",
        "id":  "MILL-075",
        "name":  "Kancheshvar Shugar Li., Mangaloor, Tal. Tulajapoor, Dist. Dharashiv",
        "nameMr":  "कंचेश्वर शुगर लि. , मंगळूर, ता. तुळजापूर, जि. धाराशिव",
        "district":  "Dharashiv",
        "districtMr":  "धाराशिव",
        "lat":  18.186,
        "lng":  76.0419,
        "capacityTcd":  3500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-076",
        "id":  "MILL-076",
        "name":  "Bhimashankar Shugar Mils Li., Paraganv, Tal. Vashee, Dist. Dharashiv",
        "nameMr":  "भिमाशंकर शुगर मिल्स लि. , पारगांव, ता. वाशी, जि. धाराशिव",
        "district":  "Dharashiv",
        "districtMr":  "धाराशिव",
        "lat":  18.186,
        "lng":  76.0419,
        "capacityTcd":  500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-077",
        "id":  "MILL-077",
        "name":  "Aayan Maltitred Elaelapee ( Banaganga Cooperative Sugar Factory Ltd. Ha Bhadayane, Idajavala, Tal. Bhoom, Dist. Dharashiv",
        "nameMr":  "आयान मल्टिट्रेड एलएलपी  ( बाणगंगा सहकारी साखर कारखाना लि. हा भाडयाने  , इडाजवळा, ता.भूम, जि.धाराशिव",
        "district":  "Dharashiv",
        "districtMr":  "धाराशिव",
        "lat":  18.186,
        "lng":  76.0419,
        "capacityTcd":  4000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-078",
        "id":  "MILL-078",
        "name":  "Gokul Shugars, Dhotree, Dakshin Solapoor, (Shri Tulajabhavanee Shetkari Cooperative Sugar Factory Ltd. Ha Bhadayane, Naladurg, Tal. Tulajapoor, Dist. Dharashiv",
        "nameMr":  "गोकुळ शुगर्स, धोत्री, दक्षिण सोलापूर,  (श्री तुळजाभवानी शेतकरी सहकारी साखर कारखाना लि. हा भाडयाने  , नळदुर्ग , ता. तुळजापूर, जि. धाराशिव",
        "district":  "Dharashiv",
        "districtMr":  "धाराशिव",
        "lat":  18.186,
        "lng":  76.0419,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-079",
        "id":  "MILL-079",
        "name":  "Kyunarjee Indastrij Li. (Bhaoosaheb Birajadar Cooperative Sugar Factory Ltd. Ha Bhadayane, Samudral, Tal. Umaraga, Dist. Dharashiv.",
        "nameMr":  "क्युनर्जी इंडस्ट्रिज लि.  (भाऊसाहेब बिराजदार सहकारी साखर कारखाना लि. हा भाडयाने , समुद्राळ, ता.उमरगा, जि.धाराशिव.",
        "district":  "Dharashiv",
        "districtMr":  "धाराशिव",
        "lat":  18.186,
        "lng":  76.0419,
        "capacityTcd":  4000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-080",
        "id":  "MILL-080",
        "name":  "Bhairavanath Shugars Pra.Li. (Shivashaktee Cooperative Sugar Factory Ltd. Ha Bhageedaree Tatvavar, Vashee, Dist. Dharashiv",
        "nameMr":  "भैरवनाथ शुगर्स प्रा.लि. (शिवशक्ती सहकारी साखर कारखाना लि. हा भागीदारी तत्वावर , वाशी, जि.धाराशिव",
        "district":  "Dharashiv",
        "districtMr":  "धाराशिव",
        "lat":  18.186,
        "lng":  76.0419,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-081",
        "id":  "MILL-081",
        "name":  "Do. Babasaheb Aanbedakar Cooperative Sugar Factory Ltd., Keshegav, Tal. Dist. Dharashiv",
        "nameMr":  "डॉ. बाबासाहेब आंबेडकर सहकारी साखर कारखाना लि. , केशेगाव, ता. जि. धाराशिव",
        "district":  "Dharashiv",
        "districtMr":  "धाराशिव",
        "lat":  18.186,
        "lng":  76.0419,
        "capacityTcd":  5000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-082",
        "id":  "MILL-082",
        "name":  "Shri Viththalasaee Cooperative Sugar Factory Ltd., Rajeev Gandheenagar, Murum, Tal. Umaraga, Dist. Dharashiv",
        "nameMr":  "श्री. विठ्ठलसाई सहकारी साखर कारखाना लि. , राजीव गांधीनगर, मुरुम, ता.उमरगा,जि.धाराशिव",
        "district":  "Dharashiv",
        "districtMr":  "धाराशिव",
        "lat":  18.186,
        "lng":  76.0419,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-083",
        "id":  "MILL-083",
        "name":  "MatoShri Lakshmee Shugar Kojanareshan Indastreej Li., Ruddevadee, Tal. Akkalakot, Dist. Solapoor",
        "nameMr":  "मातोश्री लक्ष्मी शुगर कोजनरेशन इंडस्ट्रीज  लि. , रुद्देवाडी, ता. अक्कलकोट, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  3500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-084",
        "id":  "MILL-084",
        "name":  "Vhipee Shugars Li., Tadaval, Tal. Akkalakot, Dist. Solapoor",
        "nameMr":  "व्हिपी शुगर्स लि. , तडवळ, ता. अक्कलकोट, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  4700,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-085",
        "id":  "MILL-085",
        "name":  "Babanaravajee Shinde Shugar Aॅnd Alaeed Indastreej Li., Turkapinpree, Tal. Barshee, Dist. Solapoor",
        "nameMr":  "बबनरावजी शिंदे शुगर अॅण्ड अलाईड इंडस्ट्रीज लि., तुर्कपिंप्री, ता. बार्शी, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  5000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-086",
        "id":  "MILL-086",
        "name":  "Indreshvar Shugar Mils Pra. Li, , Bhagavantanagar, Upalaee, Tal. Barshee, Dist. Solapoor",
        "nameMr":  "इंद्रेश्वर शुगर मिल्स प्रा. लि, , भगवंतनगर, उपळाई, ता. बार्शी, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-087",
        "id":  "MILL-087",
        "name":  "Yedeshvaree ॲgro PRoadkt Li.Yunit 02, Khamaganv Tal. Barshee",
        "nameMr":  "येडेश्वरी ॲग्रो प्रोडक्ट लि.युनिट 02 , खामगांव ता.बार्शी",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-088",
        "id":  "MILL-088",
        "name":  "Bhairavanath Shugar Varks Li., Vihal, Tal. Karamala, Dist. Solapoor",
        "nameMr":  "भैरवनाथ शुगर वर्क्स लि. , विहाळ, ता. करमाळा, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-089",
        "id":  "MILL-089",
        "name":  "Viththal Riphaind Shugars Li., Pande, Tal. Karamala, Dist. Solapoor",
        "nameMr":  "विठ्ठल रिफाइन्ड शुगर्स लि., पांडे, ता. करमाळा, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  5000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-090",
        "id":  "MILL-090",
        "name":  "Bhairavanath Shugar Varks Li., Aaleganv Bu., Tal. Madha, Dist. Solapoor",
        "nameMr":  "भैरवनाथ शुगर वर्क्स लि. , आलेगांव बु., ता. माढा, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-091",
        "id":  "MILL-091",
        "name":  "Viththal KarpeोReshan Li., Mhaisaganv, Tal. Madha, Dist. Solapoor",
        "nameMr":  "विठ्ठल कार्पेोरेशन लि., म्हैसगांव, ता. माढा, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  5000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-092",
        "id":  "MILL-092",
        "name":  "Onkar Sakhar Karakhana Pra. Li., Chandapooree, Tal. Malashiras, Dist. Solapoor",
        "nameMr":  "ओंकार साखर कारखाना प्रा. लि. , चांदापूरी, ता. माळशिरस, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-093",
        "id":  "MILL-093",
        "name":  "Di. Sasavad Malee Shugar Phektaree Li., Maleenagar, Tal. Malashiras, Dist. Solapoor",
        "nameMr":  "दि. सासवड माळी शुगर फॅक्टरी लि.  , माळीनगर, ता. माळशिरस, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  4500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-094",
        "id":  "MILL-094",
        "name":  "Avatade Shugars Li., Nadoor Tal. Mangalavedha, Dist. Solapoor",
        "nameMr":  "अवताडे शुगर्स लि.  , नदूर ता. मंगळवेढा, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  5000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-095",
        "id":  "MILL-095",
        "name":  "Bhairavanath Shugar Varks Li., Lavangee, Tal. Mangalavedha, Dist. Solapoor",
        "nameMr":  "भैरवनाथ शुगर  वर्क्स लि. , लवंगी, ता. मंगळवेढा, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-096",
        "id":  "MILL-096",
        "name":  "Yutopiyan Shugars Li., Kacharevadee, Tal. Mangalavedha, Dist. Solapoor",
        "nameMr":  "युटोपियन शुगर्स लि. , कचरेवाडी, ता. मंगळवेढा, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  3500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-097",
        "id":  "MILL-097",
        "name":  "Aashtee Shugar Li., Aashtee, Tal. Mohol, Dist. Solapoor",
        "nameMr":  "आष्टी शुगर लि. , आष्टी, ता. मोहोळ, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-098",
        "id":  "MILL-098",
        "name":  "Jakaraya Shugar Li., Vatavate, Tal. Mohol, Dist. Solapoor",
        "nameMr":  "जाकराया शुगर लि., वटवटे, ता. मोहोळ, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  3500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-099",
        "id":  "MILL-099",
        "name":  "Loknete Baburav Pateel Aँgro Indastrij Li., Lakshmeenagar, Anagar, Tal. Mohol, Dist. Solapoor",
        "nameMr":  "लोकनेते बाबुराव पाटील अँग्रो इंडस्ट्रिज लि. , लक्ष्मीनगर, अनगर, ता. मोहोळ, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  5500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-100",
        "id":  "MILL-100",
        "name":  "Lokamangal ॲgro Indastreej Li., Bibeedaraphal, Tal. Uttar Solapoor, Dist. Solapoor",
        "nameMr":  "लोकमंगल ॲग्रो इंडस्ट्रीज लि. , बिबीदारफळ, ता. उत्तर सोलापूर, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-101",
        "id":  "MILL-101",
        "name":  "Sidhdanath Shugar Mils Li., Tirhe, Tal. Uttar Solapoor, Dist. Solapoor",
        "nameMr":  "सिध्दनाथ शुगर मिल्स लि. , तिऱ्हे, ता. उत्तर सोलापूर, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  6000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-102",
        "id":  "MILL-102",
        "name":  "Sitaram Maharaj Sakhar Karakhana Pra. Li., Khardee, Tal. Pandharapoor, Dist. Solapoor",
        "nameMr":  "सिताराम महाराज साखर कारखाना प्रा. लि. , खर्डी, ता.पंढरपूर, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-103",
        "id":  "MILL-103",
        "name":  "Gokul Shugar Indastreej Li., Dhotree, Tal. Dakshin Solapoor, Dist. Solapoor",
        "nameMr":  "गोकुळ शुगर इंडस्ट्रीज लि. , धोत्री, ता. दक्षिण सोलापूर, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  3500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-104",
        "id":  "MILL-104",
        "name":  "Jayahind Shugar Pra. Li., Aachegav, Tal. Dakshin Solapoor, Dist. Solapoor",
        "nameMr":  "जयहिंद शुगर प्रा. लि. , आचेगाव, ता. दक्षिण सोलापूर, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  5000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-105",
        "id":  "MILL-105",
        "name":  "Lokamangal Shugar Ithenol ॲnd Kojanareshan Indastreej Li., Bhandarakavathe, Tal. Dakshin Solapoor, Dist. Solapoor",
        "nameMr":  "लोकमंगल शुगर इथेनॉल ॲन्ड कोजनरेशन इंडस्ट्रीज लि. , भंडारकवठे, ता. दक्षिण सोलापूर, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  6000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-106",
        "id":  "MILL-106",
        "name":  "Dharashiv Shugar Li.( Sangola Taluka Cooperative Sugar Factory Ltd. Ha Bhadayane, Vakee Shivane, Tal. Sangola, Dist. Solapoor",
        "nameMr":  "धाराशिव शुगर लि.( सांगोला तालुका सहकारी साखर कारखाना लि. हा भाडयाने  , वाकी शिवणे, ता. सांगोला, जि.सोलापूर",
        "district":  "Dharashiv",
        "districtMr":  "धाराशिव",
        "lat":  18.186,
        "lng":  76.0419,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-107",
        "id":  "MILL-107",
        "name":  "Shri Adinath Cooperative Sugar Factory Ltd., , Shelaganv Bhalavanee Post Jeoor Tal. Karamala Dist. Solapoor",
        "nameMr":  "श्री अदिनाथ सहकारी साखर कारखाना लि.,, शेलगांव भाळवणी पोस्ट जेऊर ता.करमाळा जि.सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-108",
        "id":  "MILL-108",
        "name":  "Shri Makaee Cooperative Sugar Factory Ltd., Makaeenagar, Mu. Bhilaravadee, Post Jintee, Tal. Karamala, Dist. Solapoor",
        "nameMr":  "श्री मकाई सहकारी साखर कारखाना लि. , मकाईनगर, मु. भिलारवाडी, पो. जिंती, ता. करमाळा, जि.सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-109",
        "id":  "MILL-109",
        "name":  "Shri Sant Kurmadas Cooperative Sugar Factory Ltd., Ganapatarav Sathenagar, Padasalee, Pinpaladara, Tal. Madha, Dist. Solapoor",
        "nameMr":  "श्री संत कुर्मदास सहकारी साखर कारखाना लि. , गणपतराव साठेनगर, पडसाळी, पिंपळदरा, ता. माढा, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-110",
        "id":  "MILL-110",
        "name":  "Sahakar Maharshi Shankararav Mohite Pateel Cooperative Sugar Factory Ltd., Shankaranagar, Akalooj, Tal. Malashiras, Dist. Solapoor",
        "nameMr":  "सहकार महर्षि शंकरराव मोहिते पाटील सहकारी साखर कारखाना लि. , शंकरनगर, अकलूज, ता. माळशिरस,जि.सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  7200,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-111",
        "id":  "MILL-111",
        "name":  "Shri Pandurang Cooperative Sugar Factory Ltd., Shreepoor, Tal. Malashiras, Dist. Solapoor",
        "nameMr":  "श्री. पांडुरंग सहकारी साखर कारखाना लि., श्रीपूर, ता. माळशिरस, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  6000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-112",
        "id":  "MILL-112",
        "name":  "Shri Shankar Cooperative Sugar Factory Ltd., At Post Sadashivanagar, Tal. Malashiras, Dist. Solapoor",
        "nameMr":  "श्री शंकर सहकारी साखर कारखाना लि. , मु.पो.सदाशिवनगर, ता. माळशिरस, जि.सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-113",
        "id":  "MILL-113",
        "name":  "Shri Sant Damajee Cooperative Sugar Factory Ltd., Mangalavedha, Tal. Mangalavedha, Dist. Solapoor",
        "nameMr":  "श्री. संत दामाजी सहकारी साखर कारखाना लि. , मंगळवेढा, ता. मंगळवेढा, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-114",
        "id":  "MILL-114",
        "name":  "Sahakar Shiromanee Vasantarav Kale Cooperative Sugar Factory Ltd., Chandrabhaganagar, Bhalavanee, Tal. Pandharapoor, Dist. Solapoor",
        "nameMr":  "सहकार शिरोमणी वसंतराव काळे सहकारी साखर कारखाना लि., चंद्रभागानगर, भाळवणी, ता. पंढरपूर, जि.सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  3500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-115",
        "id":  "MILL-115",
        "name":  "Shri Viththal Cooperative Sugar Factory Ltd., Venoonagar Tal. Pandharapoor Dist. Solapoor",
        "nameMr":  "श्री विठ्ठल सहकारी साखर कारखाना लि., वेणूनगर ता.पंढरपूर जि.सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  7500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-116",
        "id":  "MILL-116",
        "name":  "Viththalarav Shinde Cooperative Sugar Factory Ltd., Pinpalaner, Tal. Madha, Dist. Solapoor",
        "nameMr":  "विठ्ठलराव शिंदे सहकारी साखर कारखाना लि., पिंपळनेर, ता. माढा, जि.सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  11000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-117",
        "id":  "MILL-117",
        "name":  "Viththalarav Shinde Cooperative Sugar Factory Ltd. Yunit 2, Karakanb, Tal. Pandharapoor, Dist. Solapoor",
        "nameMr":  "विठ्ठलराव शिंदे सहकारी साखर कारखाना लि. युनिट 2 , करकंब,ता. पंढरपूर, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-118",
        "id":  "MILL-118",
        "name":  "Bhima Cooperative Sugar Factory Ltd., Takalee Sikandar, Ta .Mohol, Dist. Solapoor",
        "nameMr":  "भिमा सहकारी साखर कारखाना लि., टाकळी सिकंदर, ता .मोहोळ, जि. सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  5000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-119",
        "id":  "MILL-119",
        "name":  "Shri Sidhdeshvar Cooperative Sugar Factory Ltd., Kumathe, Tal. Uttar Solapoor, Dist. Solapoor",
        "nameMr":  "श्री. सिध्देश्वर सहकारी साखर कारखाना लि., कुमठे, ता. उत्तर सोलापूर, जि.सोलापूर",
        "district":  "Solapur",
        "districtMr":  "सोलापूर",
        "lat":  17.6599,
        "lng":  75.9064,
        "capacityTcd":  7500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-120",
        "id":  "MILL-120",
        "name":  "Terana Cooperative Sugar Factory Ltd.Terananagar, Post Dhokee, Tal. Dist. Usmanabad-413580",
        "nameMr":  "तेरणा सहकारी साखर कारखाना लि.तेरणानगर, पो.ढोकी, ता.जि.उस्मानाबाद-413580",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  3500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-121",
        "id":  "MILL-121",
        "name":  "Shri Tulajabhavanee Cooperative Sugar Factory Ltd.Naladurg, Tal. Tulajapoor, Dist. Usmanabad-413 602",
        "nameMr":  "श्री तुळजाभवानी सहकारी साखर कारखाना लि.नळदुर्ग , ता.तुळजापूर, जि.उस्मानाबाद-413 602",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-122",
        "id":  "MILL-122",
        "name":  "Shivashaktee Cooperative Sugar Factory Ltd.Vashee Tandoolavadee, Tal. Vashee, Dist. Usmanabad-413 503",
        "nameMr":  "शिवशक्ती सहकारी साखर कारखाना लि.वाशी तांदूळवाडी, ता.वाशी, जि.उस्मानाबाद-413 503",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-123",
        "id":  "MILL-123",
        "name":  "Do. Babasaheb Aanbedakar Cooperative Sugar Factory Ltd. Keshegav, Tal. Dist. Usmanabad-413 506.",
        "nameMr":  "डॉ. बाबासाहेब आंबेडकर सहकारी साखर कारखाना लि. केशेगाव,ता. जि.उस्मानाबाद-413 506.",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-124",
        "id":  "MILL-124",
        "name":  "Narasinh Cooperative Sugar Factory Ltd.Indapoor, Tal. Bhoom, Dist. Usmanabad",
        "nameMr":  "नरसिंह सहकारी साखर कारखाना लि.इंदापूर, ता.भूम,  जि.उस्मानाबाद",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-125",
        "id":  "MILL-125",
        "name":  "Banaganga Cooperative Sugar Factory Ltd.Idajavala, Tal. Bhoom, Dist. Usmanabad-413 504",
        "nameMr":  "बाणगंगा सहकारी साखर कारखाना लि.इडाजवळा, ता.भूम, जि.उस्मानाबाद-413 504",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  6000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-126",
        "id":  "MILL-126",
        "name":  "Bhaoosaheb Birajadar Cooperative Sugar Factory Ltd. Samudral, Tal. Umaraga, Dist. Usmanabad-413 606.",
        "nameMr":  "भाऊसाहेब बिराजदार सहकारी साखर कारखाना लि. समुद्राळ, ता.उमरगा, जि.उस्मानाबाद-413 606.",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  6000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-127",
        "id":  "MILL-127",
        "name":  "Shivashaktee Cooperative Sugar Factory Ltd.Kolasoor, Jagadalavadee, Tal. Umaraga, Dist. Usmanabad",
        "nameMr":  "शिवशक्ती सहकारी साखर कारखाना लि.कोळसूर, जगदाळवादी, ता.उमरगा, जि.उस्मानाबाद",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-128",
        "id":  "MILL-128",
        "name":  "Shri Viththalasaee Cooperative Sugar Factory Ltd. Rajeev Gandheenagar, Murum, Tal. Umaraga, Dist. Usmanabad-413 605",
        "nameMr":  "श्री विठ्ठलसाई सहकारी साखर कारखाना लि. राजीव गांधीनगर, मुरुम, ता.उमरगा,जि.उस्मानाबाद-413 605",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-129",
        "id":  "MILL-129",
        "name":  "Chhatrapatee Cooperative Sugar Factory Ltd., Kastee Bu., Tal. Umaraga, Dist. Usmanabad",
        "nameMr":  "छत्रपती सहकारी साखर कारखाना म,कास्ती बु., ता.उमरगा, जि.उस्मानाबाद",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-130",
        "id":  "MILL-130",
        "name":  "PadmaShri Vikhe Pateel Cooperative Sugar Factory Ltd. Pravaranagar, Tal. Shreeramapoor Dist. Ahamadanagar-413 712",
        "nameMr":  "पद्मश्री विखे पाटील सहकारी साखर कारखाना लि. प्रवरानगर , ता.श्रीरामपूर जि. अहमदनगर-413 712",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  5000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-131",
        "id":  "MILL-131",
        "name":  "Karmaveer Shankararav Kale, Cooperative Sugar Factory Ltd. Kolapevadee, Tal. Koparagav, Dist. Ahamadanagar-423 602",
        "nameMr":  "कर्मवीर शंकरराव काळे, सहकारी साखर कारखाना लि. कोळपेवाडी, ता.कोपरगाव,जि.अहमदनगर-423 602",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  4000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-132",
        "id":  "MILL-132",
        "name":  "Do.Baboorav Bapoojee Tanapure Cooperative Sugar Factory Ltd. Shri Shivajeenagar, Tal. Rahooree, Dist. Ahamadanagar-413 706",
        "nameMr":  "डॉ.बाबूराव बापूजी तनपुरे सहकारी साखर कारखाना लि.    श्री शिवाजीनगर, ता.राहूरी, जि.अहमदनगर-413 706",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  4250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-133",
        "id":  "MILL-133",
        "name":  "Ashok Cooperative Sugar Factory Ltd.Ashokanagar, Tal. Shreeramapoor, Dist. Ahamadanagar-413 717",
        "nameMr":  "अशोक सहकारी साखर कारखाना लि.अशोकनगर, ता.श्रीरामपूर,जि.अहमदनगर-413 717",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  4000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-134",
        "id":  "MILL-134",
        "name":  "Shri Ganesh Cooperative Sugar Factory Ltd.Ganeshanagar, Ranjanagav Khu. Tal. Koparagav, Dist. Ahamadanagar-413 719",
        "nameMr":  "श्री गणेश सहकारी साखर कारखाना लि.गणेशनगर, रांजणगाव खु. ता.कोपरगाव, जि.अहमदनगर-413 719",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  1750,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-135",
        "id":  "MILL-135",
        "name":  "Sahakar Maharshi Shankararavajee Kolhe Cooperative Sugar Factory Ltd. Sahajanandanagar, Post Shinganapoor Tal. Koparagav, Dist. Ahamadanagar-423 603",
        "nameMr":  "सहकार महर्षि शंकररावजी कोल्हे सहकारी साखर कारखाना लि. सहजानंदनगर, पो.शिंगणापूर  ता. कोपरगाव, जि. अहमदनगर-423 603",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  4500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-136",
        "id":  "MILL-136",
        "name":  "Sahakar Maharshee Shivajeerav Narayan Nagavade Cooperative Sugar Factory Ltd.At Post Shreegonda Phektaree, Tal. Shreegonda, Dist. Ahamadanagar- 413 726",
        "nameMr":  "सहकार महर्षी शिवाजीराव नारायण नागवडे सहकारी साखर कारखाना लि.मु.पो.श्रीगोंदा फॅक्टरी, ता. श्रीगोंदा, जि.अहमदनगर- 413 726",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  7000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-137",
        "id":  "MILL-137",
        "name":  "Sahakar Maharshee Bhaoosaheb Thorat Cooperative Sugar Factory Ltd.Amrutanagar, Tal. Sangamaner, Dist. Ahamadanagar-422 608",
        "nameMr":  "सहकार महर्षी भाऊसाहेब थोरात सहकारी साखर कारखाना लि.अमृतनगर, ता.संगमनेर,जि.अहमदनगर-422 608",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  9000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-138",
        "id":  "MILL-138",
        "name":  "Shri Vrudhdeshvar Cooperative Sugar Factory Ltd. Aadinathanagar, Tal. Pathardee, Dist. Ahamadanagar-414 505",
        "nameMr":  "श्री वृध्देश्वर सहकारी साखर कारखाना लि. आदिनाथनगर,  ता.पाथर्डी,जि.अहमदनगर-414 505",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-139",
        "id":  "MILL-139",
        "name":  "Mula Cooperative Sugar Factory Ltd.Sonaee, Tal. Nevasa, Dist. Ahamadanagar-414105",
        "nameMr":  "मुळा सहकारी साखर कारखाना लि.सोनई ,ता.नेवासा, जि. अहमदनगर-414105",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  7000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-140",
        "id":  "MILL-140",
        "name":  "Jagadanba Cooperative Sugar Factory Ltd. Rashin, Tal. Karjat, Dist. Ahamadanagar-414 403.",
        "nameMr":  "जगदंबा सहकारी साखर कारखाना लि. राशिन, ता.कर्जत, जि.अहमदनगर-414 403.",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  12500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-141",
        "id":  "MILL-141",
        "name":  "Loknete Marutarav Ghule Pateel Jnyaneshvar Cooperative Sugar Factory Ltd.Jnyaneshvaranagar, Post Bhende, Tal. Nevasa, Dist. Ahamadanagar-414 605",
        "nameMr":  "लोकनेते मारुतराव घुले पाटील ज्ञानेश्वर सहकारी साखर कारखाना लि.ज्ञानेश्वरनगर, पो.भेंडे, ता.नेवासा, जि.अहमदनगर-414 605",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  7000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-142",
        "id":  "MILL-142",
        "name":  "Paraner Taluka Cooperative Sugar Factory Ltd.Deveebhoyare, Tal. Paraner, Dist. Ahamadanagar-414 306",
        "nameMr":  "पारनेर तालुका सहकारी साखर कारखाना लि.देवीभोयरे, ता.पारनेर, जि.अहमदनगर-414 306",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-143",
        "id":  "MILL-143",
        "name":  "Agastee Cooperative Sugar Factory Ltd.Agasteenagar, Tal. Akole, Dist. Ahamadanagar-422 601",
        "nameMr":  "अगस्ती सहकारी साखर कारखाना लि.अगस्तीनगर, ता.अकोले , जि.अहमदनगर-422 601",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  3500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-144",
        "id":  "MILL-144",
        "name":  "Shri Kedareshvar Cooperative Sugar Factory Ltd.At Post Badheganv, Tal. Shevagav, Dist. Ahamadanagar-414 503",
        "nameMr":  "श्री केदारेश्वर सहकारी साखर कारखाना लि.मु.पो.बाधेगांव, ता.शेवगाव, जि.अहमदनगर-414 503",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-145",
        "id":  "MILL-145",
        "name":  "Nagar Taluka Cooperative Sugar Factory Ltd.Tal. Valakee, Dist. Ahamadanagar-",
        "nameMr":  "नगर तालुका सहकारी साखर कारखाना लि.ता.वाळकी, जि.अहमदनगर-",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-146",
        "id":  "MILL-146",
        "name":  "Karmayogi Kundalikarav Ramarav Jagatap Pateel Kukadee Cooperative Sugar Factory Ltd.At Post Pinpalagav Pisa, Tal. Shreegonda, Dist. Ahamadanagar-413 703.",
        "nameMr":  "कर्मयोगी कुंडलिकराव रामराव जगताप पाटील कुकडी सहकारी साखर कारखाना लि.मु.पो.पिंपळगाव पिसा, ता.श्रीगोंदा,जि.अहमदनगर-413 703.",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  3500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-147",
        "id":  "MILL-147",
        "name":  "Girana Cooperative Sugar Factory Ltd.Dabhadee, Tal. Malegav, Dist. Nashik-423 202.",
        "nameMr":  "गिरणा सहकारी साखर कारखाना लि.दाभाडी ,ता. मालेगाव, जि.नाशिक-423 202.",
        "district":  "Nashik",
        "districtMr":  "नाशिक",
        "lat":  19.9975,
        "lng":  73.7898,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-148",
        "id":  "MILL-148",
        "name":  "Niphad Cooperative Sugar Factory Ltd. Pinpalas, Bhaoosahebanagar, Tal. Niphad, Dist. Nashik-422 301",
        "nameMr":  "निफाड सहकारी साखर कारखाना लि. पिंपळस, भाऊसाहेबनगर, ता.निफाड, जि.नाशिक-422 301",
        "district":  "Nashik",
        "districtMr":  "नाशिक",
        "lat":  19.9975,
        "lng":  73.7898,
        "capacityTcd":  3500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-149",
        "id":  "MILL-149",
        "name":  "Kadava Cooperative Sugar Factory Ltd. Materevadee, Tal. Dindoree, Dist. Nashik-422 209",
        "nameMr":  "कादवा सहकारी साखर कारखाना लि. मातेरेवाडी, ता.दिंडोरी, जि.नाशिक-422 209",
        "district":  "Nashik",
        "districtMr":  "नाशिक",
        "lat":  19.9975,
        "lng":  73.7898,
        "capacityTcd":  3500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-150",
        "id":  "MILL-150",
        "name":  "Nashik Cooperative Sugar Factory Ltd.Shri Sant Janardan Svameenagar, Post Palase, Tal. Dist. Nashik -422 101",
        "nameMr":  "नाशिक सहकारी साखर कारखाना लि.श्री संत जनार्दन स्वामीनगर,पो. पळसे, ता.जि. नाशिक -422 101",
        "district":  "Nashik",
        "districtMr":  "नाशिक",
        "lat":  19.9975,
        "lng":  73.7898,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-151",
        "id":  "MILL-151",
        "name":  "Karmaveer Kakasaheb Vagh Cooperative Sugar Factory Ltd. Kakasahebanagar, Ranavad, Tal. Niphad, Dist. Nashik-422 308",
        "nameMr":  "कर्मवीर काकासाहेब वाघ सहकारी साखर कारखाना लि. काकासाहेबनगर,रानवड, ता.निफाड , जि.नाशिक-422 308",
        "district":  "Nashik",
        "districtMr":  "नाशिक",
        "lat":  19.9975,
        "lng":  73.7898,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-152",
        "id":  "MILL-152",
        "name":  "Vasantadada Pateel Cooperative Sugar Factory Ltd. Vithevadee, Tal. Kalavan, Dist. Nashik-423 304",
        "nameMr":  "वसंतदादा पाटील सहकारी साखर कारखाना लि. विठेवाडी , ता.कळवण,जि.नाशिक-423 304",
        "district":  "Nashik",
        "districtMr":  "नाशिक",
        "lat":  19.9975,
        "lng":  73.7898,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-153",
        "id":  "MILL-153",
        "name":  "Gangapoor Cooperative Sugar Factory Ltd. Gangapoor, Dist. Aurangabad.",
        "nameMr":  "गंगापूर सहकारी साखर कारखाना लि. गंगापूर, जि औरंगाबाद.",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  2000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-154",
        "id":  "MILL-154",
        "name":  "Kannad Cooperative Sugar Factory Ltd.Mahatma Phule Nagar, Tal. Kannad, Dist. Aurangabad - 413 130",
        "nameMr":  "कन्नड सहकारी साखर कारखाना लि.महात्मा फुले नगर, ता.कन्नड, जि. औरंगाबाद - 413 130",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  7000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-155",
        "id":  "MILL-155",
        "name":  "Sidhdeshvar Cooperative Sugar Factory Ltd. Manikanagar, Tal. Sillod, Dist. Aurangabad-431 135.",
        "nameMr":  "सिध्देश्वर सहकारी साखर कारखाना लि. माणिकनगर, ता. सिल्लोड, जि.औरंगाबाद-431 135.",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  2000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-156",
        "id":  "MILL-156",
        "name":  "Sant Ekanath Cooperative Sugar Factory Ltd. Ekanathanagar, Tal. Paithan, Dist. Aurangabad-431 148",
        "nameMr":  "संत एकनाथ सहकारी साखर कारखाना लि. एकनाथनगर, ता.पैठण, जि. औरंगाबाद-431 148",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-157",
        "id":  "MILL-157",
        "name":  "Devagiree Cooperative Sugar Factory Ltd. Phulanbree, Dist. Aurangabad-",
        "nameMr":  "देवगिरी सहकारी साखर कारखाना लि.  फुलंब्री, जि.औरंगाबाद-",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-158",
        "id":  "MILL-158",
        "name":  "Ghrushneshvar Cooperative Sugar Factory Ltd. Gadana, Tal. Khultabad Dist. Aurangabad",
        "nameMr":  "घृष्णेश्वर सहकारी साखर कारखाना लि. गदाना, ता. खुल्ताबाद जि.औरंगाबाद",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-159",
        "id":  "MILL-159",
        "name":  "Renookadevee Sharad Cooperative Sugar Factory Ltd. Pratibhanagar, Vihamandava, Tal. Paithan, Dist. Aurangabad-431 137",
        "nameMr":  "रेणूकादेवी शरद सहकारी साखर कारखाना लि. प्रतिभानगर, विहामांडवा, ता.पैठण, जि.औरंगाबाद-431 137",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-160",
        "id":  "MILL-160",
        "name":  "Vinayak Cooperative Sugar Factory Ltd., Parasoda, Tal. Vaijapoor, Dist. Aurangabad",
        "nameMr":  "विनायक सहकारी साखर कारखाना म,परसोडा,ता.वैजापूर, जि.औरंगाबाद",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-161",
        "id":  "MILL-161",
        "name":  "Hirajee Maharaj Cooperative Sugar Factory Ltd., Pishor, Tal. Kannad, Dist. Aurangabad",
        "nameMr":  "हिराजी महाराज सहकारी साखर कारखाना म,पिशोर, ता.कन्नड, जि.औरंगाबाद",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-162",
        "id":  "MILL-162",
        "name":  "Karmayogi Ankusharav Tope Samarth Cooperative Sugar Factory Ltd. Ankushanagar, Tal. Anbad, Dist. Jalana-431 212",
        "nameMr":  "कर्मयोगी अंकुशराव टोपे समर्थ सहकारी साखर कारखाना लि. अंकुशनगर, ता.अंबड, जि.जालना-431 212",
        "district":  "Jalna",
        "districtMr":  "जालना",
        "lat":  19.8347,
        "lng":  75.8816,
        "capacityTcd":  7500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-163",
        "id":  "MILL-163",
        "name":  "Jalana Cooperative Sugar Factory Ltd. Varaphal, , Ramanagar, Tal. Paratoor, Dist. Jalana-431 202.",
        "nameMr":  "जालना सहकारी साखर कारखाना लि. वरफळ,, रामनगर, ता.परतूर, जि.जालना-431 202.",
        "district":  "Jalna",
        "districtMr":  "जालना",
        "lat":  19.8347,
        "lng":  75.8816,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-164",
        "id":  "MILL-164",
        "name":  "Shri Rameshvar Cooperative Sugar Factory Ltd. Siporabajar, Ravasahebanagar, Tal. Bhokaradan, Dist. Jalana-431 114",
        "nameMr":  "श्री रामेश्वर सहकारी साखर कारखाना लि. सिपोराबाजार, रावसाहेबनगर, ता. भोकरदन,जि.जालना-431 114",
        "district":  "Jalna",
        "districtMr":  "जालना",
        "lat":  19.8347,
        "lng":  75.8816,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-165",
        "id":  "MILL-165",
        "name":  "Sagar Cooperative Sugar Factory Li., Post Tirthapuree, Ta, Ghanasavangee, Dist. Jalana-431 209",
        "nameMr":  "सागर सहकारी साखर कारखाना  लि., पो. तिर्थपुरी, ता,घनसावंगी , जि.जालना-431 209",
        "district":  "Jalna",
        "districtMr":  "जालना",
        "lat":  19.8347,
        "lng":  75.8816,
        "capacityTcd":  10000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-166",
        "id":  "MILL-166",
        "name":  "Renooka Cooperative Sugar Factory Ltd., Pinpalagav, Tal. Ghanasangavee, Dist. Jalana",
        "nameMr":  "रेणूका सहकारी साखर कारखाना म,पिंपळगाव, ता.घनसांगवी, जि.जालना",
        "district":  "Jalna",
        "districtMr":  "जालना",
        "lat":  19.8347,
        "lng":  75.8816,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-167",
        "id":  "MILL-167",
        "name":  "Bageshvaree Cooperative Sugar Factory Ltd., Paratoor, Tal. Paratoor, Dist. Jalana",
        "nameMr":  "बागेश्वरी सहकारी साखर कारखाना म,परतूर,ता.परतूर, जि.जालना",
        "district":  "Jalna",
        "districtMr":  "जालना",
        "lat":  19.8347,
        "lng":  75.8816,
        "capacityTcd":  4500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-168",
        "id":  "MILL-168",
        "name":  "Anbejogaee Cooperative Sugar Factory Ltd.Savarakheda, Post Anbasakhar, Tal. Anbejogaee, Dist. Beed-431 523",
        "nameMr":  "अंबेजोगाई सहकारी साखर कारखाना लि.सावरखेडा, पो.अंबासाखर, ता.अंबेजोगाई ,जि.बीड-431 523",
        "district":  "Beed",
        "districtMr":  "बीड",
        "lat":  18.9891,
        "lng":  75.7601,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-169",
        "id":  "MILL-169",
        "name":  "Jayabhavanee Cooperative Sugar Factory Ltd. Shivajeenagar Tal. Gevaraee, Dist. Beed- 431 143",
        "nameMr":  "जयभवानी सहकारी साखर कारखाना लि. शिवाजीनगर ता.गेवराई , जि.बीड- 431 143",
        "district":  "Beed",
        "districtMr":  "बीड",
        "lat":  18.9891,
        "lng":  75.7601,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-170",
        "id":  "MILL-170",
        "name":  "Mahesh Cooperative Sugar Factory Ltd. At Post Kadasakhar, Tal. Aashtee, Dist. Beed-414 308.",
        "nameMr":  "महेश सहकारी साखर कारखाना लि. मु.पो.कडासाखर,  ता.आष्टी, जि.बीड-414 308.",
        "district":  "Beed",
        "districtMr":  "बीड",
        "lat":  18.9891,
        "lng":  75.7601,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-171",
        "id":  "MILL-171",
        "name":  "Shri Gajanan Cooperative Sugar Factory Ltd. Sonajeenagar, Rajooree, Tal. Dist. Beed-414 205",
        "nameMr":  "श्री गजानन सहकारी साखर कारखाना लि. सोनाजीनगर, राजूरी,  ता. जि.बीड-414 205",
        "district":  "Beed",
        "districtMr":  "बीड",
        "lat":  18.9891,
        "lng":  75.7601,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-172",
        "id":  "MILL-172",
        "name":  "Vaidyanath Cooperative Sugar Factory Ltd. Pangaree, Tal. Paralee Vaijanath, Dist. Beed-431 530",
        "nameMr":  "वैद्यनाथ सहकारी साखर कारखाना लि. पांगरी, ता.परळी वैजनाथ, जि.बीड-431 530",
        "district":  "Beed",
        "districtMr":  "बीड",
        "lat":  18.9891,
        "lng":  75.7601,
        "capacityTcd":  4500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-173",
        "id":  "MILL-173",
        "name":  "Sindaphana Cooperative Sugar Factory Ltd. Pinpalaner Phata, Tal. Shirurakasar, Dist. Beed",
        "nameMr":  "सिंदफणा सहकारी साखर कारखाना लि. पिंपळनेर फाटा, ता.शिरुरकासार,  जि.बीड",
        "district":  "Beed",
        "districtMr":  "बीड",
        "lat":  18.9891,
        "lng":  75.7601,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-174",
        "id":  "MILL-174",
        "name":  "Loknete Sundararavajee Solanke Cooperative Sugar Factory Ltd. Sundaranagar, Post Telaganv Bu. Tal. Majalaganv, Dist. Beed-431 131",
        "nameMr":  "लोकनेते सुंदररावजी सोळंके सहकारी साखर कारखाना लि. सुंदरनगर,पो.तेलगांव बु. ता.माजलगांव,जि.बीड-431 131",
        "district":  "Beed",
        "districtMr":  "बीड",
        "lat":  18.9891,
        "lng":  75.7601,
        "capacityTcd":  5000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-175",
        "id":  "MILL-175",
        "name":  "PadmaShri Do. Vi. Vi.Pateel Cooperative Sugar Factory Ltd. Ashokanagar, Tal. Kej, Dist. Beed-431 123",
        "nameMr":  "पद्मश्री डॉ. वि. वि.पाटील सहकारी साखर कारखाना लि. अशोकनगर, ता.केज, जि.बीड-431 123",
        "district":  "Beed",
        "districtMr":  "बीड",
        "lat":  18.9891,
        "lng":  75.7601,
        "capacityTcd":  4900,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-176",
        "id":  "MILL-176",
        "name":  "Chhatrapatee Cooperative Sugar Factory Ltd. Sonajeenagar, Savaraganv, Tal. Majalaganv, Dist. Beed-431 131",
        "nameMr":  "छत्रपती सहकारी साखर कारखाना लि. सोनाजीनगर, सावरगांव, ता. माजलगांव, जि.बीड-431 131",
        "district":  "Beed",
        "districtMr":  "बीड",
        "lat":  18.9891,
        "lng":  75.7601,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-177",
        "id":  "MILL-177",
        "name":  "Someshvar Cooperative Sugar Factory Ltd. Ghatanandoor, Tal. Anbajogaee, Dist. Beed",
        "nameMr":  "सोमेश्वर सहकारी साखर कारखाना लि. घाटनांदूर,ता. अंबाजोगाई ,जि. बीड",
        "district":  "Beed",
        "districtMr":  "बीड",
        "lat":  18.9891,
        "lng":  75.7601,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-178",
        "id":  "MILL-178",
        "name":  "Mahatma Jotiba Phule Cooperative Sugar Factory Ltd., Mahasangavee, Tal. Patoda, Dist. Beed",
        "nameMr":  "महात्मा जोतिबा फुले सहकारी साखर कारखाना म,महासांगवी, ता.पाटोदा, जि.बीड",
        "district":  "Beed",
        "districtMr":  "बीड",
        "lat":  18.9891,
        "lng":  75.7601,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-179",
        "id":  "MILL-179",
        "name":  "Panjharakan Cooperative Sugar Factory Ltd. Bhadane, Tal. Sakree, Dist. Dhule-",
        "nameMr":  "पांझराकान सहकारी साखर कारखाना लि. भाडणे, ता.साक्री, जि.धुळे-",
        "district":  "Dhule",
        "districtMr":  "धुळे",
        "lat":  20.9042,
        "lng":  74.7749,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-180",
        "id":  "MILL-180",
        "name":  "Shri Satapooda Tapee Cooperative Sugar Factory Ltd. Purashottamanagar, Tal. Shahada, Dist. Nandurabar-425 424",
        "nameMr":  "श्री सातपूडा तापी सहकारी साखर कारखाना लि. पुरषोत्तमनगर, ता.शहादा, जि. नंदुरबार-425 424",
        "district":  "Nandurbar",
        "districtMr":  "नंदुरबार",
        "lat":  21.37,
        "lng":  74.24,
        "capacityTcd":  5000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-181",
        "id":  "MILL-181",
        "name":  "Sanjay Cooperative Sugar Factory Ltd. Vijayanagar, Tal. Dist. Dhule",
        "nameMr":  "संजय सहकारी साखर कारखाना लि. विजयनगर, ता.जि.धुळे",
        "district":  "Dhule",
        "districtMr":  "धुळे",
        "lat":  20.9042,
        "lng":  74.7749,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-182",
        "id":  "MILL-182",
        "name":  "Shirapoor Cooperative Sugar Factory Ltd. Shivajeenagar, Dahivad, Tal. Shirapoor, Dist. Dhule-425 405",
        "nameMr":  "शिरपूर सहकारी साखर कारखाना लि. शिवाजीनगर, दहिवद, ता.शिरपूर, जि.धुळे-425 405",
        "district":  "Dhule",
        "districtMr":  "धुळे",
        "lat":  20.9042,
        "lng":  74.7749,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-183",
        "id":  "MILL-183",
        "name":  "Sindakheda Cooperative Sugar Factory Ltd., Vikhurle, Tal. Sindakheda, Dist. Dhule",
        "nameMr":  "सिंदखेडा सहकारी साखर कारखाना म,विखुर्ले, ता.सिंदखेडा, जि.धुळे",
        "district":  "Dhule",
        "districtMr":  "धुळे",
        "lat":  20.9042,
        "lng":  74.7749,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-184",
        "id":  "MILL-184",
        "name":  "Aannaso.Chudaman Patil Cooperative Sugar Factory Ltd. Ner, Dist. Dhule",
        "nameMr":  "आण्णासो.चुडामण पाटिल सहकारी साखर कारखाना म. नेर , जि.धुळे",
        "district":  "Dhule",
        "districtMr":  "धुळे",
        "lat":  20.9042,
        "lng":  74.7749,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-185",
        "id":  "MILL-185",
        "name":  "Pushpadanteshvar Cooperative Sugar Factory Ltd.Samasherapoor, Tal. Dist. Nandoorabar",
        "nameMr":  "पुष्पदंतेश्वर सहकारी साखर कारखाना लि.समशेरपूर, ता. जि. नंदूरबार",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  10000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-186",
        "id":  "MILL-186",
        "name":  "Adivasi Cooperative Sugar Factory Ltd. Svarupasing Naeekanagar, Dokare, Tal. Navapoor Dist. Nandoorabar-425 418",
        "nameMr":  "आदिवासी सहकारी साखर कारखाना लि. स्वरुपसिंग नाईकनगर ,डोकारे, ता.नवापूर जि. नंदूरबार-425 418",
        "district":  "Unknown",
        "districtMr":  "Unknown",
        "lat":  18.5204,
        "lng":  73.8567,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-187",
        "id":  "MILL-187",
        "name":  "Belaganga Cooperative Sugar Factory Ltd. Maleganv Road, Post Bhoras, Tal. Chaleesaganv, Dist. Jalagav-424 119.",
        "nameMr":  "बेलगंगा सहकारी साखर कारखाना लि. मालेगांव रोड, पो.भोरस, ता.चाळीसगांव, जि.जळगाव-424 119.",
        "district":  "Jalgaon",
        "districtMr":  "जळगाव",
        "lat":  21.0077,
        "lng":  75.5626,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-188",
        "id":  "MILL-188",
        "name":  "Vasant Cooperative Sugar Factory Ltd.Kasoda, Tal. Erandol, Dist. Jalagav",
        "nameMr":  "वसंत सहकारी साखर कारखाना लि.कासोदा, ता.एरंडोल, जि.जळगाव",
        "district":  "Jalgaon",
        "districtMr":  "जळगाव",
        "lat":  21.0077,
        "lng":  75.5626,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-189",
        "id":  "MILL-189",
        "name":  "Madhukar Cooperative Sugar Factory Ltd. At Post Jivaramanagar, Phaijapoor, Tal. Yaval, Dist. Jalagav-425 524",
        "nameMr":  "मधुकर सहकारी साखर कारखाना लि. मु.पो.जिवरामनगर, फैजपूर, ता.यावल , जि.जळगाव-425 524",
        "district":  "Jalgaon",
        "districtMr":  "जळगाव",
        "lat":  21.0077,
        "lng":  75.5626,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-190",
        "id":  "MILL-190",
        "name":  "Shri Sant Muktabaee Cooperative Sugar Factory Ltd.Pratibhanagar, Tal. Edalabad, Dist. Jalagav-425 306",
        "nameMr":  "श्री संत मुक्ताबाई सहकारी साखर कारखाना लि.प्रतिभानगर,  ता.एदलाबाद, जि.जळगाव-425 306",
        "district":  "Jalgaon",
        "districtMr":  "जळगाव",
        "lat":  21.0077,
        "lng":  75.5626,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-191",
        "id":  "MILL-191",
        "name":  "Chopada Cooperative Sugar Factory Ltd.Chahardee, Tal. Chopada, Dist. Jalagav-425 107",
        "nameMr":  "चोपडा सहकारी साखर कारखाना लि.चहार्डी, ता.चोपडा, जि.जळगाव-425 107",
        "district":  "Jalgaon",
        "districtMr":  "जळगाव",
        "lat":  21.0077,
        "lng":  75.5626,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-192",
        "id":  "MILL-192",
        "name":  "Jamaner Cooperative Sugar Factory Ltd. Gondakhel, Tal. Jamaner, Dist. Jalagav-",
        "nameMr":  "जामनेर सहकारी साखर कारखाना लि.  गोंडखेल, ता.जामनेर, जि.जळगाव-",
        "district":  "Jalgaon",
        "districtMr":  "जळगाव",
        "lat":  21.0077,
        "lng":  75.5626,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-193",
        "id":  "MILL-193",
        "name":  "Raver Cooperative Sugar Factory Ltd. Karajod, Onkareshvar, Tal. Raver, Dist. Jalagav",
        "nameMr":  "रावेर सहकारी साखर कारखाना लि. करजोद, ओंकारेश्वर, ता.रावेर , जि.जळगाव",
        "district":  "Jalgaon",
        "districtMr":  "जळगाव",
        "lat":  21.0077,
        "lng":  75.5626,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-194",
        "id":  "MILL-194",
        "name":  "Kalanbar Division Cooperative Sugar Factory Ltd.Gandheenagar, Tal. Loha, Dist. Nanded",
        "nameMr":  "कलंबर विभाग सहकारी साखर कारखाना लि.गांधीनगर, ता.लोहा, जि.नांदेड",
        "district":  "Nanded",
        "districtMr":  "नांदेड",
        "lat":  19.1383,
        "lng":  77.321,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-195",
        "id":  "MILL-195",
        "name":  "Godavaree Manar Cooperative Sugar Factory Ltd.Shankaranagar, Tal. Bilolee, Dist. Nanded",
        "nameMr":  "गोदावरी मनार सहकारी साखर कारखाना लि.शंकरनगर, ता.बिलोली , जि.नांदेड",
        "district":  "Nanded",
        "districtMr":  "नांदेड",
        "lat":  19.1383,
        "lng":  77.321,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-196",
        "id":  "MILL-196",
        "name":  "Shankar Cooperative Sugar Factory Ltd. Vaghalavada, Tal. Umaree, Dist. Nanded",
        "nameMr":  "शंकर सहकारी साखर कारखाना लि. वाघलवाडा, ता.उमरी, जि.नांदेड",
        "district":  "Nanded",
        "districtMr":  "नांदेड",
        "lat":  19.1383,
        "lng":  77.321,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-197",
        "id":  "MILL-197",
        "name":  "Jay Anbika Cooperative Sugar Factory Ltd. Kutunr, Tal. Nayaganv, Dist. Nanded",
        "nameMr":  "जय अंबिका सहकारी साखर कारखाना लि. कुटुंर, ता. नायगांव, जि.नांदेड",
        "district":  "Nanded",
        "districtMr":  "नांदेड",
        "lat":  19.1383,
        "lng":  77.321,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-198",
        "id":  "MILL-198",
        "name":  "Hutatma Jayavantarav Pateel Cooperative Sugar Factory Ltd.Suryanagar, Hadasaree, Tal. Hadagav, Dist. Nanded",
        "nameMr":  "हुतात्मा जयवंतराव पाटील सहकारी साखर कारखाना लि.सुर्यनगर, हडसरी, ता.हदगाव , जि.नांदेड",
        "district":  "Nanded",
        "districtMr":  "नांदेड",
        "lat":  19.1383,
        "lng":  77.321,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-199",
        "id":  "MILL-199",
        "name":  "Bhaoorav Chavhan Cooperative Sugar Factory Ltd. Lakshmeenagar, Tal. Ardhapoor, Dist. Nanded-431 605",
        "nameMr":  "भाऊराव चव्हाण सहकारी साखर कारखाना लि. लक्ष्मीनगर,  ता. अर्धापूर, जि.नांदेड-431 605",
        "district":  "Nanded",
        "districtMr":  "नांदेड",
        "lat":  19.1383,
        "lng":  77.321,
        "capacityTcd":  3500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-200",
        "id":  "MILL-200",
        "name":  "Jayashivashankar Cooperative Sugar Factory Ltd. Sheshanagar, Barahalee, Tal. Mukhed, Dist. Nanded",
        "nameMr":  "जयशिवशंकर सहकारी साखर कारखाना लि. शेषनगर, बारहळी, ता.मुखेड, जि.नांदेड",
        "district":  "Nanded",
        "districtMr":  "नांदेड",
        "lat":  19.1383,
        "lng":  77.321,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-201",
        "id":  "MILL-201",
        "name":  "Nandigram Cooperative Sugar Factory M Someshvar, Tal. Dist. Nanded",
        "nameMr":  "नंदिग्राम सहकारी साखर कारखाना म सोमेश्वर, ता. जि. नांदेड",
        "district":  "Nanded",
        "districtMr":  "नांदेड",
        "lat":  19.1383,
        "lng":  77.321,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-202",
        "id":  "MILL-202",
        "name":  "Painaganga Cooperative Sugar Factory Ltd.Unakadev, Tal. Kinavat, Dist. Nanded",
        "nameMr":  "पैनगंगा सहकारी साखर कारखाना म.उनकदेव, ता.किनवट, जि.नांदेड",
        "district":  "Nanded",
        "districtMr":  "नांदेड",
        "lat":  19.1383,
        "lng":  77.321,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-203",
        "id":  "MILL-203",
        "name":  "Vithathal Cooperative Sugar Factory Ltd.Maratala Tal. Loha, Dist. Nanded",
        "nameMr":  "विठठल सहकारी साखर कारखाना म.मारताळा ता.लोहा, जि.नांदेड",
        "district":  "Nanded",
        "districtMr":  "नांदेड",
        "lat":  19.1383,
        "lng":  77.321,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-204",
        "id":  "MILL-204",
        "name":  "Marathavada Cooperative Sugar Factory Ltd.Dongarakada, Tal. Kalamanuree, Dist. Hingolee -",
        "nameMr":  "मराठवाडा सहकारी साखर कारखाना लि.डोंगरकडा, ता.कळमनुरी, जि.हिंगोली -",
        "district":  "Hingoli",
        "districtMr":  "हिंगोली",
        "lat":  19.7174,
        "lng":  77.1494,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-205",
        "id":  "MILL-205",
        "name":  "Purna Cooperative Sugar Factory Ltd.At Post Tal. Basamatanagar, Dist. Hingolee -431 512",
        "nameMr":  "पुर्णा सहकारी साखर कारखाना लि.मु.पो. ता.बसमतनगर, जि.हिंगोली -431 512",
        "district":  "Hingoli",
        "districtMr":  "हिंगोली",
        "lat":  19.7174,
        "lng":  77.1494,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-206",
        "id":  "MILL-206",
        "name":  "Barashiv Hanuman Cooperative Sugar Factory Ltd. Javalabajar, Tal. Aundha Naganath, Dist. Hingolee",
        "nameMr":  "बाराशिव हनुमान सहकारी साखर कारखाना लि. जवळाबाजार, ता.औंढा नागनाथ, जि.हिंगोली",
        "district":  "Hingoli",
        "districtMr":  "हिंगोली",
        "lat":  19.7174,
        "lng":  77.1494,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-207",
        "id":  "MILL-207",
        "name":  "Tokaee Cooperative Sugar Factory Ltd.Kurunda, Tal. Basamatanagar., Dist. Hingolee-431 512",
        "nameMr":  "टोकाई सहकारी साखर कारखाना लि.कुरुंदा, ता.बसमतनगर., जि.हिंगोली-431 512",
        "district":  "Hingoli",
        "districtMr":  "हिंगोली",
        "lat":  19.7174,
        "lng":  77.1494,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-208",
        "id":  "MILL-208",
        "name":  "Godavaree Dudhana Cooperative Sugar Factory Ltd. Devanandra, Tal. Patharee, Dist. Parabhanee-431 506",
        "nameMr":  "गोदावरी दुधना सहकारी साखर कारखाना लि. देवनांद्रा, ता. पाथरी, जि.परभणी-431 506",
        "district":  "Parbhani",
        "districtMr":  "परभणी",
        "lat":  19.2608,
        "lng":  76.7748,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-209",
        "id":  "MILL-209",
        "name":  "Nrusinh Cooperative Sugar Factory Ltd. Amadapoor Lohaganv, Post Shinganapoor, Tal. Dist. Parabhanee",
        "nameMr":  "नृसिंह सहकारी साखर कारखाना लि. अमदापूर लोहगांव, पो.शिंगणापूर, ता. जि.परभणी",
        "district":  "Parbhani",
        "districtMr":  "परभणी",
        "lat":  19.2608,
        "lng":  76.7748,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-210",
        "id":  "MILL-210",
        "name":  "Indira Cooperative Sugar Factory Ltd., Pusegav, Tal. Hingolee, Dist. Parabhanee",
        "nameMr":  "इंदिरा सहकारी साखर कारखाना म,पुसेगाव, ता.हिंगोली , जि.परभणी",
        "district":  "Hingoli",
        "districtMr":  "हिंगोली",
        "lat":  19.7174,
        "lng":  77.1494,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-211",
        "id":  "MILL-211",
        "name":  "Shri Saeebaba Cooperative Sugar Factory Ltd., Manakeshvar, Tal. Jintoor Dist. Parabhanee",
        "nameMr":  "श्री साईबाबा सहकारी साखर कारखाना म,माणकेश्वर, ता.जिंतूर जि.परभणी",
        "district":  "Parbhani",
        "districtMr":  "परभणी",
        "lat":  19.2608,
        "lng":  76.7748,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-212",
        "id":  "MILL-212",
        "name":  "Shetkari Cooperative Sugar Factory Ltd. Svamee Ramanandatirth Nagar, Post Killaree, Tal. Ausa, Dist. Latoor-413 516",
        "nameMr":  "शेतकरी सहकारी साखर कारखाना लि. स्वामी रामानंदतिर्थ नगर, पो.किल्लारी, ता.औसा, जि.लातूर-413 516",
        "district":  "Latur",
        "districtMr":  "लातूर",
        "lat":  18.4088,
        "lng":  76.5604,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-213",
        "id":  "MILL-213",
        "name":  "Jay Javan Jayakisan Cooperative Sugar Factory Ltd. Lalabahadoor Shastreenagar, Post Nalegav, Tal. Chakoor, Dist. Latoor-413 524",
        "nameMr":  "जय जवान जयकिसान सहकारी साखर कारखाना लि. लालबहादूर शास्त्रीनगर,पो. नळेगाव ,ता.चाकूर, जि.लातूर-413 524",
        "district":  "Latur",
        "districtMr":  "लातूर",
        "lat":  18.4088,
        "lng":  76.5604,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-214",
        "id":  "MILL-214",
        "name":  "Vikasaratn Vilasarav Deshamukh Manjara Cooperative Sugar Factory Ltd. Vilasanagar, Tal. Dist. Latoor-413 531",
        "nameMr":  "विकासरत्न विलासराव देशमुख मांजरा सहकारी साखर कारखाना लि. विलासनगर, ता. जि. लातूर-413 531",
        "district":  "Latur",
        "districtMr":  "लातूर",
        "lat":  18.4088,
        "lng":  76.5604,
        "capacityTcd":  7500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-215",
        "id":  "MILL-215",
        "name":  "Shivajeerav Patil Nilangekar Cooperative Sugar Factory Ltd. Jharee, Anboolaga, Tal. Nilanga, Dist. Latoor",
        "nameMr":  "शिवाजीराव पाटिल निलंगेकर सहकारी साखर कारखाना लि. झरी, अंबूलगा, ता.निलंगा, जि.लातूर",
        "district":  "Latur",
        "districtMr":  "लातूर",
        "lat":  18.4088,
        "lng":  76.5604,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-216",
        "id":  "MILL-216",
        "name":  "Priyadarshanee Cooperative Sugar Factory Ltd.Tondar, Tal. Udagir, Dist. Latoor-413563",
        "nameMr":  "प्रियदर्शनी सहकारी साखर कारखाना लि.तोंडार, ता.उदगिर, जि.लातूर-413563",
        "district":  "Latur",
        "districtMr":  "लातूर",
        "lat":  18.4088,
        "lng":  76.5604,
        "capacityTcd":  3000,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-217",
        "id":  "MILL-217",
        "name":  "Vilas Cooperative Sugar Factory Ltd. Vaishaleenagar, Nivalee, Dist. Latoor",
        "nameMr":  "विलास सहकारी साखर कारखाना लि. वैशालीनगर ,निवळी , जि.लातूर",
        "district":  "Latur",
        "districtMr":  "लातूर",
        "lat":  18.4088,
        "lng":  76.5604,
        "capacityTcd":  3500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-218",
        "id":  "MILL-218",
        "name":  "Shri Sant Shiromanee Marutee Maharaj Cooperative Sugar Factory Ltd. Maooleenagar, Belakund, Tal. Ausa, Dist. Latoor-413 502",
        "nameMr":  "श्री संत शिरोमणी मारुती महाराज सहकारी साखर कारखाना लि. माऊलीनगर,बेलकुंड, ता.औसा, जि.लातूर-413 502",
        "district":  "Latur",
        "districtMr":  "लातूर",
        "lat":  18.4088,
        "lng":  76.5604,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-219",
        "id":  "MILL-219",
        "name":  "Rena Cooperative Sugar Factory Ltd. Dileepanagar Nivada, Haravadee, Tal. Renapoor, Dist. Latoor-413 527",
        "nameMr":  "रेणा सहकारी साखर कारखाना लि. दिलीपनगर निवाडा, हरवाडी, ता.रेणापूर , जि.लातूर-413 527",
        "district":  "Latur",
        "districtMr":  "लातूर",
        "lat":  18.4088,
        "lng":  76.5604,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-220",
        "id":  "MILL-220",
        "name":  "Balaghat Cooperative Sugar Factory Ltd. Maheshanagar, Post Ujana, Tal. Ahamadapoor, Dist. Latoor-413 515",
        "nameMr":  "बालाघाट सहकारी साखर कारखाना लि. महेशनगर, पो.उजना, ता.अहमदपूर, जि.लातूर-413 515",
        "district":  "Latur",
        "districtMr":  "लातूर",
        "lat":  18.4088,
        "lng":  76.5604,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-221",
        "id":  "MILL-221",
        "name":  "Shetkari Cooperative Sugar Factory Ltd.Devaganv, Chandurarelve Tal. Dhamanagav, Dist. Amaravatee -",
        "nameMr":  "शेतकरी सहकारी साखर कारखाना लि.देवगांव,चांदुररेल्वे ता. धामणगाव, जि.अमरावती -",
        "district":  "Amravati",
        "districtMr":  "अमरावती",
        "lat":  20.932,
        "lng":  77.7523,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-222",
        "id":  "MILL-222",
        "name":  "Shri Anbadevee Cooperative Sugar Factory Ltd.Tal. Anjanagav Soorjee, Dist. Amaravatee",
        "nameMr":  "श्री.अंबादेवी सहकारी साखर कारखाना लि.ता.अंजनगाव सूर्जी, जि.अमरावती",
        "district":  "Amravati",
        "districtMr":  "अमरावती",
        "lat":  20.932,
        "lng":  77.7523,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-223",
        "id":  "MILL-223",
        "name":  "Kondeshvar Cooperative Sugar Factory Ltd. Phubaganv, Tal. Nandaganv, Dist. Amaravatee",
        "nameMr":  "कोंडेश्वर सहकारी साखर कारखाना लि. फुबगांव, ता.नांदगांव, जि. अमरावती",
        "district":  "Amravati",
        "districtMr":  "अमरावती",
        "lat":  20.932,
        "lng":  77.7523,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-224",
        "id":  "MILL-224",
        "name":  "Jijamata Cooperative Sugar Factory Ltd.Dusarabeed, Tal. Sindakhedaraja, Dist. Buladhana",
        "nameMr":  "जिजामाता सहकारी साखर कारखाना लि.दुसरबीड, ता. सिंदखेडराजा, जि.बुलढाणा",
        "district":  "Beed",
        "districtMr":  "बीड",
        "lat":  18.9891,
        "lng":  75.7601,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-225",
        "id":  "MILL-225",
        "name":  "Shivashaktee Adivasi Cooperative Sugar Factory Ltd. Balakrushn Vasanikanagar, Sujatapur, Tal. Khamagav, Dist. Buladhana",
        "nameMr":  "शिवशक्ती आदिवासी सहकारी साखर कारखाना लि. बाळकृष्ण वासनिकनगर, सुजातपुर, ता.खामगाव, जि.बुलढाणा",
        "district":  "Buldhana",
        "districtMr":  "बुलढाणा",
        "lat":  20.5292,
        "lng":  76.1842,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-226",
        "id":  "MILL-226",
        "name":  "Shri Balajee Cooperative Sugar Factory Ltd.Masalapen, Tal. Risod, Dist. Vashim.",
        "nameMr":  "श्री बालाजी सहकारी साखर कारखाना लि.मसलापेन, ता.रिसोड, जि.वाशिम.",
        "district":  "Washim",
        "districtMr":  "वाशिम",
        "lat":  20.1119,
        "lng":  77.131,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-227",
        "id":  "MILL-227",
        "name":  "Akola District Cooperative Sugar Factory Ltd.Vijhora, Tal. Barsheetakalee, Dist. Akola-444 001.",
        "nameMr":  "अकोला जिल्हा सहकारी साखर कारखाना लि.विझोरा, ता. बार्शीटाकळी, जि.अकोला-444 001.",
        "district":  "Akola",
        "districtMr":  "अकोला",
        "lat":  20.7002,
        "lng":  77.0082,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-228",
        "id":  "MILL-228",
        "name":  "Vasant Cooperative Sugar Factory Ltd.Pusad, Pophalee, Vasantanagar, Tal. Umarakhed, Dist. Yavatamal-445213",
        "nameMr":  "वसंत सहकारी साखर कारखाना लि.पुसद,पोफळी, वसंतनगर, ता.उमरखेड, जि.यवतमाळ-445213",
        "district":  "Yavatmal",
        "districtMr":  "यवतमाळ",
        "lat":  20.3888,
        "lng":  78.1204,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-229",
        "id":  "MILL-229",
        "name":  "Shankar Shetkari Cooperative Sugar Factory Ltd. Mangarulapeer, Tal. Digras, Dist. Yavatamal",
        "nameMr":  "शंकर शेतकरी सहकारी साखर कारखाना लि. मंगरुळपीर, ता. दिग्रस, जि. यवतमाळ",
        "district":  "Yavatmal",
        "districtMr":  "यवतमाळ",
        "lat":  20.3888,
        "lng":  78.1204,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-230",
        "id":  "MILL-230",
        "name":  "Sudhakararav Naeek Cooperative Sugar Factory Ltd.Tal. Pusad, Dist. Yavatamal",
        "nameMr":  "सुधाकरराव नाईक सहकारी साखर कारखाना लि.ता.पुसद, जि.यवतमाळ",
        "district":  "Yavatmal",
        "districtMr":  "यवतमाळ",
        "lat":  20.3888,
        "lng":  78.1204,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-231",
        "id":  "MILL-231",
        "name":  "Jayakisan Cooperative Sugar Factory Ltd. Bodeganv, Tal. Daravha, Dist. Yavatamal",
        "nameMr":  "जयकिसान सहकारी साखर कारखाना लि. बोदेगांव, ता.दारव्हा, जि.यवतमाळ",
        "district":  "Yavatmal",
        "districtMr":  "यवतमाळ",
        "lat":  20.3888,
        "lng":  78.1204,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-232",
        "id":  "MILL-232",
        "name":  "Shreeram Cooperative Sugar Factory Ltd.Babadev, Tal. Mauda, Dist. Nagapoor.",
        "nameMr":  "श्रीराम सहकारी साखर कारखाना लि.बाबदेव ,ता.मौदा, जि.नागपूर.",
        "district":  "Nagpur",
        "districtMr":  "नागपूर",
        "lat":  21.1458,
        "lng":  79.0882,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-233",
        "id":  "MILL-233",
        "name":  "Ram Ganesh Gadakaree Cooperative Sugar Factory Ltd. Heteesurala, Tal. Savaner, Dist. Nagapoor",
        "nameMr":  "राम गणेश गडकरी सहकारी साखर कारखाना लि. हेटीसुरला, ता.सावनेर, जि.नागपूर",
        "district":  "Nagpur",
        "districtMr":  "नागपूर",
        "lat":  21.1458,
        "lng":  79.0882,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-234",
        "id":  "MILL-234",
        "name":  "Vainaganga Cooperative Sugar Factory Ltd.Tumasar, Devhada, Tal. Mohadee, Dist. Bhandara",
        "nameMr":  "वैनगंगा सहकारी साखर कारखाना लि.तुमसर, देव्हाडा, ता.मोहाडी, जि.भंडारा",
        "district":  "Bhandara",
        "districtMr":  "भंडारा",
        "lat":  21.1777,
        "lng":  79.657,
        "capacityTcd":  1250,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-235",
        "id":  "MILL-235",
        "name":  "Mahatma Cooperative Sugar Factory Ltd. Dinakaranagar, Jamanee, Tal. Seloo, Dist. Vardha-441 115",
        "nameMr":  "महात्मा सहकारी साखर कारखाना लि. दिनकरनगर, जामणी, ता.सेलू, जि.वर्धा-441 115",
        "district":  "Wardha",
        "districtMr":  "वर्धा",
        "lat":  20.7453,
        "lng":  78.6022,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    },
    {
        "millId":  "MILL-236",
        "id":  "MILL-236",
        "name":  "Late Bapooravajee Deshamukh Cooperative Sugar Factory Ltd., Vela, Tal. Hinganaghat Dist. Vardha",
        "nameMr":  "स्व. बापूरावजी देशमुख सहकारी साखर कारखाना लि.,वेळा, ता.हिंगणघाट जि.वर्धा",
        "district":  "Wardha",
        "districtMr":  "वर्धा",
        "lat":  20.7453,
        "lng":  78.6022,
        "capacityTcd":  2500,
        "distilleryKlpd":  0,
        "avgRecoveryPct":  11.2
    }
];

  const PLOT_LOCATIONS = [
    {
      id: 'PLOT-KOP-KARVEER',
      label: 'Karveer Taluka, Kolhapur (Gat No. 142/B, Panchganga Bank)',
      district: 'Kolhapur',
      lat: 16.6912,
      lng: 74.2448,
      soilType: 'Deep Alluvial & Medium Black Soil',
      weather: {
        currentTempC: 29.4,
        condition: 'Partly Cloudy & Humid',
        humidityPct: 68,
        windKmh: 14,
        rainProbPct: 25,
        soilStatus: 'Firm — Ideal for 25T Multi-Axle Truck',
        advisory: 'Dry harvest window through Friday; afternoon isolated shower risk on Day 3.',
        forecast: [
          { day: 'Thu (Oct 15)', icon: 'sun-cloud', highC: 30, lowC: 21, rainMm: 0.0, fieldState: 'Optimal Dry' },
          { day: 'Fri (Oct 16)', icon: 'sun', highC: 31, lowC: 20, rainMm: 0.0, fieldState: 'Optimal Dry' },
          { day: 'Sat (Oct 17)', icon: 'rain-light', highC: 28, lowC: 21, rainMm: 8.5, fieldState: 'Damp Headlands' },
          { day: 'Sun (Oct 18)', icon: 'sun-cloud', highC: 29, lowC: 20, rainMm: 1.2, fieldState: 'Firming Fast' }
        ]
      }
    },
    {
      id: 'PLOT-SAN-WALWA',
      label: 'Walwa Taluka, Islampur, Sangli (Gat No. 88/A, Krishna Canal)',
      district: 'Sangli',
      lat: 17.0489,
      lng: 74.2614,
      soilType: 'Rich Black Vertisol (Regur)',
      weather: {
        currentTempC: 31.2,
        condition: 'Clear Sky & Warm',
        humidityPct: 54,
        windKmh: 16,
        rainProbPct: 10,
        soilStatus: 'Dry & Compacted — High Traction',
        advisory: 'Zero rain interruption expected over next 96 hours; prioritize early morning harvest.',
        forecast: [
          { day: 'Thu (Oct 15)', icon: 'sun', highC: 32, lowC: 21, rainMm: 0.0, fieldState: 'Optimal Dry' },
          { day: 'Fri (Oct 16)', icon: 'sun', highC: 32, lowC: 20, rainMm: 0.0, fieldState: 'Optimal Dry' },
          { day: 'Sat (Oct 17)', icon: 'sun-cloud', highC: 30, lowC: 21, rainMm: 0.5, fieldState: 'Optimal Dry' },
          { day: 'Sun (Oct 18)', icon: 'sun', highC: 31, lowC: 19, rainMm: 0.0, fieldState: 'Optimal Dry' }
        ]
      }
    },
    {
      id: 'PLOT-PUN-BARAMATI',
      label: 'Baramati Taluka, Malegaon Bk, Pune (Gat No. 319, Nira Canal)',
      district: 'Pune',
      lat: 18.1654,
      lng: 74.5762,
      soilType: 'Medium Black Calcareous Soil',
      weather: {
        currentTempC: 32.6,
        condition: 'Sunny & Dry',
        humidityPct: 44,
        windKmh: 18,
        rainProbPct: 5,
        soilStatus: 'Dry — Fast In-Field Loading',
        advisory: 'High afternoon evapotranspiration (+1.4°C El Niño anomaly); ship within 10 hrs of cutting.',
        forecast: [
          { day: 'Thu (Oct 15)', icon: 'sun', highC: 33, lowC: 20, rainMm: 0.0, fieldState: 'Optimal Dry' },
          { day: 'Fri (Oct 16)', icon: 'sun', highC: 34, lowC: 21, rainMm: 0.0, fieldState: 'Optimal Dry' },
          { day: 'Sat (Oct 17)', icon: 'sun', highC: 33, lowC: 20, rainMm: 0.0, fieldState: 'Optimal Dry' },
          { day: 'Sun (Oct 18)', icon: 'sun-cloud', highC: 32, lowC: 21, rainMm: 0.0, fieldState: 'Optimal Dry' }
        ]
      }
    },
    {
      id: 'PLOT-SAT-KARAD',
      label: 'Karad Taluka, Umbraj, Satara (Gat No. 204, Koyna River Belt)',
      district: 'Satara',
      lat: 17.3941,
      lng: 74.1018,
      soilType: 'Heavy Clay Loam Vertisol',
      weather: {
        currentTempC: 27.8,
        condition: 'Overcast with Post-Monsoon Shower',
        humidityPct: 79,
        windKmh: 12,
        rainProbPct: 65,
        soilStatus: 'Soft Field Edges — Tractor Double-Trolley Advised',
        advisory: '18 mm rainfall forecast on Day 2; stage heavy trucks on tarmac road & shuttle via tractor.',
        forecast: [
          { day: 'Thu (Oct 15)', icon: 'rain-light', highC: 28, lowC: 21, rainMm: 6.4, fieldState: 'Soft / Damp' },
          { day: 'Fri (Oct 16)', icon: 'rain-heavy', highC: 26, lowC: 20, rainMm: 18.2, fieldState: 'Muddy Vertisol' },
          { day: 'Sat (Oct 17)', icon: 'sun-cloud', highC: 28, lowC: 20, rainMm: 2.0, fieldState: 'Draining' },
          { day: 'Sun (Oct 18)', icon: 'sun', highC: 30, lowC: 19, rainMm: 0.0, fieldState: 'Firming' }
        ]
      }
    },
    {
      id: 'PLOT-SOL-PANDHARPUR',
      label: 'Pandharpur Taluka, Karkamb, Solapur (Gat No. 512, Bhima Basin)',
      district: 'Solapur',
      lat: 17.8615,
      lng: 75.2912,
      soilType: 'Medium Black Cotton Soil',
      weather: {
        currentTempC: 34.1,
        condition: 'Hot & Arid Breeze',
        humidityPct: 38,
        windKmh: 21,
        rainProbPct: 5,
        soilStatus: 'Hard Dry Ground — Unrestricted Access',
        advisory: 'Elevated heat (34°C); cover harvested cane bundles with green tops to prevent Brix concentration & dextran rise.',
        forecast: [
          { day: 'Thu (Oct 15)', icon: 'sun', highC: 34, lowC: 22, rainMm: 0.0, fieldState: 'Optimal Dry' },
          { day: 'Fri (Oct 16)', icon: 'sun', highC: 35, lowC: 22, rainMm: 0.0, fieldState: 'Optimal Dry' },
          { day: 'Sat (Oct 17)', icon: 'sun', highC: 34, lowC: 21, rainMm: 0.0, fieldState: 'Optimal Dry' },
          { day: 'Sun (Oct 18)', icon: 'sun', highC: 34, lowC: 21, rainMm: 0.0, fieldState: 'Optimal Dry' }
        ]
      }
    },
    {
      id: 'PLOT-AHM-RAHURI',
      label: 'Rahuri Taluka, Deolali Pravara, Ahilyanagar (Gat No. 76, Mula Command)',
      district: 'Ahilyanagar',
      lat: 19.4318,
      lng: 74.6145,
      soilType: 'Deep Black Godavari Basin Soil',
      weather: {
        currentTempC: 31.8,
        condition: 'Mostly Sunny',
        humidityPct: 48,
        windKmh: 15,
        rainProbPct: 15,
        soilStatus: 'Firm — All Fleet Types Cleared',
        advisory: 'Favorable dry harvesting window; night temperatures dropping to 19°C boosting sucrose Pol %.',
        forecast: [
          { day: 'Thu (Oct 15)', icon: 'sun', highC: 32, lowC: 19, rainMm: 0.0, fieldState: 'Optimal Dry' },
          { day: 'Fri (Oct 16)', icon: 'sun-cloud', highC: 31, lowC: 20, rainMm: 1.5, fieldState: 'Optimal Dry' },
          { day: 'Sat (Oct 17)', icon: 'sun', highC: 32, lowC: 19, rainMm: 0.0, fieldState: 'Optimal Dry' },
          { day: 'Sun (Oct 18)', icon: 'sun', highC: 33, lowC: 19, rainMm: 0.0, fieldState: 'Optimal Dry' }
        ]
      }
    }
  ];

  // Haversine Road Distance & Transit Calculator
  function calculateRouteMetrics(lat1, lng1, lat2, lng2) {
    const R = 6371; // Earth radius km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const straightKm = R * c;
    // Apply 1.29x rural-to-state-highway winding factor (minimum 6.5 km for same-taluka haul)
    const roadKm = Math.max(6.5, Number((straightKm * 1.29).toFixed(1)));
    // Average loaded cane carrier speed ~28 km/h + 18 mins field/weighbridge staging
    const transitMins = Math.round((roadKm / 28) * 60 + 18);
    const hours = Math.floor(transitMins / 60);
    const mins = transitMins % 60;
    const formattedTime = hours > 0 ? hours + 'h ' + mins + 'm' : mins + ' mins';
    // Benchmark transport rate in Maharashtra: ₹260 base + ₹9.8 per km per MT
    const suggestedRatePerMt = Math.round(240 + roadKm * 8.5);
    return {
      roadKm: roadKm,
      transitMins: transitMins,
      formattedTime: formattedTime,
      suggestedRatePerMt: suggestedRatePerMt
    };
  }

  const weatherCache = new Map();
  const routeCache = new Map();
  const cacheKey = (values, places) => values.map(value => Number(value).toFixed(places)).join(',');
  const fromLine = (fromLat, fromLng, toLat, toLng) => ({
    type: 'LineString', coordinates: [[Number(fromLng), Number(fromLat)], [Number(toLng), Number(toLat)]]
  });
  const round1 = value => Math.round(Number(value) * 10) / 10;
  const fieldStateForRain = rainMm => {
    if (rainMm <= 0) return 'Optimal Dry';
    if (rainMm < 5) return 'Firming';
    if (rainMm <= 15) return 'Damp Headlands';
    return 'Heavy Rain — Avoid Trucks';
  };
  const advisoryForRain = rainMm => {
    if (rainMm <= 0) return 'No rain expected today; fields should remain trafficable for harvest and loading.';
    if (rainMm < 5) return 'Light rain expected; allow fields to firm before dispatching heavy trucks.';
    if (rainMm <= 15) return 'Wet headlands are possible; use caution with loaded vehicles near field edges.';
    return 'Heavy rain expected; avoid sending trucks into fields and stage dispatch on firm roads.';
  };
  const iconForWmo = code => {
    const n = Number(code);
    if (n === 0) return 'sun';
    if (n <= 3) return 'sun-cloud';
    if (n >= 95 || n === 65 || n === 67 || n >= 80) return 'rain-heavy';
    if (n >= 51) return 'rain-light';
    return 'sun-cloud';
  };
  const conditionForWmo = code => {
    const n = Number(code);
    if (n === 0) return 'Clear sky';
    if (n === 1) return 'Mainly clear';
    if (n === 2) return 'Partly cloudy';
    if (n === 3) return 'Overcast';
    if (n >= 95) return 'Thunderstorm';
    if (n >= 80) return 'Rain showers';
    if (n >= 71) return 'Snow';
    if (n >= 61) return 'Rain';
    if (n >= 51) return 'Drizzle';
    if (n >= 45) return 'Fog';
    return 'Cloudy';
  };
  const isLiveWeather = data => {
    if (!data || data.stale || data.condition === 'Weather unavailable') return false;
    const source = String(data.source || '').toLowerCase();
    return source.includes('openweather') || source.includes('open-meteo') || source === 'live';
  };
  const isLiveRoute = data => data && !data.stale && (data.source === 'ors' || data.source === 'osrm');

  function mapOpenMeteoWeather(payload) {
    const current = payload.current || {};
    const daily = payload.daily || {};
    const times = Array.isArray(daily.time) ? daily.time : [];
    const forecast = times.slice(0, 4).map((iso, index) => {
      const rainMm = round1(daily.precipitation_sum?.[index] || 0);
      const date = new Date(iso + 'T00:00:00+05:30');
      return {
        day: date.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' }),
        icon: iconForWmo(daily.weather_code?.[index]),
        highC: round1(daily.temperature_2m_max?.[index]),
        lowC: round1(daily.temperature_2m_min?.[index]),
        rainMm: rainMm,
        fieldState: fieldStateForRain(rainMm)
      };
    });
    const nextDayRain = forecast[0] ? forecast[0].rainMm : 0;
    const rainProb = Math.max(0, ...((daily.precipitation_probability_max || []).slice(0, 4).map(Number)));
    return {
      currentTempC: round1(current.temperature_2m),
      condition: conditionForWmo(current.weather_code),
      humidityPct: Math.round(Number(current.relative_humidity_2m) || 0),
      windKmh: round1(current.wind_speed_10m),
      rainProbPct: Math.round(rainProb || 0),
      soilStatus: fieldStateForRain(nextDayRain),
      advisory: advisoryForRain(nextDayRain),
      forecast: forecast,
      source: 'Open-Meteo',
      stale: false,
      cached: false,
      next24hRainMm: nextDayRain
    };
  }

  async function fetchOpenMeteoWeather(lat, lng) {
    const query = new URLSearchParams({
      latitude: lat,
      longitude: lng,
      current: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m',
      daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,weather_code',
      forecast_days: '4',
      timezone: 'Asia/Kolkata',
      wind_speed_unit: 'kmh'
    });
    const response = await fetch('https://api.open-meteo.com/v1/forecast?' + query.toString(), { cache: 'no-store', headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Open-Meteo unavailable');
    const data = mapOpenMeteoWeather(await response.json());
    if (!Number.isFinite(data.currentTempC) || !data.forecast.length) throw new Error('Invalid Open-Meteo response');
    return data;
  }

  async function fetchOsrmRoute(fromLat, fromLng, toLat, toLng, fallbackMetrics) {
    const path = [fromLng, fromLat].map(Number).join(',') + ';' + [toLng, toLat].map(Number).join(',');
    const response = await fetch('https://router.project-osrm.org/route/v1/driving/' + path + '?overview=full&geometries=geojson', { cache: 'no-store', headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('OSRM unavailable');
    const data = await response.json();
    const route = data.routes && data.routes[0];
    const roadKm = Number(route && route.distance) / 1000;
    const transitMins = Math.round(Number(route && route.duration) / 60);
    if (!Number.isFinite(roadKm) || !Number.isFinite(transitMins) || roadKm <= 0) throw new Error('Invalid OSRM response');
    const hours = Math.floor(transitMins / 60);
    const minutes = transitMins % 60;
    return Object.assign({}, fallbackMetrics, {
      roadKm: round1(roadKm),
      transitMins: transitMins,
      formattedTime: hours > 0 ? hours + 'h ' + minutes + 'm' : minutes + ' mins',
      suggestedRatePerMt: Math.round(240 + roadKm * 8.5),
      geometry: route.geometry || fromLine(fromLat, fromLng, toLat, toLng),
      source: 'osrm',
      cached: false
    });
  }

  async function fetchWeather(lat, lng, fallback, refresh) {
    const key = cacheKey([lat, lng], 3);
    const cached = weatherCache.get(key);
    try {
      const query = new URLSearchParams({ lat: lat, lng: lng });
      if (refresh) query.set('refresh', 'true');
      const response = await fetch('/api/weather?' + query.toString(), { cache: 'no-store', headers: { Accept: 'application/json' } });
      const contentType = response.headers.get('content-type') || '';
      if (response.ok && contentType.includes('application/json')) {
        const data = await response.json();
        if (data.source === 'unavailable') return data;
        if (isLiveWeather(data)) {
          weatherCache.set(key, { value: data, expiresAt: Date.now() + 30 * 60 * 1000 });
          return data;
        }
      }
    } catch { /* Fall through to Open-Meteo. */ }
    try {
      const data = await fetchOpenMeteoWeather(lat, lng);
      weatherCache.set(key, { value: data, expiresAt: Date.now() + 30 * 60 * 1000 });
      return data;
    } catch {
      if (cached && isLiveWeather(cached.value)) return Object.assign({}, cached.value, { cached: true, stale: true });
      return Object.assign({}, fallback, { source: 'offline', cached: true, stale: true });
    }
  }

  async function fetchRouteMetrics(fromLat, fromLng, toLat, toLng, fallback, refresh) {
    const coords = [fromLat, fromLng, toLat, toLng];
    const key = cacheKey(coords, 4);
    const cached = routeCache.get(key);
    const fallbackMetrics = fallback || calculateRouteMetrics(fromLat, fromLng, toLat, toLng);
    try {
      const query = new URLSearchParams({ fromLat: fromLat, fromLng: fromLng, toLat: toLat, toLng: toLng });
      if (refresh) query.set('refresh', 'true');
      const response = await fetch('/api/route?' + query.toString(), { cache: 'no-store', headers: { Accept: 'application/json' } });
      const contentType = response.headers.get('content-type') || '';
      if (response.ok && contentType.includes('application/json')) {
        const data = await response.json();
        if (data.source === 'unavailable') {
          return Object.assign({}, fallbackMetrics, {
            roadKm: 0,
            transitMins: 0,
            formattedTime: 'Route unavailable',
            geometry: { type: 'LineString', coordinates: [] },
            source: 'unavailable',
            cached: false,
            stale: true
          });
        }
        const roadKm = Number(data.distanceKm);
        const transitMins = Math.round(Number(data.durationMin));
        if (Number.isFinite(roadKm) && Number.isFinite(transitMins) && isLiveRoute(data)) {
          const hours = Math.floor(transitMins / 60);
          const minutes = transitMins % 60;
          const result = Object.assign({}, fallbackMetrics, {
            roadKm: roadKm,
            transitMins: transitMins,
            formattedTime: hours > 0 ? hours + 'h ' + minutes + 'm' : minutes + ' mins',
            suggestedRatePerMt: Math.round(240 + roadKm * 8.5),
            geometry: data.geometry || fromLine(fromLat, fromLng, toLat, toLng),
            source: data.source,
            cached: false
          });
          routeCache.set(key, { value: result, expiresAt: Date.now() + 24 * 60 * 60 * 1000 });
          return result;
        }
      }
    } catch { /* Fall through to OSRM. */ }
    try {
      const result = await fetchOsrmRoute(fromLat, fromLng, toLat, toLng, fallbackMetrics);
      routeCache.set(key, { value: result, expiresAt: Date.now() + 24 * 60 * 60 * 1000 });
      return result;
    } catch {
      if (cached && isLiveRoute(cached.value)) return Object.assign({}, cached.value, { cached: true, stale: true });
      return Object.assign({}, fallbackMetrics, { geometry: fromLine(fromLat, fromLng, toLat, toLng), source: 'offline', cached: true });
    }
  }

  return {
    ENSO_INDEX: 'ONI (bundled fallback)',
    ENSO_BASELINE_RULES: ENSO_BASELINE_RULES,
    ENSO_DATA: ENSO_DATA,
    RAINFALL_BASELINE_MM: RAINFALL_BASELINE_MM,
    RAINFALL_DATA: RAINFALL_DATA,
    SUGAR_BASELINE_LMT: SUGAR_BASELINE_LMT,
    SUGAR_DATA: SUGAR_DATA,
    ETHANOL_BASELINE_CR_L: ETHANOL_BASELINE_CR_L,
    ETHANOL_DATA: ETHANOL_DATA,
    HARVEST_CRUSH_BASELINE_MMT: HARVEST_CRUSH_BASELINE_MMT,
    HARVEST_CRUSH_DATA: HARVEST_CRUSH_DATA,
    SUGAR_MILLS: SUGAR_MILLS,
    PLOT_LOCATIONS: PLOT_LOCATIONS,
    calculateRouteMetrics: calculateRouteMetrics,
    routeMetricsFallback: calculateRouteMetrics,
    fetchWeather: fetchWeather,
    fetchRouteMetrics: fetchRouteMetrics
  };
})();

window.MahaData.ensoReady = fetch('/api/enso?refresh=true', { cache: 'no-store', headers: { Accept: 'application/json' } })
  .then(response => response.ok ? response.json() : Promise.reject(new Error('ENSO unavailable')))
  .then(snapshot => {
    window.MahaData.ENSO_LATEST = snapshot.latest;
    window.MahaData.ENSO_LIVE = snapshot;
    window.MahaData.ENSO_META = snapshot;
    document.dispatchEvent(new CustomEvent('ensoupdate', { detail: snapshot }));
    return snapshot;
  })
  .catch(() => null);
