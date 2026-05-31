export type Locale = "en" | "mr";

const translations = {
  // ========= COMMON / NAVIGATION =========
  "nav.dashboard": { en: "Dashboard", mr: "डॅशबोर्ड" },
  "nav.reminders": { en: "Reminders", mr: "स्मरणपत्रे" },
  "nav.inputs": { en: "Inputs", mr: "माहिती पाठवा" },
  "nav.insights": { en: "Insights", mr: "हवामान माहिती" },
  "common.logout": { en: "Log Out", mr: "बाहेर पडा" },
  "common.language": { en: "मराठी", mr: "English" },
  "common.bioBrahma": { en: "Bio Brahma", mr: "बायो ब्रह्मा" },

  // ========= DASHBOARD =========
  "dashboard.welcome": { en: "Welcome", mr: "स्वागत" },
  "dashboard.farmer": { en: "Farmer", mr: "शेतकरी" },
  "dashboard.plotSwitcher.active": { en: "Plot", mr: "प्लॉट" },
  "dashboard.plotSwitcher.addPlot": { en: "Add Plot +", mr: "प्लॉट जोडा +" },
  "dashboard.plantationInfo": { en: "Plantation Info", mr: "लागवड माहिती" },
  "dashboard.notSet": { en: "Not set", mr: "सेट केलेले नाही" },
  "dashboard.cropHealth": { en: "Crop Health", mr: "पीक आरोग्य" },
  "dashboard.toHarvest": { en: "To Harvest", mr: "कापणीसाठी" },
  "dashboard.plotSize": { en: "Plot Size", mr: "प्लॉट आकार" },
  "dashboard.paid": { en: "PAID", mr: "भरलेले" },
  "dashboard.target": { en: "Target: 100+ MT/Acre", mr: "लक्ष्य: १००+ मे.टन/एकर" },
  "dashboard.rsHeld": { en: "Rs 100 held", mr: "₹१०० होल्ड" },
  "dashboard.weather": { en: "Weather", mr: "हवामान" },
  "dashboard.syncing": { en: "Syncing...", mr: "सिंक होत आहे..." },
  "dashboard.connectWeather": { en: "Connect to see live weather", mr: "लाइव्ह हवामान पाहण्यासाठी कनेक्ट करा" },
  "dashboard.rainDelay": { en: "Rain expected in {hours} hours. Delay irrigation!", mr: "{hours} तासांत पावसाची शक्यता. सिंचन उशीर करा!" },
  "dashboard.nextReminder": { en: "Next Reminder", mr: "पुढील स्मरणपत्र" },
  "dashboard.noPending": { en: "No pending reminders.", mr: "कोणतेही प्रलंबित स्मरणपत्र नाही." },
  "dashboard.viewAllReminders": { en: "View All Reminders", mr: "सर्व स्मरणपत्रे पहा" },
  "dashboard.addFirstPlot": { en: "Add your first plot to start", mr: "सुरू करण्यासाठी तुमचा पहिला प्लॉट जोडा" },
  "dashboard.ready": { en: "Ready", mr: "तयार" },
  "dashboard.noPlots": { en: "No plots found.", mr: "प्लॉट सापडले नाहीत." },
  "dashboard.location": { en: "Location", mr: "स्थान" },

  // ========= PUSH NOTIFICATIONS =========
  "push.active": { en: "Notifications Active", mr: "सूचना सक्रिय" },
  "push.enable": { en: "Enable Notifications", mr: "सूचना सुरू करा" },
  "push.activeDesc": { en: "You will receive reminders 1 day before, 2 hours before, and on time.", mr: "तुम्हाला १ दिवस आधी, २ तास आधी आणि वेळेवर स्मरणपत्र मिळेल." },
  "push.enableDesc": { en: "Get native alerts for important tasks.", mr: "महत्त्वाच्या कामांसाठी अलर्ट मिळवा." },
  "push.blocked": { en: "Blocked", mr: "ब्लॉक" },
  "push.enableBtn": { en: "Enable", mr: "सुरू करा" },

  // ========= REMINDERS =========
  "reminders.title": { en: "Reminders", mr: "स्मरणपत्रे" },
  "reminders.allPlots": { en: "All Plots", mr: "सर्व प्लॉट" },
  "reminders.pendingTasks": { en: "Pending Tasks", mr: "प्रलंबित कामे" },
  "reminders.completed": { en: "Completed", mr: "पूर्ण झालेले" },
  "reminders.markDone": { en: "Mark Done", mr: "पूर्ण करा" },
  "reminders.today": { en: "Today", mr: "आज" },
  "reminders.tomorrow": { en: "Tomorrow", mr: "उद्या" },
  "reminders.inDays": { en: "In {days} days", mr: "{days} दिवसांत" },
  "reminders.noReminders": { en: "No reminders found for this filter.", mr: "या फिल्टरसाठी स्मरणपत्रे सापडली नाहीत." },
  "reminders.appWhatsapp": { en: "(App + WhatsApp)", mr: "(अ‍ॅप + व्हॉट्सअ‍ॅप)" },
  "reminders.unknownPlot": { en: "Unknown Plot", mr: "अज्ञात प्लॉट" },
  "reminders.setupPlotFirst": { en: "Please setup a plot first.", mr: "कृपया प्रथम प्लॉट सेट करा." },

  // ========= SETUP =========
  "setup.title": { en: "Plot Setup — Your Farm", mr: "प्लॉट सेटअप — तुमचे शेत" },
  "setup.plotActive": { en: "Plot 1 (Active)", mr: "प्लॉट १ (सक्रिय)" },
  "setup.addPlot": { en: "Add Plot", mr: "प्लॉट जोडा" },
  "setup.gpsTitle": { en: "📍 Precise Plot Location (For Weather Alerts)", mr: "📍 अचूक प्लॉट स्थान (हवामान अलर्टसाठी)" },
  "setup.captureGps": { en: "Capture Location from GPS", mr: "GPS वरून स्थान मिळवा" },
  "setup.locationCaptured": { en: "Location Captured ✓", mr: "स्थान मिळाले ✓" },
  "setup.plantingDate": { en: "Date of Planting", mr: "लागवडीची तारीख" },
  "setup.plotAcres": { en: "Plot Acres", mr: "प्लॉट एकर" },
  "setup.cropType": { en: "Select Crop Type", mr: "पीक प्रकार निवडा" },
  "setup.planting": { en: "PLANTING", mr: "लागवड" },
  "setup.ratoon": { en: "RATOON", mr: "खोडवा" },
  "setup.locationPincode": { en: "Location (Enter Pincode)", mr: "स्थान (पिनकोड टाका)" },
  "setup.enterPincode": { en: "Enter 6-digit Pincode", mr: "६ अंकी पिनकोड टाका" },
  "setup.village": { en: "Village", mr: "गाव" },
  "setup.taluka": { en: "Taluka", mr: "तालुका" },
  "setup.district": { en: "District", mr: "जिल्हा" },
  "setup.sugarMill": { en: "Affiliated Sugar Mill", mr: "संलग्न साखर कारखाना" },
  "setup.millName": { en: "Mill name", mr: "कारखान्याचे नाव" },
  "setup.yieldTarget": { en: "Yield Target (Mts/Acre)", mr: "उत्पादन लक्ष्य (मे.टन/एकर)" },
  "setup.saving": { en: "SAVING...", mr: "जतन होत आहे..." },
  "setup.completeRegistration": { en: "Complete Registration →", mr: "नोंदणी पूर्ण करा →" },
  "setup.privacyNote": { en: "All information is kept private and secure.", mr: "सर्व माहिती खाजगी आणि सुरक्षित ठेवली जाते." },
  "setup.locationError": { en: "Could not get location. Please allow location access or enter manually.", mr: "स्थान मिळवता आले नाही. कृपया स्थान प्रवेश द्या किंवा स्वतः टाका." },
  "setup.geoNotSupported": { en: "Geolocation is not supported by your browser.", mr: "तुमचा ब्राउझर स्थान सेवा समर्थन करत नाही." },
  "setup.lat": { en: "Lat", mr: "अक्षांश" },
  "setup.long": { en: "Long", mr: "रेखांश" },

  // ========= INSIGHTS =========
  "insights.title": { en: "Farm Insights", mr: "शेत माहिती" },
  "insights.fetchingWeather": { en: "Fetching Weather...", mr: "हवामान आणत आहे..." },
  "insights.currentWeather": { en: "Current Weather", mr: "सध्याचे हवामान" },
  "insights.rainfallAlert": { en: "Rainfall Alert", mr: "पावसाचा इशारा" },
  "insights.rainExpected": { en: "Rain expected in {hours} hours!", mr: "{hours} तासांत पावसाची शक्यता!" },
  "insights.noRain": { en: "No heavy rain expected in next 24 hours.", mr: "पुढील २४ तासांत जोरदार पावसाची शक्यता नाही." },
  "insights.humidity": { en: "Humidity", mr: "आर्द्रता" },
  "insights.wind": { en: "Wind", mr: "वारा" },
  "insights.feels": { en: "Feels", mr: "जाणवते" },
  "insights.forecast": { en: "5-Day Live Forecast", mr: "५ दिवसांचे हवामान" },
  "insights.smartWarning": { en: "Smart Agri Warning", mr: "स्मार्ट कृषी इशारा" },
  "insights.stableWeather": { en: "Weather conditions are stable. Follow your standard irrigation and maintenance schedule.", mr: "हवामान स्थिर आहे. नियमित सिंचन आणि देखभाल सुरू ठेवा." },
  "insights.rainDelayFert": { en: "Rainfall expected in {hours} hours. Delay any fertilizer application or pesticide spraying to avoid wash-off.", mr: "{hours} तासांत पावसाची शक्यता. खत किंवा कीटकनाशक फवारणी उशीर करा." },
  "insights.extremeHeat": { en: "Extreme Heat Alert. Sugarcane may face heat stress. Increase irrigation frequency and avoid midday field work.", mr: "अत्यंत उष्णतेचा इशारा. ऊसाला उष्णतेचा ताण येऊ शकतो. सिंचन वाढवा आणि दुपारचे काम टाळा." },
  "insights.highWind": { en: "High Winds detected. Do not spray liquid fertilizers or pesticides as they will drift away from the crop.", mr: "जोरदार वारे. द्रव खते किंवा कीटकनाशके फवारू नका, कारण ते पिकापासून दूर जातील." },
  "insights.highHumidity": { en: "High Humidity detected. Risk of Red Rot and Fungal infection is high. Inspect lower leaves and drainage today.", mr: "उच्च आर्द्रता. लाल कुज आणि बुरशीजन्य संसर्गाचा धोका आहे. आज खालच्या पानांची आणि निचऱ्याची तपासणी करा." },
  "insights.lowHumidity": { en: "Very Dry air detected. Transpiration rate is high. Check soil moisture and ensure regular irrigation cycle.", mr: "अत्यंत कोरडी हवा. बाष्पोत्सर्जन दर जास्त आहे. मातीतील ओलावा तपासा आणि नियमित सिंचन करा." },
  "insights.loadingLocation": { en: "Loading location data...", mr: "स्थान माहिती लोड होत आहे..." },

  // ========= INPUTS / CHAT =========
  "inputs.advisorName": { en: "Bio Brahma Advisor", mr: "बायो ब्रह्मा सल्लागार" },
  "inputs.supportActive": { en: "Support Active", mr: "सहाय्य सक्रिय" },

  // ========= CHAT WINDOW =========
  "chat.attach": { en: "Attach", mr: "जोडा" },
  "chat.photo": { en: "photo", mr: "फोटो" },
  "chat.video": { en: "video", mr: "व्हिडिओ" },
  "chat.camera": { en: "Camera", mr: "कॅमेरा" },
  "chat.gallery": { en: "Gallery", mr: "गॅलरी" },
  "chat.reviewUpdate": { en: "Review Update", mr: "अपडेट पुनरावलोकन" },
  "chat.voiceNoteReady": { en: "Voice Note Ready", mr: "व्हॉइस नोट तयार" },
  "chat.discard": { en: "Discard", mr: "रद्द करा" },
  "chat.confirmSend": { en: "Confirm & Send", mr: "पुष्टी करा आणि पाठवा" },
  "chat.tapToReview": { en: "Tap to Review", mr: "पुनरावलोकनासाठी टॅप करा" },
  "chat.typeMessage": { en: "Type a message...", mr: "संदेश टाइप करा..." },
  "chat.you": { en: "You", mr: "तुम्ही" },
  "chat.user": { en: "User", mr: "वापरकर्ता" },
  "chat.failedToSend": { en: "Failed to send message.", mr: "संदेश पाठवता आला नाही." },
  "chat.allowMic": { en: "Please allow microphone access.", mr: "कृपया मायक्रोफोन प्रवेश द्या." },
  "chat.videoTooLarge": { en: "Video too large (>30MB)", mr: "व्हिडिओ खूप मोठा (>३०MB)" },

  // ========= LOGIN PAGE =========
  "login.title": { en: "Bio Brahma — Login", mr: "बायो ब्रह्मा — लॉगिन" },
  "login.loginWithPhone": { en: "Login with Phone", mr: "फोनने लॉगिन करा" },
  "login.free": { en: "FREE", mr: "मोफत" },
  "login.exploreFree": { en: "Explore freely", mr: "मुक्तपणे शोधा" },
  "login.phoneLabel": { en: "Phone Number (Demo Bypass)", mr: "फोन नंबर (डेमो बायपास)" },
  "login.phonePlaceholder": { en: "+919876543210", mr: "+९१९८७६५४३२१०" },
  "login.loginBtn": { en: "Login", mr: "लॉगिन" },
  "login.loggingIn": { en: "Logging in...", mr: "लॉगिन होत आहे..." },
  "login.firstTime": { en: "First time using the app?", mr: "अ‍ॅप प्रथमच वापरत आहात?" },
  "login.createAccount": { en: "Create Account", mr: "खाते तयार करा" },
  "login.enterPhone": { en: "Please enter a phone number", mr: "कृपया फोन नंबर टाका" },

  // ========= SIGNUP PAGE =========
  "signup.title": { en: "Smart Sugarcane — Register", mr: "स्मार्ट ऊस — नोंदणी" },
  "signup.step1": { en: "Step 1 of 2: Your Identity", mr: "पायरी १ पैकी २: तुमची ओळख" },
  "signup.free": { en: "FREE", mr: "मोफत" },
  "signup.exploreFree": { en: "Explore freely", mr: "मुक्तपणे शोधा" },
  "signup.fullName": { en: "Full Name", mr: "पूर्ण नाव" },
  "signup.namePlaceholder": { en: "e.g. Tanmay Zade", mr: "उदा. तन्मय झाडे" },
  "signup.phoneLabel": { en: "Phone Number (Demo Bypass)", mr: "फोन नंबर (डेमो बायपास)" },
  "signup.phonePlaceholder": { en: "+919876543210", mr: "+९१९८७६५४३२१०" },
  "signup.privacyAgree": { en: "I agree to the", mr: "मी सहमत आहे" },
  "signup.privacyPolicy": { en: "Privacy Policy", mr: "गोपनीयता धोरण" },
  "signup.privacyConsent": { en: "and consent to the processing of my agricultural data.", mr: "आणि माझ्या शेती माहितीवर प्रक्रिया करण्यास सहमती देतो." },
  "signup.registering": { en: "Registering...", mr: "नोंदणी होत आहे..." },
  "signup.continue": { en: "Continue to Setup →", mr: "सेटअपकडे पुढे जा →" },
  "signup.freeNote": { en: "Free: Reminders, weather alerts & advisor — no fee.", mr: "मोफत: स्मरणपत्रे, हवामान अलर्ट आणि सल्लागार — शुल्क नाही." },
  "signup.enterPhone": { en: "Please enter a phone number.", mr: "कृपया फोन नंबर टाका." },

  // ========= WEATHER CONDITIONS =========
  "weather.Clear": { en: "Clear", mr: "निरभ्र" },
  "weather.Clouds": { en: "Clouds", mr: "ढगाळ" },
  "weather.Rain": { en: "Rain", mr: "पाऊस" },
  "weather.Drizzle": { en: "Drizzle", mr: "रिमझिम" },
  "weather.Thunderstorm": { en: "Thunderstorm", mr: "वादळ" },
  "weather.Snow": { en: "Snow", mr: "बर्फ" },
  "weather.Mist": { en: "Mist", mr: "धुके" },
  "weather.Fog": { en: "Fog", mr: "धुके" },
  "weather.Haze": { en: "Haze", mr: "धुके" },
} as const;
export type TranslationKey = keyof typeof translations;

export function t(key: TranslationKey, locale: Locale, params?: Record<string, string | number>): string {
  const entry = translations[key];
  let text: string = entry?.[locale] ?? entry?.["en"] ?? key;
  
  if (params) {
    Object.entries(params).forEach(([paramKey, value]) => {
      text = text.replace(`{${paramKey}}`, String(value));
    });
  }
  
  return text;
}

export default translations;
