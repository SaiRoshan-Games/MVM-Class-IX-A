const heroCosmicEarth = '/assets/images/hero_cosmic_earth_1794577118397.jpg';
const homeShowcaseFutureHealth = '/assets/images/home_showcase_future_health_1794774399023.jpg';

// Unique topic-correlated scientific model artwork for ALL 16 Class 9-A teams
const team01SmartClinic = '/assets/images/team_01_smart_clinic_1794938075713.jpg';
const team02YogaLife = '/assets/images/team_02_yoga_life_1794938076095.jpg';
const team03VitaminCLab = '/assets/images/team_03_vitamin_c_lab_1794938076515.jpg';
const team04HealthyCity = '/assets/images/team_04_healthy_city_1794938076957.jpg';
const team05AerobicsCardio = '/assets/images/team_05_aerobics_cardio_1794938077875.jpg';
const team06HydrationSentry = '/assets/images/team_06_hydration_sentry_1794938078613.jpg';
const team07PersonalHygiene = '/assets/images/team_07_personal_hygiene_1794938079447.jpg';
const team08BlinkwiseVision = '/assets/images/team_08_blinkwise_vision_1794938080044.jpg';
const team09SmartCane = '/assets/images/team_09_smart_cane_1794938106887.jpg';
const team10SkinOutfit = '/assets/images/team_10_skin_outfit_1794938107974.jpg';
const team11GutFoods = '/assets/images/team_11_gut_foods_1794938108485.jpg';
const team12CleanAirPurifier = '/assets/images/team_12_clean_air_purifier_1794938109138.jpg';
const team13RainSafe = '/assets/images/team_13_rain_safe_1794938110087.jpg';
const team14HealthBalance = '/assets/images/team_14_health_balance_1794938110542.jpg';
const team15NeonatalPad = '/assets/images/team_15_neonatal_pad_1794938110776.jpg';
const team16WellnessTrilogy = '/assets/images/team_16_wellness_trilogy_1794938111361.jpg';

const sarveshVPortrait = '/assets/images/sarvesh_v_portrait_1794938111617.jpg';

export const EXHIBITION_HERO_IMAGE = homeShowcaseFutureHealth;
export const EXHIBITION_COSMIC_EARTH = heroCosmicEarth;

export const EXHIBITION_ARTWORK_LIBRARY = [
  { id: 'future-health', label: 'Holographic Future Health', url: homeShowcaseFutureHealth },
  { id: 'cosmic-earth', label: 'Cosmic Earth Horizon', url: heroCosmicEarth },
  { id: 'smart-clinic', label: '01 · Smart Clinic Model', url: team01SmartClinic },
  { id: 'yoga-life', label: '02 · Yoga Spine Model', url: team02YogaLife },
  { id: 'vitamin-c', label: '03 · Vitamin C Titration', url: team03VitaminCLab },
  { id: 'healthy-city', label: '04 · Healthy City 3D Model', url: team04HealthyCity },
  { id: 'aerobics', label: '05 · Aerobics Cardio Model', url: team05AerobicsCardio },
  { id: 'hydration', label: '06 · Proper Hydration Model', url: team06HydrationSentry },
  { id: 'hygiene', label: '07 · Personal Hygiene UV', url: team07PersonalHygiene },
  { id: 'blinkwise', label: '08 · Blinkwise AI Eye', url: team08BlinkwiseVision },
  { id: 'smart-cane', label: '09 · Autonomous Cane', url: team09SmartCane },
  { id: 'skin-outfit', label: '10 · Skin Friendly Textile', url: team10SkinOutfit },
  { id: 'gut-foods', label: '11 · Gut Friendly Foods', url: team11GutFoods },
  { id: 'clean-air', label: '12 · Algal Air Purifier', url: team12CleanAirPurifier },
  { id: 'rain-safe', label: '13 · Rain Safe Kit', url: team13RainSafe },
  { id: 'health-balance', label: '14 · Circadian Balance', url: team14HealthBalance },
  { id: 'neonatal', label: '15 · Neonatal Care Pad', url: team15NeonatalPad },
  { id: 'trilogy', label: '16 · Wellness Trilogy', url: team16WellnessTrilogy },
];

export interface StudentMember {
  name: string;
  photoUrl: string;
  role?: string;
}

export interface ProjectTeam {
  id: string;
  number: number;
  name: string; // Preserved students' primary project/team name
  code: string; // 4-letter uppercase code
  title: string; // UN SDG 3 aligned exhibition title
  subdomainId: string;
  subdomainName: string;
  problem: string;
  solution: string;
  features: string[];
  applications: string;
  members: StudentMember[];
  imageUrl?: string;
  bannerHasBakedTitle?: boolean;
  ratingCount: number;
  ratingAverage: number;
  demoBadge?: string;
  demoHtmlUrl?: string;
  demoHtmlName?: string;
  demoAndroidZipUrl?: string;
  demoApkUrl?: string;
  demoApkName?: string;
  pptHeadline?: string;
  pptBullets?: string[];
  makingMediaUrl?: string;
  makingMediaType?: 'video' | 'photo' | '';
  makingSourceKind?: 'video' | 'photo' | '';
  makingDurationSec?: number;
  makingCaption?: string;
  isDisplayOnly?: boolean;
  updatedAt?: string;
}

export interface SDGHistoryMilestone {
  year: string;
  title: string;
  figure: string;
  summary: string;
}

export const SDG_HISTORY_TIMELINE: SDGHistoryMilestone[] = [
  {
    year: "1987",
    title: "Origin of Sustainable Development",
    figure: "Dr. Gro Harlem Brundtland (UN World Commission)",
    summary: "Published 'Our Common Future' (The Brundtland Report), first defining sustainable development as meeting present needs without compromising future generations."
  },
  {
    year: "1992",
    title: "Rio Earth Summit · Agenda 21",
    figure: "178 United Nations Member Countries in Rio de Janeiro",
    summary: "Established the first global partnership blueprint linking human health, clean ecosystems, and responsible development."
  },
  {
    year: "2000",
    title: "Millennium Development Goals (MDGs)",
    figure: "UN Secretary-General Kofi Annan",
    summary: "Launched 8 targeted 15-year goals focused on poverty, maternal health, child survival, and infectious diseases (2000–2015)."
  },
  {
    year: "2012",
    title: "Architecting the 17 SDGs at Rio+20",
    figure: "Paula Caballero (Colombia) & Open Working Group",
    summary: "Paula Caballero formally proposed replacing the MDGs with universal Sustainable Development Goals covering health, environment, and society for every nation."
  },
  {
    year: "2015",
    title: "Agenda 2030 & The 17 Global Goals",
    figure: "193 UN Nations & Secretary-General Ban Ki-moon",
    summary: "Adopted on 25 September 2015 in New York — 17 interconnected goals with 169 targets anchored by SDG 3: Good Health and Well-being."
  }
];

export interface SDG3Subdomain {
  id: string;
  name: string;
  tagline: string;
  description: string;
  color: string;
  iconName: string;
  targetRef: string;
}

export interface UNGoal {
  number: number;
  title: string;
  shortTitle: string;
  color: string;
  description: string;
  targetSummary: string;
}

// Complete Class 9-A Roster (Total 28 Students, including Sarvesh V.)
export const ALL_STUDENT_CATALOG: StudentMember[] = [
  { name: "Anshita S.", photoUrl: "/assets/aistudio/ANSHITA_S_aab05efe.jpg", role: "Class 9-A Researcher" },
  { name: "Ashwin Balajie V.", photoUrl: "/assets/aistudio/ASHWIN_BALAJIE_.V_14653aef.jpg", role: "Hydration Sensor & Smart Logic" },
  { name: "Badhrinarayanan V. B.", photoUrl: "/assets/aistudio/BADHRINARAYANAN.V.B_53d3c26c.jpg", role: "Kidney Health & Water Balance" },
  { name: "Hamshithaa G.", photoUrl: "/assets/aistudio/HAMSHITHAA.G_46e361a8.jpg", role: "Natural Mosquito Control" },
  { name: "Hansika S.", photoUrl: "/assets/aistudio/HANSIKA.S_d8269cda.jpg", role: "Wellness & Environmental Research" },
  { name: "Hema Sree V.", photoUrl: "/assets/aistudio/HEMA_SREE.V_43e2832d.jpg", role: "Vitamin C Color Lab Testing" },
  { name: "Jayarubini R.", photoUrl: "/assets/aistudio/JAYARUBINI.R_6e3c63ba.jpg", role: "Oxygen & Stamina Tracking" },
  { name: "Karishma D.", photoUrl: "/assets/aistudio/KARISHMA.D_46361134.jpg", role: "Smart Checkup Screen Design" },
  { name: "Keshav Krishna J.", photoUrl: "/assets/aistudio/KESHAV_KRISHNA._J_1e7bd4dc.jpg", role: "Healthy Fermentation & Probiotics" },
  { name: "Keziah Rubavathi J.", photoUrl: "/assets/aistudio/KEZIAH_RUBAVATHI_.J_e20f2421.jpg", role: "Newborn Warming Pad & Sensor" },
  { name: "Kogul G.", photoUrl: "/assets/aistudio/KOGUL_G_a3f21999.jpg", role: "Hardware Comfort & User Testing" },
  { name: "Krishiv S. T.", photoUrl: "/assets/aistudio/KRISHIV._S.T_d9cf0909.jpg", role: "3-Pillar Wellness Model Design" },
  { name: "Krithik K.", photoUrl: "/assets/aistudio/KRITHIK_.K_efad0545.jpg", role: "Healthy Food & Nutrition Guide" },
  { name: "Lakshita S.", photoUrl: "/assets/aistudio/LAKSHITA.S_aa3727d2.jpg", role: "Living Green Algae Air Filter" },
  { name: "Lekshmita V.", photoUrl: "/assets/aistudio/LEKSHMITA.V_13ef9623.jpg", role: "Spine Posture & Yoga Alignment" },
  { name: "M. Daniel", photoUrl: "/assets/aistudio/M.DANIEL_1174776f.jpg", role: "Germ Testing & UV Light Box" },
  { name: "Monashree S.", photoUrl: "/assets/aistudio/MONASHREE.S_f3308494.jpg", role: "Fruit Samples & Data Charts" },
  { name: "Rakshitha V.", photoUrl: "/assets/aistudio/RAKSHITHA_.V_468ae8db.jpg", role: "Air Quality Sensor & Display" },
  { name: "S. Kirushika", photoUrl: "/assets/aistudio/S.KIRUSHIKA_6cc1134f.jpg", role: "Team Lead & Health Sensors" },
  { name: "Sabarinathan V.", photoUrl: "/assets/aistudio/SABARINATHAN.V_be0ccf74.jpg", role: "Daily Body Clock & Meal Habits" },
  { name: "Sai Roshan.P", photoUrl: "/assets/aistudio/SaiRoshanMVM_220b6317.jpg", role: "AI Vision App & Website Creator" },
  { name: "Santhosh Thirukkumaran", photoUrl: "/assets/aistudio/SANTHOSH_THIRUKKUMARAN_03c14613.jpg", role: "Smart Stick Circuit & Vibration" },
  { name: "Sarvesh V.", photoUrl: sarveshVPortrait, role: "Health Habit Data & Modeling" },
  { name: "Srihari T. P.", photoUrl: "/assets/aistudio/SRIHARI_.T.P_85b05cbe.jpg", role: "Natural Herbal Fabric Dyeing" },
  { name: "Syed Fakhrudeen", photoUrl: "/assets/aistudio/SYED_FAKHRUDEEN_77be7c67.jpg", role: "Green City & Rainwater Design" },
  { name: "Tharshini S.", photoUrl: "/assets/aistudio/THARSHINI.S_d6f6daef.jpg", role: "Fitness Rhythm Choreography" },
  { name: "Wilson Samuel S.", photoUrl: "/assets/aistudio/WILSON_SAMUEL._S_aced53e9.jpg", role: "Breathable Cotton Weave Testing" },
  { name: "Yogith Roshan", photoUrl: "/assets/aistudio/YOGITH_ROSHAN_e919cd10.jpg", role: "Handwash Timer & Hygiene Kit" }
];

export const SDG3_SUBDOMAINS: SDG3Subdomain[] = [
  {
    id: "maternal-child",
    name: "Maternal & Child Health",
    tagline: "Healthy start, brighter future",
    description: "Keeping mothers and newborn babies safe and warm during birth and early childhood.",
    color: "#ec4899",
    iconName: "Baby",
    targetRef: "Target 3.1 & 3.2"
  },
  {
    id: "communicable-diseases",
    name: "Communicable & Infectious Diseases",
    tagline: "Prevent, control, and treat",
    description: "Stopping flu, dengue, and waterborne germs early through smart handwashing, clean water, and natural protection.",
    color: "#06b6d4",
    iconName: "ShieldAlert",
    targetRef: "Target 3.3"
  },
  {
    id: "non-communicable-diseases",
    name: "Non-Communicable Diseases & Lifestyle",
    tagline: "Healthy heart, sleep & daily habits",
    description: "Building active hearts, proper water intake, and healthy sleep-and-meal routines to prevent diabetes and fatigue.",
    color: "#8b5cf6",
    iconName: "Activity",
    targetRef: "Target 3.4"
  },
  {
    id: "mental-health",
    name: "Mental Health & Neuro-Wellbeing",
    tagline: "Calm minds, healthy eyes & stress care",
    description: "Easing student exam stress, reducing digital eye strain, and supporting happy, balanced daily mindsets.",
    color: "#10b981",
    iconName: "Brain",
    targetRef: "Target 3.4"
  },
  {
    id: "road-safety-mobility",
    name: "Road Safety & Assistive Mobility",
    tagline: "Safe walking & obstacle alerts",
    description: "Helping visually impaired and elderly neighbors walk safely outdoors with early obstacle and puddle warning tech.",
    color: "#f59e0b",
    iconName: "Navigation",
    targetRef: "Target 3.6"
  },
  {
    id: "substance-prevention",
    name: "Substance Abuse Prevention",
    tagline: "Healthy youth choices & awareness",
    description: "Helping young people stay safe from harmful habits through awareness, early support, and positive communities.",
    color: "#ef4444",
    iconName: "AlertTriangle",
    targetRef: "Target 3.5"
  },
  {
    id: "universal-health-coverage",
    name: "Universal Health Coverage",
    tagline: "Fast, affordable care for everyone",
    description: "Compact health checkup booths that measure vitals quickly and affordably in schools and rural neighborhoods.",
    color: "#3b82f6",
    iconName: "Stethoscope",
    targetRef: "Target 3.8"
  },
  {
    id: "essential-medicines-nutrition",
    name: "Medicines, Vaccines & Nutrition",
    tagline: "Fresh vitamins & everyday gut health",
    description: "Testing natural Vitamin C in fruits and using traditional probiotic foods to boost family immunity every day.",
    color: "#14b8a6",
    iconName: "Pill",
    targetRef: "Target 3.b & 3.4"
  },
  {
    id: "environmental-occupational",
    name: "Environmental & Clean Air Health",
    tagline: "Clean air, cool streets & gentle fabrics",
    description: "Green neighborhoods, living indoor air purifiers, and herbal-dyed cotton clothes that keep air and skin healthy.",
    color: "#84cc16",
    iconName: "Leaf",
    targetRef: "Target 3.9"
  }
];

export const UN_17_SDGS: UNGoal[] = [
  { number: 1, title: "No Poverty", shortTitle: "NO POVERTY", color: "#E5243B", description: "End poverty in all its forms everywhere.", targetSummary: "Eradicate extreme poverty and implement social protection systems for vulnerable populations by 2030." },
  { number: 2, title: "Zero Hunger", shortTitle: "ZERO HUNGER", color: "#DDA63A", description: "End hunger, achieve food security and improved nutrition, and promote sustainable agriculture.", targetSummary: "Ensure year-round access to safe, nutritious food and eliminate all forms of malnutrition." },
  { number: 3, title: "Good Health and Well-being", shortTitle: "GOOD HEALTH AND WELL-BEING", color: "#4C9F38", description: "Ensure healthy lives and promote well-being for all at all ages.", targetSummary: "Reduce maternal & neonatal mortality, end epidemics, promote mental health, and achieve universal health coverage." },
  { number: 4, title: "Quality Education", shortTitle: "QUALITY EDUCATION", color: "#C5192D", description: "Ensure inclusive and equitable quality education and promote lifelong learning opportunities.", targetSummary: "Guarantee free, equitable primary and secondary schooling and expand technical and scientific literacy." },
  { number: 5, title: "Gender Equality", shortTitle: "GENDER EQUALITY", color: "#FF3A21", description: "Achieve gender equality and empower all women and girls.", targetSummary: "End discrimination everywhere and ensure equal participation in leadership, science, and public life." },
  { number: 6, title: "Clean Water and Sanitation", shortTitle: "CLEAN WATER AND SANITATION", color: "#26BDE2", description: "Ensure availability and sustainable management of water and sanitation for all.", targetSummary: "Achieve universal safe drinking water, improve water quality, and eliminate waterborne contamination." },
  { number: 7, title: "Affordable and Clean Energy", shortTitle: "AFFORDABLE AND CLEAN ENERGY", color: "#FCC30B", description: "Ensure access to affordable, reliable, sustainable and modern energy for all.", targetSummary: "Double the global rate of improvement in energy efficiency and expand renewable solar and wind infrastructure." },
  { number: 8, title: "Decent Work and Economic Growth", shortTitle: "DECENT WORK AND ECONOMIC GROWTH", color: "#A21942", description: "Promote sustained, inclusive and sustainable economic growth, full and productive employment.", targetSummary: "Support productive innovation, youth employment, and safe working environments across industries." },
  { number: 9, title: "Industry, Innovation and Infrastructure", shortTitle: "INDUSTRY, INNOVATION AND INFRASTRUCTURE", color: "#FD6925", description: "Build resilient infrastructure, promote inclusive industrialization and foster innovation.", targetSummary: "Upgrade scientific research capabilities and build resilient technological solutions accessible to all." },
  { number: 10, title: "Reduced Inequalities", shortTitle: "REDUCED INEQUALITIES", color: "#DD1367", description: "Reduce inequality within and among countries.", targetSummary: "Empower and promote social, economic, and health inclusion of all regardless of age, ability, or background." },
  { number: 11, title: "Sustainable Cities and Communities", shortTitle: "SUSTAINABLE CITIES AND COMMUNITIES", color: "#FD9D24", description: "Make cities and human settlements inclusive, safe, resilient and sustainable.", targetSummary: "Provide green public spaces, resilient drainage, clean urban air, and safe accessible transit." },
  { number: 12, title: "Responsible Consumption and Production", shortTitle: "RESPONSIBLE CONSUMPTION AND PRODUCTION", color: "#BF8B2E", description: "Ensure sustainable consumption and production patterns.", targetSummary: "Halve food waste, reduce chemical releases into air and water, and adopt biodegradable circular materials." },
  { number: 13, title: "Climate Action", shortTitle: "CLIMATE ACTION", color: "#3F7E44", description: "Take urgent action to combat climate change and its impacts.", targetSummary: "Strengthen resilience to climate-related hazards, heatwaves, and extreme coastal monsoon events." },
  { number: 14, title: "Life Below Water", shortTitle: "LIFE BELOW WATER", color: "#0A97D9", description: "Conserve and sustainably use the oceans, seas and marine resources.", targetSummary: "Prevent marine pollution, microplastic runoff, and protect coastal ecosystems like Pondicherry shores." },
  { number: 15, title: "Life on Land", shortTitle: "LIFE ON LAND", color: "#56C02B", description: "Protect, restore and promote sustainable use of terrestrial ecosystems.", targetSummary: "Halt biodiversity loss, restore green forest cover, and protect medicinal plant ecosystems." },
  { number: 16, title: "Peace, Justice and Strong Institutions", shortTitle: "PEACE, JUSTICE AND STRONG INSTITUTIONS", color: "#00689D", description: "Promote peaceful and inclusive societies for sustainable development.", targetSummary: "Ensure responsive, inclusive, transparent, and accountable institutions at every community level." },
  { number: 17, title: "Partnerships for the Goals", shortTitle: "PARTNERSHIPS FOR THE GOALS", color: "#19486A", description: "Strengthen the means of implementation and revitalize the global partnership for sustainable development.", targetSummary: "Mobilize science, technology, schools, and local communities to share knowledge and scale solutions." }
];

export const INITIAL_PROJECT_TEAMS: ProjectTeam[] = [
  {
    id: "team-1",
    number: 1,
    name: "Smart Clinic",
    code: "CLIN",
    title: "SDG 3.8 · Express Health Screening & Instant Triage Booth",
    subdomainId: "universal-health-coverage",
    subdomainName: "Universal Health Coverage",
    problem: "Families in rural towns wait hours for basic checkups or spend money traveling far just to check fever, pulse, and oxygen levels.",
    solution: "A compact, easy-to-use smart health booth that reads pulse, blood oxygen (SpO2), and body temperature in seconds, then prioritizes urgent care automatically.",
    features: [
      "Contactless temperature, pulse & oxygen readout in under 15 seconds",
      "Color-coded urgency sorting so critical cases get seen immediately",
      "Simple digital token & summary report for quick doctor review",
      "Rechargeable solar battery backup for villages and school infirmaries"
    ],
    applications: "Village primary health centers, school medical rooms, and bus or railway stations across Puducherry.",
    pptHeadline: "Bringing 15-Second Vitals Screening to Every Neighborhood",
    pptBullets: [
      "Measures pulse, oxygen & temperature at one low-cost desk",
      "Flags urgent fever or low-oxygen readings before lines form",
      "Runs on solar backup to support underserved rural clinics"
    ],
    makingCaption: "Sensor wiring & automated patient triage display",
    members: [
      { name: "S. Kirushika", photoUrl: "/assets/aistudio/S.KIRUSHIKA_6cc1134f.jpg", role: "Team Lead & Embedded Sensors" },
      { name: "Karishma D.", photoUrl: "/assets/aistudio/KARISHMA.D_46361134.jpg", role: "Triage Logic & Interface" }
    ],
    imageUrl: team01SmartClinic,
    ratingCount: 0,
    ratingAverage: 0,
    demoBadge: "IoT Hardware Prototype"
  },
  {
    id: "team-2",
    number: 2,
    name: "Yoga for Life",
    code: "YOGA",
    title: "SDG 3.4 · Correct Spine Posture & Calm Breathing Guide",
    subdomainId: "mental-health",
    subdomainName: "Mental Health & Neuro-Wellbeing",
    problem: "Long hours leaning over desks and mobile screens give students neck pain, rounded backs, and exam stress.",
    solution: "A visual yoga science model showing exact safe spine alignment angles in classic asanas paired with calm 4-7-8 breathing cycles.",
    features: [
      "Interactive spine model showing healthy vs. slouched posture angles",
      "Guided 4-7-8 calm breathing rhythm to lower exam nervousness",
      "Simple before-and-after stress & flexibility tracker",
      "10-minute morning wellness routine anyone can practice at home"
    ],
    applications: "Daily morning school assemblies, study-break desk stretches, and stress relief for students and families.",
    pptHeadline: "Science-Backed Posture & Calm Breathing for Stress-Free Minds",
    pptBullets: [
      "Corrects forward-neck & back slouching from screen study",
      "Slow breathing naturally lowers heart rate during exams",
      "Needs zero equipment — just 10 focused minutes each day"
    ],
    makingCaption: "Articulated yoga spine angles & breathing rhythm rig",
    members: [
      { name: "Lekshmita V.", photoUrl: "/assets/aistudio/LEKSHMITA.V_13ef9623.jpg", role: "Asana Anatomy & Ergonomics" },
      { name: "Hansika S.", photoUrl: "/assets/aistudio/HANSIKA.S_d8269cda.jpg", role: "Pranayama & Mindfulness Matrix" }
    ],
    imageUrl: team02YogaLife,
    ratingCount: 0,
    ratingAverage: 0,
    demoBadge: "Biomechanical Spine Model"
  },
  {
    id: "team-3",
    number: 3,
    name: "Vitamin C Titration",
    code: "VITC",
    title: "SDG 3.b · Testing Freshness & Immunity in Everyday Fruits",
    subdomainId: "essential-medicines-nutrition",
    subdomainName: "Medicines, Vaccines & Nutrition",
    problem: "Many households lose vital immunity-building Vitamin C during cooking, boiling, or warm storage without realizing it.",
    solution: "A hands-on chemistry test using harmless color-changing iodine drops to measure real Vitamin C levels across fresh Amla, Guava, lemon, and cooked juices.",
    features: [
      "Live blue-black color reaction measuring true Vitamin C content",
      "Side-by-side comparison: raw fruit vs. boiled vs. stored juice",
      "Budget guide showing how Indian Amla & Guava beat costly supplements",
      "Clear household tips to keep natural immunity nutrients intact"
    ],
    applications: "Healthy family meal planning, school mid-day nutrition choices, and boosting daily immunity.",
    pptHeadline: "Seeing Which Foods Truly Protect Daily Immunity",
    pptBullets: [
      "Lab drops reveal how fast heat destroys Vitamin C in food",
      "Fresh Amla and Guava pack higher immunity than packaged juice",
      "Simple kitchen habits preserve essential daily micronutrients"
    ],
    makingCaption: "Color-changing Vitamin C lab test across citrus & amla",
    members: [
      { name: "Hema Sree V.", photoUrl: "/assets/aistudio/HEMA_SREE.V_43e2832d.jpg", role: "Redox Titration & Chemistry" },
      { name: "Monashree S.", photoUrl: "/assets/aistudio/MONASHREE.S_f3308494.jpg", role: "Sample Prep & Analytics" }
    ],
    imageUrl: team03VitaminCLab,
    ratingCount: 0,
    ratingAverage: 0,
    demoBadge: "Chemical Lab Apparatus"
  },
  {
    id: "team-4",
    number: 4,
    name: "Healthy City",
    code: "CITY",
    title: "SDG 3.9 · Green Clean-Air Neighborhood & Rainwater Model",
    subdomainId: "environmental-occupational",
    subdomainName: "Environmental & Clean Air Health",
    problem: "Crowded city streets trap urban heat, accumulate traffic dust, and create stagnant puddles where disease-carrying mosquitoes breed.",
    solution: "A 3D town scale model featuring tree-lined green corridors, rainwater soaking gardens (bioswales), zero-stagnation drains, and safe shaded cycling lanes.",
    features: [
      "Sloped permeable roads that drink rainwater instead of flooding",
      "Dense green tree belts filtering vehicle exhaust near homes & schools",
      "Dedicated wet-waste composting hubs keeping streets odor-free",
      "Shaded walking & bicycle paths encouraging safe daily fitness"
    ],
    applications: "Puducherry Smart City street redesigns, eco-friendly housing layouts, and healthier school zones.",
    pptHeadline: "Designing Cities That Naturally Prevent Fever, Heat & Pollution",
    pptBullets: [
      "Rain gardens stop stagnant water where mosquitoes breed",
      "Green tree corridors cool streets & trap harmful dust",
      "Clean waste zones & bike lanes keep neighborhoods active"
    ],
    makingCaption: "3D eco-city layout with bioswales and green corridors",
    members: [
      { name: "Syed Fakhrudeen", photoUrl: "/assets/aistudio/SYED_FAKHRUDEEN_77be7c67.jpg", role: "Urban Planner & Environmental Design" }
    ],
    imageUrl: team04HealthyCity,
    ratingCount: 0,
    ratingAverage: 0,
    demoBadge: "3D Urban Scale Model"
  },
  {
    id: "team-5",
    number: 5,
    name: "Aerobics",
    code: "AERO",
    title: "SDG 3.4 · Fun Rhythmic Heart & Lung Fitness Model",
    subdomainId: "non-communicable-diseases",
    subdomainName: "Non-Communicable Diseases & Lifestyle",
    problem: "Sitting indoors all day weakens heart stamina, lowers lung capacity, and increases early obesity and diabetes risk in youth.",
    solution: "A music-synced aerobic step program paired with a working lung-and-heart model demonstrating how steady exercise strengthens oxygen flow.",
    features: [
      "Beat-timed movement routines tuned for safe youth heart zones",
      "Live resting vs. post-exercise pulse & breath recovery charts",
      "Working lung inflation model demonstrating deeper oxygen intake",
      "Fun 15-minute group routines needing zero gym machines"
    ],
    applications: "School PT classes, active study breaks at home, and lifelong heart disease prevention.",
    pptHeadline: "Turn 15 Minutes of Music & Movement Into a Stronger Heart",
    pptBullets: [
      "Builds heart pumping strength & expands healthy lung capacity",
      "Tracks real pulse recovery speed before and after routines",
      "Zero equipment needed — fun, energizing, and safe for all ages"
    ],
    makingCaption: "Rhythmic cardio step & lung oxygen demo model",
    members: [
      { name: "Tharshini S.", photoUrl: "/assets/aistudio/THARSHINI.S_d6f6daef.jpg", role: "Cardio Rhythm Choreography" },
      { name: "Jayarubini R.", photoUrl: "/assets/aistudio/JAYARUBINI.R_6e3c63ba.jpg", role: "VO2 & Metabolic Analytics" }
    ],
    imageUrl: team05AerobicsCardio,
    ratingCount: 0,
    ratingAverage: 0,
    demoBadge: "Pulmonary & Cardio Model"
  },
  {
    id: "team-6",
    number: 6,
    name: "Proper Hydration",
    code: "HYDR",
    title: "SDG 3.4 · Smart Water Intake & Kidney Health Tracker",
    subdomainId: "non-communicable-diseases",
    subdomainName: "Non-Communicable Diseases & Lifestyle",
    problem: "In Pondicherry’s warm coastal humidity, students lose water through sweat without noticing — causing headaches, tiredness, and kidney strain.",
    solution: "A smart water bottle reminder and heat-based hydration chart that calculates how much water and natural electrolytes your body needs each hour.",
    features: [
      "Personalized daily water target based on weather heat & activity",
      "Simple visual hydration scale showing when your body needs fluids",
      "Balanced home oral hydration guide (water, electrolytes, coconut water)",
      "Gentle smart-bottle reminder concept to drink small sips regularly"
    ],
    applications: "School water bells, sports ground heat-stroke prevention, and everyday kidney care.",
    pptHeadline: "Staying Hydrated Beats Fatigue and Protects Young Kidneys",
    pptBullets: [
      "Hot weather drains focus long before you even feel thirsty",
      "Adjusts water goals based on heat index and outdoor play",
      "Smart sip reminders keep energy sharp all school day"
    ],
    makingCaption: "Smart hydration bottle indicator & kidney filtration model",
    members: [
      { name: "Ashwin Balajie V.", photoUrl: "/assets/aistudio/ASHWIN_BALAJIE_.V_14653aef.jpg", role: "Hydration Sensor & Logic" },
      { name: "Badhrinarayanan V. B.", photoUrl: "/assets/aistudio/BADHRINARAYANAN.V.B_53d3c26c.jpg", role: "Renal Physiology & Fluid Study" }
    ],
    imageUrl: team06HydrationSentry,
    ratingCount: 0,
    ratingAverage: 0,
    demoBadge: "Smart Bottle & Renal Model"
  },
  {
    id: "team-7",
    number: 7,
    name: "Personal Hygiene",
    code: "HYGE",
    title: "SDG 3.3 · UV Germ Reveal Box & 20-Second Clean Hands Kit",
    subdomainId: "communicable-diseases",
    subdomainName: "Communicable & Infectious Diseases",
    problem: "Rushed handwashing leaves invisible germs around nails and thumbs, spreading stomach infections, seasonal flu, and tooth decay.",
    solution: "A UV glow inspection box that exposes missed germs after poor washing, teamed with a 20-second musical wash timer and natural neem oral rinse.",
    features: [
      "UV glow light showing exact hidden spots missed during quick washes",
      "Touch-free 20-second LED timer guiding all 6 clean-hand steps",
      "Real petri-dish display comparing unwashed vs. properly washed hands",
      "Natural neem & clove mouth rinse formula for healthy gums"
    ],
    applications: "School lunch areas, home washbasins, and seasonal flu & infection prevention.",
    pptHeadline: "Making Invisible Germs Visible to Stop Everyday Infections",
    pptBullets: [
      "UV light reveals invisible germs left behind by rushed washing",
      "Automatic 20-second timer guarantees complete palm & nail scrub",
      "Natural neem & clove rinse protects teeth without harsh chemicals"
    ],
    makingCaption: "UV germ inspection light box & 20-second wash timer",
    members: [
      { name: "M. Daniel", photoUrl: "/assets/aistudio/M.DANIEL_1174776f.jpg", role: "Microbial Culturing & UV Testing" },
      { name: "Yogith Roshan", photoUrl: "/assets/aistudio/YOGITH_ROSHAN_e919cd10.jpg", role: "Sanitizer Mechanism & Timer" }
    ],
    imageUrl: team07PersonalHygiene,
    ratingCount: 0,
    ratingAverage: 0,
    demoBadge: "UV Box & Culture Display"
  },
  {
    id: "team-8",
    number: 8,
    name: "Blinkwise",
    code: "BLNK",
    title: "SDG 3.4 · AI Digital Eye Strain & Smart Blink Guardian App",
    subdomainId: "mental-health",
    subdomainName: "Mental Health & Neuro-Wellbeing",
    problem: "People staring at laptops or phones blink 60% less often — leading to burning dry eyes, blurry vision, and screen headaches.",
    solution: "An AI-powered companion app (EyeShield) that tracks real-time blink rate via camera, gently nudges you to blink, and guides soothing 20-20-20 eye breaks.",
    features: [
      "Live eye-landmark tracking counts healthy blinks privately on-device",
      "Gentle glow reminder when eyes stay unblinking for too long",
      "Guided 20-20-20 timer: look 20 feet away every 20 minutes",
      "Includes instant web app + offline downloadable HTML & Android package"
    ],
    applications: "Student online homework desks, office computers, and family healthy screen habits.",
    pptHeadline: "Protecting Young Eyes From Digital Dry-Eye & Screen Fatigue",
    pptBullets: [
      "Monitors blink rate privately with zero video recorded or stored",
      "Reminds users to blink naturally and take 20-20-20 rest breaks",
      "Ready to launch live in browser or download as an offline app"
    ],
    makingCaption: "EyeShield AI vision blink detector & Android app build",
    members: [
      { name: "Sai Roshan.P", photoUrl: "/assets/aistudio/SaiRoshanMVM_220b6317.jpg", role: "Vision Algorithms & Platform Architect" },
      { name: "Kogul G.", photoUrl: "/assets/aistudio/KOGUL_G_a3f21999.jpg", role: "Hardware Ergonomics & Testing" }
    ],
    imageUrl: team08BlinkwiseVision,
    ratingCount: 0,
    ratingAverage: 0,
    demoBadge: "Live AI Vision App + Android Build",
    demoHtmlUrl: "/uploads/apps/EyeShield_Final_mwl38jnc.html",
    demoHtmlName: "EyeShield_Final.html",
    demoAndroidZipUrl: "/uploads/apps/EyeShield_Final_mwl38jnc_AndroidStudio.zip"
  },
  {
    id: "team-9",
    number: 9,
    name: "Autonomous Walking Stick",
    code: "WALK",
    title: "SDG 3.6 · Ultrasonic Vibration Smart Cane for Safe Travel",
    subdomainId: "road-safety-mobility",
    subdomainName: "Road Safety & Assistive Mobility",
    problem: "Ordinary white canes often miss hanging tree branches, sudden street steps, and slippery rainwater puddles — putting visually impaired walkers in danger.",
    solution: "A smart battery-powered walking stick with ultrasonic distance eyes, a water puddle sensor at the tip, and gentle handle vibrations that warn before impact.",
    features: [
      "Front & upward ultrasonic sensors catch obstacles before contact",
      "Handle vibrates faster as hurdles get closer — works silently in traffic",
      "Metal tip sensor buzzes if the ground has a hidden water puddle",
      "Night-time warning LED and quick SOS help button for emergencies"
    ],
    applications: "Safer independent neighborhood walks for visually impaired citizens and elderly residents.",
    pptHeadline: "Empowering Safe, Independent Steps With Ultrasonic Sensing",
    pptBullets: [
      "Senses both road hurdles and head-height hazards early",
      "Warns through handle vibration + puddle moisture detection",
      "Includes night safety LED and one-press SOS emergency buzzer"
    ],
    makingCaption: "Ultrasonic obstacle sensors & handle vibration wiring",
    members: [
      { name: "Santhosh Thirukkumaran", photoUrl: "/assets/aistudio/SANTHOSH_THIRUKKUMARAN_03c14613.jpg", role: "Embedded Circuitry & Haptics" }
    ],
    imageUrl: team09SmartCane,
    ratingCount: 0,
    ratingAverage: 0,
    demoBadge: "Ultrasonic Cane Prototype"
  },
  {
    id: "team-10",
    number: 10,
    name: "Skin Friendly Outfit",
    code: "SKIN",
    title: "SDG 3.9 · Breathable Herbal-Dyed Cotton Without Harsh Chemicals",
    subdomainId: "environmental-occupational",
    subdomainName: "Environmental & Clean Air Health",
    problem: "Cheap synthetic clothes and chemical textile dyes trap sweat in summer heat and release microplastics, triggering skin rashes and allergies.",
    solution: "Unbleached pure cotton dyed safely with Turmeric, Tulsi, and Aloe Vera extracts — cool, airy, germ-resisting cloth kind to sensitive skin.",
    features: [
      "Zero synthetic azo dyes — colored only with edible garden herbs",
      "Steam-test proves 40% better air flow and faster sweat cooling",
      "Natural herbal barrier resists common skin irritation bacteria",
      "No toxic microfibers washed into household water drains"
    ],
    applications: "Summer school uniforms, newborn baby wraps, hospital patient wear, and sensitive skin comfort.",
    pptHeadline: "Pure Cotton + Turmeric & Tulsi for Rash-Free Summer Comfort",
    pptBullets: [
      "Replaces irritating synthetic dyes with skin-soothing herbs",
      "Lets 40% more cooling breeze through in humid weather",
      "Protects sensitive newborn, student & patient skin naturally"
    ],
    makingCaption: "Herbal cotton dye bath & breathability test swatches",
    members: [
      { name: "Srihari T. P.", photoUrl: "/assets/aistudio/SRIHARI_.T.P_85b05cbe.jpg", role: "Herbal Formulation & Dyeing" },
      { name: "Wilson Samuel S.", photoUrl: "/assets/aistudio/WILSON_SAMUEL._S_aced53e9.jpg", role: "Fabric Weave & Permeability" }
    ],
    imageUrl: team10SkinOutfit,
    ratingCount: 0,
    ratingAverage: 0,
    demoBadge: "Herbal Textile Swatches"
  },
  {
    id: "team-11",
    number: 11,
    name: "Gut Friendly Foods",
    code: "GUTF",
    title: "SDG 3.4 · Traditional Probiotic Foods for Digestive Immunity",
    subdomainId: "essential-medicines-nutrition",
    subdomainName: "Medicines, Vaccines & Nutrition",
    problem: "Packaged snacks and sugary drinks starve helpful tummy bacteria, leading to sluggish digestion, low energy, and weak natural immunity.",
    solution: "A food science display showing how everyday South Indian staples like Pazhaya Sadam (fermented rice), buttermilk, and curd restore healthy gut flora naturally.",
    features: [
      "Compares healthy probiotic growth across 24-hour home fermentation",
      "Simple pH strip test showing how good bacteria block harmful germs",
      "Weekly budget-friendly gut-healthy tiffin chart for students",
      "Costs a fraction of commercial probiotic drinks while beating them"
    ],
    applications: "Daily family kitchens, wholesome school tiffin boxes, and natural digestive resilience.",
    pptHeadline: "Ancient Kitchen Science: Everyday Foods That Heal Your Gut",
    pptBullets: [
      "Pazhaya Sadam & buttermilk grow millions of friendly probiotics",
      "Healthy gut flora strengthens 70% of the body’s immune defense",
      "Easy, tasty home recipes replace sugary processed snacks"
    ],
    makingCaption: "Fermentation pH test & traditional probiotic display",
    members: [
      { name: "Keshav Krishna J.", photoUrl: "/assets/aistudio/KESHAV_KRISHNA._J_1e7bd4dc.jpg", role: "Fermentation Microbiology" },
      { name: "Krithik K.", photoUrl: "/assets/aistudio/KRITHIK_.K_efad0545.jpg", role: "Dietary Nutrient Profiles" }
    ],
    imageUrl: team11GutFoods,
    ratingCount: 0,
    ratingAverage: 0,
    demoBadge: "Probiotic Culture Display"
  },
  {
    id: "team-12",
    number: 12,
    name: "Smart Health & Clean Air Living",
    code: "AIRL",
    title: "SDG 3.9 · Living Algae Air Purifier & Classroom Oxygen Maker",
    subdomainId: "environmental-occupational",
    subdomainName: "Environmental & Clean Air Health",
    problem: "Closed bedrooms and classrooms quickly build up stale CO2, invisible PM2.5 dust, and fumes that cause drowsiness and trigger asthma.",
    solution: "A two-stage living air cleaner combining an active green microalgae water chamber (turning stale CO2 into fresh oxygen) with a coconut charcoal dust filter.",
    features: [
      "Digital air sensor reads indoor dust & CO2 freshness continuously",
      "Glowing green Chlorella algae chamber releases fresh oxygen",
      "Activated coconut-shell carbon traps smoke & chemical odors",
      "Ultra-quiet fan ideal for peaceful study rooms and bedrooms"
    ],
    applications: "School classrooms, asthma-safe bedrooms, and study libraries in urban areas.",
    pptHeadline: "Nature + Tech: Living Algae That Breathes Clean Oxygen Indoors",
    pptBullets: [
      "Living Chlorella algae turns stale indoor CO2 into fresh oxygen",
      "Coconut charcoal stage traps fine dust & paint/traffic fumes",
      "Quiet 12V operation keeps study spaces fresh without loud noise"
    ],
    makingCaption: "Living green algae chamber & air quality sensor assembly",
    members: [
      { name: "Rakshitha V.", photoUrl: "/assets/aistudio/RAKSHITHA_.V_468ae8db.jpg", role: "Air Quality Sensors & Display" },
      { name: "Lakshita S.", photoUrl: "/assets/aistudio/LAKSHITA.S_aa3727d2.jpg", role: "Microalgae Bioreactor Design" }
    ],
    imageUrl: team12CleanAirPurifier,
    ratingCount: 0,
    ratingAverage: 0,
    demoBadge: "Algal Bio-Purifier Model"
  },
  {
    id: "team-13",
    number: 13,
    name: "Rain Safe",
    code: "RAIN",
    title: "SDG 3.3 · Herbal Mosquito Shield & Monsoon Water Safety Kit",
    subdomainId: "communicable-diseases",
    subdomainName: "Communicable & Infectious Diseases",
    problem: "Pondicherry monsoons leave puddles where dengue and chikungunya mosquitoes multiply rapidly and mix rainwater into drinking supplies.",
    solution: "A dual-action rainy-season kit pairing biodegradable marigold-and-lemongrass puddle pellets that halt mosquito larvae with quick home water-safety strips.",
    features: [
      "Plant-based marigold & lemongrass pellets safe for pets and soil",
      "Halts mosquito larvae growth in roof drains and garden puddles",
      "Quick color strip tests drinking water cloudiness & chlorine safety",
      "Printable rainy-season fever & clean-water check card for homes"
    ],
    applications: "Pondicherry monsoon preparedness, school campuses, apartment complexes, and home courtyards.",
    pptHeadline: "Stopping Dengue & Dirty Water Before Monsoon Fevers Begin",
    pptBullets: [
      "Biodegradable herbal pellets stop larvae in stagnant puddles",
      "Safe for plants and pets — zero harsh chemical pesticide runoff",
      "60-second test strips check whether drinking water is safe"
    ],
    makingCaption: "Herbal mosquito pellets & monsoon water strip demo",
    members: [
      { name: "Hamshithaa G.", photoUrl: "/assets/aistudio/HAMSHITHAA.G_46e361a8.jpg", role: "Herbal Larvicide Formulation" },
      { name: "Hansika S.", photoUrl: "/assets/aistudio/HANSIKA.S_d8269cda.jpg", role: "Water Contamination Testing" }
    ],
    imageUrl: team13RainSafe,
    ratingCount: 0,
    ratingAverage: 0,
    demoBadge: "Eco Larvicide & Water Kit"
  },
  {
    id: "team-14",
    number: 14,
    name: "The Health Balance",
    code: "BALN",
    title: "SDG 3.4 · 24-Hour Body Clock, Sleep & Meal Timing Wheel",
    subdomainId: "non-communicable-diseases",
    subdomainName: "Non-Communicable Diseases & Lifestyle",
    problem: "Late-night phone blue light and irregular dinner times confuse the body’s natural 24-hour clock — causing daytime tiredness, stress, and weight imbalance.",
    solution: "An interactive 24-hour Health Clock wheel aligning sunlight wake-ups, balanced meal order (Fiber -> Protein -> Carbs), and evening screen shut-offs.",
    features: [
      "Interactive rotating 24-hour body-clock dial easy for all ages",
      "Smart meal order trick reduces sudden after-lunch sugar crashes",
      "Explains how blue screens block natural sleep hormones at night",
      "Printable 7-day sleep & energy habit checker for better focus"
    ],
    applications: "Teen sleep recovery, exam memory retention, family dinner habits, and metabolic wellness.",
    pptHeadline: "Syncing Sleep, Sunlight & Meal Order With Your Natural Body Clock",
    pptBullets: [
      "Blue screens late at night trick the brain out of deep sleep",
      "Eating veggies/protein before carbs keeps energy steady",
      "Consistent wake-sleep rhythm sharpens memory & mood"
    ],
    makingCaption: "Rotating 24-hour body clock & balanced meal plate wheel",
    members: [
      { name: "Sabarinathan V.", photoUrl: "/assets/aistudio/SABARINATHAN.V_be0ccf74.jpg", role: "Body Clock & Healthy Habit Model" },
      { name: "Sarvesh V.", photoUrl: sarveshVPortrait, role: "Health Data & Lifestyle Modeling" }
    ],
    imageUrl: team14HealthBalance,
    ratingCount: 0,
    ratingAverage: 0,
    demoBadge: "24-Hour Body Clock Model"
  },
  {
    id: "team-15",
    number: 15,
    name: "Maternal & Neonatal Science",
    code: "NEON",
    title: "SDG 3.2 · Power-Free Gentle Warming Pad for Newborn Care",
    subdomainId: "maternal-child",
    subdomainName: "Maternal & Child Health",
    problem: "Newborn babies lose body heat dangerously fast right after birth, especially in village clinics or ambulances where electric incubators or power fail.",
    solution: "A soft, washable warming mattress filled with safe heat-holding wax (keeping a steady cozy 37°C without electricity) plus a gentle temperature alert sensor.",
    features: [
      "Holds steady womb-like 37°C warmth for hours with zero electricity",
      "Tiny skin sensor watches baby temperature accurately",
      "Green = Safe, Blue = Chilled, Amber = Warm status lights + gentle beep",
      "Reusable, wipe-clean medical cover built for safe rural travel"
    ],
    applications: "Village birth centers, rural 108 ambulances, and low-resource newborn care wards.",
    pptHeadline: "Keeping Newborns Safely Warm Even Without Electricity",
    pptBullets: [
      "Natural heat-holding core stays steadily warm at 37°C off-grid",
      "Clear color lights + gentle alarm warn nurses if baby chills",
      "Costs under 5% of an electric hospital incubator"
    ],
    makingCaption: "37°C thermal core & newborn temperature warning lights",
    members: [
      { name: "Keziah Rubavathi J.", photoUrl: "/assets/aistudio/KEZIAH_RUBAVATHI_.J_e20f2421.jpg", role: "Newborn Heat Sensor & Pad" },
      { name: "Anshita S.", photoUrl: "/assets/aistudio/ANSHITA_S_aab05efe.jpg", role: "Maternal & Newborn Care Study" }
    ],
    imageUrl: team15NeonatalPad,
    ratingCount: 0,
    ratingAverage: 0,
    demoBadge: "Warming Care Prototype"
  },
  {
    id: "team-16",
    number: 16,
    name: "Wellness Trilogy",
    code: "TRIL",
    title: "SDG 3.4 · Uniting Body Energy, Calm Mind & Kind Friendships",
    subdomainId: "mental-health",
    subdomainName: "Mental Health & Neuro-Wellbeing",
    problem: "Students often hear about exercise or study marks separately, forgetting that real well-being depends equally on physical health, calm feelings, and supportive friends.",
    solution: "A glowing 3-pillar crystal balance model combining physical movement, 5-sense calm grounding techniques, and classroom kindness prompt cards.",
    features: [
      "Interactive 3-pillar balance meter (Body + Mind + Friendship)",
      "Quick 5-sense calming exercise to overcome anxiety in 60 seconds",
      "Peer empathy & gratitude card deck built for classrooms and families",
      "Tracks positive daily habits that lift an entire class mood"
    ],
    applications: "Classroom happiness circles, student counseling, and warm family conversations at home.",
    pptHeadline: "True Well-Being: Healthy Body, Peaceful Mind & Supportive Community",
    pptBullets: [
      "Unites fitness, mental calm & peer kindness into one balance",
      "Teaches a 60-second 5-sense reset for worried or overwhelmed moments",
      "Encourages empathetic listening inside schools and families"
    ],
    makingCaption: "3-pillar Body-Mind-Community luminous crystal model",
    members: [
      { name: "Krishiv S. T.", photoUrl: "/assets/aistudio/KRISHIV._S.T_d9cf0909.jpg", role: "Tri-Pillar Wellness Design" }
    ],
    imageUrl: team16WellnessTrilogy,
    ratingCount: 0,
    ratingAverage: 0,
    demoBadge: "Tri-Pillar Crystal Model"
  },
  {
    id: "display-dna",
    number: 17,
    name: "Unlocking DNA, Empowering Health",
    code: "UDNA",
    isDisplayOnly: true,
    title: "Class IX-A Display · How DNA & Genetics Empower Preventive Healthcare",
    subdomainId: "universal-health-coverage",
    subdomainName: "Universal Health Coverage",
    problem: "Many families think DNA science is only for hospital labs, unaware that understanding our genetic blueprint helps spot risks early and guide healthy daily choices.",
    solution: "A collective Class IX-A exhibition centerpiece with a glowing 3D double-helix model showing how DNA base-pairs (A-T, G-C) carry life instructions, support early screening, and empower personalized healthcare for everyone.",
    features: [
      "Interactive 3D double-helix model showing how A-T and G-C rungs store genetic code",
      "Simple parent-friendly guide to preventive screenings and family health awareness",
      "Connects genetics with everyday nutrition, sleep, and clean environments",
      "Collective exhibition showcase created by all students of Class IX-A"
    ],
    applications: "Preventive family checkups, classroom biology learning, and community health awareness.",
    pptHeadline: "Unlocking DNA, Empowering Health · Class IX-A Special Display",
    pptBullets: [
      "DNA carries the biological instructions that guide every cell in our body",
      "Understanding genetic traits helps doctors prevent illness earlier",
      "Healthy lifestyle choices protect how our body expresses daily wellness"
    ],
    makingCaption: "Class IX-A 3D DNA double-helix centerpiece & health showcase",
    members: [
      {
        name: "Team IX-A (All Students)",
        photoUrl: "/assets/aistudio/MVM_Logo_96b45af2.png",
        role: "Class IX-A Collective Display"
      }
    ],
    imageUrl: homeShowcaseFutureHealth,
    ratingCount: 0,
    ratingAverage: 0,
    demoBadge: "Class IX-A Display"
  },
  {
    id: "display-wheel",
    number: 18,
    name: "Wheel of Wellness",
    code: "WHEL",
    isDisplayOnly: true,
    title: "Class IX-A Interactive Display · Spin the Wheel for Daily Healthy Habits",
    subdomainId: "non-communicable-diseases",
    subdomainName: "Non-Communicable Diseases & Lifestyle",
    problem: "Parents and students hear lots of health advice every day, making it hard to remember which simple daily habits matter most for long-term well-being.",
    solution: "An interactive 'Spin the Wheel' wellness activity built by Class IX-A! Visitors spin the colourful wheel to land on a fun 1-minute habit — from eye-care breaks and hydration to posture checks and deep breathing.",
    features: [
      "Interactive 8-slice Spin the Wheel covering hydration, eye rest, posture & breathing",
      "Instant kid-friendly & parent-friendly daily wellness challenge on every spin",
      "Turns UN SDG 3 preventive health lessons into a joyful 30-second game",
      "Collective interactive booth hosted by Team IX-A (All Students)"
    ],
    applications: "Interactive family booth activity, morning classroom habits, and daily home wellness.",
    pptHeadline: "Wheel of Wellness · Spin for Fun Daily SDG 3 Health Habits",
    pptBullets: [
      "Spin the wheel to discover an easy 1-minute healthy habit you can start today",
      "Covers drinking water, 20-20-20 eye rest, mindful breathing & active stretching",
      "Makes preventive wellness engaging for parents, teachers, and students alike"
    ],
    makingCaption: "Interactive Spin-the-Wheel of Wellness exhibition activity",
    members: [
      {
        name: "Team IX-A (All Students)",
        photoUrl: "/assets/aistudio/MVM_Logo_96b45af2.png",
        role: "Class IX-A Interactive Display"
      }
    ],
    imageUrl: team16WellnessTrilogy,
    ratingCount: 0,
    ratingAverage: 0,
    demoBadge: "Spin the Wheel Display"
  }
];

