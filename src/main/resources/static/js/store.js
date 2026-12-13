/**
 * ============================================================================
 * MahaCane Tracker — Centralized Reactive Store
 * File: src/state/store.js
 * Interconnects:
 *   - Landing & Authentication Portal
 *   - Farmer Portal (Trips, Plots, Bid Comparison & Awarding)
 *   - Logistics & Transport Portal (Trip Queue, Fare Bidding, Weather Sync)
 *   - Sugar Mill Portal (Weighbridge & Lab FRP Pricing, Annual Mass Balance)
 * ============================================================================
 */

window.AppStore = (function () {
  const STORAGE_KEY = 'maha_cane_tracker_state_v1';
  const LEGACY_MODE = window.MAHA_LEGACY_MODE === true;
  const listeners = [];
  const DEFAULT_SEASON_PARAMETERS = { seasonLabel: '2026-27', frpPerQuintal: 365, frpPerMt: 3650, baseRecoveryPct: 10.25, premiumPerTenthPctPerQuintal: 3.56, premiumPerTenthPctPerMt: 35.6, minRecoveryPct: 9.5, floorFrpPerQuintal: 338.3, floorFrpPerMt: 3383, source: 'offline default', stale: true };
  const DEFAULT_PRICING_POLICY = { freshHours: 12, graceHours: 24, staleHours: 48, freshBonusPerMt: 50, penaltyPerHourBeyondGrace: 10, maxFreshnessPenaltyPerMt: 300, polLossUnitsPerDay: 1.5, note: 'Illustrative defaults; calibrate with mill or VSI data.' };

  // Default Demo Users for 1-Click Role Switching & Authentication
  const DEMO_USERS = {
    farmer: {
      userId: 'MH-FRM-1042',
      role: 'farmer',
      name: 'Rajendra Dattatray Patil',
      phone: '+91 98224 51902',
      district: 'Kolhapur',
      taluka: 'Karveer',
      plotId: 'PLOT-KOP-KARVEER',
      plotAddress: 'Gat No. 142/B, Panchganga River Bank, Karveer, Kolhapur',
      plotLat: 16.6912,
      plotLng: 74.2448,
      cultivableAreaHa: 4.5,
      caneVariety: 'Co 86032'
    },
    logistics: {
      userId: 'MH-TRN-2088',
      role: 'logistics',
      name: 'Sahyadri Agro-Freight & Cane Carriers',
      operatorName: 'Vikramjit Shinde',
      phone: '+91 94230 77814',
      district: 'Sangli',
      permitNo: 'MH-WEST-CANE-8841',
      vehicleRegNo: 'MH-09-CV-4821',
      vehicleType: 'Heavy Cane Truck (25 MT)',
      maxPayloadMt: 25.0,
      rating: 4.9
    },
    mill: {
      userId: 'MH-MILL-3001',
      role: 'mill',
      name: 'Shree Datta SSK Ltd., Shirol (Kolhapur)',
      operatorName: 'Er. Pratapsinh Deshmukh (Chief Chemist & GM)',
      phone: '+91 2322 236551',
      district: 'Kolhapur',
      iemLicense: 'IEM-MH-COOP-1969-042',
      zone: 'Kolhapur Zone',
      millId: 'MILL-KOP-01',
      capacityTcd: 9000,
      distilleryKlpd: 120,
      baseFrpPerMt: DEFAULT_SEASON_PARAMETERS.frpPerMt
    }
  };

  // Initial Pre-Seeded Farmer Transport Trips & Transporter Bids
  function createInitialState() {
    const m1 = window.MahaData.routeMetricsFallback(16.6912, 74.2448, 16.7325, 74.6042);
    const m2 = window.MahaData.routeMetricsFallback(17.0489, 74.2614, 17.0642, 74.2981);
    const m3 = window.MahaData.routeMetricsFallback(18.1654, 74.5762, 18.1518, 74.5029);
    const m4 = window.MahaData.routeMetricsFallback(17.3941, 74.1018, 17.3284, 74.1856);
    const m5 = window.MahaData.routeMetricsFallback(17.8615, 75.2912, 18.0321, 75.3114);

    return {
      currentUser: null, // Locked until user authenticates via Auth Portal
      activeRoute: 'landing', // 'landing' | 'auth' | 'farmer' | 'logistics' | 'mill'
      selectedTripIdForMap: 'TRIP-MH-901',
      selectedLogisticsTripId: 'TRIP-MH-901',
      trips: [
        {
          tripId: 'TRIP-MH-901',
          farmerId: 'MH-FRM-1042',
          farmerName: 'Rajendra Dattatray Patil',
          plotId: 'PLOT-KOP-KARVEER',
          plotAddress: 'Gat No. 142/B, Panchganga Bank, Karveer, Kolhapur',
          district: 'Kolhapur',
          plotLat: 16.6912,
          plotLng: 74.2448,
          targetMillId: 'MILL-KOP-01',
          targetMillName: 'Shree Datta SSK Ltd., Shirol (Kolhapur)',
          millLat: 16.7325,
          millLng: 74.6042,
          caneVariety: 'Co 86032',
          cropType: 'Adsali (18-Month High Sucrose)',
          quantityMt: 48.0,
          quantityQuintals: 480.0,
          harvestDate: '2026-10-16',
          harvestWindow: '06:00 AM – 10:00 AM (Fresh Morning Cut)',
          distanceKm: m1.roadKm,
          transitMins: m1.transitMins,
          formattedTransit: m1.formattedTime,
          highwayCorridor: 'NH-166 / SH-192 Panchganga Corridor',
          status: 'open',
          awardedBidId: null,
          awardedFareInr: null,
          gatePassCode: null,
          bids: [
            {
              bidId: 'BID-701',
              transporterId: 'MH-TRN-2088',
              transporterName: 'Sahyadri Agro-Freight & Cane Carriers',
              vehicleType: '2x Heavy Cane Trucks (25 MT each)',
              vehicleRegNo: 'MH-09-CV-4821',
              proposedFareInr: 25920,
              ratePerMtInr: 540,
              etaPickupHrs: 2.5,
              rating: 4.9,
              notes: 'Mechanical grab loader included; GPS-tracked direct to Shirol Gate #2.',
              status: 'pending'
            },
            {
              bidId: 'BID-702',
              transporterId: 'MH-TRN-2094',
              transporterName: 'Panchganga Kisan Tractor Logistics',
              vehicleType: '3x Tractor Double-Trolley (16 MT each)',
              vehicleRegNo: 'MH-09-BX-1190',
              proposedFareInr: 27840,
              ratePerMtInr: 580,
              etaPickupHrs: 1.5,
              rating: 4.7,
              notes: 'High-flotation tires safe for river-bank black soil plots.',
              status: 'pending'
            },
            {
              bidId: 'BID-703',
              transporterId: 'MH-TRN-2105',
              transporterName: 'Mahalaxmi Bulk Cane Movers',
              vehicleType: 'Multi-Axle Cane Carrier + 16T Trolley',
              vehicleRegNo: 'MH-10-CR-7732',
              proposedFareInr: 24960,
              ratePerMtInr: 520,
              etaPickupHrs: 4.0,
              rating: 4.6,
              notes: 'Lowest per-ton rate; requires firm headland road access.',
              status: 'pending'
            }
          ]
        },
        {
          tripId: 'TRIP-MH-902',
          farmerId: 'MH-FRM-1042',
          farmerName: 'Rajendra Dattatray Patil',
          plotId: 'PLOT-SAN-WALWA',
          plotAddress: 'Gat No. 88/A, Krishna Canal, Walwa, Sangli',
          district: 'Sangli',
          plotLat: 17.0489,
          plotLng: 74.2614,
          targetMillId: 'MILL-SAN-02',
          targetMillName: 'Rajarambapu Patil SSK Ltd., Sakharale (Sangli)',
          millLat: 17.0642,
          millLng: 74.2981,
          caneVariety: 'CoM 0265 (Phule 265)',
          cropType: 'Pre-Seasonal (15-Month)',
          quantityMt: 32.0,
          quantityQuintals: 320.0,
          harvestDate: '2026-10-17',
          harvestWindow: '07:00 AM – 11:00 AM',
          distanceKm: m2.roadKm,
          transitMins: m2.transitMins,
          formattedTransit: m2.formattedTime,
          highwayCorridor: 'NH-48 Islampur-Sakharale Link',
          status: 'awarded',
          awardedBidId: 'BID-704',
          awardedFareInr: 10240,
          gatePassCode: 'GP-MH-902-SAK',
          bids: [
            {
              bidId: 'BID-704',
              transporterId: 'MH-TRN-2088',
              transporterName: 'Sahyadri Agro-Freight & Cane Carriers',
              vehicleType: '2x Tractor Double-Trolley (16 MT each)',
              vehicleRegNo: 'MH-10-AN-9045',
              proposedFareInr: 10240,
              ratePerMtInr: 320,
              etaPickupHrs: 1.0,
              rating: 4.9,
              notes: 'Priority token slot confirmed at Sakharale Yard.',
              status: 'accepted'
            }
          ]
        },
        {
          tripId: 'TRIP-MH-903',
          farmerId: 'MH-FRM-1089',
          farmerName: 'Sureshchandra Pawar',
          plotId: 'PLOT-PUN-BARAMATI',
          plotAddress: 'Gat No. 319, Nira Left Canal, Malegaon Bk, Baramati, Pune',
          district: 'Pune',
          plotLat: 18.1654,
          plotLng: 74.5762,
          targetMillId: 'MILL-PUN-03',
          targetMillName: 'The Malegaon SSK Ltd., Baramati (Pune)',
          millLat: 18.1518,
          millLng: 74.5029,
          caneVariety: 'Co 86032',
          cropType: 'Suru (12-Month Plant Cane)',
          quantityMt: 25.0,
          quantityQuintals: 250.0,
          harvestDate: '2026-10-16',
          harvestWindow: '05:30 AM – 09:00 AM',
          distanceKm: m3.roadKm,
          transitMins: m3.transitMins,
          formattedTransit: m3.formattedTime,
          highwayCorridor: 'SH-61 Baramati-Nira Road',
          status: 'open',
          awardedBidId: null,
          awardedFareInr: null,
          gatePassCode: null,
          bids: [
            {
              bidId: 'BID-705',
              transporterId: 'MH-TRN-2112',
              transporterName: 'Nira Valley Cane Transporters',
              vehicleType: 'Heavy Cane Truck (25 MT)',
              vehicleRegNo: 'MH-42-T-3318',
              proposedFareInr: 8750,
              ratePerMtInr: 350,
              etaPickupHrs: 2.0,
              rating: 4.8,
              notes: 'Direct mill gate unloading with zero transshipment.',
              status: 'pending'
            }
          ]
        },
        {
          tripId: 'TRIP-MH-904',
          farmerId: 'MH-FRM-1104',
          farmerName: 'Anandrao Chavan',
          plotId: 'PLOT-SAT-KARAD',
          plotAddress: 'Gat No. 204, Koyna River Belt, Umbraj, Karad, Satara',
          district: 'Satara',
          plotLat: 17.3941,
          plotLng: 74.1018,
          targetMillId: 'MILL-SAT-04',
          targetMillName: 'Sahyadri SSK Ltd., Yeshwantnagar, Karad (Satara)',
          millLat: 17.3284,
          millLng: 74.1856,
          caneVariety: 'Co 86032',
          cropType: 'Ratoon (First Ratoon)',
          quantityMt: 40.0,
          quantityQuintals: 400.0,
          harvestDate: '2026-10-17',
          harvestWindow: '06:30 AM – 10:30 AM',
          distanceKm: m4.roadKm,
          transitMins: m4.transitMins,
          formattedTransit: m4.formattedTime,
          highwayCorridor: 'NH-48 Umbraj-Karad Corridor',
          status: 'open',
          awardedBidId: null,
          awardedFareInr: null,
          gatePassCode: null,
          bids: []
        },
        {
          tripId: 'TRIP-MH-905',
          farmerId: 'MH-FRM-1152',
          farmerName: 'Balasaheb Deshmukh',
          plotId: 'PLOT-SOL-PANDHARPUR',
          plotAddress: 'Gat No. 512, Bhima Basin, Karkamb, Pandharpur, Solapur',
          district: 'Solapur',
          plotLat: 17.8615,
          plotLng: 75.2912,
          targetMillId: 'MILL-SOL-05',
          targetMillName: 'Vithalrao Shinde SSK Ltd., Pimpalner, Madha (Solapur)',
          millLat: 18.0321,
          millLng: 75.3114,
          caneVariety: 'CoM 0265 (Phule 265)',
          cropType: 'Adsali (18-Month)',
          quantityMt: 60.0,
          quantityQuintals: 600.0,
          harvestDate: '2026-10-16',
          harvestWindow: '05:00 AM – 08:30 AM (Heatwave Priority)',
          distanceKm: m5.roadKm,
          transitMins: m5.transitMins,
          formattedTransit: m5.formattedTime,
          highwayCorridor: 'NH-65 / SH-77 Bhima-Madha Link',
          status: 'open',
          awardedBidId: null,
          awardedFareInr: null,
          gatePassCode: null,
          bids: [
            {
              bidId: 'BID-706',
              transporterId: 'MH-TRN-2088',
              transporterName: 'Sahyadri Agro-Freight & Cane Carriers',
              vehicleType: '2x Multi-Axle Cane Carriers (30 MT each)',
              vehicleRegNo: 'MH-13-CU-6610',
              proposedFareInr: 28800,
              ratePerMtInr: 480,
              etaPickupHrs: 3.0,
              rating: 4.9,
              notes: 'Tarpaulin-covered transit to prevent moisture evaporation in 34°C Solapur heat.',
              status: 'pending'
            }
          ]
        }
      ],

      // Pre-seeded Weighbridge & Lab Quality Batches at the Sugar Mill
      weighbridgeBatches: [
        {
          batchId: 'WB-2026-8801',
          tripId: 'TRIP-MH-902',
          farmerName: 'Rajendra Dattatray Patil',
          caneVariety: 'CoM 0265 (Phule 265)',
          grossWeightMt: 41.80,
          tareWeightMt: 9.80,
          rawCaneMt: 32.00,
          trashDeductionPct: 2.20,
          netPayableMt: 31.296,
          polPct: 14.20,
          brixPct: 20.60,
          purityPct: 88.92,
          estimatedRecoveryPct: 11.85,
          reducingSugarsPct: 0.38,
          dextranPpm: 140,
          baseFrpPerMt: DEFAULT_SEASON_PARAMETERS.frpPerMt,
          recoveryPremiumPerMt: 569.60,
          qualityAdjPerMt: 45.00,
          finalRatePerMt: 4264.60,
          totalPayableInr: 124439.15,
          timestamp: '2026-10-15 09:42 AM'
        },
        {
          batchId: 'WB-2026-8802',
          tripId: 'TRIP-MH-903',
          farmerName: 'Sureshchandra Pawar',
          caneVariety: 'Co 86032',
          grossWeightMt: 33.40,
          tareWeightMt: 8.40,
          rawCaneMt: 25.00,
          trashDeductionPct: 1.80,
          netPayableMt: 24.550,
          polPct: 14.65,
          brixPct: 21.00,
          purityPct: 89.76,
          estimatedRecoveryPct: 12.28,
          reducingSugarsPct: 0.31,
          dextranPpm: 110,
          baseFrpPerMt: DEFAULT_SEASON_PARAMETERS.frpPerMt,
          recoveryPremiumPerMt: 722.68,
          qualityAdjPerMt: 60.00,
          finalRatePerMt: 4432.68,
          totalPayableInr: 101488.72,
          timestamp: '2026-10-15 11:15 AM'
        },
        {
          batchId: 'WB-2026-8803',
          tripId: 'MANUAL-GATE-09',
          farmerName: 'Madhavrao Jadhav (Shirol)',
          caneVariety: 'Co 86032',
          grossWeightMt: 24.50,
          tareWeightMt: 6.10,
          rawCaneMt: 18.40,
          trashDeductionPct: 3.50,
          netPayableMt: 17.756,
          polPct: 13.10,
          brixPct: 19.90,
          purityPct: 85.85,
          estimatedRecoveryPct: 10.68,
          reducingSugarsPct: 0.72,
          dextranPpm: 390,
          baseFrpPerMt: DEFAULT_SEASON_PARAMETERS.frpPerMt,
          recoveryPremiumPerMt: 153.08,
          qualityAdjPerMt: -35.00,
          finalRatePerMt: 3768.08,
          totalPayableInr: 62283.79,
          timestamp: '2026-10-15 12:30 PM'
        }
      ],

      // Sugar Mill Mass Balance & Yearly Production Analytics Ledger (2018–2026)
      // Units:
      //   caneCrushedMt: Metric Tonnes (MT)
      //   sugarMt: Metric Tonnes (MT)
      //   ethanolKl: Kiloliters (KL)
      //   bagasseMt: Metric Tonnes (MT)
      //   molassesMt: Metric Tonnes (MT)
      massBalanceLedger: [
        { year: 2018, caneCrushedMt: 1120000, sugarMt: 126500, ethanolKl: 14200, bagasseMt: 324800, molassesMt: 49200 },
        { year: 2019, caneCrushedMt: 890000,  sugarMt: 98800,  ethanolKl: 16800, bagasseMt: 258100, molassesMt: 39600 },
        { year: 2020, caneCrushedMt: 1185000, sugarMt: 131500, ethanolKl: 24500, bagasseMt: 343650, molassesMt: 52100 },
        { year: 2021, caneCrushedMt: 1340000, sugarMt: 146000, ethanolKl: 31200, bagasseMt: 388600, molassesMt: 58900 },
        { year: 2022, caneCrushedMt: 1490000, sugarMt: 158200, ethanolKl: 38400, bagasseMt: 432100, molassesMt: 64800 },
        { year: 2023, caneCrushedMt: 1260000, sugarMt: 141100, ethanolKl: 22900, bagasseMt: 365400, molassesMt: 54200 },
        { year: 2024, caneCrushedMt: 1045000, sugarMt: 115900, ethanolKl: 27600, bagasseMt: 303050, molassesMt: 45900 },
        { year: 2025, caneCrushedMt: 1295000, sugarMt: 143800, ethanolKl: 35800, bagasseMt: 375550, molassesMt: 56400 },
        { year: 2026, caneCrushedMt: 1365000, sugarMt: 151500, ethanolKl: 41200, bagasseMt: 395850, molassesMt: 59500 }
      ]
    };
  }

  function emptyState() { return { currentUser: null, activeRoute: 'landing', selectedTripIdForMap: null, selectedLogisticsTripId: null, selectedLogisticsMillShipmentId: null, selectedLogisticsSelection: null, trips: [], millShipments: [], savedPlots: [], savedVehicles: [], weighbridgeBatches: [], confirmedPayouts: [], massBalanceLedger: [], apiError: null, alerts: [], seasonParameters: Object.assign({}, DEFAULT_SEASON_PARAMETERS), pricingPolicy: Object.assign({}, DEFAULT_PRICING_POLICY) }; }
  let state = LEGACY_MODE ? createInitialState() : emptyState();

  // Load persisted state safely
  try {
    const raw = LEGACY_MODE ? window.localStorage.getItem(STORAGE_KEY) : null;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.trips) && Array.isArray(parsed.massBalanceLedger)) {
        state = Object.assign(createInitialState(), parsed);
      }
    }
  } catch (err) {
    // Ignore sandbox localStorage restrictions
  }

  // --------------------------------------------------------------------------
  // JAVA BACKEND REST INTEGRATION CLIENT (Pure Java OpenJDK 25 Backend Bridge)
  // --------------------------------------------------------------------------
  const JAVA_API = {
    connected: false,
    backendInfo: null,
    seasonParametersLoaded: false,
    init: async function () {
      if (typeof window !== 'undefined' && window.location.protocol.startsWith('http')) {
        if (!LEGACY_MODE) { JAVA_API.connected = true; await JAVA_API.syncFromBackend(); return; }
        try {
          const res = await fetch('/api/info');
          if (res.ok) {
            JAVA_API.backendInfo = await res.json();
            JAVA_API.connected = true;
            console.log('☕ [Java 25 Backend] Connected successfully:', JAVA_API.backendInfo);
            await JAVA_API.syncFromBackend();
          }
        } catch (e) {
          console.log('ℹ️ Running in standalone mode (Java server offline or direct file access)');
        }
      }
    },
    syncFromBackend: async function () {
      if (!JAVA_API.connected) return;
      if (!LEGACY_MODE) {
        try {
          if (!JAVA_API.seasonParametersLoaded) {
            try { state.seasonParameters = await JAVA_API.request('/api/season-parameters/current'); }
            catch (_) { state.seasonParameters = Object.assign({}, DEFAULT_SEASON_PARAMETERS); }
            JAVA_API.seasonParametersLoaded = true;
            window.dispatchEvent(new Event('seasonparametersloaded'));
            try { state.pricingPolicy = await JAVA_API.request('/api/pricing-policy/current'); } catch (_) { state.pricingPolicy = Object.assign({}, DEFAULT_PRICING_POLICY); }
          }
          const me = await JAVA_API.request('/api/me');
          state.currentUser = Object.assign({}, me, { userId: me.farmerId || me.vehicleNumber || me.email, role: String(me.role).toLowerCase() });
          state.activeRoute = state.currentUser.role;
          const [trips, alerts] = await Promise.all([JAVA_API.request('/api/trips'), JAVA_API.request('/api/alerts')]);
          state.trips = trips; state.alerts = alerts; state.apiError = null;
          if (state.currentUser.role === 'farmer') {
            const [plots, payouts] = await Promise.all([
              JAVA_API.request('/api/plots'),
              JAVA_API.request('/api/farmer/payouts').catch(() => [])
            ]);
            state.savedPlots = plots;
            state.confirmedPayouts = payouts;
          }
          if (state.currentUser.role === 'logistics') {
            const [vehicles, millShipments] = await Promise.all([
              JAVA_API.request('/api/vehicles'),
              JAVA_API.request('/api/mill-shipments').catch(() => [])
            ]);
            state.savedVehicles = vehicles;
            state.millShipments = millShipments;
          }
          if (state.currentUser.role === 'mill') {
            const [batches, ledger, millShipments] = await Promise.all([
              JAVA_API.request('/api/mill/weighbridge'),
              JAVA_API.request('/api/mill/ledger'),
              JAVA_API.request('/api/mill-shipments').catch(() => [])
            ]);
            state.weighbridgeBatches = batches; state.massBalanceLedger = ledger; state.millShipments = millShipments;
          }
          notify(); return;
        } catch (err) { state.apiError = err.message; notify(); return; }
      }
      try {
        const res = await fetch('/api/state');
        if (res.ok) {
          const remote = await res.json();
          if (remote.trips && Array.isArray(remote.trips) && remote.trips.length > 0) {
            state.trips = remote.trips;
          }
          if (remote.weighbridgeBatches && Array.isArray(remote.weighbridgeBatches)) {
            state.weighbridgeBatches = remote.weighbridgeBatches;
          }
          if (remote.massBalanceLedger && Array.isArray(remote.massBalanceLedger)) {
            state.massBalanceLedger = remote.massBalanceLedger;
          }
          if (remote.currentUser) {
            state.currentUser = remote.currentUser;
          }
          notify();
          refreshAllTripRoutes();
        }
      } catch (err) {
        console.warn('Backend sync warning:', err);
      }
    },
    post: async function (url, payload) {
      if (!JAVA_API.connected) return null;
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) return await res.json();
      } catch (err) {
        console.warn('Java REST API dispatch warning (' + url + '):', err);
      }
      return null;
    },
    request: async function (url, method, payload) {
      const verb = method || 'GET';
      const csrf = document.querySelector('meta[name="_csrf"]')?.content;
      const csrfHeader = document.querySelector('meta[name="_csrf_header"]')?.content;
      const headers = { ...(payload ? { 'Content-Type': 'application/json' } : {}), ...(verb !== 'GET' && csrf && csrfHeader ? { [csrfHeader]: csrf } : {}) };
      const response = await fetch(url, { method: verb, headers, body: payload ? JSON.stringify(payload) : undefined });
      if (!response.ok) { let message = 'Request failed (' + response.status + ')'; try { const problem = await response.json(); message = problem.error || problem.message || message; } catch (_) {} throw new Error(message); }
      return response.status === 204 ? null : response.json();
    }
  };

  if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { JAVA_API.init(); }, { once: true });
    } else {
      JAVA_API.init();
    }
  }

  function saveState() {
    if (!LEGACY_MODE) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore sandbox localStorage restrictions
    }
  }

  function notify() {
    saveState();
    listeners.forEach(function (fn) {
      try {
        fn(state);
      } catch (e) {
        console.error('Store listener error:', e);
      }
    });
  }

  function subscribe(fn) {
    listeners.push(fn);
    return function () {
      const idx = listeners.indexOf(fn);
      if (idx > -1) listeners.splice(idx, 1);
    };
  }

  function getState() {
    return state;
  }

  function renderTripSignals() {
    const alerts = state.alerts || [];
    const active = state.trips.filter(t => ['awarded', 'harvested', 'in_transit'].includes(String(t.status).toLowerCase()) && t.harvestedAt);
    const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    if (!alerts.length && !active.length) return '';
    const alertHtml = alerts.map(a => `<li><strong>${escape(a.severity)} · ${escape(a.title)}</strong> — ${escape(a.message)} <span>${escape(a.suggestedAction)}</span></li>`).join('');
    const clockHtml = active.map(t => `<li><strong>${escape(t.tripId)}</strong> · ${escape(t.hoursSinceHarvest)} h since cut · <span class="badge ${t.urgency === 'CRITICAL' ? 'badge-error' : t.urgency === 'WARN' ? 'badge-warning' : 'badge-success'}">${escape(t.urgency)}</span> <small>${escape(t.assumptionText || `Estimate, based on ${state.pricingPolicy.polLossUnitsPerDay}% loss per 24h`)}</small></li>`).join('');
    return `<section class="card bg-base-100 text-base-content border border-base-300 card-body mb-4"><h2 class="card-title">Weather and cane freshness</h2><ul>${alertHtml}${clockHtml}</ul>${!alerts.length && !active.length ? '<p class="text-sm text-base-content/70">No active weather or freshness alerts.</p>' : ''}</section>`;
  }

  async function refreshTripRoute(trip) {
    const fallback = window.MahaData.routeMetricsFallback(trip.plotLat, trip.plotLng, trip.millLat, trip.millLng);
    const metrics = await window.MahaData.fetchRouteMetrics(trip.plotLat, trip.plotLng, trip.millLat, trip.millLng, fallback);
    if (!state.trips.includes(trip)) return;
    trip.distanceKm = metrics.roadKm;
    trip.transitMins = metrics.transitMins;
    trip.formattedTransit = metrics.formattedTime;
    trip.suggestedRatePerMt = metrics.suggestedRatePerMt;
    trip.routeGeometry = metrics.geometry;
    trip.routeSource = metrics.source;
    const benchmarkBid = (trip.bids || []).find(bid => bid.transporterId === 'MH-TRN-AUTO1');
    if (benchmarkBid) {
      benchmarkBid.ratePerMtInr = metrics.suggestedRatePerMt;
      benchmarkBid.proposedFareInr = Math.round(trip.quantityMt * metrics.suggestedRatePerMt);
    }
  }

  async function refreshAllTripRoutes() {
    if (!LEGACY_MODE) return;
    await Promise.all(state.trips.map(refreshTripRoute));
    notify();
  }

  // Authentication & Session Management
  function loginWithRole(roleKey, customUserData) {
    const baseUser = DEMO_USERS[roleKey] || DEMO_USERS.farmer;
    state.currentUser = Object.assign({}, baseUser, customUserData || {}, { role: roleKey });
    state.activeRoute = roleKey;
    notify();

    // Async sync to Java Backend
    JAVA_API.post('/api/auth/login', {
      role: roleKey,
      name: state.currentUser.name,
      phone: state.currentUser.phone,
      district: state.currentUser.district
    });

    return state.currentUser;
  }

  function logout() {
    state.currentUser = null;
    state.activeRoute = 'landing';
    notify();
    JAVA_API.post('/api/auth/logout', {});
  }

  function setRoute(route) {
    state.activeRoute = route;
    notify();
  }

  // Farmer Portal Actions
  function addTransportTrip(tripInput) {
    if (!LEGACY_MODE) {
      const mill = window.MahaData.SUGAR_MILLS.find(m => m.millId === tripInput.targetMillId) || window.MahaData.SUGAR_MILLS[0];
      const payload = Object.assign({}, tripInput, { farmerId: state.currentUser?.farmerId, farmerName: state.currentUser?.name,
        targetMillId: mill.millId, targetMillName: mill.name, millLat: mill.lat, millLng: mill.lng, quantityMt: Number(tripInput.quantityMt) });
      return JAVA_API.request('/api/trips', 'POST', payload).then(async created => { await JAVA_API.syncFromBackend(); return created; }).catch(err => { state.apiError = err.message; notify(); return null; });
    }
    const mill = window.MahaData.SUGAR_MILLS.find(function (m) {
      return m.millId === tripInput.targetMillId;
    }) || window.MahaData.SUGAR_MILLS[0];

    const plotLat = parseFloat(tripInput.plotLat) || 16.6912;
    const plotLng = parseFloat(tripInput.plotLng) || 74.2448;
    const metrics = window.MahaData.routeMetricsFallback(plotLat, plotLng, mill.lat, mill.lng);
    const qtyMt = parseFloat(tripInput.quantityMt) || 25.0;

    const newTrip = {
      tripId: 'TRIP-MH-' + (900 + state.trips.length + 1),
      farmerId: state.currentUser ? state.currentUser.userId : 'MH-FRM-1042',
      farmerName: state.currentUser ? state.currentUser.name : 'Rajendra Dattatray Patil',
      plotId: tripInput.plotId || 'PLOT-KOP-KARVEER',
      plotAddress: tripInput.plotAddress || 'Gat No. 142/B, Karveer, Kolhapur',
      district: tripInput.district || 'Kolhapur',
      plotLat: plotLat,
      plotLng: plotLng,
      targetMillId: mill.millId,
      targetMillName: mill.name,
      millLat: mill.lat,
      millLng: mill.lng,
      caneVariety: tripInput.caneVariety || 'Co 86032',
      cropType: tripInput.cropType || 'Adsali (18-Month High Sucrose)',
      quantityMt: Number(qtyMt.toFixed(2)),
      quantityQuintals: Number((qtyMt * 10).toFixed(1)),
      harvestDate: tripInput.harvestDate || '2026-10-18',
      harvestWindow: tripInput.harvestWindow || '06:00 AM – 10:00 AM (Fresh Morning Cut)',
      distanceKm: metrics.roadKm,
      transitMins: metrics.transitMins,
      formattedTransit: metrics.formattedTime,
      suggestedRatePerMt: metrics.suggestedRatePerMt,
      highwayCorridor: mill.corridor,
      status: 'open',
      awardedBidId: null,
      awardedFareInr: null,
      gatePassCode: null,
      bids: [
        // Auto-seed an initial algorithmic marketplace bid so farmer can compare immediately
        {
          bidId: 'BID-' + Math.floor(1000 + Math.random() * 9000),
          transporterId: 'MH-TRN-AUTO1',
          transporterName: 'Deccan Cane Express Co-op Fleet',
          vehicleType: qtyMt > 25 ? '2x Heavy Cane Trucks (25 MT)' : 'Heavy Cane Truck (25 MT)',
          vehicleRegNo: 'MH-09-EF-5512',
          proposedFareInr: Math.round(qtyMt * metrics.suggestedRatePerMt),
          ratePerMtInr: metrics.suggestedRatePerMt,
          etaPickupHrs: 2.0,
          rating: 4.8,
          notes: 'Automated regional rate benchmark bid; ready for dispatch upon confirmation.',
          status: 'pending'
        }
      ]
    };

    state.trips.unshift(newTrip);
    state.selectedTripIdForMap = newTrip.tripId;
    state.selectedLogisticsTripId = newTrip.tripId;
    notify();

    // Sync trip to Java backend
    JAVA_API.post('/api/trips', newTrip);
    refreshTripRoute(newTrip).then(notify);

    return newTrip;
  }

  function selectFarmerTripForMap(tripId) {
    state.selectedTripIdForMap = tripId;
    notify();
  }

  function awardTripBid(tripId, bidId) {
    if (!LEGACY_MODE) return JAVA_API.request('/api/trips/' + encodeURIComponent(tripId) + '/award', 'POST', { bidId }).then(async updated => { await JAVA_API.syncFromBackend(); return (updated.bids || []).find(b => b.status === 'accepted') || null; }).catch(err => { state.apiError = err.message; notify(); return null; });
    const trip = state.trips.find(function (t) {
      return t.tripId === tripId;
    });
    if (!trip) return null;

    let winningBid = null;
    trip.bids.forEach(function (b) {
      if (b.bidId === bidId) {
        b.status = 'accepted';
        winningBid = b;
      } else {
        b.status = 'rejected';
      }
    });

    if (winningBid) {
      trip.status = 'awarded';
      trip.awardedBidId = winningBid.bidId;
      trip.awardedFareInr = winningBid.proposedFareInr;
      trip.gatePassCode = 'GP-' + trip.tripId + '-' + Math.floor(100 + Math.random() * 899);
      notify();

      // Sync awarded bid to Java backend
      JAVA_API.post('/api/trips/award', { tripId: tripId, bidId: bidId });
    }
    return winningBid;
  }

  // Logistics Portal Actions
  function selectLogisticsTrip(tripId) {
    state.selectedLogisticsTripId = tripId;
    notify();
  }

  function submitTransporterBid(tripId, bidData) {
    if (!LEGACY_MODE) {
      if (!tripId) { state.apiError = 'Select an available trip before submitting a bid.'; notify(); return Promise.resolve(null); }
      return JAVA_API.request('/api/trips/' + encodeURIComponent(tripId) + '/bids', 'POST', bidData).then(async bid => { await JAVA_API.syncFromBackend(); return bid; }).catch(err => { state.apiError = err.message; notify(); return null; });
    }
    const trip = state.trips.find(function (t) {
      return t.tripId === tripId;
    });
    if (!trip) return null;

    const totalFare = Math.round(parseFloat(bidData.proposedFareInr) || 15000);
    const ratePerMt = Number((totalFare / trip.quantityMt).toFixed(2));

    const newBid = {
      bidId: 'BID-' + Math.floor(1000 + Math.random() * 9000),
      transporterId: state.currentUser ? state.currentUser.userId : 'MH-TRN-2088',
      transporterName: bidData.transporterName || (state.currentUser ? state.currentUser.name : 'Sahyadri Agro-Freight & Cane Carriers'),
      vehicleType: bidData.vehicleType || 'Heavy Cane Truck (25 MT)',
      vehicleRegNo: bidData.vehicleRegNo || 'MH-09-CV-4821',
      proposedFareInr: totalFare,
      ratePerMtInr: ratePerMt,
      etaPickupHrs: parseFloat(bidData.etaPickupHrs) || 2.0,
      rating: 4.9,
      notes: bidData.notes || 'Priority cane carrier with mechanical loader & GPS telemetry.',
      status: 'pending'
    };

    trip.bids.unshift(newBid);
    notify();

    // Sync bid to Java backend
    JAVA_API.post('/api/bids', Object.assign({ tripId: tripId }, newBid));

    return newBid;
  }

  // Sugar Mill Portal — Batch Pricing Calculator & Weighbridge Logger
  function computeStatutoryFrp(recoveryPct, params) {
    const p = params || state.seasonParameters || DEFAULT_SEASON_PARAMETERS;
    const statutoryPerQtl = recoveryPct < Number(p.minRecoveryPct)
      ? Number(p.floorFrpPerQuintal)
      : Number(p.frpPerQuintal) + ((recoveryPct - Number(p.baseRecoveryPct)) / 0.1) * Number(p.premiumPerTenthPctPerQuintal);
    return Number((statutoryPerQtl * 10).toFixed(2));
  }

  function calculateBatchPricing(params) {
    const grossMt = Math.max(0, parseFloat(params.grossWeightMt) || 0);
    const tareMt = Math.max(0, parseFloat(params.tareWeightMt) || 0);
    const rawCaneMt = Math.max(0, Number((grossMt - tareMt).toFixed(3)));
    const trashPct = Math.min(25, Math.max(0, parseFloat(params.trashDeductionPct) || 0));
    const trashDeductionMt = Number(((rawCaneMt * trashPct) / 100).toFixed(3));
    const netPayableMt = Math.max(0, Number((rawCaneMt - trashDeductionMt).toFixed(3)));

    const polPct = Math.max(5, Math.min(20, parseFloat(params.polPct) || 13.8));
    const brixPct = Math.max(polPct + 0.5, Math.min(26, parseFloat(params.brixPct) || 20.2));
    const purityPct = Number(((polPct / brixPct) * 100).toFixed(2));

    // Standard VSI / Maharashtra Sugar Commissionerate Commercial Cane Sugar (Recovery %) Formula:
    // Recovery % = (Pol% - 0.4 * (Brix% - Pol%)) * 0.74
    const estRecoveryPct = Math.max(
      7.5,
      Number(((polPct - 0.4 * (brixPct - polPct)) * 0.74).toFixed(2))
    );

    const reducingSugarsPct = Math.max(0.1, parseFloat(params.reducingSugarsPct) || 0.42);
    const dextranPpm = Math.max(20, parseFloat(params.dextranPpm) || 160);
    const season = state.seasonParameters || DEFAULT_SEASON_PARAMETERS;
    const baseFrpPerMt = Number(season.frpPerMt);
    const statutoryFrpPerMt = computeStatutoryFrp(estRecoveryPct, season);
    const recoveryPremiumPerMt = Number((statutoryFrpPerMt - baseFrpPerMt).toFixed(2));

    // Quality adjustment covers lab quality only; freshness is priced separately from elapsed time.
    let qualityAdjPerMt = 0;
    if (dextranPpm > 300 || reducingSugarsPct > 0.65) {
      const excessDextran = Math.max(0, dextranPpm - 250);
      qualityAdjPerMt = -Math.min(180, Math.round(excessDextran * 0.25 + (reducingSugarsPct - 0.5) * 60));
    }

    const policy = state.pricingPolicy || DEFAULT_PRICING_POLICY;
    const deltaTHours = Number.isFinite(Number(params.deltaTHours)) ? Number(params.deltaTHours) : null;
    const freshnessAdjPerMt = deltaTHours == null ? 0 : deltaTHours <= policy.freshHours ? policy.freshBonusPerMt : deltaTHours <= policy.graceHours ? 0 : -Math.min(policy.maxFreshnessPenaltyPerMt, policy.penaltyPerHourBeyondGrace * (deltaTHours - policy.graceHours));
    const freshnessClass = deltaTHours == null ? 'NOT_RECORDED' : deltaTHours <= policy.freshHours ? 'FRESH' : deltaTHours <= policy.graceHours ? 'OK' : deltaTHours <= policy.staleHours ? 'AT_RISK' : 'STALE';
    const finalRatePerMt = Math.max(Number(season.floorFrpPerMt), Number((statutoryFrpPerMt + qualityAdjPerMt + freshnessAdjPerMt).toFixed(2)));
    const totalPayableInr = Number((netPayableMt * finalRatePerMt).toFixed(2));

    return {
      grossWeightMt: grossMt,
      tareWeightMt: tareMt,
      rawCaneMt: rawCaneMt,
      trashDeductionPct: trashPct,
      trashDeductionMt: trashDeductionMt,
      netPayableMt: netPayableMt,
      netPayableQuintals: Number((netPayableMt * 10).toFixed(2)),
      polPct: polPct,
      brixPct: brixPct,
      purityPct: purityPct,
      estimatedRecoveryPct: estRecoveryPct,
      reducingSugarsPct: reducingSugarsPct,
      dextranPpm: dextranPpm,
      baseFrpPerMt: baseFrpPerMt,
      statutoryFrpPerMt: statutoryFrpPerMt,
      seasonLabel: season.seasonLabel,
      frpSource: season.source,
      frpStale: season.stale,
      recoveryPremiumPerMt: recoveryPremiumPerMt,
      qualityAdjPerMt: qualityAdjPerMt,
      deltaTHours: deltaTHours,
      freshnessClass: freshnessClass,
      freshnessAdjPerMt: Number(freshnessAdjPerMt.toFixed(2)),
      finalRatePerMt: finalRatePerMt,
      totalPayableInr: totalPayableInr
    };
  }

  function logWeighbridgeBatch(batchInput) {
    if (!LEGACY_MODE) {
      state.apiError = null;
      JAVA_API.connected = true;
      return JAVA_API.request('/api/mill/weighbridge', 'POST', batchInput).then(async batch => { await JAVA_API.syncFromBackend(); return batch; }).catch(err => { state.apiError = err.message; notify(); return null; });
    }
    const calc = calculateBatchPricing(batchInput);
    const newBatch = Object.assign({}, calc, {
      batchId: 'WB-2026-' + (8800 + state.weighbridgeBatches.length + 1),
      tripId: batchInput.tripId || 'MANUAL-GATE',
      farmerName: batchInput.farmerName || 'Rajendra Dattatray Patil',
      caneVariety: batchInput.caneVariety || 'Co 86032',
      timestamp: '2026-10-15 ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });

    // If linked to an existing trip, mark trip as delivered/settled
    if (batchInput.tripId) {
      const linkedTrip = state.trips.find(function (t) {
        return t.tripId === batchInput.tripId;
      });
      if (linkedTrip) {
        linkedTrip.status = 'settled';
      }
    }

    state.weighbridgeBatches.unshift(newBatch);
    notify();

    // Sync weighbridge batch to Java backend
    JAVA_API.post('/api/weighbridge/log', newBatch);

    return newBatch;
  }

  function markHarvestStarted(tripId, harvestedAt) {
    if (LEGACY_MODE) return Promise.resolve(null);
    return JAVA_API.request('/api/trips/' + encodeURIComponent(tripId) + '/harvest-start', 'POST', harvestedAt ? { harvestedAt: harvestedAt } : {}).then(async result => { await JAVA_API.syncFromBackend(); return result; }).catch(err => { state.apiError = err.message; notify(); return null; });
  }

  function createMillShipment(payload) {
    if (LEGACY_MODE) return Promise.resolve(null);
    state.apiError = null;
    return JAVA_API.request('/api/mill-shipments', 'POST', payload).then(async created => { await JAVA_API.syncFromBackend(); return created; }).catch(err => { state.apiError = err.message; notify(); return null; });
  }

  function submitMillShipmentBid(shipmentTripId, bidInput) {
    if (LEGACY_MODE) return Promise.resolve(null);
    state.apiError = null;
    const body = { proposedFareInr: Number(bidInput.proposedFareInr), vehicleRegNo: bidInput.vehicleRegNo, vehicleType: bidInput.vehicleType, etaPickupHrs: Number(bidInput.etaPickupHrs), notes: bidInput.notes };
    return JAVA_API.request('/api/mill-shipments/' + encodeURIComponent(shipmentTripId) + '/bids', 'POST', body).then(async bid => { await JAVA_API.syncFromBackend(); return bid; }).catch(err => { state.apiError = err.message; notify(); return null; });
  }

  function awardMillShipmentBid(shipmentTripId, bidId) {
    if (LEGACY_MODE) return Promise.resolve(null);
    state.apiError = null;
    return JAVA_API.request('/api/mill-shipments/' + encodeURIComponent(shipmentTripId) + '/award', 'POST', { bidId: bidId }).then(async updated => { await JAVA_API.syncFromBackend(); return updated; }).catch(err => { state.apiError = err.message; notify(); return null; });
  }

  function markMillShipmentInTransit(shipmentTripId) {
    if (LEGACY_MODE) return Promise.resolve(null);
    state.apiError = null;
    return JAVA_API.request('/api/mill-shipments/' + encodeURIComponent(shipmentTripId) + '/status', 'PATCH', { status: 'in_transit' }).then(async updated => { await JAVA_API.syncFromBackend(); return updated; }).catch(err => { state.apiError = err.message; notify(); return null; });
  }

  function deliverMillShipment(shipmentTripId) {
    if (LEGACY_MODE) return Promise.resolve(null);
    state.apiError = null;
    return JAVA_API.request('/api/mill-shipments/' + encodeURIComponent(shipmentTripId) + '/deliver', 'POST', {}).then(async updated => { await JAVA_API.syncFromBackend(); return updated; }).catch(err => { state.apiError = err.message; notify(); return null; });
  }

  function cancelMillShipment(shipmentTripId) {
    if (LEGACY_MODE) return Promise.resolve(null);
    state.apiError = null;
    return JAVA_API.request('/api/mill-shipments/' + encodeURIComponent(shipmentTripId) + '/cancel', 'POST', {}).then(async res => { await JAVA_API.syncFromBackend(); return res; }).catch(err => { state.apiError = err.message; notify(); return null; });
  }

  function selectLogisticsMillShipment(shipmentTripId) {
    state.selectedLogisticsMillShipmentId = shipmentTripId;
    state.selectedLogisticsSelection = { channel: 'mill', id: shipmentTripId };
    notify();
  }

  // Sugar Mill Portal — Annual Mass Balance & Production Analytics Ledger
  function upsertMassBalanceYear(entry) {
    if (!LEGACY_MODE) return JAVA_API.request('/api/mill/ledger', 'PUT', { year: Number(entry.year), caneCrushedMt: Number(entry.caneCrushedMt), sugarMt: Number(entry.sugarMt), ethanolKl: Number(entry.ethanolKl), bagasseMt: Number(entry.bagasseMt), molassesMt: Number(entry.molassesMt) }).then(async saved => { await JAVA_API.syncFromBackend(); return saved; }).catch(err => { state.apiError = err.message; notify(); return null; });
    const yr = parseInt(entry.year, 10);
    if (isNaN(yr) || yr < 2000 || yr > 2040) return null;

    const record = {
      year: yr,
      caneCrushedMt: Math.max(0, parseFloat(entry.caneCrushedMt) || 0),
      sugarMt: Math.max(0, parseFloat(entry.sugarMt) || 0),
      ethanolKl: Math.max(0, parseFloat(entry.ethanolKl) || 0),
      bagasseMt: Math.max(0, parseFloat(entry.bagasseMt) || 0),
      molassesMt: Math.max(0, parseFloat(entry.molassesMt) || 0)
    };

    const existingIdx = state.massBalanceLedger.findIndex(function (r) {
      return r.year === yr;
    });

    if (existingIdx > -1) {
      state.massBalanceLedger[existingIdx] = record;
    } else {
      state.massBalanceLedger.push(record);
    }

    // Keep sorted chronologically by Year (X-axis)
    state.massBalanceLedger.sort(function (a, b) {
      return a.year - b.year;
    });

    notify();

    // Sync mass balance record to Java backend
    JAVA_API.post('/api/massbalance/upsert', record);

    return record;
  }

  function deleteMassBalanceYear(year) {
    if (!LEGACY_MODE) return JAVA_API.request('/api/mill/ledger/' + encodeURIComponent(parseInt(year, 10)), 'DELETE').then(() => JAVA_API.syncFromBackend()).then(() => true).catch(err => { state.apiError = err.message; notify(); return false; });
    const yr = parseInt(year, 10);
    if (state.massBalanceLedger.length <= 2) return false;
    state.massBalanceLedger = state.massBalanceLedger.filter(function (r) {
      return r.year !== yr;
    });
    notify();

    // Sync mass balance delete to Java backend
    JAVA_API.post('/api/massbalance/delete', { year: yr });

    return true;
  }

  function resetDemoState() {
    if (!LEGACY_MODE) return JAVA_API.request('/api/demo/reset', 'POST', {}).then(() => JAVA_API.syncFromBackend()).catch(err => { state.apiError = err.message; notify(); return null; });
    state = createInitialState();
    saveState();
    notify();
    refreshAllTripRoutes();
    JAVA_API.post('/api/reset', {});
  }

  if (LEGACY_MODE) refreshAllTripRoutes();

  return {
    DEMO_USERS: LEGACY_MODE ? DEMO_USERS : undefined,
    getState: getState,
    subscribe: subscribe,
    loginWithRole: loginWithRole,
    logout: logout,
    setRoute: setRoute,
    addTransportTrip: addTransportTrip,
    selectFarmerTripForMap: selectFarmerTripForMap,
    awardTripBid: awardTripBid,
    selectLogisticsTrip: selectLogisticsTrip,
    selectLogisticsMillShipment: selectLogisticsMillShipment,
    submitTransporterBid: submitTransporterBid,
    createMillShipment: createMillShipment,
    submitMillShipmentBid: submitMillShipmentBid,
    awardMillShipmentBid: awardMillShipmentBid,
    markMillShipmentInTransit: markMillShipmentInTransit,
    deliverMillShipment: deliverMillShipment,
    cancelMillShipment: cancelMillShipment,
    calculateBatchPricing: calculateBatchPricing,
    computeStatutoryFrp: computeStatutoryFrp,
    getPricingPolicy: function () { return state.pricingPolicy || DEFAULT_PRICING_POLICY; },
    markHarvestStarted: markHarvestStarted,
    getSeasonParameters: function () { return state.seasonParameters || DEFAULT_SEASON_PARAMETERS; },
    logWeighbridgeBatch: logWeighbridgeBatch,
    upsertMassBalanceYear: upsertMassBalanceYear,
    deleteMassBalanceYear: deleteMassBalanceYear,
    resetDemoState: resetDemoState,
    refreshTripRoutes: refreshAllTripRoutes,
    renderTripSignals: renderTripSignals,
    refresh: function () { return JAVA_API.syncFromBackend(); },
    isJavaConnected: function () { return JAVA_API.connected; },
    getJavaInfo: function () { return JAVA_API.backendInfo; }
  };
})();
