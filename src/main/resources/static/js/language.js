(() => {
    const storageKey = 'mahaCaneLanguage';
    const pairs = [
        ['MahaCane Tracker', 'MahaCane Tracker'],
        ['Light', 'हलका'], ['Dark', 'गडद'], ['System', 'प्रणाली'],
        ['MAHARASHTRA REGION', 'महाराष्ट्र विभाग'],
        ['Overview', 'आढावा'], ['Operations command', 'कामकाज नियंत्रण'],
        ['Corridor monitor, Singly Linked List route topology, risk distribution, and active sugarcane consignments.', 'मार्गिका निरीक्षण, सिंगली लिंक्ड लिस्ट मार्गरचना, जोखीम आणि सुरू असलेल्या ऊस वाहतुकीचे निरीक्षण करा.'],
        ['Route tracker (DSA)', 'मार्ग ट्रॅकर (DSA)'], ['Route tracker', 'मार्ग ट्रॅकर'],
        ['Shipments', 'वाहतुका'], ['Farmer portal', 'शेतकरी पोर्टल'], ['Logistics portal', 'वाहतूक पोर्टल'],
        ['Sugar mill portal', 'साखर कारखाना पोर्टल'], ['State analytics', 'राज्य विश्लेषण'],
        ['Locations', 'ठिकाणे'], ['Risk alerts', 'जोखीम सूचना'], ['Architecture & Schema', 'रचना आणि डेटाबेस आराखडा'],
        ['Live operations', 'थेट कामकाज'], ['Network overview', 'नेटवर्क आढावा'],
        ['Search records...', 'नोंदी शोधा...'], ['+ New shipment', '+ नवीन वाहतूक'], ['+ Add shipment', '+ वाहतूक जोडा'],
        ['Operations', 'कामकाज'], ['Network volume', 'नेटवर्कमधील वाहतूक'], ['Latest movement', 'अलीकडील हालचाली'],
        ['Shipment activity', 'वाहतूक नोंदी'], ['Open register', 'नोंदवही उघडा'], ['Add shipment', 'वाहतूक जोडा'],
        ['Track every sugarcane consignment across the Maharashtra transit corridor.', 'महाराष्ट्रातील प्रत्येक ऊस वाहतुकीचा मागोवा घ्या.'],
        ['Farmer Workspace', 'शेतकरी कार्यक्षेत्र'], ['Farmer workspace', 'शेतकरी कार्यक्षेत्र'],
        ['Register sugarcane plots, compute Haversine transit distance to mills, and select transporter bids.', 'ऊस प्लॉट नोंदवा, कारखान्यापर्यंतचे अंतर मोजा आणि वाहतूकदारांचे दर निवडा.'],
        ['Logistics Workspace', 'वाहतूक कार्यक्षेत्र'], ['Logistics workspace', 'वाहतूक कार्यक्षेत्र'],
        ['Find and plan trips.', 'वाहतुकीच्या विनंत्या शोधा आणि नियोजन करा.'],
        ['Sugar Mill Workspace', 'साखर कारखाना कार्यक्षेत्र'], ['Manage cane reception and production.', 'ऊस आवक आणि उत्पादनाचे व्यवस्थापन करा.'],
        ['State reference data', 'राज्य संदर्भ डेटा'], ['Climate & production analytics', 'हवामान आणि उत्पादन विश्लेषण'],
        ['Overview', 'आढावा'], ['Route', 'मार्ग'], ['Pickup', 'उचल'], ['Destination', 'गंतव्य'],
        ['Low', 'कमी'], ['Medium', 'मध्यम'], ['High', 'उच्च'], ['Open', 'खुली'], ['Awarded', 'मंजूर'], ['Settled', 'पूर्ण'],
        ['Farmer', 'शेतकरी'], ['Transporter', 'वाहतूकदार'], ['Mill', 'कारखाना'], ['District', 'जिल्हा'],
        ['Route risk', 'मार्ग जोखीम'], ['Overall risk', 'एकूण जोखीम'], ['Risk level', 'जोखीम पातळी'],
        ['Dashboard', 'मुख्य पृष्ठ'], ['Refresh', 'पुन्हा लोड करा'], ['Reset route', 'मार्ग पूर्ववत करा'], ['Reroute', 'मार्ग बदला'],
        ['Farmer Portal', 'शेतकरी पोर्टल'], ['Farmer portal', 'शेतकरी पोर्टल'],
        ['शेतकरी थेट पोर्टल • तोडणी ते गाळप ताजेपणा हमी (Cut-to-Crush SLA: < 12 Hours)', 'ऊस तोडणी ते गाळप ताजेपणा हमी (१२ तासांपेक्षा कमी)'],
        ['Cut-to-Crush SLA: < 12 hrs', 'तोडणी ते गाळप: १२ तासांपेक्षा कमी'],
        ['FINANCIAL PROTECTION', 'आर्थिक संरक्षण'], ['Farmer financial protection', 'शेतकरी आर्थिक सुरक्षा'],
        ['1. Plot & crop registration', '१. शेत आणि पीक नोंदणी'],
        ['Plot & crop registration', 'शेत आणि पीक नोंदणी'], ['Plot Registration', 'प्लॉट नोंदणी'],
        ['उसाची नोंद करा व वाहतूक मागणी पाठवा', 'ऊस नोंदवा आणि वाहतुकीची मागणी पाठवा'],
        ['नोंदणीकृत शेत गट निवडा (Select Plot Cluster)', 'नोंदणीकृत शेत गट निवडा'],
        ['Select Plot Cluster', 'शेत गट निवडा'], ['Plot Address', 'शेताचा पत्ता'], ['Address', 'पत्ता'],
        ['जिल्हा (District)', 'जिल्हा'], ['District', 'जिल्हा'], ['Latitude', 'अक्षांश'], ['Longitude', 'रेखांश'],
        ['Metric Tonnes', 'मेट्रिक टन'], ['Quintals', 'क्विंटल'], ['Variety', 'ऊसाची जात'], ['Crop Type', 'हंगाम'],
        ['Destination Mill', 'लक्ष्य कारखाना'], ['Harvest Date', 'तोडणी तारीख'], ['Window', 'तोडणी वेळ'],
        ['2. Map & distance', '२. नकाशा आणि अंतर'],
        ['Geospatial Telemetry', 'नकाशा आणि मार्ग माहिती'], ['शेत ते कारखाना रस्ता अंतर व थेट मार्ग', 'शेत ते कारखाना मार्ग आणि अंतर'],
        ['Your Trips', 'तुमच्या वाहतुकीच्या विनंत्या'], ['Active Trips', 'सुरू असलेल्या विनंत्या'],
        ['Transporter bidding & selection', 'वाहतूकदारांचे दर आणि निवड'],
        ['Open Bidding Marketplace', 'वाहतूकदारांचे दर आणि निवड'], ['दर क्रमवारी:', 'दरांची क्रमवारी:'],
        ['Lowest Fare', 'कमी भाडे'], ['Fastest ETA', 'लवकर उपलब्ध वाहन'], ['Top Rating', 'उच्च रेटिंग'],
        ['Lowest fare ↑', 'कमी भाडे ↑'],         ['Fastest pickup ↑', 'लवकर वाहन ↑'], ['Top rating ★', 'उच्च रेटिंग ★'],
        ['Accept Quote', 'दर स्वीकारा'], ['Accept Quote', 'दर स्वीकारा'], ['Best Value', 'किफायतशीर दर'],
        ['Awarded', 'मंजूर'], ['No bids received yet for', 'यासाठी अद्याप दर आलेले नाहीत:'],
        ['Transporters are reviewing your request.', 'वाहतूकदार तुमच्या विनंतीचा विचार करत आहेत.'],
        ['Compare transporter quotes and select the best provider.', 'वाहतूकदारांचे दर तपासून योग्य पर्याय निवडा.'],
        ['Freshness SLA', 'ताजेपणा मर्यादा'],
        ['Harvest-to-crush freshness', 'तोडणी ते गाळप ताजेपणा'], ['Freshness status', 'ताजेपणाची स्थिती'],
        ['0% Inversion Loss', 'साखरेची घट नाही'], ['0 – 12 Hours', '० ते १२ तास'], ['12 – 24 Hours', '१२ ते २४ तास'],
        ['24+ Hours', '२४ तासांपेक्षा जास्त'], ['SLA', 'वेळेची मर्यादा'],
        ['Harvest pass', 'तोडणी पावती'], ['FRP payout', 'एफआरपी हिशोब'],
        ['Open pass', 'पावती उघडा'], ['Print Pass', 'पावती छापा'], ['SMS Alert', 'एसएमएस सूचना'],
        ['Copy SMS', 'एसएमएस प्रत करा'], ['Close', 'बंद करा'], ['Close ✕', 'बंद करा ✕'],
        ['Transparent FRP & Net Bank Transfer Breakdown', 'एफआरपी आणि निव्वळ बँक जमा तपशील'],
        ['Net Bank Transfer', 'निव्वळ बँक जमा'], ['Farmer Net Payout', 'शेतकऱ्याला मिळणारी निव्वळ रक्कम'],
        ['Gross Weight', 'एकूण वजन'], ['Tare Weight', 'गाडीचे वजन'], ['Net Cane Weight', 'निव्वळ ऊस वजन'],
        ['Lab CCS %', 'प्रयोगशाळेतील CCS %'], ['Base FRP', 'मूळ एफआरपी'], ['Quality Premium', 'गुणवत्ता प्रीमियम'],
        ['Trash Deduction', 'पाचट कपात'], ['Net Mill Rate', 'कारखान्याचा अंतिम दर'], ['Gross Value', 'एकूण मूल्य'],
        ['Haulage Fare', 'वाहतूक भाडे'], ['Bank Credit Details', 'बँक जमा तपशील'],
        ['Logistics & Transport Workspace', 'वाहतूक कार्यक्षेत्र'], ['Trip Marketplace', 'वाहतूक विनंत्या'],
        ['Trip request queue', 'वाहतूक विनंत्यांची रांग'], ['Browse current shipment register', 'सध्याच्या वाहतूक विनंत्या पाहा'],
        ['Route tracker', 'मार्ग ट्रॅकर'], ['Weather and bidding', 'हवामान आणि दर'],
        ['Dynamic Fare Bidding', 'वाहतूक दर सादर करा'], ['Proposed Fare', 'सुचवलेले भाडे'], ['Rate per MT', 'प्रति टन दर'],
        ['ETA', 'पोहोचण्याचा अंदाज'], ['Vehicle', 'वाहन'], ['Rating', 'रेटिंग'], ['Submit Bid', 'दर सादर करा'],
        ['4-Day Field Weather & Soil Advisory', '४ दिवसांचा हवामान आणि माती सल्ला'], ['Forecast', 'अंदाज'],
        ['Sugar Mill Portal', 'साखर कारखाना पोर्टल'], ['Gate Reception', 'गेट आवक'], ['Weighbridge', 'वजन काटा'],
        ['Gross weight', 'एकूण वजन'], ['Tare weight', 'गाडीचे वजन'], ['Net weight', 'निव्वळ वजन'],
        ['Quality Assessment', 'गुणवत्ता तपासणी'], ['Pol %', 'पोल %'], ['Brix %', 'ब्रिक्स %'],
        ['Reducing Sugars', 'अपचायक शर्करा'], ['Dextran', 'डेक्स्ट्रान'], ['Trash Deduction', 'पाचट कपात'],
        ['Calculate FRP', 'एफआरपी मोजा'], ['Annual Production', 'वार्षिक उत्पादन'], ['Cane crushed', 'गाळलेला ऊस'],
        ['Sugar produced', 'साखर उत्पादन'], ['Ethanol produced', 'इथेनॉल उत्पादन'], ['Bagasse produced', 'बगॅस उत्पादन'],
        ['Molasses produced', 'मळी उत्पादन'], ['Maharashtra State Analytics', 'महाराष्ट्र राज्य विश्लेषण'],
        ['ENSO Pacific anomalies', 'ENSO प्रशांत महासागरातील बदल'],         ['Annual Maharashtra rainfall', 'महाराष्ट्रातील वार्षिक पर्जन्यमान'],
        ['Sugar production', 'साखर उत्पादन'], ['Ethanol production', 'इथेनॉल उत्पादन'],
        ['Harvest vs mill crushing', 'तोडणी विरुद्ध कारखाना गाळप'], ['Year / season', 'वर्ष / हंगाम'],
        ['Historical data', 'ऐतिहासिक माहिती'], ['Rainfall', 'पर्जन्यमान'], ['Production', 'उत्पादन'], ['Season', 'हंगाम'],
        ['Live analytics', 'थेट विश्लेषण'], ['Loading…', 'लोड होत आहे…'],
        ['No records available yet.', 'अद्याप कोणत्याही नोंदी उपलब्ध नाहीत.'], ['Loading data…', 'माहिती लोड होत आहे…'],
        ['Refresh', 'पुन्हा लोड करा'], ['Sign out', 'बाहेर पडा'], ['Sign in', 'प्रवेश करा'],
        ['Choose your workspace', 'तुमचे कार्यक्षेत्र निवडा'], ['Create account', 'खाते तयार करा'],
        ['Username', 'वापरकर्ता नाव'], ['Password', 'पासवर्ड'], ['Email', 'ईमेल'], ['Phone', 'फोन'],
        ['Select role', 'भूमिका निवडा'], ['Farmer', 'शेतकरी'], ['Transporter / Logistics', 'वाहतूकदार / लॉजिस्टिक्स'],
        ['Sugar mill operator', 'साखर कारखाना संचालक'], ['Search', 'शोधा'], ['Save', 'जतन करा'], ['Cancel', 'रद्द करा'],
        ['Online', 'ऑनलाइन'], ['Offline', 'ऑफलाइन'], ['Route status', 'मार्ग स्थिती'], ['Current route', 'सध्याचा मार्ग'],
        ['Active shipments', 'सुरू असलेल्या वाहतुका'], ['Total volume', 'एकूण प्रमाण'], ['Last updated', 'शेवटचे अद्यतन'],
        ['Shipment', 'वाहतूक'], ['Origin', 'उगम'], ['Destination', 'गंतव्य'], ['Tonnes', 'टन'], ['Status', 'स्थिती'],
        ['Location', 'ठिकाण'], ['Type', 'प्रकार'], ['City', 'शहर'], ['State', 'राज्य'], ['Country', 'देश'],
        ['Quantity', 'प्रमाण'], ['Harvest date', 'तोडणी तारीख'], ['Expected delivery date', 'अपेक्षित पोहोच तारीख'],
        ['Latest shipments', 'अलीकडील वाहतुका'], ['No shipments found.', 'वाहतुकीच्या नोंदी आढळल्या नाहीत.'],
        ['No route data available.', 'मार्गाची माहिती उपलब्ध नाही.'], ['Route node', 'मार्ग बिंदू'],
        ['Data link operational', 'डेटा जोडणी सुरू आहे'], ['Route disrupted', 'मार्गात अडथळा'], ['Clear route', 'मोकळा मार्ग'],
        ['Request transport', 'वाहतूक मागवा'], ['Register plot', 'शेत नोंदवा'], ['Create trip request', 'वाहतुकीची विनंती तयार करा'],
        ['Choose your portal', 'तुमचे पोर्टल निवडा'], ['Account registration', 'खाते नोंदणी'], ['Email address', 'ईमेल पत्ता'],
        ['Full name', 'पूर्ण नाव'], ['Register', 'नोंदणी करा'], ['Log in', 'प्रवेश करा'],
        ['Pick-up location', 'उचल ठिकाण'], ['Drop-off mill', 'कारखाना'], ['Open trips', 'खुल्या विनंत्या'],
        ['Available trips', 'उपलब्ध वाहतूक'], ['Bid submitted', 'दर सादर केला'],
        ['Mill Operations Ledger', 'कारखाना कामकाज नोंदवही'], ['Cane input and product outputs', 'ऊस आवक आणि उत्पादन'],
        ['Save year and update charts', 'वर्ष जतन करा आणि आलेख अद्यतनित करा'], ['Historical data could not load.', 'ऐतिहासिक माहिती लोड झाली नाही.'],
        ['Interactive corridor map', 'परस्परसंवादी मार्ग नकाशा'], ['Search trips', 'वाहतूक विनंत्या शोधा'],
        ['FRP calculator', 'एफआरपी गणक'], ['Cane variety', 'ऊसाची जात'], ['Crop season', 'पीक हंगाम'],
        ['Total rainfall', 'एकूण पर्जन्यमान'], ['Deviation', 'तफावत'], ['Category', 'वर्ग'], ['Intensity', 'तीव्रता'],
        ['Regional correlation', 'प्रादेशिक संबंध'], ['Policy impact', 'धोरणाचा परिणाम'], ['Annual production', 'वार्षिक उत्पादन'],
        ['Role-Based Access Control (RBAC) Gateway', 'भूमिका-आधारित प्रवेश नियंत्रण'], ['STEP 1 OF 2 • SELECT OPERATIONAL ROLE', 'टप्पा १ / २ • भूमिका निवडा'], ['Select Your Supply Chain Role', 'तुमची पुरवठा साखळी भूमिका निवडा'],
        ['Each role unlocks a dedicated Maharashtra operational portal with role-specific telemetry, routing, and session locking.', 'प्रत्येक भूमिकेसाठी महाराष्ट्रातील स्वतंत्र पोर्टल, कामकाजाची माहिती आणि सुरक्षित प्रवेश उपलब्ध आहे.'],
        ['Instant Demo Login: Farmer →', 'डेमो प्रवेश: शेतकरी →'], ['Open for Bids', 'दरांसाठी खुली'], ['Pickup Plot:', 'उचलण्याचे शेत:'], ['Drop-off Mill:', 'पोहोचण्याचा कारखाना:'], ['Farmer Sugarcane Haulage Requests', 'शेतकऱ्यांच्या ऊस वाहतुकीच्या विनंत्या'],
        ['Selected Journey Route Telemetry', 'निवडलेल्या प्रवासाची मार्ग माहिती'], ['Submit Transporter Freight Quote for', 'वाहतुकीचे भाडे सादर करा:'], ['Suggested Benchmark:', 'सुचवलेला दर:'],
        ['Proposed Rate per Ton (₹/MT) *', 'प्रति टन प्रस्तावित दर (₹/MT) *'], ['Proposed Total Journey Fare (₹) *', 'एकूण प्रवासाचे प्रस्तावित भाडे (₹) *'], ['Pickup Staging ETA (Hours) *', 'वाहन पोहोचण्यास लागणारा वेळ (तास) *'],
        ['Assigned Fleet Type', 'वाहनाचा प्रकार'], ['Lead Vehicle Reg No.', 'मुख्य वाहन नोंदणी क्रमांक'], ['Carrier Dispatch Notes', 'वाहतूक सूचना'], ['Submit Competitive Bid for', 'दर सादर करा:'],
        ['Agro-Meteorological & Black-Soil Trafficability Telemetry', 'हवामान आणि काळ्या मातीतील वाहतूक स्थिती'], ['Current Pickup Weather', 'उचल ठिकाणचे सध्याचे हवामान'], ['Humidity:', 'आर्द्रता:'], ['Wind Speed:', 'वाऱ्याचा वेग:'], ['Dispatch Advisory:', 'वाहतूक सूचना:'],
        ['MahaCane Tracker Digital Harvest Pass & Mill Gate Transit Permit', 'MahaCane Tracker डिजिटल तोडणी पावती आणि कारखाना प्रवेश परवाना'], ['Farmer Kisan / Gat ID *', 'शेतकरी / गट क्रमांक *'], ['Primary Sugarcane Variety *', 'ऊसाची जात *'], ['Registered Plot Location & Survey / Gat Details (Maharashtra) *', 'नोंदणीकृत शेताचा पत्ता आणि सर्वे / गट तपशील (महाराष्ट्र) *'],
        ['STEP 2 OF 2 • ACCOUNT CREDENTIALS', 'टप्पा २ / २ • खाते तपशील'], ['Registered Mobile / Contact *', 'नोंदणीकृत मोबाईल / संपर्क *'], ['Base District (Maharashtra) *', 'मुख्य जिल्हा (महाराष्ट्र) *'],
        ['Trash Deduction (%) *', 'पाचट कपात (%) *'], ['Quality Assessment Lab Logging Interface', 'गुणवत्ता तपासणी प्रयोगशाळा नोंद'], ['Pol % (Sucrose) *', 'पोल % (सुक्रोज) *'], ['Brix % (Solids) *', 'ब्रिक्स % (घन पदार्थ) *'],
        ['Reducing Sugars %', 'रिड्युसिंग शुगर %'], ['Dextran (ppm)', 'डेक्स्ट्रान (ppm)'], ['Base FRP (₹/MT)', 'मूळ एफआरपी (₹/MT)'], ['Batch ID', 'नोंद क्रमांक'], ['Farmer & Variety', 'शेतकरी आणि ऊसाची जात'], ['Gross / Tare', 'एकूण / वाहन वजन'], ['Pol% / Brix% / Rec%', 'पोल% / ब्रिक्स% / रिकव्हरी%'], ['RS% & Dextran', 'RS% आणि डेक्स्ट्रान'], ['Final Rate', 'अंतिम दर'], ['Net Payable (₹)', 'निव्वळ देय रक्कम (₹)'],
        ['Annual Raw Sugarcane Input vs. Multi-Product Output Ledger & 5 Independent Analytics Graphs', 'वार्षिक ऊस आवक, उत्पादन नोंदवही आणि ५ स्वतंत्र आलेख'], ['X-Axis: Year | Y-Axis: Total Amount (MT / KL)', 'क्ष-अक्ष: वर्ष | य-अक्ष: एकूण प्रमाण (MT / KL)'],
        ['Inline Yearly Mass Balance Data Entry (Add New Year or Update Existing Year)', 'वार्षिक उत्पादन माहिती जोडा किंवा अद्यतनित करा'], ['Auto-Calculate Standard Yield Outputs from Cane Input', 'ऊस आवकेवरून उत्पादनाचा अंदाज काढा'], ['Year (X-Axis) *', 'वर्ष (क्ष-अक्ष) *'], ['Cane Crushed (MT) *', 'गाळप केलेला ऊस (MT) *'], ['Sugar Output (MT) *', 'साखर उत्पादन (MT) *'], ['Ethanol Output (KL) *', 'इथेनॉल उत्पादन (KL) *'], ['Bagasse Output (MT) *', 'बगॅस उत्पादन (MT) *'], ['Molasses Output (MT) *', 'मळी उत्पादन (MT) *'], ['Save Year Entry & Re-Render All 5 Analytics Graphs →', 'वर्ष जतन करा आणि ५ आलेख अद्यतनित करा →'],
        ['Dynamic Multi-Graph Analytics', 'परस्परसंवादी बहु-आलेख विश्लेषण'], ['Graph 1 (Raw Input): Annual Total Sugarcane Crushed (Metric Tonnes)', 'आलेख १: वार्षिक ऊस गाळप (मेट्रिक टन)'], ['Graph 2 (Output): Annual Sugar Production (MT)', 'आलेख २: वार्षिक साखर उत्पादन (MT)'], ['Graph 3 (Output): Annual Ethanol Production (KL)', 'आलेख ३: वार्षिक इथेनॉल उत्पादन (KL)'], ['Kiloliters (KL)', 'किलोलीटर (KL)'],
        ['ONI peak', 'ओएनआय सर्वोच्च मूल्य'], ['ONI Peak (°C)', 'ओएनआय सर्वोच्च मूल्य (°C)'], ['El Niño Threshold (+0.5°C)', 'एल निनो मर्यादा (+०.५°C)'], ['La Niña Threshold (-0.5°C)', 'ला निन्या मर्यादा (-०.५°C)'], ['Total Rainfall (mm)', 'एकूण पर्जन्यमान (मिमी)'], ['State Baseline (1,152.7 mm)', 'राज्य सरासरी (१,१५२.७ मिमी)'], ['Sugar Production (LMT)', 'साखर उत्पादन (लाख मेट्रिक टन)'], ['State Baseline (90.0 LMT)', 'राज्य सरासरी (९०.० लाख मेट्रिक टन)'], ['Ethanol Production (Cr Litres)', 'इथेनॉल उत्पादन (कोटी लिटर)'], ['State Baseline (120.0 Cr Litres)', 'राज्य सरासरी (१२० कोटी लिटर)'], ['Harvested', 'तोडलेला ऊस'], ['Crushed', 'गाळप केलेला ऊस'], ['Rainfall', 'पर्जन्यमान'], ['Sugar production', 'साखर उत्पादन'], ['Ethanol production', 'इथेनॉल उत्पादन'],
        ['Freshness & Inversion Protection', 'ताजेपणा आणि साखर उतारा संरक्षण'], ['Plot & Crop Registration', 'शेत आणि पीक नोंदणी'], ['Map & Distance', 'नकाशा आणि अंतर'], ['Transporter Bids', 'वाहतूकदारांचे दर'], ['Choose a role to continue', 'पुढे जाण्यासाठी भूमिका निवडा'], ['Continue with Google', 'Google वापरून पुढे जा'],
        ['Road distance', 'रस्त्याचे अंतर'], ['Estimated travel time', 'प्रवासाचा अंदाजे वेळ'], ['Estimated freight', 'अंदाजे वाहतूक भाडे'], ['Trip listed successfully', 'वाहतुकीची विनंती नोंदवली'], ['Transport contract awarded!', 'वाहतूक करार मंजूर!'],
        ['Government of Maharashtra • Sugar Commissionerate', 'महाराष्ट्र शासन • साखर आयुक्तालय'], ['Digital Harvest and Transport Pass', 'डिजिटल तोडणी आणि वाहतूक पावती'], ['CONFIRMED', 'मंजूर'], ['Plot and taluka:', 'शेत आणि तालुका:'], ['Cane variety:', 'ऊसाची जात:'], ['Quantity:', 'प्रमाण:'], ['Destination mill:', 'लक्ष्य कारखाना:'], ['Transporter:', 'वाहतूकदार:'], ['Vehicle:', 'वाहन:'], ['Transport fare:', 'वाहतूक भाडे:'], ['Harvest-to-crush target:', 'तोडणी ते गाळप उद्दिष्ट:'], ['Under 12 hours', '१२ तासांपेक्षा कमी'], ['Print pass', 'पावती छापा'], ['Close', 'बंद करा'],
        ['VSI settlement standard', 'VSI हिशोब मानक'], ['Sugarcane FRP settlement receipt', 'ऊस एफआरपी हिशोब पावती'], ['Gross weight:', 'एकूण वजन:'], ['Tare weight:', 'वाहनाचे वजन:'], ['Net cane weight:', 'निव्वळ ऊस वजन:'], ['Lab CCS:', 'प्रयोगशाळा CCS:'], ['Base FRP at 10.25%:', '१०.२५% वरील मूळ एफआरपी:'], ['Quality premium:', 'गुणवत्ता प्रीमियम:'], ['Trash deduction at 2.5%:', '२.५% पाचट कपात:'], ['Net mill rate:', 'कारखान्याचा निव्वळ दर:'], ['Gross cane value:', 'ऊसाचे एकूण मूल्य:'], ['Haulage fare deduction:', 'वाहतूक भाडे कपात:'], ['Net bank transfer to farmer', 'शेतकऱ्याला निव्वळ बँक जमा'], ['Credited to Bank of Maharashtra', 'बँक ऑफ महाराष्ट्र खात्यात जमा'],
        ['SMS alert', 'एसएमएस सूचना'], ['Dear Rajendra Patil, your harvest pass', 'प्रिय राजेंद्र पाटील, तुमची तोडणी पावती'], ['has been approved.', 'मंजूर झाली आहे.'], ['Driver:', 'चालक:'], ['Pickup ETA:', 'वाहन येण्याचा अंदाजे वेळ:'], ['Mill:', 'कारखाना:'], ['Please begin harvesting the cane.', 'कृपया ऊस तोडणी सुरू करा.'], ['Copy message', 'संदेश कॉपी करा'],
        ['Awarded', 'मंजूर'], ['Settled', 'पूर्ण'], ['Open', 'खुली'], ['Best value', 'किफायतशीर दर'], ['Pickup ETA', 'वाहन येण्याचा अंदाज'], ['hrs', 'तास'], ['Accept quote', 'दर स्वीकारा'], ['Pass:', 'पावती:'], ['View pass', 'पावती पहा'], ['FRP receipt', 'एफआरपी पावती'], ['Bidding closed', 'दर सादर करण्याची मुदत संपली'],
        ['Sugar recovery protection', 'साखर उतारा संरक्षण'], ['Farmer portal • Harvest-to-crush freshness target under 12 hours', 'शेतकरी पोर्टल • तोडणीनंतर १२ तासांत गाळप'], ['Harvest pass', 'तोडणी पावती'], ['FRP receipt', 'एफआरपी पावती'], ['Sugar loss protection after harvest:', 'तोडणीनंतर साखरेची घट रोखणे:'], ['100% sugar retained (0% inversion loss)', '१००% साखर सुरक्षित (०% उतारा घट)'], ['0–12 hours (fresh cane)', '०–१२ तास (ताजा ऊस)'], ['Best recovery • Full FRP + premium', 'उत्कृष्ट उतारा • पूर्ण एफआरपी + प्रीमियम'], ['12–24 hours (moderate)', '१२–२४ तास (मध्यम)'], ['Slight moisture loss (-0.3% Pol)', 'थोडी आर्द्रता घट (-०.३% पोल)'], ['24+ hours (stale cane)', '२४+ तास (शिळा ऊस)'], ['Inversion loss • Dextran penalty', 'उतारा घट • डेक्स्ट्रान कपात'], ['1. Plot and crop registration', '१. शेत आणि पीक नोंदणी'], ['Register cane and request transport', 'ऊसाची नोंदणी करून वाहतूक मागवा'], ['Add plot coordinates, harvest date, and delivery mill', 'शेताचे निर्देशांक, तोडणी तारीख आणि कारखाना नोंदवा'], ['Select a registered plot', 'नोंदणीकृत शेत निवडा'], ['Plot address and Gat number', 'शेताचा पत्ता आणि गट क्रमांक'], ['Latitude', 'अक्षांश'], ['Longitude', 'रेखांश'], ['Quantity (metric tonnes)', 'प्रमाण (मेट्रिक टन)'], ['Quantity (quintals, 1 MT = 10 Qtl)', 'प्रमाण (क्विंटल, १ MT = १० क्विंटल)'], ['Crop season', 'पीक हंगाम'], ['high sugar recovery', 'उच्च साखर उतारा'], ['early maturing', 'लवकर पक्व होणारी'], ['Adsali (18-month)', 'आडसाली (१८ महिने)'], ['Pre-seasonal', 'पूर्व हंगामी'], ['Suru (12-month)', 'सुरू (१२ महिने)'], ['Ratoon', 'खोडवा'], ['Destination mill', 'लक्ष्य कारखाना'], ['Harvest date', 'तोडणी तारीख'], ['Harvest time window', 'तोडणीची वेळ'], ['fresh morning cut', 'सकाळची ताजी तोडणी'], ['Submit cane and request transporter bids', 'ऊस नोंदवा आणि वाहतूकदारांकडून दर मागवा'], ['2. Map and route', '२. नकाशा आणि मार्ग'], ['Plot-to-mill route and distance', 'शेत ते कारखाना मार्ग आणि अंतर'], ['Your trips', 'तुमच्या वाहतुकीच्या विनंत्या'], ['3. Transporter bids', '३. वाहतूकदारांचे दर'], ['Quotes for', 'यासाठी आलेले दर'], ['Transporter quotes', 'वाहतूकदारांचे दर'], ['Sort bids:', 'दरांची क्रमवारी:'], ['Lowest fare ↑', 'कमी भाडे ↑'], ['Fastest pickup ↑', 'लवकर वाहन ↑'], ['Top rating ★', 'उच्च रेटिंग ★'],
        ['Connected hubs', 'जोडलेले केंद्र'], ['Active consignments', 'सुरू असलेल्या वाहतूक विनंत्या'], ['In transit', 'मार्गावर'], ['Delayed', 'विलंबित'], ['Total cane', 'एकूण ऊस'], ['At a glance', 'थोडक्यात'], ['Shipment status', 'वाहतुकीची स्थिती'], ['Current register', 'सध्याची नोंद'], ['Registered hubs', 'नोंदणीकृत केंद्रे'], ['Cities served', 'सेवा असलेली शहरे'], ['Active corridors', 'सक्रिय मार्ग'], ['Shipments in transit', 'मार्गावर असलेल्या वाहतुका'], ['Overall network risk', 'एकूण नेटवर्क जोखीम'], ['High-risk shipments', 'उच्च जोखीम असलेल्या वाहतुका'], ['Delayed deliveries', 'विलंबित पोहोच'], ['Route issues', 'मार्गातील अडचणी'], ['Climate records', 'हवामान नोंदी'], ['Rainfall records', 'पर्जन्यमानाच्या नोंदी'], ['Sugar seasons', 'साखर हंगाम'], ['Cane comparisons', 'ऊस तुलना'], ['Open pickup requests', 'उचलण्यासाठी खुल्या विनंत्या'], ['Quotes received', 'मिळालेले दर'], ['Selected route', 'निवडलेला मार्ग'], ['Pickup district', 'उचल जिल्हा'], ['available to bid on', 'दर देण्यासाठी उपलब्ध'], ['across listed trips', 'नोंदवलेल्या विनंत्यांमध्ये'], ['estimated travel', 'अंदाजे प्रवास'], ['Network conditions', 'जाळ्याची स्थिती'], ['High shipment risk', 'उच्च जोखीम वाहतूक'], ['Delayed delivery', 'विलंबित पोहोच'], ['All clear', 'सर्व ठीक'], ['No urgent delivery alerts', 'पोहोचविषयक तातडीच्या सूचना नाहीत'], ['What to do', 'काय करावे'], ['Review delayed shipments first', 'विलंबित वाहतुकीची प्रथम तपासणी करा'], ['Open shipment register →', 'वाहतूक नोंदवही उघडा →'], ['Main route is operating normally.', 'मुख्य मार्ग सुरळीत सुरू आहे.'], ['Simulate route issue (demo)', 'मार्गातील अडचण नोंदवा'], ['Clear route issue', 'मार्गातील अडचण दूर करा'], ['Current delivery route', 'सध्याचा वाहतूक मार्ग'], ['See the main hubs used by active sugarcane shipments and check for service interruptions.', 'सुरू असलेल्या ऊस वाहतुकीसाठी वापरली जाणारी केंद्रे आणि मार्गातील अडचणी पहा.']
    ];
    const additionalPairs = [
        ['District data: geoBoundaries (ODbL 1.0)', 'जिल्हा माहिती: geoBoundaries (ODbL 1.0)'],
        ['Plot address', 'शेताचा पत्ता'], ['Gat number', 'गट क्रमांक'],
        ['Village, taluka, or plot location', 'गाव, तालुका किंवा शेताचे ठिकाण'], ['e.g. 142/B', 'उदा. 142/B'],
        ['Search and select cane variety', 'उसाची जात शोधा किंवा निवडा'],
        ['Search mills by name or district', 'नाव किंवा जिल्ह्यानुसार कारखाना शोधा'],
        ['Plot district', 'शेताचा जिल्हा'],
        ['No matching varieties', 'जुळणारी ऊसाची जात आढळली नाही'],
        ['No matching mills', 'जुळणारा कारखाना आढळला नाही'],
        ['Save pass as PDF', 'पावती PDF जतन करा'],
        ['Saved pass PDF', 'पावती PDF जतन झाली'],
        ['Choose a destination mill', 'गंतव्य कारखाना निवडा'],
        ['Co varieties', 'Co जाती'], ['CoC varieties', 'CoC जाती'], ['CoM varieties', 'CoM जाती'],
        ['MS varieties', 'MS जाती'], ['VSI varieties', 'VSI जाती'], ['Phule varieties', 'फुले जाती'],
        ['Current location, coordinates, and district filled.', 'सध्याचे ठिकाण, निर्देशांक आणि जिल्हा भरला आहे.'],
        ['Coordinates filled, but no Maharashtra district was found. Enter the district manually.', 'निर्देशांक भरले आहेत, पण महाराष्ट्रातील जिल्हा सापडला नाही. जिल्हा स्वतः भरा.'],
        ['Coordinates filled, but district lookup failed. Enter the district manually.', 'निर्देशांक भरले आहेत, पण जिल्हा शोधता आला नाही. जिल्हा स्वतः भरा.'],
        ['Live operations /', 'थेट कामकाज /'], ['Operations command', 'कामकाज नियंत्रण'],
        ['Switch role', 'भूमिका बदला'], ['Link operational', 'जोडणी कार्यरत'], ['Choose color theme', 'रंगसंगती निवडा'],
        ['Color theme', 'रंगसंगती'], ['Menu', 'मेनू'], ['Features', 'वैशिष्ट्ये'], ['Roles', 'भूमिका'],
        ['El Nino exposure and live route disruptions.', 'एल निनोचा परिणाम आणि मार्गातील थेट व्यत्यय.'],
        ['Oceanic Niño Index', 'महासागरीय निनो निर्देशांक'], ['Not provided yet', 'अद्याप दिलेले नाही'],
        ['Welcome back. Here is the current supply-chain overview.', 'पुन्हा स्वागत आहे. हा सध्याच्या पुरवठा-साखळीचा आढावा आहे.'],
        ['Live traversal from the Java linked-list tracker.', 'Java लिंक्ड-लिस्ट मागोवा प्रणालीमधील थेट प्रवास.'],
        ['Synthetic sample data', 'कृत्रिम नमुना माहिती'], ['Network map', 'जाळ्याचा नकाशा'],
        ['Sample forecast', 'नमुना अंदाज'], ['REAL-TIME', 'प्रत्यक्ष वेळेत'], ['REAL TIME', 'प्रत्यक्ष वेळ'],
        ['1. Gate Weighbridge & Lab FRP Settlement', '1. गेटवरील वजनकाटा आणि प्रयोगशाळेतील FRP हिशोब'],
        ['Weighbridge Telemetry, Quality Lab Logging & Automated FRP Calculator', 'वजनकाट्याची माहिती, प्रयोगशाळेतील गुणवत्ता नोंद आणि स्वयंचलित FRP गणक'],
        ['B. Quality Testing Lab Log (VSI Formula Inputs)', 'B. गुणवत्ता तपासणी प्रयोगशाळा नोंद (VSI सूत्र माहिती)'],
        ['Vasantdada Sugar Institute Standards', 'Vasantdada Sugar Institute मानके'],
        ['Accept Consignment, Record Quality & Issue Net FRP Payout', 'मालवाहतूक स्वीकारा, गुणवत्ता नोंदवा आणि निव्वळ FRP देयक द्या'],
        ['Local SQLite DB Persistence', 'स्थानिक SQLite DB साठवण'],
        ['Statutory Base FRP:', 'वैधानिक मूळ FRP:'],
        ['Loading ledger entries...', 'नोंदवहीतील नोंदी लोड होत आहेत...'],
        ['Track your mill\'s yearly production', 'तुमच्या कारखान्याच्या वार्षिक उत्पादनाचा मागोवा घ्या'],
        ['Records are saved to this mill account. Add a season below to build your production ledger; no sample figures are mixed into your actual records.', 'नोंदी या कारखाना खात्यात जतन होतात. उत्पादन नोंदवही तयार करण्यासाठी खाली हंगामाची माहिती भरा; प्रत्यक्ष नोंदींमध्ये नमुना आकडे मिसळले जाणार नाहीत.'],
        ['Save production year', 'वार्षिक उत्पादन जतन करा'],
        ['Actions', 'कृती'], ['Edit', 'संपादित करा'],
        ['Loading your mill records…', 'तुमच्या कारखान्याच्या नोंदी लोड होत आहेत…'],
        ['No production years recorded yet', 'उत्पादनाची वार्षिक नोंद अद्याप नाही'],
        ['Enter your first season above. Saved years will appear here and stay linked to this mill account.', 'पहिल्या हंगामाची माहिती वर भरा. जतन केलेली वर्षे येथे दिसतील आणि या कारखाना खात्याशी जोडलेली राहतील.'],
        ['Your mill ledger is ready. Save a production year to get started.', 'तुमची कारखाना नोंदवही तयार आहे. सुरुवात करण्यासाठी वार्षिक उत्पादन जतन करा.'],
        ['production year saved to this mill account.', 'वार्षिक उत्पादन या कारखाना खात्यात जतन झाले.'],
        ['production years saved to this mill account.', 'वार्षिक उत्पादनाची वर्षे या कारखाना खात्यात जतन झाली.'],
        ['Editing', 'संपादन सुरू:'], ['save to update this year\'s production record.', 'या वर्षाची उत्पादन नोंद अद्ययावत करण्यासाठी जतन करा.'],
        ['Enter a year from 2000 to 2040 and non-negative production values.', '२००० ते २०४० मधील वर्ष आणि शून्य किंवा त्याहून अधिक उत्पादन मूल्ये भरा.'],
        ['There was a problem loading your mill records.', 'तुमच्या कारखान्याच्या नोंदी लोड करताना अडचण आली.'],
        ['Could not load mill records. Refresh the page to try again.', 'कारखान्याच्या नोंदी लोड झाल्या नाहीत. पुन्हा प्रयत्न करण्यासाठी पृष्ठ ताजे करा.'],
        ['Could not save this year. Check your connection and try again.', 'या वर्षाची नोंद जतन झाली नाही. जोडणी तपासून पुन्हा प्रयत्न करा.'],
        ['Role based access', 'भूमिकेनुसार प्रवेश'], ['Get started', 'सुरुवात करा'],
        ['Open my workspace', 'माझे कार्यक्षेत्र उघडा'], ['Return to landing page', 'मुख्य पृष्ठावर परत जा'],
        ['Google sign-in is not configured. Set up Google OAuth and start the app with the google profile to enable it.', 'Google प्रवेशाची मांडणी केलेली नाही. ते सुरू करण्यासाठी Google OAuth मांडणी करून google प्रोफाइलसह अॅप सुरू करा.'],
        ['How it works', 'हे कसे कार्य करते'], ['Role-based workspaces', 'भूमिकेनुसार कार्यक्षेत्रे'],
        ['Built around your part of the journey', 'तुमच्या प्रवासातील भूमिकेनुसार तयार केलेले'],
        ['Track sugarcane from farm to mill across Maharashtra.', 'महाराष्ट्रात शेतापासून कारखान्यापर्यंत उसाचा मागोवा घ्या.'],
        ['Coordinate harvest requests, transport, mill reception, and regional conditions through one role-based workspace.', 'एका भूमिकेनुसारच्या कार्यक्षेत्रातून तोडणीच्या विनंत्या, वाहतूक, कारखान्यातील आवक आणि प्रादेशिक स्थिती यांचा समन्वय करा.'],
        ['Manage plots, harvest requests, mill destinations, and transport bids.', 'शेतांची, तोडणीच्या विनंत्यांची, कारखान्यांच्या गंतव्यांची आणि वाहतुकीच्या दरांची व्यवस्था करा.'],
        ['Browse requested trips, submit transport bids, and coordinate corridor movement.', 'वाहतुकीच्या विनंत्या पाहा, दर सादर करा आणि मार्गिकेतील वाहतुकीचा समन्वय करा.'],
        ['Record gate weights and quality, calculate payments, and track production.', 'गेटवरील वजन आणि गुणवत्ता नोंदवा, देयके मोजा आणि उत्पादनाचा मागोवा घ्या.'],
        ['One connected view', 'एकत्रित दृश्य'], ['Tools for the whole supply chain', 'संपूर्ण पुरवठा साखळीसाठी साधने'],
        ['Follow the connected route and demonstrate linked-list rerouting when a hub is disrupted.', 'जोडलेल्या मार्गाचा मागोवा घ्या आणि केंद्रात व्यत्यय आल्यास लिंक्ड-लिस्टद्वारे पर्यायी मार्ग दाखवा.'],
        ['Review El Niño and rainfall context alongside supply-chain operations.', 'पुरवठा साखळीच्या कामकाजासह एल निनो आणि पर्जन्यमानाचा संदर्भ तपासा.'],
        ['FRP and recovery calculation', 'FRP आणि उतारा गणना'],
        ['Estimate cane payments using weight, quality, and recovery information.', 'वजन, गुणवत्ता आणि उताऱ्याच्या माहितीवरून ऊसाचे देयक मोजा.'],
        ['Explore historical climate, sugar, ethanol, and harvest production trends.', 'ऐतिहासिक हवामान, साखर, इथेनॉल आणि तोडणी उत्पादनाचे कल पाहा.'],
        ['Getting started', 'सुरुवात'], ['Three steps to your workspace', 'तुमच्या कार्यक्षेत्रापर्यंतचे तीन टप्पे'],
        ['Open your role portal', 'तुमचे भूमिका-पोर्टल उघडा'], ['Track and decide', 'मागोवा घ्या आणि निर्णय घ्या'],
        ['Regional context', 'प्रादेशिक संदर्भ'], ['Climate snapshot', 'हवामानाचा आढावा'],
        ['Historical reference data for context; it is not a local forecast.', 'संदर्भासाठी ऐतिहासिक माहिती; हा स्थानिक हवामानाचा अंदाज नाही.'],
        ['Sample data is for demonstration.', 'नमुना माहिती प्रात्यक्षिकासाठी आहे.'],
        ['Existing accounts open their assigned portal after sign-in. Choose a role when creating a new account.', 'विद्यमान खात्यात प्रवेश केल्यानंतर नेमलेले पोर्टल उघडते. नवीन खाते तयार करताना भूमिका निवडा.'],
        ['Plot and harvest requests', 'शेत आणि तोडणीच्या विनंत्या'], ['Trips and transport bids', 'वाहतुकीच्या विनंत्या आणि दर'],
        ['Gate, quality, and production', 'गेट, गुणवत्ता आणि उत्पादन'],
        ['Sign-in failed. Check your email and password.', 'प्रवेश अयशस्वी झाला. ईमेल आणि पासवर्ड तपासा.'],
        ['Google sign-in failed. Try again or use your email and password.', 'Google प्रवेश अयशस्वी झाला. पुन्हा प्रयत्न करा किंवा ईमेल आणि पासवर्ड वापरा.'],
        ['This account has no recognized portal role. Contact an administrator.', 'या खात्याची पोर्टल भूमिका ओळखता आली नाही. प्रशासकाशी संपर्क साधा.'],
        ['This account belongs to a different portal. Select its assigned portal or sign in with a matching account.', 'हे खाते दुसऱ्या पोर्टलचे आहे. नेमलेले पोर्टल निवडा किंवा त्याला जुळणाऱ्या खात्यात प्रवेश करा.'],
        ['You have signed out.', 'तुम्ही बाहेर पडलात.'], ['Google sign-in is not configured.', 'Google प्रवेशाची मांडणी केलेली नाही.'],
        ['Set up Google OAuth and start the app with the google profile to enable it.', 'ते सुरू करण्यासाठी Google OAuth मांडणी करा आणि google प्रोफाइलसह अॅप सुरू करा.'],
        ['First-time Google sign-ins get a Farmer account. Existing accounts keep their assigned role.', 'Google द्वारे प्रथमच प्रवेश करणाऱ्यांसाठी Farmer खाते तयार होते. विद्यमान खात्यांची नेमलेली भूमिका कायम राहते.'],
        ['Account profiles are stored in the local SQLite database. Google passwords stay with Google. Use HTTPS and secure the database before public deployment.', 'खात्यांची माहिती स्थानिक SQLite डेटाबेसमध्ये साठवली जाते. Google पासवर्ड Google कडेच राहतात. सार्वजनिक वापरापूर्वी HTTPS वापरा आणि डेटाबेस सुरक्षित करा.'],
        ['Password (10 characters minimum)', 'पासवर्ड (किमान 10 अक्षरे)'], ['Plot address in Maharashtra', 'महाराष्ट्रातील शेताचा पत्ता'],
        ['Transport company / contractor', 'वाहतूक कंपनी / कंत्राटदार'], ['Mill license number', 'कारखाना परवाना क्रमांक'],
        ['Maharashtra · State reference data', 'महाराष्ट्र · राज्य संदर्भ माहिती'],
        ['Explore climate anomalies (ENSO), rainfall deviations, sugar & ethanol production trends, and mill capacities.', 'हवामानातील बदल (ENSO), पर्जन्यमानातील तफावत, साखर व इथेनॉल उत्पादनाचे कल आणि कारखान्यांची क्षमता पाहा.'],
        ['Search year, season, event, note…', 'वर्ष, हंगाम, घटना किंवा नोंद शोधा…'],
        ['Climate tables use NOAA CPC and the project historical series. Plot weather is requested live from OpenWeather when configured, otherwise Open-Meteo. Rainfall for 2026 is year-to-date in the source series.', 'हवामान तक्ते NOAA CPC आणि प्रकल्पाच्या ऐतिहासिक मालिकेवर आधारित आहेत. शेतांचे हवामान उपलब्ध असल्यास OpenWeather वरून, नाहीतर Open-Meteo वरून थेट मागवले जाते. 2026 चा पाऊस स्रोत मालिकेत वर्ष-आजपर्यंतचा आहे.'],
        ['Pacific climate anomalies (ENSO)', 'प्रशांत महासागरातील हवामान बदल (ENSO)'],
        ['Oceanic Niño Index (ONI) peaks and source-provided regional correlations, 2015–2026.', 'Oceanic Niño Index (ONI) ची सर्वोच्च मूल्ये आणि स्रोतामधील प्रादेशिक संबंध, 2015–2026.'],
        ['Chart.js did not load. The complete data table is available below.', 'Chart.js लोड झाले नाही. संपूर्ण माहितीचा तक्ता खाली उपलब्ध आहे.'],
        ['State baseline: 1,152.7 mm. Category thresholds follow the supplied data.', 'राज्याची आधाररेषा: 1,152.7 mm. वर्गांच्या मर्यादा दिलेल्या माहितीप्रमाणे आहेत.'],
        ['State baseline: 90.0 lakh metric tonnes by season.', 'हंगामानुसार राज्याची आधाररेषा: 90.0 लाख मेट्रिक टन.'],
        ['State baseline: 120.0 crore litres by season.', 'हंगामानुसार राज्याची आधाररेषा: 120.0 कोटी लिटर.'],
        ['State baseline: 85.0 million metric tonnes by season.', 'हंगामानुसार राज्याची आधाररेषा: 85.0 दशलक्ष मेट्रिक टन.'],
        ['Maharashtra sugar mills', 'महाराष्ट्रातील साखर कारखाने'],
        ['Mill locations, capacities, recovery, and reference FRP values from the supplied prototype.', 'दिलेल्या नमुन्यातील कारखान्यांची ठिकाणे, क्षमता, उतारा आणि संदर्भ FRP मूल्ये.'],
        ['Regional reference · live weather', 'प्रादेशिक संदर्भ · थेट हवामान'],
        ['Plot locations & live weather', 'शेतांची ठिकाणे आणि थेट हवामान'],
        ['Plot coordinates and soil type from the prototype set, with current conditions and a four-day forecast from the weather APIs.', 'नमुन्यातील शेतांचे निर्देशांक आणि मातीचा प्रकार, तसेच हवामान API वरून सद्यस्थिती आणि चार दिवसांचा अंदाज.'],
        ['Supply Chain Command', 'पुरवठा साखळी नियंत्रण'], ['Network Health', 'जाळ्याची स्थिती'],
        ['Farmers can request trucks', 'शेतकरी ट्रकची विनंती करू शकतात'],
        ['Start a transport request', 'वाहतुकीची विनंती सुरू करा'],
        ['Weather & Soil Advisory', 'हवामान आणि मातीविषयक सल्ला'],
        ['Open pickup requests', 'उचलण्यासाठी खुल्या विनंत्या'], ['Quotes received', 'मिळालेले दर'],
        ['Selected route', 'निवडलेला मार्ग'], ['Pickup district', 'उचल जिल्हा'],
        ['Trip Marketplace & Request Queue', 'वाहतुकीच्या विनंत्यांचे व्यासपीठ आणि रांग'],
        ['Route Corridor', 'मार्गिका'], ['Dist:', 'अंतर:'], ['Harvest:', 'तोडणी:'],
        ['Disruption detected. Reroute the corridor around an affected node.', 'व्यत्यय आढळला. प्रभावित मार्गबिंदूला वळसा घालून मार्ग बदला.'],
        ['Status: route running normally via primary corridor nodes.', 'स्थिती: मुख्य मार्गबिंदूंमधून मार्ग सुरळीत सुरू आहे.'],
        ['The SMS message text copied to clipboard', 'SMS संदेशाचा मजकूर क्लिपबोर्डवर प्रत केला'],
        ['Loading historical data…', 'ऐतिहासिक माहिती लोड होत आहे…'],
        ['Filter all tables', 'सर्व तक्त्यांमध्ये गाळणी लावा'],
        ['Select a Plot Cluster', 'शेतगट निवडा'], ['Daily volume (tonnes)', 'दैनंदिन प्रमाण (टन)'],
        ['Base FRP rate', 'मूळ FRP दर'], ['Cash receipt generated', 'रोख पावती तयार झाली'],
        ['Click to copy SMS', 'SMS ची प्रत करण्यासाठी क्लिक करा'],
        ['Your last sync was 2 minutes ago', 'शेवटचे समक्रमण 2 मिनिटांपूर्वी झाले'],
        ['Last sync:', 'शेवटचे समक्रमण:'], ['Transporter name', 'वाहतूकदाराचे नाव'],
        ['Use the search box to filter all tables.', 'सर्व तक्त्यांमध्ये गाळणी लावण्यासाठी शोध पेटी वापरा.'],
        ['Refresh the page', 'पृष्ठ पुन्हा लोड करा'], ['e.g. Enter price', 'उदा. किंमत भरा'],
        ['Maharashtra GIS Cane Corridor', 'महाराष्ट्र GIS ऊस मार्गिका'], ['| NH-166 / SH-192 Panchganga Basin Corridor', '| NH-166 / SH-192 पंचगंगा खोरे मार्गिका'],
        ['Total Consignment Farmer Payout', 'शेतकऱ्याला मिळणारी एकूण रक्कम'], ['Automated NEFT batch generated upon submission', 'सादर केल्यानंतर स्वयंचलित NEFT व्यवहार तयार होतो'],
        ['Dynamic Fare Bidding Engine', 'वाहतूक भाडे देण्याची सुविधा'], ['Submit Transporter Freight Quote for', 'वाहतुकीचे भाडे सादर करा:'],
        ['Suggested Benchmark:', 'सुचवलेला दर:'], ['Current Pickup Weather', 'उचल ठिकाणचे सध्याचे हवामान'], ['Rain Prob:', 'पावसाची शक्यता:'],
        ['Dispatch Advisory:', 'वाहतूक सूचना:'], ['Pickup Plot GPS', 'शेताचे GPS स्थान'], ['Mill Gate GPS', 'कारखाना प्रवेशद्वाराचे GPS स्थान'],
        ['Est. Road Distance', 'अंदाजे रस्त्याचे अंतर'], ['Benchmark Freight', 'वाहतुकीचा संदर्भ दर'],
        ['Pickup ETA:', 'वाहन येण्याचा अंदाजे वेळ:'],
        ['Route data unavailable.', 'मार्गाची माहिती उपलब्ध नाही.'], ['No dated shipment records to chart.', 'आलेखासाठी दिनांक असलेल्या वाहतुकीच्या नोंदी नाहीत.'],
        ['Historical analytics could not load. Refresh the page to try again.', 'ऐतिहासिक विश्लेषण लोड झाले नाही. पुन्हा प्रयत्न करा.'],
        ['Historical climate data is unavailable right now.', 'ऐतिहासिक हवामान माहिती सध्या उपलब्ध नाही.'],
        ['No ENSO record available.', 'ENSO नोंद उपलब्ध नाही.'], ['No rainfall record available.', 'पावसाची नोंद उपलब्ध नाही.'],
        ['Latest ENSO observation', 'अलीकडील ENSO निरीक्षण'], ['Latest rainfall', 'अलीकडील पर्जन्यमान'],
        ['High-risk shipments', 'उच्च जोखीम असलेल्या वाहतुका'], ['Medium-risk shipments', 'मध्यम जोखीम असलेल्या वाहतुका'],
        ['Disrupted hubs', 'व्यत्यय आलेली केंद्रे'], ['review these first', 'यांची प्रथम तपासणी करा'],
        ['monitor delivery conditions', 'पोहोच स्थितीवर लक्ष ठेवा'], ['on the active corridor', 'सक्रिय मार्गिकेवर'],
        ['Shipment risk', 'वाहतुकीची जोखीम'], ['Shipments needing attention', 'लक्ष देण्याची गरज असलेल्या वाहतुका'],
        ['Origin → Destination', 'उगम → गंतव्य'], ['Expected delivery', 'अपेक्षित पोहोच'], ['No high or medium risk shipments.', 'उच्च किंवा मध्यम जोखीम असलेल्या वाहतुका नाहीत.'],
        ['Route service', 'मार्ग सेवा'], ['Corridor disruptions', 'मार्गिकेतील व्यत्यय'], ['Disruption reason', 'व्यत्ययाचे कारण'],
        ['All corridor hubs are operational.', 'मार्गिकेतील सर्व केंद्रे कार्यरत आहेत.'],
        ['Regional conditions', 'प्रादेशिक स्थिती'], ['Climate context', 'हवामान संदर्भ'],
        ['Reroute recommended around this hub.', 'या केंद्राला वळसा घालून जाण्याची शिफारस आहे.'],
        ['No active node disruptions.', 'मार्गातील कोणताही सक्रिय व्यत्यय नाही.'],
        ['Deep Alluvial & Medium Black Soil', 'खोल गाळाची आणि मध्यम काळी माती'],
        ['Rich Black Vertisol (Regur)', 'सुपीक काळी व्हर्टिसोल माती (रेगूर)'],
        ['Medium Black Calcareous Soil', 'मध्यम काळी चुनखडीयुक्त माती'],
        ['Heavy Clay Loam Vertisol', 'जड चिकणमातीचा व्हर्टिसोल'],
        ['Medium Black Cotton Soil', 'मध्यम काळी कापूस माती'],
        ['Deep Black Godavari Basin Soil', 'खोल काळी गोदावरी खोऱ्यातील माती'],
        ['Firm — Ideal for 25T Multi-Axle Truck', '25T बहुअक्षीय ट्रकसाठी योग्य घट्ट जमीन'],
        ['Dry & Compacted — High Traction', 'कोरडी आणि घट्ट जमीन — चांगली पकड'],
        ['Dry — Fast In-Field Loading', 'कोरडी जमीन — शेतात जलद चढाई'],
        ['Soft Field Edges — Tractor Double-Trolley Advised', 'शेताच्या कडा मऊ — ट्रॅक्टरची दुहेरी ट्रॉली वापरण्याचा सल्ला'],
        ['Hard Dry Ground — Unrestricted Access', 'कठीण कोरडी जमीन — विनाअडथळा प्रवेश'],
        ['Firm — All Fleet Types Cleared', 'घट्ट जमीन — सर्व प्रकारच्या वाहनांना परवानगी'],
        ['Firming Fast', 'लवकर घट्ट होत आहे'], ['Firming', 'घट्ट होत आहे'],
        ['Thu', 'गुरु'], ['Fri', 'शुक्र'], ['Sat', 'शनि'], ['Sun', 'रवि'],
        ['walker circulation', 'Walker अभिसरण'],
        ['Live API unavailable. Showing demo data.', 'थेट API उपलब्ध नाही. प्रात्यक्षिक माहिती दाखवत आहे.'],
        ['Route updated around', 'या केंद्राभोवती मार्ग बदलला:'], ['Reroute failed:', 'मार्ग बदलता आला नाही:'],
        ['Shipment created successfully', 'वाहतुकीची नोंद तयार झाली.'], ['Update', 'अद्यतन'],
        ['The SMS message is unavailable. Reopen the alert and try again.', 'SMS संदेश उपलब्ध नाही. सूचना पुन्हा उघडून प्रयत्न करा.'],
        ['Your browser could not copy the SMS. Select the message and copy it manually.', 'SMS प्रत तयार करता आली नाही. संदेश निवडून स्वतः प्रत करा.'],
        ['Copied SMS', 'SMS ची प्रत तयार झाली'], ['Copy failed', 'प्रत तयार झाली नाही'],
        ['Submit a bid', 'दर सादर करा'], ['Submit Bid', 'दर सादर करा'], ['Submit Competitive Bid', 'स्पर्धात्मक दर सादर करा'],
        ['Quote(s)', 'दर'], ['No bids received yet.', 'अद्याप कोणतेही दर मिळालेले नाहीत.'],
        ['Quote automatically syncs to', 'दर आपोआप यांच्याशी समक्रमित होतो:'],
        ['Mechanical grab loader + GPS tracking direct to Mill Gate.', 'यांत्रिक पकड यंत्र आणि कारखान्याच्या प्रवेशद्वारापर्यंत थेट GPS मागोवा.'],
        ['Dry harvest window through Friday; afternoon isolated shower risk on Day 3.', 'शुक्रवारपर्यंत तोडणीसाठी कोरडे हवामान; तिसऱ्या दिवशी दुपारी तुरळक सरींची शक्यता.'],
        ['Zero rain interruption expected over next 96 hours; prioritize early morning harvest.', 'पुढील 96 तास पावसाचा व्यत्यय अपेक्षित नाही; सकाळच्या लवकर तोडणीला प्राधान्य द्या.'],
        ['High afternoon evapotranspiration (+1.4°C El Niño anomaly); ship within 10 hrs of cutting.', 'दुपारी बाष्पोत्सर्जन जास्त (+1.4°C एल निनो बदल); तोडणीनंतर 10 तासांत ऊस रवाना करा.'],
        ['18 mm rainfall forecast on Day 2; stage heavy trucks on tarmac road & shuttle via tractor.', 'दुसऱ्या दिवशी 18 mm पावसाचा अंदाज; जड ट्रक पक्क्या रस्त्यावर ठेवा आणि ट्रॅक्टरने ऊस आणा.'],
        ['Elevated heat (34°C); cover harvested cane bundles with green tops to prevent Brix concentration & dextran rise.', 'तापमान जास्त (34°C); ब्रिक्सची एकाग्रता आणि डेक्स्ट्रान वाढ टाळण्यासाठी तोडलेल्या उसावर हिरवी पाने झाका.'],
        ['Favorable dry harvesting window; night temperatures dropping to 19°C boosting sucrose Pol %.', 'तोडणीसाठी कोरडे हवामान अनुकूल; रात्रीचे तापमान 19°C पर्यंत घटल्याने सुक्रोज पोल % वाढतो.'],
        ['Partly Cloudy & Humid', 'अंशतः ढगाळ आणि दमट'], ['Clear Sky & Warm', 'निरभ्र आकाश आणि उबदार हवामान'],
        ['Sunny & Dry', 'ऊन आणि कोरडे हवामान'], ['Overcast with Post-Monsoon Shower', 'पावसानंतरच्या सरींसह ढगाळ हवामान'],
        ['Hot & Arid Breeze', 'उष्ण आणि कोरडा वारा'], ['Mostly Sunny', 'बहुतांश वेळ निरभ्र'],
        ['Optimal Dry', 'कोरडे हवामान अनुकूल'], ['Damp Headlands', 'शेताच्या कडा ओलसर'], ['Muddy Vertisol', 'चिखलयुक्त काळी माती'],
        ['Soft / Damp', 'मऊ / ओलसर'], ['Draining', 'पाणी निचरा होत आहे'], ['Dry & Compacted', 'कोरडी आणि घट्ट माती'],
        ['High Traction', 'चांगली पकड'], ['Firm', 'घट्ट'], ['Ideal', 'योग्य'], ['Unrestricted Access', 'विनाअडथळा प्रवेश'],
        ['Shri Datta Sugar Mill', 'Shri Datta Sugar Mill'], ['Shri Datta SSK', 'Shri Datta SSK'],
        ['Sahyadri Sugar Mill', 'Sahyadri Sugar Mill'], ['Vasantdada Sugar Institute', 'Vasantdada Sugar Institute'],
        ['Pune Warehouse', 'Pune Warehouse'], ['Mumbai Port', 'Mumbai Port'], ['Satara Sugar Hub', 'Satara Sugar Hub'],
        ['Maharashtra', 'महाराष्ट्र'],
        ['All', 'सर्व'], ['Showing', 'दाखवत आहे'], ['matching', 'जुळणाऱ्या'], ['rows', 'ओळी'],
        ['historical', 'ऐतिहासिक'], ['mill', 'कारखाना'], ['plus', 'अधिक'], ['plot', 'शेत'], ['reference', 'संदर्भ'],
        ['loaded', 'लोड झाले'], ['loading', 'लोड होत आहे'], ['records', 'नोंदी'], ['available', 'उपलब्ध'], ['unavailable', 'उपलब्ध नाही'],
        ['today', 'आज'], ['now', 'आता'], ['latest', 'अलीकडील'], ['current', 'सध्याचे'], ['previous', 'मागील'],
        ['total', 'एकूण'], ['network', 'जाळे'], ['volume', 'प्रमाण'], ['movement', 'हालचाल'], ['activity', 'कामकाज'],
        ['risk', 'जोखीम'], ['high', 'उच्च'], ['medium', 'मध्यम'], ['low', 'कमी'], ['delayed', 'विलंबित'],
        ['delivered', 'पोहोचले'], ['in transit', 'मार्गावर'], ['disrupted', 'व्यत्यय आलेला'], ['operational', 'कार्यरत'],
        ['clear', 'निर्विघ्न'], ['normal', 'सामान्य'], ['active', 'सक्रिय'], ['open', 'खुली'], ['closed', 'बंद'],
        ['status', 'स्थिती'], ['reason', 'कारण'], ['summary', 'सारांश'], ['message', 'संदेश'], ['alert', 'सूचना'],
        ['urgent', 'तातडीचे'], ['review', 'तपासा'], ['first', 'प्रथम'], ['monitor', 'लक्ष ठेवा'],
        ['weather', 'हवामान'], ['forecast', 'अंदाज'], ['condition', 'स्थिती'], ['temperature', 'तापमान'],
        ['humidity', 'आर्द्रता'], ['wind', 'वारा'], ['speed', 'वेग'], ['rain', 'पाऊस'], ['rainfall', 'पर्जन्यमान'],
        ['probability', 'शक्यता'], ['soil', 'माती'], ['advisory', 'सल्ला'], ['dispatch', 'रवाना'],
        ['dry', 'कोरडे'], ['wet', 'ओले'], ['rainy', 'पावसाळी'], ['sunny', 'ऊन असलेले'], ['cloudy', 'ढगाळ'],
        ['hot', 'उष्ण'], ['warm', 'उबदार'], ['cool', 'थंड'], ['firm', 'घट्ट'], ['soft', 'मऊ'],
        ['ideal', 'योग्य'], ['heavy', 'जड'], ['light', 'हलका'], ['favorable', 'अनुकूल'], ['severe', 'तीव्र'],
        ['deficit', 'तूट'], ['excess', 'अधिक'], ['surplus', 'शिल्लक'], ['drought', 'दुष्काळ'], ['flood', 'पूर'],
        ['monsoon', 'मान्सून'], ['harvest', 'तोडणी'], ['crush', 'गाळप'], ['crushing', 'गाळप'],
        ['cane', 'ऊस'], ['sugarcane', 'ऊस'], ['sugar', 'साखर'], ['ethanol', 'इथेनॉल'],
        ['production', 'उत्पादन'], ['annual', 'वार्षिक'], ['year', 'वर्ष'], ['season', 'हंगाम'],
        ['trend', 'कल'], ['chart', 'आलेख'], ['graph', 'आलेख'], ['table', 'तक्ता'], ['tables', 'तक्ते'], ['filter', 'गाळणी'],
        ['search', 'शोधा'], ['sort', 'क्रमवारी'], ['category', 'वर्ग'], ['intensity', 'तीव्रता'],
        ['correlation', 'संबंध'], ['policy', 'धोरण'], ['impact', 'परिणाम'], ['baseline', 'आधाररेषा'],
        ['deviation', 'तफावत'], ['comparison', 'तुलना'], ['regional', 'प्रादेशिक'], ['state', 'राज्य'],
        ['district', 'जिल्हा'], ['city', 'शहर'], ['country', 'देश'], ['location', 'ठिकाण'],
        ['origin', 'उगम'],         ['Destination', 'गंतव्य'], ['pickup', 'उचल'], ['delivery', 'पोहोच'],
        ['shipment', 'वाहतूक'], ['shipments', 'वाहतुका'], ['trip', 'विनंती'], ['trips', 'विनंत्या'],
        ['transporter', 'वाहतूकदार'], ['driver', 'चालक'], ['vehicle', 'वाहन'], ['fleet', 'वाहनांचा ताफा'],
        ['quote', 'दर'], ['quotes', 'दर'], ['bid', 'बोली'], ['fare', 'भाडे'], ['freight', 'वाहतूक भाडे'], ['rate', 'दर'],
        ['quantity', 'प्रमाण'], ['tonne', 'टन'], ['tonnes', 'टन'], ['weight', 'वजन'], ['gross', 'एकूण'],
        ['metric', 'मेट्रिक'], ['lakh', 'लाख'], ['crore', 'कोटी'], ['litre', 'लिटर'], ['litres', 'लिटर'],
        ['liter', 'लिटर'], ['liters', 'लिटर'], ['kiloliter', 'किलोलीटर'], ['kiloliters', 'किलोलीटर'],
        ['tare', 'रिकामे वजन'], ['net', 'निव्वळ'], ['hours', 'तास'], ['hour', 'तास'],
        ['estimated', 'अंदाजे'], ['distance', 'अंतर'], ['road', 'रस्ता'], ['route', 'मार्ग'],
        ['corridor', 'मार्गिका'], ['hub', 'केंद्र'], ['hubs', 'केंद्रे'], ['node', 'बिंदू'],
        ['nodes', 'बिंदू'], ['issue', 'अडचण'], ['interruption', 'व्यत्यय'], ['disruption', 'व्यत्यय'],
        ['detected', 'आढळला'], ['affected', 'प्रभावित'], ['primary', 'मुख्य'], ['running', 'सुरू'],
        ['normally', 'सुरळीतपणे'], ['via', 'मार्गे'], ['queue', 'रांग'], ['soil type', 'मातीचा प्रकार'],
        ['month', 'महिना'], ['months', 'महिने'], ['weekly', 'साप्ताहिक'], ['monthly', 'मासिक'],
        ['reroute', 'मार्ग बदला'],
        ['register', 'नोंदणी करा'], ['registered', 'नोंदणीकृत'], ['create', 'तयार करा'], ['created', 'तयार केले'],
        ['successfully', 'यशस्वीरीत्या'], ['save', 'जतन करा'], ['saved', 'जतन केले'], ['cancel', 'रद्द करा'],
        ['error', 'त्रुटी'], ['failed', 'अयशस्वी'], ['failure', 'अपयश'], ['copied', 'प्रत केली'],
        ['clipboard', 'क्लिपबोर्ड'], ['try', 'प्रयत्न करा'], ['again', 'पुन्हा'], ['please', 'कृपया'],
        ['pending', 'प्रलंबित'], ['approved', 'मंजूर'], ['rejected', 'नामंजूर'], ['removed', 'काढले'],
        ['added', 'जोडले'], ['requested', 'विनंती केली'],
        ['submit', 'सादर करा'], ['select', 'निवडा'], ['selected', 'निवडलेले'], ['choose', 'निवडा'],
        ['continue', 'पुढे जा'], ['close', 'बंद करा'], ['back', 'मागे'], ['refresh', 'पुन्हा लोड करा'],
        ['update', 'अद्यतन'], ['updated', 'अद्यतनित'], ['reset', 'पुन्हा सुरू करा'], ['print', 'छापा'],
        ['view', 'पहा'],         ['pass', 'परवाना'], ['receipt', 'पावती'],
        ['calculator', 'गणक'], ['pricing', 'दरनिश्चिती'], ['payment', 'देयक'], ['payout', 'रक्कम'],
        ['amount', 'रक्कम'], ['bank', 'बँक'], ['account', 'खाते'], ['quality', 'गुणवत्ता'],
        ['premium', 'अधिमूल्य'], ['deduction', 'कपात'], ['value', 'मूल्य'], ['recovery', 'उतारा'],
        ['freshness', 'ताजेपणा'], ['advice', 'सल्ला'], ['management', 'व्यवस्थापन'],
        ['name', 'नाव'], ['address', 'पत्ता'], ['date', 'तारीख'], ['time', 'वेळ'],
        ['observation', 'निरीक्षण'], ['base', 'मूळ'], ['click', 'क्लिक करा'], ['copy', 'प्रत करा'],
        ['farmers', 'शेतकरी'], ['can', 'शकतात'], ['trucks', 'ट्रक'], ['start', 'सुरू करा'],
        ['transport', 'वाहतूक'], ['request', 'विनंती'], ['health', 'आरोग्य'], ['command', 'नियंत्रण'],
        ['cluster', 'गट'], ['daily', 'दैनंदिन'], ['cash', 'रोख'], ['generated', 'तयार झाली'],
        ['box', 'पेटी'], ['use', 'वापरा'], ['enter', 'भरा'],
        ['your', 'तुमचे'], ['last', 'शेवटचे'], ['was', 'झाले'], ['minutes', 'मिनिटे'],
        ['ago', 'पूर्वी'], ['page', 'पृष्ठ'], ['e.g.', 'उदा.'],
        ['southwest', 'दक्षिण-पश्चिम'], ['acute', 'तीव्र'], ['reservoir', 'जलाशय'], ['depletion', 'घट'],
        ['triggered', 'कारणीभूत झाले'], ['massive', 'मोठी'], ['acreage', 'लागवड क्षेत्र'], ['collapse', 'घट'],
        ['lingering', 'कायम राहिलेला'], ['thermal', 'उष्णतेचा'], ['stress', 'ताण'], ['moisture', 'आर्द्रता'],
        ['decaying', 'कमी होत असलेल्या'], ['event', 'घटना'], ['subsequent', 'त्यानंतरची'], ['revived', 'पुनरुज्जीवित केली'],
        ['late', 'उशिराची'], ['planting', 'लागवड'], ['stable', 'स्थिर'], ['balanced', 'संतुलित'],
        ['distribution', 'वितरण'], ['supported', 'समर्थन दिले'], ['vigorous', 'जोमदार'], ['sucrose', 'सुक्रोज'],
        ['accumulation', 'साठा'], ['early', 'लवकर'], ['withdrawal', 'माघार'], ['october', 'ऑक्टोबर'],
        ['anomaly', 'विसंगती'], ['reduced', 'कमी केले'], ['fresh', 'ताजा'], ['cycle', 'चक्र'],
        ['biphasic', 'द्विध्रुवीय'], ['onset', 'सुरुवात'], ['followed', 'नंतर'], ['extreme', 'अत्यंत'],
        ['cloudburst', 'ढगफुटी'], ['cloudbursts', 'ढगफुटी'], ['flooding', 'पूरस्थिती'], ['basin', 'खोरे'],
        ['alongside', 'सोबत'], ['eastern', 'पूर्वेकडील'], ['warming', 'तापमानवाढ'], ['overridden', 'वरचढ ठरले'],
        ['above-normal', 'सरासरीपेक्षा जास्त'], ['replenished', 'पुनर्भरण केले'], ['dam', 'धरण'], ['dams', 'धरणे'],
        ['excess-leaning', 'अधिक पावसाकडे झुकणारा'], ['optimal', 'अनुकूल'], ['diurnal', 'दिवसभरातील'],
        ['range', 'परास'], ['boosted', 'वाढवले'], ['stalk', 'उसाचा देठ'], ['elongation', 'वाढ'],
        ['sustained', 'कायम ठेवला'], ['consecutive', 'सलग'], ['fueling', 'कारणीभूत ठरले'], ['all-time', 'आतापर्यंतचा'],
        ['availability', 'उपलब्धता'], ['prolonged', 'दीर्घकाळचा'], ['break-monsoon', 'मान्सून खंड'],
        ['spell', 'कालखंड'], ['elevated', 'वाढलेली'], ['heatwave', 'उष्णतेची लाट'], ['heatwaves', 'उष्णतेच्या लाटा'],
        ['frequency', 'वारंवारता'], ['harvestable', 'तोडणीयोग्य'], ['tonnage', 'टन वजन'],
        ['pre-monsoon', 'मान्सूनपूर्व'], ['transitioned', 'बदलले'], ['recharge', 'पुनर्भरण'],
        ['equilibrium', 'समतोल'], ['steady', 'स्थिर'], ['levels', 'पातळी'], ['minimal', 'अत्यल्प'],
        ['unseasonal', 'अवेळी'], ['hail', 'गारपीट'], ['during', 'दरम्यान'], ['peak', 'सर्वोच्च'],
        ['driving', 'कारणीभूत'], ['requires', 'आवश्यक आहे'], ['tight', 'काटेकोर'], ['scheduling', 'वेळापत्रक'],
        ['prevent', 'टाळा'], ['sub-normal', 'सामान्यपेक्षा कमी'], ['interior', 'अंतर्गत'], ['recharged', 'पुनर्भरण झाले'],
        ['major', 'प्रमुख'], ['irrigation', 'सिंचन'], ['areas', 'क्षेत्रे'], ['spells', 'कालखंड'],
        ['central', 'मध्यवर्ती'], ['belt', 'पट्टा'], ['driest', 'सर्वात कोरडे'], ['full', 'पूर्ण'],
        ['post-drought', 'दुष्काळानंतरचा'], ['spatial', 'स्थानिक'], ['near-baseline', 'आधाररेषेजवळचा'],
        ['storage', 'साठा'], ['september', 'सप्टेंबर'], ['rainfed', 'पावसावर अवलंबून'], ['zones', 'क्षेत्रे'],
        ['wettest', 'सर्वाधिक पावसाचा'], ['statewide', 'राज्यभर'], ['surplus', 'शिल्लक'],
        ['influence', 'प्रभाव'], ['dip', 'घट'], ['borderline', 'सीमारेषेवरील'], ['deficient', 'तुटीचा'],
        ['east', 'पूर्व'], ['rebound', 'सुधारणा'], ['replenishment', 'पुनर्भरण'], ['harvesting', 'तोडणी'],
        ['suppression', 'दमन'], ['priority', 'प्राधान्य'], ['yr', 'वर्ष'], ['phase', 'टप्पा'],
        ['across', 'भर'], ['conditions', 'परिस्थिती'], ['circulation', 'अभिसरण'], ['a', ''], ['an', ''],
        ['heat', 'उष्णता'], ['districts', 'जिल्हे'], ['intense', 'तीव्र'], ['aiding', 'मदत करत'],
        ['disruptions', 'व्यत्यय'], ['floods', 'पूर'], ['loss', 'घट'], ['monsoonal', 'मान्सूनविषयक'],
        ['cut-to-crush', 'तोडणी ते गाळप'], ['tightly', 'काटेकोरपणे'],
        ['engine', 'यंत्रणा'], ['settlement', 'हिशोब'], ['standard', 'मानक'],
        ['transparent', 'पारदर्शक'], ['transfer', 'हस्तांतरण'], ['breakdown', 'तपशील'], ['lab', 'प्रयोगशाळा'],
        ['txn', 'व्यवहार'], ['raw', 'कच्चा'], ['input', 'आवक'], ['output', 'उत्पादन'],
        ['white', 'पांढरी'], ['crystal', 'स्फटिक'], ['produced', 'निर्मित'], ['fuel', 'इंधन'],
        ['distilled', 'आसवलेले'], ['bagasse', 'बगॅस'], ['cogen', 'सहवीजनिर्मिती'], ['biomass', 'जैववस्तुमान'],
        ['molasses', 'मळी'], ['b-heavy', 'बी-हेवी'], ['c-heavy', 'सी-हेवी'],
        ['january', 'जानेवारी'], ['february', 'फेब्रुवारी'], ['march', 'मार्च'], ['april', 'एप्रिल'],
        ['june', 'जून'], ['july', 'जुलै'], ['august', 'ऑगस्ट'], ['october', 'ऑक्टोबर'],
        ['november', 'नोव्हेंबर'], ['december', 'डिसेंबर'],
        ['indian ocean dipole', 'हिंद महासागर द्विध्रुवीयता'], ['western maharashtra', 'पश्चिम महाराष्ट्र'],
        ['strong excess', 'जोरदार अतिरिक्त पाऊस'], ['driest full year', 'सर्वात कोरडे पूर्ण वर्ष'],
        ['post-drought recovery rains', 'दुष्काळानंतरचा पुनर्प्राप्ती पाऊस'],
        ['near-baseline monsoon', 'आधाररेषेजवळचा मान्सून'], ['wettest year', 'सर्वाधिक पावसाचे वर्ष'],
        ['multi-year wet spell', 'बहुवर्षीय ओला कालखंड'], ['4th consecutive', '4 था सलग'],
        ['yr 2', 'वर्ष 2'], ['yr 3', 'वर्ष 3'], ['yr 4', 'वर्ष 4'],
        ['data', 'माहिती'], ['text', 'मजकूर'], ['role', 'भूमिका'], ['roles', 'भूमिका'],
        ['supply', 'पुरवठा'], ['chain', 'साखळी'], ['provided', 'दिलेली'], ['source', 'स्रोत'],
        ['sample', 'नमुना'], ['map', 'नकाशा'], ['entries', 'नोंदी'], ['registration', 'नोंदणी'],
        ['grower', 'शेतकरी'], ['logistics', 'वाहतूक व्यवस्थापन'], ['explore', 'पाहा'],
        ['plots', 'शेते'], ['app', 'अॅप'], ['up', 'करा'],
        ['my', 'माझे'], ['their', 'त्यांची'], ['you', 'तुम्ही'], ['it', 'ते'], ['this', 'हे'],
        ['has', 'आहे'], ['have', 'आहे'], ['been', 'झाले आहे'], ['complete', 'पूर्ण'], ['below', 'खाली'],
        ['load', 'लोड करा'], ['started', 'सुरू केले'], ['profile', 'प्रोफाइल'], ['based', 'आधारित'],
        ['assigned', 'नेमलेले'], ['requests', 'विनंत्या'], ['bids', 'दर'], ['climate', 'हवामान'],
        ['anomalies', 'बदल'], ['supplied', 'दिलेल्या'], ['demo', 'नमुना'], ['snapshot', 'आढावा'],
        ['notes', 'नोंदी'], ['versus', 'विरुद्ध'], ['vs', 'विरुद्ध'], ['linked', 'जोडलेली'], ['list', 'यादी'],
        ['transit', 'मार्गस्थ'], ['get', 'मिळवा'], ['around', 'भोवती'], ['record', 'नोंद'],
        ['payments', 'देयके'], ['connected', 'जोडलेले'], ['information', 'माहिती'], ['trends', 'कल'],
        ['demonstration', 'प्रात्यक्षिक'], ['capacities', 'क्षमता'], ['capacity', 'क्षमता'],
        ['values', 'मूल्ये'], ['coordinates', 'निर्देशांक'], ['forecasts', 'अंदाज'], ['quick', 'जलद'],
        ['waypoints', 'मार्गबिंदू'], ['ledger', 'नोंदवही'], ['automated', 'स्वयंचलित'], ['trash', 'पाचट'],
        ['theme', 'रंगसंगती'], ['intelligence', 'विश्लेषण'], ['exposure', 'जोखीम'], ['live', 'थेट'],
        ['return', 'परत जा'], ['landing', 'मुख्य पृष्ठ'], ['access', 'प्रवेश'], ['after', 'नंतर'],
        ['creating', 'तयार करताना'], ['new', 'नवीन'], ['sign', 'प्रवेश'], ['check', 'तपासा'],
        ['recognized', 'ओळखलेली'], ['contact', 'संपर्क साधा'], ['administrator', 'प्रशासक'],
        ['belongs', 'आहे'], ['different', 'वेगळे'], ['keep', 'कायम ठेवा'], ['configured', 'मांडणी केलेले'],
        ['set', 'मांडणी करा'], ['enable', 'सुरू करा'], ['characters', 'अक्षरे'], ['minimum', 'किमान'],
        ['company', 'कंपनी'], ['contractor', 'कंत्राटदार'], ['license', 'परवाना'], ['number', 'क्रमांक'],
        ['stored', 'साठवलेली'], ['passwords', 'पासवर्ड'], ['stay', 'राहतात'], ['secure', 'सुरक्षित'],
        ['before', 'आधी'], ['public', 'सार्वजनिक'], ['deployment', 'प्रकाशन'], ['compute', 'मोजा'],
        ['sections', 'विभाग'], ['works', 'कार्य करते'], ['farm', 'शेत'], ['coordinate', 'समन्वय करा'],
        ['reception', 'आवक'], ['through', 'द्वारे'], ['one', 'एक'], ['workspaces', 'कार्यस्थळे'],
        ['built', 'तयार केलेले'], ['part', 'भाग'], ['journey', 'प्रवास'], ['manage', 'व्यवस्थापित करा'],
        ['destinations', 'गंतव्यस्थाने'], ['browse', 'पाहा'], ['processing', 'प्रक्रिया'],
        ['gate', 'गेट'], ['weights', 'वजने'], ['calculate', 'गणना करा'], ['track', 'मागोवा घ्या'],
        ['tools', 'साधने'], ['whole', 'संपूर्ण'], ['tracking', 'मागोवा'], ['follow', 'अनुसरण करा'],
        ['rerouting', 'पर्यायी मार्ग ठरवणे'], ['monitoring', 'निरीक्षण'], ['calculation', 'गणना'],
        ['estimate', 'अंदाज घ्या'], ['using', 'वापरून'], ['steps', 'टप्पे'], ['decide', 'निर्णय घ्या'],
        ['tracker', 'मागोवा प्रणाली'], ['deviations', 'तफावत'], ['figures', 'आकडे'],
        ['analytical', 'विश्लेषणात्मक'], ['marked', 'दाखवलेले'], ['peaks', 'सर्वोच्च मूल्ये'],
        ['correlations', 'संबंध'], ['thresholds', 'मर्यादा'], ['pattern', 'नमुना'], ['utilization', 'वापर'],
        ['mills', 'कारखाने'], ['zone', 'विभाग'], ['distillery', 'आसवनी'], ['millimetres', 'मिलीमीटर'],
        ['prototype', 'नमुना'], ['snapshots', 'आढावे'], ['advisories', 'सल्ले'], ['four', 'चार'],
        ['field', 'शेत'], ['signed', 'प्रवेश केलेले'], ['example', 'उदाहरण'], ['details', 'तपशील'],
        ['yet', 'अद्याप'], ['links', 'दुवे'], ['welcome', 'स्वागत'], ['here', 'येथे'],
        ['topology', 'रचनाक्रम'], ['traversal', 'प्रवास'], ['simulate', 'प्रात्यक्षिक दाखवा'],
        ['attention', 'लक्ष'], ['signals', 'संकेत'], ['mix', 'मिश्रण'], ['synthetic', 'कृत्रिम'],
        ['inspect', 'तपासा'], ['optimize', 'अनुकूल करा'], ['routes', 'मार्ग'], ['telemetry', 'माहिती'],
        ['testing', 'चाचणी'], ['analytics', 'विश्लेषण'], ['batch', 'तुकडी'], ['logging', 'नोंदणी'],
        ['incoming', 'आवक'], ['entry', 'नोंद'], ['testing', 'चाचणी'], ['formula', 'सूत्र'],
        ['inputs', 'आवक'], ['standards', 'मानके'], ['solids', 'घन पदार्थ'], ['mud', 'चिखल'],
        ['accept', 'स्वीकारा'], ['consignment', 'मालवाहतूक'], ['calculated', 'मोजलेले'],
        ['commercial', 'व्यावसायिक'], ['benchmark', 'संदर्भ दर'], ['variance', 'तफावत'],
        ['penalty', 'दंड'], ['stale', 'शिळा'], ['upon', 'नंतर'], ['submission', 'सादरीकरण'],
        ['local', 'स्थानिक'], ['persistence', 'साठवण'], ['degrees', 'अंश'], ['celsius', 'सेल्सिअस'],
        ['partial', 'अंशतः'], ['totals', 'एकूण'], ['structure', 'रचना'], ['simulated', 'प्रात्यक्षिक'],
        ['every', 'प्रत्येक'], ['transit', 'मार्गस्थ'], ['new', 'नवीन'], ['color', 'रंग'],
        ['color', 'रंग'], ['mill', 'कारखाना'], ['sugar', 'साखर'], ['millimeter', 'मिलीमीटर'],
        ['million', 'दशलक्ष'], ['oceanic', 'महासागरीय'], ['index', 'निर्देशांक'],
        ['statutory', 'वैधानिक'], ['gate', 'गेट'], ['trash', 'पाचट'], ['wt', 'वजन'],
        ['log', 'नोंद'], ['real', 'वास्तविक'],
        ['commercial', 'व्यावसायिक'], ['variance', 'तफावत'], ['penalty', 'दंड'],
        ['available to bid on', 'दर देण्यासाठी उपलब्ध'], ['across listed trips', 'नोंदवलेल्या विनंत्यांमध्ये'],
        ['estimated travel', 'अंदाजे प्रवास'], ['and', 'आणि'], ['or', 'किंवा'], ['with', 'सह'],
        ['from', 'पासून'], ['to', 'साठी'], ['for', 'साठी'], ['of', 'पैकी'], ['in', 'मध्ये'],
        ['under', 'अंतर्गत'], ['chance', 'शक्यता'],
        ['on', 'वर'], ['by', 'द्वारे'], ['at', 'येथे'], ['is', 'आहे'], ['are', 'आहेत'],
        ['no', 'नाही'], ['not', 'नाही'], ['all', 'सर्व'], ['the', ''],
        ['more', 'अधिक'], ['less', 'कमी'], ['first', 'प्रथम'], ['best', 'सर्वोत्तम'],
        ['today', 'आज'], ['tomorrow', 'उद्या'], ['day', 'दिवस'], ['days', 'दिवस'],
        ['monday', 'सोमवार'], ['tuesday', 'मंगळवार'], ['wednesday', 'बुधवार'], ['thursday', 'गुरुवार'],
        ['friday', 'शुक्रवार'], ['saturday', 'शनिवार'], ['sunday', 'रविवार'],
        ['jan', 'जानेवारी'], ['feb', 'फेब्रुवारी'], ['mar', 'मार्च'], ['apr', 'एप्रिल'],
        ['may', 'मे'], ['jun', 'जून'], ['jul', 'जुलै'], ['aug', 'ऑगस्ट'],
        ['sep', 'सप्टेंबर'], ['oct', 'ऑक्टोबर'], ['nov', 'नोव्हेंबर'], ['dec', 'डिसेंबर'],
        ['am', 'पूर्वाह्न'], ['pm', 'अपराह्न'], ['sync', 'समक्रमण'],
        ['El Niño', 'एल निनो'], ['El Nino', 'एल निनो'], ['La Niña', 'ला निन्या'], ['Super El Niño', 'तीव्र एल निनो'],
        ['neutral', 'तटस्थ'], ['weak', 'कमकुवत'], ['moderate', 'मध्यम'], ['strong', 'तीव्र'],
        ['very strong', 'अतितीव्र'], ['el niño threshold', 'एल निनो मर्यादा'], ['la niña threshold', 'ला निन्या मर्यादा'],
        ['supply chain', 'पुरवठा साखळी'], ['workspace', 'कार्यकक्ष'], ['portal', 'पोर्टल'],
        ['network conditions', 'जाळ्याची स्थिती'], ['all clear', 'सर्व ठीक'], ['no urgent delivery alerts', 'पोहोचविषयक तातडीच्या सूचना नाहीत'],
        ['what to do', 'काय करावे'], ['review delayed shipments first', 'विलंबित वाहतुकीची प्रथम तपासणी करा'],
        ['main route is operating normally.', 'मुख्य मार्ग सुरळीत सुरू आहे.'],
        ['clear route issue', 'मार्गातील अडचण दूर करा'], ['current delivery route', 'सध्याचा वाहतूक मार्ग'],
        ['No matching records.', 'जुळणाऱ्या नोंदी नाहीत.'], ['No records found.', 'नोंदी आढळल्या नाहीत.'],
        ['No data available.', 'माहिती उपलब्ध नाही.'], ['Loading...', 'लोड होत आहे...'], ['Loading…', 'लोड होत आहे…'],
        ['Showing rows matching', 'जुळणाऱ्या ओळी दाखवत आहे:'], ['All', 'सर्व'],
        ['No records available yet.', 'अद्याप कोणत्याही नोंदी उपलब्ध नाहीत.'],
        ['Invalid input.', 'अवैध माहिती.'], ['An error occurred.', 'त्रुटी आली.'],
        ['Please try again.', 'कृपया पुन्हा प्रयत्न करा.'], ['Please select', 'कृपया निवडा'],
        ['No route data available.', 'मार्गाची माहिती उपलब्ध नाही.'], ['No shipments found.', 'वाहतुकीच्या नोंदी आढळल्या नाहीत.'],
        ['Latest shipments', 'अलीकडील वाहतुका']
    ];
    pairs.push(...additionalPairs);
    let language = 'en';
    let phrasePattern;
    let wordPattern;
    let namedEntityPattern;
    let toMarathi;
    const originalTextNodes = new WeakMap();
    const originalAttributes = new WeakMap();
    const originalChartValues = new WeakMap();

    function buildPattern(index, predicate) {
        const terms = [...new Set(pairs.map(pair => pair[index]).filter(predicate))].sort((a, b) => b.length - a.length);
        const alternatives = terms.map(term => {
            const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const before = /^[A-Za-z]/.test(term) ? '(?<![A-Za-z])' : '';
            const after = /[A-Za-z]$/.test(term) ? '(?![A-Za-z])' : '';
            return before + escaped + after;
        });
        return new RegExp(alternatives.join('|'), 'gi');
    }

    function translateText(value) {
        if (language !== 'mr') return value;
        const preserved = [];
        const protect = text => {
            const token = `\uE000${preserved.length}\uE001`;
            preserved.push(text);
            return token;
        };
        let translated = value
            .replace(/\b[A-Z]{2,}(?:-[A-Z0-9]+)+\b/g, protect)
            .replace(/\b[A-Z]{1,5}\d+(?:-[A-Z0-9]+)*\b/g, protect)
            .replace(/\b[A-Z]{1,5}\s+\d{2,}(?:\/[A-Z0-9]+)?\b/g, protect)
            .replace(/\b(?:API|CCS|FRP|GPS|GIS|KLPD|LMT|MT|QTL|TCD|ONI|ENSO|SMS|ETA|DSA|RBAC|VSI|NEFT|SQL|SLA|MMT|KL|PPM)\b/g, protect)
            .replace(namedEntityPattern, protect);
        translated = translated
            .replace(phrasePattern, match => toMarathi.get(match.toLowerCase()) ?? match)
            .replace(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,5}\b/g, match => {
                const words = match.match(/[A-Za-z]+/g) || [];
                return words.some(word => toMarathi.has(word.toLowerCase())) ? match : protect(match);
            })
            .replace(wordPattern, match => toMarathi.get(match.toLowerCase()) ?? match)
            .replace(/\uE000(\d+)\uE001/g, (_, index) => preserved[Number(index)]);
        return translated.replace(/[०-९]/g, digit => String('०१२३४५६७८९'.indexOf(digit)));
    }

    function translatedOriginal(owner, key, value) {
        let values = originalChartValues.get(owner);
        if (!values) {
            values = new Map();
            originalChartValues.set(owner, values);
        }
        if (!values.has(key)) values.set(key, value);
        const original = values.get(key);
        return language === 'mr'
            ? Array.isArray(original) ? original.map(translateText) : translateText(original)
            : original;
    }

    function translateTextNode(node) {
        if (node.parentElement?.closest('script,style,[data-language-ignore]')) return;
        if (!originalTextNodes.has(node)) originalTextNodes.set(node, node.nodeValue);
        const translated = language === 'mr' ? translateText(originalTextNodes.get(node)) : originalTextNodes.get(node);
        if (translated !== node.nodeValue) node.nodeValue = translated;
    }

    function translateElement(node) {
        if (node.closest('script,style,[data-language-ignore]')) return;
        if (node.matches('[data-language-toggle]')) {
            const label = language === 'en' ? 'English' : 'मराठी';
            const ariaLabel = language === 'en' ? 'Current language: English. Switch to Marathi' : 'सध्याची भाषा: मराठी. इंग्रजी निवडा';
            if (node.textContent !== label) node.textContent = label;
            if (node.getAttribute('aria-label') !== ariaLabel) node.setAttribute('aria-label', ariaLabel);
        }
        for (const attr of ['placeholder', 'title', 'aria-label', 'alt']) {
            if (!node.hasAttribute(attr) || node.matches('[data-language-toggle]')) continue;
            let values = originalAttributes.get(node);
            if (!values) {
                values = new Map();
                originalAttributes.set(node, values);
            }
            if (!values.has(attr)) values.set(attr, node.getAttribute(attr));
            const original = values.get(attr);
            const translated = language === 'mr' ? translateText(original) : original;
            if (translated !== node.getAttribute(attr)) node.setAttribute(attr, translated);
        }
    }

    function translateNode(node) {
        if (node.nodeType === Node.TEXT_NODE) {
            translateTextNode(node);
            return;
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return;
        translateElement(node);
        node.querySelectorAll('*').forEach(translateElement);
        const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
        let text;
        while ((text = walker.nextNode())) translateTextNode(text);
    }

    function applyLanguage() {
        document.documentElement.lang = language === 'mr' ? 'mr' : 'en';
        document.documentElement.dataset.language = language;
        translateNode(document.head);
        translateNode(document.body);
        if (window.Chart?.instances) {
            Object.values(window.Chart.instances).forEach(chart => {
                chart.data.datasets.forEach(dataset => {
                if (dataset.label) dataset.label = translatedOriginal(dataset, 'label', dataset.label);
                });
                Object.values(chart.options.scales || {}).forEach(scale => {
                if (scale.title?.text) scale.title.text = translatedOriginal(scale.title, 'text', scale.title.text);
                });
                chart.update('none');
            });
        }
    }

    function setLanguage(next) {
        language = next === 'mr' ? 'mr' : 'en';
        try { localStorage.setItem(storageKey, language); } catch { /* The choice remains active for this page. */ }
        applyLanguage();
        window.dispatchEvent(new CustomEvent('mahalanguagechange', { detail: { language } }));
    }

    phrasePattern = buildPattern(0, term => /\s/.test(term));
    wordPattern = buildPattern(0, term => !/\s/.test(term));
    const namedEntities = new Set(pairs.filter(([en, mr]) => en === mr && /\s/.test(en)).map(([en]) => en));
    namedEntityPattern = buildPattern(0, term => namedEntities.has(term));
    toMarathi = new Map(pairs.map(([en, mr]) => [en.toLowerCase(), mr]));
    try { language = localStorage.getItem(storageKey) === 'mr' ? 'mr' : 'en'; } catch { language = 'en'; }

    window.addEventListener('storage', event => {
        if (event.key !== storageKey) return;
        language = event.newValue === 'mr' ? 'mr' : 'en';
        applyLanguage();
    });

    function start() {
        document.querySelectorAll('[data-language-toggle]').forEach(toggle => toggle.addEventListener('click', () => {
            setLanguage(language === 'en' ? 'mr' : 'en');
        }));
        if (window.Chart?.register) window.Chart.register({
            id: 'maha-language',
            beforeInit(chart) {
                chart.data.datasets.forEach(dataset => {
                    if (dataset.label) dataset.label = translatedOriginal(dataset, 'label', dataset.label);
                });
                Object.values(chart.options.scales || {}).forEach(scale => {
                    if (scale.title?.text) scale.title.text = translatedOriginal(scale.title, 'text', scale.title.text);
                });
            }
        });
        applyLanguage();
        const observer = new MutationObserver(records => records.forEach(record => {
            if (record.type === 'childList') record.addedNodes.forEach(translateNode);
            else if (record.type === 'attributes') translateNode(record.target);
        }));
        const options = { childList: true, subtree: true, attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label', 'alt'] };
        observer.observe(document.body, options);
        observer.observe(document.head, options);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
    else start();

    window.AppLanguage = { set: setLanguage, get: () => language, translate: translateText };
})();
