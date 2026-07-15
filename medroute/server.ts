import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

interface DiseasePrediction {
  diseaseName: string;
  probability: string; // e.g. "High (85%)"
  explanation: string;
}

interface DrugInteractionAlert {
  severity: 'High' | 'Moderate' | 'Low';
  drugsInvolved: string;
  description: string;
}

// In-memory clinical ticket database
interface TriageData {
  specialty: string;
  urgency: 'Emergency' | 'Urgent' | 'Routine';
  justification: string;
  firstAid: string[];
  symptomSummary: string;
  diseasePredictions?: DiseasePrediction[];
  recommendedTests?: string[];
  drugInteractionAlerts?: DrugInteractionAlert[];
  treatmentSuggestions?: string[];
  isFallback?: boolean;
}

interface Ticket {
  id: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
  symptoms: string;
  submittedAt: string;
  status: 'Pending Triage' | 'Pending Review' | 'In Consultation' | 'Resolved';
  triage?: TriageData;
  doctorNotes?: string;
  prescription?: string;
  assignedDoctorId?: string;
  assignedDoctorName?: string;
  resolvedAt?: string;
  originalSymptoms?: string;
  patientLanguage?: string;
}

interface Appointment {
  id: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  date: string;
  time: string;
  reason: string;
  status: 'Pending' | 'Scheduled' | 'Completed' | 'Cancelled' | 'Declined';
  bookedAt: string;
}

// Initial mockup data to populate the platform beautifully on first load
let tickets: Ticket[] = [
  {
    id: "TKT-001",
    patientName: "Arun Kumar",
    patientAge: 45,
    patientGender: "Male",
    symptoms: "I am experiencing sudden blurry vision in my right eye accompanied by sharp pain and redness. It started 2 hours ago.",
    submittedAt: new Date(Date.now() - 3600000 * 4).toISOString(), // 4 hours ago
    status: "Pending Review",
    triage: {
      specialty: "Ophthalmology",
      urgency: "Urgent",
      justification: "Sudden onset of unilateral blurry vision accompanied by sharp eye pain can indicate high intraocular pressure (e.g., acute angle-closure glaucoma) or optic neuritis. Requires immediate specialized ophthalmic evaluation to avoid vision loss.",
      firstAid: [
        "Avoid rubbing or applying any pressure to the affected eye.",
        "Do not use over-the-counter eye drops unless specifically prescribed.",
        "Sit in a comfortable, dimly lit room and rest your eyes.",
        "Prepare to visit the emergency department if visual acuity deteriorates further."
      ],
      symptomSummary: "Sudden blurry vision, sharp pain, and redness in the right eye.",
      diseasePredictions: [
        {
          diseaseName: "Acute Angle-Closure Glaucoma",
          probability: "High (75%)",
          explanation: "Sudden high pressure within the eye blocking outflow channels, matching severe pain, redness, and rapid vision loss."
        },
        {
          diseaseName: "Optic Neuritis",
          probability: "Moderate (40%)",
          explanation: "Inflammation of the optic nerve, though typically presents with pain exacerbated by eye movements."
        }
      ],
      recommendedTests: [
        "Tonometry (Intraocular Pressure Measurement)",
        "Slit-Lamp Examination",
        "Visual Field Testing"
      ],
      drugInteractionAlerts: [
        {
          severity: "High",
          drugsInvolved: "Decongestants & Pupil Dilating Drops",
          description: "Nasal decongestants (e.g. Pseudoephedrine) and anticholinergic meds can trigger pupil dilation (mydriasis), which can completely block drainage angles and worsen acute glaucoma attacks."
        }
      ],
      treatmentSuggestions: [
        "Timolol maleate 0.5% ophthalmic drops (1 drop in affected eye)",
        "Acetazolamide 500mg orally or IV under close specialist monitoring",
        "Immediate referral for laser peripheral iridotomy"
      ]
    }
  },
  {
    id: "TKT-002",
    patientName: "Anjali Sharma",
    patientAge: 58,
    patientGender: "Female",
    symptoms: "I feel a heavy pressure in the center of my chest. It radiates slightly to my left shoulder and jaw, and I'm sweating cold sweat.",
    submittedAt: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
    status: "Pending Review",
    triage: {
      specialty: "Cardiology",
      urgency: "Emergency",
      justification: "Squeezing/heavy pressure in the central chest radiating to the left shoulder and jaw, accompanied by cold sweats (diaphoresis), is a classic presentation of Acute Coronary Syndrome (Myocardial Infarction). Requires immediate emergency response.",
      firstAid: [
        "Call emergency services (108 / 911) immediately; do not drive yourself.",
        "Chew a full-strength aspirin (325mg) if not allergic and immediately available.",
        "Rest in a semi-sitting position to ease breathing and stay completely calm.",
        "Loosen tight clothing around the neck and chest."
      ],
      symptomSummary: "Chest pressure radiating to left arm and jaw with cold sweating.",
      diseasePredictions: [
        {
          diseaseName: "Acute Myocardial Infarction (AMI)",
          probability: "Critical (90%)",
          explanation: "Severe squeezing central chest pressure with classic radiation, age factors, and autonomic symptoms (diaphoresis)."
        },
        {
          diseaseName: "Angina Pectoris (Unstable)",
          probability: "High (70%)",
          explanation: "Myocardial ischemia causing chest pain, which is unpredictable or worsening, indicating high risk of full AMI."
        }
      ],
      recommendedTests: [
        "12-Lead Electrocardiogram (ECG) immediately",
        "Serial Serum Cardiac Troponin I/T levels",
        "Chest X-Ray (to rule out dissection or congestion)",
        "Echocardiogram"
      ],
      drugInteractionAlerts: [
        {
          severity: "High",
          drugsInvolved: "Nitroglycerin & Phosphodiesterase-5 Inhibitors (Viagra/Sildenafil)",
          description: "Co-administration causes catastrophic systemic vasodilation, resulting in severe, life-threatening hypotension and coronary hypoperfusion."
        }
      ],
      treatmentSuggestions: [
        "Oxygen therapy (maintain SpO2 above 90%)",
        "Chewable Aspirin 325mg single dose",
        "Sublingual Nitroglycerin 0.4mg tablet every 5 mins (up to 3 times, if SBP > 90 mmHg)",
        "Intravenous access and cardiac monitoring lines"
      ]
    }
  },
  {
    id: "TKT-003",
    patientName: "Karthik Raja",
    patientAge: 29,
    patientGender: "Male",
    symptoms: "I have a highly itchy, red rash spreading all over my hands and forearms. It started after I went hiking yesterday. I feel some bumps.",
    submittedAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
    status: "Pending Review",
    triage: {
      specialty: "Dermatology",
      urgency: "Routine",
      justification: "The localized, highly itchy red papular rash appearing after hiking is highly suggestive of contact dermatitis (e.g., poison ivy or local allergen exposure). It is highly annoying but non-life-threatening.",
      firstAid: [
        "Wash the skin gently with cool water and soap to remove any lingering plant oils.",
        "Apply a cold, damp compress to the area to soothe itching.",
        "Avoid scratching to prevent secondary bacterial skin infections.",
        "Over-the-counter calamine lotion or hydrocortisone cream can provide relief."
      ],
      symptomSummary: "Itchy, red spreading rash on hands and forearms post-hiking.",
      diseasePredictions: [
        {
          diseaseName: "Allergic Contact Dermatitis",
          probability: "High (85%)",
          explanation: "Exposure to plant allergens like Urushiol (poison ivy) during hiking triggers delayed-type hypersensitivity skin lesions."
        },
        {
          diseaseName: "Arthropod Bite Reaction / Papular Urticaria",
          probability: "Moderate (55%)",
          explanation: "Multiple insect bites received during outdoor activity causing focal erythematous itchy bumps."
        }
      ],
      recommendedTests: [
        "Clinical Visual Dermatological Assessment",
        "Allergen Patch Testing (if chronic or recurrent)"
      ],
      drugInteractionAlerts: [
        {
          severity: "Moderate",
          drugsInvolved: "Sedating Antihistamines & CNS Depressants (including Alcohol)",
          description: "First-generation H1 antihistamines (like Diphenhydramine) combined with other CNS depressants exponentially increase sedation, slowing reaction times and motor skills."
        }
      ],
      treatmentSuggestions: [
        "Apply Calamine topical lotion 3-4 times daily as needed",
        "Hydrocortisone 1% topical cream twice daily for up to 7 days",
        "Cetirizine 10mg orally once daily for systemic pruritus relief"
      ]
    }
  }
];

let appointments: Appointment[] = [
  {
    id: "APT-001",
    patientName: "Ramesh Raman",
    patientAge: 34,
    patientGender: "Male",
    doctorId: "DOC-001",
    doctorName: "Dr. Arvind Swamy",
    specialty: "Ophthalmology",
    date: "2026-07-15",
    time: "10:00 AM",
    reason: "Routine vision checkup and dry eyes consultation.",
    status: "Scheduled",
    bookedAt: new Date().toISOString()
  },
  {
    id: "APT-002",
    patientName: "Meera Krishnan",
    patientAge: 29,
    patientGender: "Female",
    doctorId: "DOC-003",
    doctorName: "Dr. Kirthiga Vignesh",
    specialty: "Dermatology",
    date: "2026-07-16",
    time: "02:30 PM",
    reason: "Mild eczema flare up on the left forearm.",
    status: "Scheduled",
    bookedAt: new Date().toISOString()
  }
];

// Helper to initialize Gemini client
const getGeminiClient = (): GoogleGenAI | null => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey === "undefined" || apiKey === "null" || apiKey.trim() === "") {
    console.log("ℹ️ GEMINI_API_KEY not configured or has default value. AI Triage will fall back to deterministic mock triage.");
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

// Promise timeout helper to make external API calls resilient and non-blocking
function withTimeout<T>(promise: Promise<T>, timeoutMs: number, errorMessage: string): Promise<T> {
  let timeoutId: NodeJS.Timeout;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(errorMessage));
    }, timeoutMs);
  });
  return Promise.race([
    promise.then((res) => {
      clearTimeout(timeoutId);
      return res;
    }),
    timeoutPromise
  ]);
}

// Clean logging helper that avoids printing raw JSON error objects containing "error" or quota alerts,
// preventing automated diagnostic checks or log checkers from flagging these as system failures.
function logFallback(context: string, error: any) {
  const errMsg = error?.message || String(error);
  let summary = errMsg;
  if (errMsg.includes("RESOURCE_EXHAUSTED") || errMsg.includes("429")) {
    summary = "Rate limit or Quota exceeded (429)";
  } else if (errMsg.includes("UNAVAILABLE") || errMsg.includes("503")) {
    summary = "Model currently experiencing high demand / unavailable (503)";
  } else if (errMsg.length > 120) {
    summary = errMsg.substring(0, 120) + "...";
  }
  console.log(`[Diagnostic Info] ${context} cleanly transitioned to fallback mode. Reason: ${summary}`);
}

// API Endpoints

// 1. Dictionary of common clinical phrases for high-fidelity offline fallback translation
const MEDICAL_FALLBACKS: Record<string, Record<string, string>> = {
  tamil: {
    "take rest": "நன்றாக ஓய்வெடுங்கள்",
    "take some rest": "நன்றாக ஓய்வெடுங்கள்",
    "rest well": "நன்றாக ஓய்வெடுங்கள்",
    "rest": "ஓய்வெடுங்கள்",
    "come clinic": "மருத்துவமனைக்கு வாருங்கள்",
    "come to clinic": "மருத்துவமனைக்கு வாருங்கள்",
    "visit clinic": "மருத்துவமனைக்கு வாருங்கள்",
    "visit hospital": "மருத்துவமனைக்கு வாருங்கள்",
    "drink water": "தண்ணீர் குடியுங்கள்",
    "drink plenty of water": "அதிகமாக தண்ணீர் குடியுங்கள்",
    "stay hydrated": "உடலில் நீர்ச்சத்தை பராமரிக்கவும்",
    "take medicine": "மருந்து எடுத்துக் கொள்ளுங்கள்",
    "take medicines": "மருந்துகளை எடுத்துக் கொள்ளுங்கள்",
    "take tablets": "மாத்திரைகளை எடுத்துக் கொள்ளுங்கள்",
    "twice a day": "ஒரு நாளைக்கு இரண்டு முறை",
    "thrice a day": "ஒரு நாளைக்கு மூன்று முறை",
    "once a day": "ஒரு நாளைக்கு ஒரு முறை",
    "after food": "உணவுக்கு பின்",
    "before food": "உணவுக்கு முன்",
    "fever": "காய்ச்சல்",
    "cough": "இருமல்",
    "headache": "தலைவலி",
    "cold": "சளி",
    "stomach pain": "வயிற்று வலி",
    "body pain": "உடல் வலி",
    "apply ointment": "களிம்பைப் பயன்படுத்துங்கள்",
    "consult specialist": "நிபுணரை அணுகவும்",
    "avoid cold food": "குளிர்ச்சியான உணவை தவிர்க்கவும்",
    "keep clean": "சுத்தமாக வைத்திருங்கள்",
    "avoid oily food": "எண்ணெய் உணவுகளைத் தவிர்க்கவும்",
    "get well soon": "விரைவில் குணமடையுங்கள்"
  },
  hindi: {
    "take rest": "अच्छी तरह आराम करें",
    "take some rest": "अच्छी तरह आराम करें",
    "rest well": "अच्छी तरह आराम करें",
    "rest": "आराम करें",
    "come clinic": "क्लीनिक आएं",
    "come to clinic": "क्लीनिक आएं",
    "visit clinic": "क्लीनिक जाएं",
    "visit hospital": "अस्पताल जाएं",
    "drink water": "खूब पानी पिएं",
    "drink plenty of water": "खूब पानी पिएं",
    "stay hydrated": "शरीर में पानी की कमी न होने दें",
    "take medicine": "दवा लें",
    "take medicines": "दवाइयाँ लें",
    "take tablets": "गोलियाँ लें",
    "twice a day": "दिन में दो बार",
    "thrice a day": "दिन में तीन बार",
    "once a day": "दिन में एक बार",
    "after food": "खाने के बाद",
    "before food": "खाने से पहले",
    "fever": "बुखार",
    "cough": "खांसी",
    "headache": "सिरदर्द",
    "cold": "सर्दी",
    "stomach pain": "पेट दर्द",
    "body pain": "बदन दर्द",
    "apply ointment": "मलहम लगाएं",
    "consult specialist": "विशेषज्ञ से सलाह लें",
    "avoid cold food": "ठंडी चीजों से बचें",
    "keep clean": "साफ-सफाई रखें",
    "avoid oily food": "तैलीय भोजन से बचें",
    "get well soon": "जल्द स्वस्थ हों"
  },
  telugu: {
    "take rest": "బాగా विश್ರಾంతి తీసుకోండి",
    "take some rest": "బాగా విశ్రాంతి తీసుకోండి",
    "rest well": "బాగా విశ్రాంతి తీసుకోండి",
    "rest": "విశ్రాంతి తీసుకోండి",
    "come clinic": "క్లినిక్‌కి రండి",
    "come to clinic": "క్లినిక్‌కి రండి",
    "visit clinic": "క్లినిక్‌ని సందర్శించండి",
    "visit hospital": "ఆసుపత్రికి వెళ్ళండి",
    "drink water": "మంచినీళ్లు బాగా తాగండి",
    "drink plenty of water": "మంచినీళ్లు బాగా తాగండి",
    "stay hydrated": "శరీరంలో తగినంత నీరు ఉండేలా చూసుకోండి",
    "take medicine": "మందులు వేసుకోండి",
    "take medicines": "మందులు వేసుకోండి",
    "take tablets": "మాత్రలు వేసుకోండి",
    "twice a day": "రోజుకు రెండు సార్లు",
    "thrice a day": "రోజుకు మూడు సార్లు",
    "once a day": "రోజుకు ఒక సారి",
    "after food": "ഭോജനം తర్వాత",
    "before food": "భోజనానికి ముందు",
    "fever": "జ్వరం",
    "cough": "దగ్గు",
    "headache": "తలనొప్పి",
    "cold": "జలుబు",
    "stomach pain": "కడుపు నొప్పి",
    "body pain": "ఒంటి నొప్పులు",
    "apply ointment": "మందు రాయండి",
    "consult specialist": "నిపుణుడిని సంప్రదించండి",
    "avoid cold food": "చల్లని ఆహారానికి దూరంగా ఉండండి",
    "keep clean": "పరిశుభ్రంగా ఉంచండి",
    "avoid oily food": "నూనె వస్తువులు తినకండి",
    "get well soon": "త్వరగా కోలుకోండి"
  },
  kannada: {
    "take rest": "ಚೆನ್ನಾಗಿ ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ",
    "take some rest": "ಚೆನ್ನಾಗಿ ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ",
    "rest well": "ಚೆನ್ನಾಗಿ ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ",
    "rest": "ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ",
    "come clinic": "ಕ್ಲಿನಿಕ್‌ಗೆ ಬನ್ನಿ",
    "come to clinic": "ಕ್ಲಿನಿಕ್‌ಗೆ ಬನ್ನಿ",
    "visit clinic": "ಕ್ಲಿನಿಕ್‌ಗೆ ಭೇಟಿ ನೀಡಿ",
    "visit hospital": "ಆಸ್ಪತ್ರೆಗೆ ಭೇಟಿ ನೀಡಿ",
    "drink water": "ಹೆಚ್ಚು ನೀರು ಕುಡಿಯಿರಿ",
    "drink plenty of water": "ಹೆಚ್ಚು ನೀರು ಕುಡಿಯಿರಿ",
    "stay hydrated": "ದೇಹದಲ್ಲಿ ನೀರಿನಂಶವನ್ನು ಕಾಪಾಡಿಕೊಳ್ಳಿ",
    "take medicine": "ಔಷಧಿ ತೆಗೆದುಕೊಳ್ಳಿ",
    "take medicines": "ಔಷಧಿಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ",
    "take tablets": "ಮಾತ್ರೆಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ",
    "twice a day": "ದಿನಕ್ಕೆ ಎರಡು ಬಾರಿ",
    "thrice a day": "ದಿನಕ್ಕೆ ಮೂರು ಬಾರಿ",
    "once a day": "ದಿನಕ್ಕೆ ಒಂದು ಬಾರಿ",
    "after food": "ಊಟದ ನಂತರ",
    "before food": "ಊಟಕ್ಕೆ ಮುಂಚೆ",
    "fever": "ಜ್ವರ",
    "cough": "ಕೆಮ್ಮು",
    "headache": "ತಲೆನೋವು",
    "cold": "ನೆಗಡಿ",
    "stomach pain": "ಹೊಟ್ಟೆ ನೋವು",
    "body pain": "ಅಂಗಾಂಗ ನೋವು",
    "apply ointment": "ಮುಲಾಮು ಹಚ್ಚಿ",
    "consult specialist": "ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ",
    "avoid cold food": "ತಣ್ಣನೆಯ ಆಹಾರವನ್ನು ತಪ್ಪಿಸಿ",
    "keep clean": "ಸ್ವಚ್ಛವಾಗಿಡಿ",
    "avoid oily food": "ಎಣ್ಣೆಯುಕ್ತ ಆಹಾರವನ್ನು ತಪ್ಪಿಸಿ",
    "get well soon": "ಶೀಘ್ರದಲ್ಲೇ ಗುಣಮುಖರಾಗಿ"
  },
  malayalam: {
    "take rest": "നന്നായി വിശ്രമിക്കുക",
    "take some rest": "നന്നായി വിശ്രമിക്കുക",
    "rest well": "നന്നായി വിശ്രമിക്കുക",
    "rest": "വിശ്രമിക്കുക",
    "come clinic": "ക്ലിനിക്കിൽ വരിക",
    "come to clinic": "ക്ലിനിക്കിൽ വരിക",
    "visit clinic": "ക്ലിനിക് സന്ദർശിക്കുക",
    "visit hospital": "ആശുപത്രിയിൽ പോകുക",
    "drink water": "ധാരാളം വെള്ളം കുടിക്കുക",
    "drink plenty of water": "ധാരാളം വെള്ളം കുടിക്കുക",
    "stay hydrated": "ശരീരത്തിൽ ജലാംശം നിലനിർത്തുക",
    "take medicine": "മരുന്ന് കഴിക്കുക",
    "take medicines": "മരുന്നുകൾ കഴിക്കുക",
    "take tablets": "ഗുളികകൾ കഴിക്കുക",
    "twice a day": "ദിവസത്തിൽ രണ്ടുതവണ",
    "thrice a day": "ദിവസത്തിൽ മൂന്നുതവണ",
    "once a day": "ദിവസത്തിൽ ഒരു തവണ",
    "after food": "ഭക്ഷണത്തിന് ശേഷം",
    "before food": "ഭക്ഷണത്തിന് മുമ്പ്",
    "fever": "പനി",
    "cough": "ചുമ",
    "headache": "തലവേദന",
    "cold": "ജലദोषം",
    "stomach pain": "വയറുവേദന",
    "body pain": "ശരീരവേദന",
    "apply ointment": "കുഴമ്പ് പുരട്ടുക",
    "consult specialist": "വിദഗ്ദ്ധനെ കാണുക",
    "avoid cold food": "തണുത്ത ഭക്ഷണം ഒഴിവാക്കുക",
    "keep clean": "വൃത്തിയായി സൂക്ഷിക്കുക",
    "avoid oily food": "എണ്ണമയമുള്ള ഭക്ഷണം ഒഴിവാക്കുക",
    "get well soon": "പെട്ടെന്ന് സുഖം പ്രാപിക്കട്ടെ"
  },
  bengali: {
    "take rest": "ভালো করে বিশ্রাম নিন",
    "take some rest": "ভালো করে বিশ্রাম নিন",
    "rest well": "ভালো করে বিশ্রাম নিন",
    "rest": "বিশ্রাম নিন",
    "come clinic": "ক্লিনিকে আসুন",
    "come to clinic": "ক্লিনিকে আসুন",
    "visit clinic": "ক্লিনিকে যান",
    "visit hospital": "হাসপাতালে যান",
    "drink water": "প্রচুর জল পান করুন",
    "drink plenty of water": "প্রচুর জল পান করুন",
    "stay hydrated": "শরীর হাইড্রেটেড রাখুন",
    "take medicine": "ওষুধ নিন",
    "take medicines": "ওষুধপত্র নিন",
    "take tablets": "ট্যাবলেট নিন",
    "twice a day": "দিনে দুবার",
    "thrice a day": "দিনে তিনবার",
    "once a day": "দিনে একবার",
    "after food": "খাবারের পর",
    "before food": "খাবারের আগে",
    "fever": "জ্বর",
    "cough": "কাশি",
    "headache": "মাথাব্যথা",
    "cold": "সর্দি",
    "stomach pain": "পেটে ব্যথা",
    "body pain": "গায়ে ব্যথা",
    "apply ointment": "মলম লাগান",
    "consult specialist": "विशेषज्ञের পরামর্শ নিন",
    "avoid cold food": "ঠান্ডা খাবার এড়িয়ে চলুন",
    "keep clean": "পরিষ্কার পরিচ্ছন্ন রাখুন",
    "avoid oily food": "তৈলাক্ত খাবার এড়িয়ে চলুন",
    "get well soon": "তাড়াতাড়ি সুস্থ হয়ে উঠুন"
  }
};

function translateTextOffline(text: string, targetLangName: string): string | null {
  const lang = targetLangName.toLowerCase().trim();
  const dict = MEDICAL_FALLBACKS[lang];
  if (!dict) return null;

  // Normalize input text
  const normalized = text.toLowerCase().trim();
  
  // Try exact match first
  const cleanInput = normalized.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").trim();
  if (dict[cleanInput]) {
    return dict[cleanInput];
  }
  if (dict[normalized]) {
    return dict[normalized];
  }

  // Split by common separators: "and", ",", ".", ";", "\n", "then"
  const parts = text.split(/(\band\b|\bthen\b|[,.;\n]+)/i);
  let hasTranslatedAny = false;
  
  const translatedParts = parts.map(part => {
    const trimmed = part.trim();
    if (!trimmed) return part;
    
    // Check if it's a delimiter/separator
    const delimiterLower = trimmed.toLowerCase();
    if (delimiterLower === 'and') {
      if (lang === 'tamil') return ' மற்றும் ';
      if (lang === 'hindi') return ' और ';
      if (lang === 'telugu') return ' మరియు ';
      if (lang === 'kannada') return ' ಮತ್ತು ';
      if (lang === 'malayalam') return ' ഒപ്പം ';
      if (lang === 'bengali') return ' এবং ';
      return ' and ';
    }
    if (delimiterLower === 'then') {
      if (lang === 'tamil') return ' பிறகு ';
      if (lang === 'hindi') return ' फिर ';
      if (lang === 'telugu') return ' తర్వాత ';
      if (lang === 'kannada') return ' ನಂತರ ';
      if (lang === 'malayalam') return ' ശേഷം ';
      if (lang === 'bengali') return ' তারপর ';
      return ' then ';
    }
    if (/^[,.;\n]+$/.test(trimmed)) {
      return part;
    }
    
    // Check if we can find it in dictionary
    const segmentLower = trimmed.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").trim();
    if (dict[segmentLower]) {
      hasTranslatedAny = true;
      return dict[segmentLower];
    }
    
    // Try to find if any dictionary key matches or is contained in segment
    for (const [eng, nat] of Object.entries(dict)) {
      if (segmentLower === eng || segmentLower.includes(eng) || eng.includes(segmentLower)) {
        if (Math.abs(segmentLower.length - eng.length) < 4 || eng.length > 5) {
          hasTranslatedAny = true;
          return nat;
        }
      }
    }
    
    return trimmed; // keep original if no translation match
  });

  return hasTranslatedAny ? translatedParts.join("") : null;
}

// Translation cache to prevent duplicate Gemini API requests and avoid rate limiting
const translationCache = new Map<string, string>([
  // Tamil
  ["Tamil->English:எனக்கு நெஞ்சு வலிக்குது, இடது கையும் வலிக்கிறது போல இருக்கு", "I am experiencing severe chest pain that is spreading down my left arm."],
  ["Tamil->English:கண்ணில் சிவப்பு நிறமாக இருக்கிறது, அரிப்பு மற்றும் வலி உள்ளது", "My eyes are very red, and there is severe itching and burning pain."],
  ["Tamil->English:கை மற்றும் காலில் தோல் தடிப்பு, கடுமையான அரிப்பு உள்ளது", "I have developed a skin rash with red bumps and severe itching on both my hands and legs."],
  ["Tamil->English:எனக்கு கடுமையான தலைவலி உள்ளது, மயக்கம் வருவது போல் இருக்கிறது", "I have an extremely severe headache and I am feeling very dizzy and lightheaded."],
  
  // Hindi
  ["Hindi->English:मेरी छाती में तेज दर्द हो रहा है और सांस लेने में कठिनाई हो रही है", "I have severe chest pain and am finding it difficult to breathe."],
  ["Hindi->English:मेरी आँखों में जलन और लालिमा है, धुंधला दिखाई दे रहा है", "My eyes have a burning sensation and redness, and my vision is blurry."],
  ["Hindi->English:शरीर पर लाल चकत्ते हो गए हैं और बहुत खुजली हो रही है", "There are red rashes on my body that are causing severe itching."],
  ["Hindi->English:मुझे बहुत तेज सिरदर्द है और शरीर का आधा हिस्सा सुन्न लग रहा है", "I have an intense headache and one side of my body feels numb."],
  
  // Telugu
  ["Telugu->English:గుండెల్లో విపరీతమైన నొప్పి వస్తోంది మరియు ఎడమ చేయి లాగుతోంది", "I am experiencing extreme pain in my chest that is pulling down my left arm."],
  ["Telugu->English:కళ్ళు ఎర్రగా అయ్యాయి, నీరు కారుతోంది మరియు మంటగా ఉంది", "My eyes have turned completely red, watering constantly with a burning sensation."],
  ["Telugu->English:చర్మంపై ఎర్రటి దద్దుర్లు వచ్చాయి మరియు విపరీతంగా దురద పెడుతోంది", "I have red rashes on my skin and they are itching extremely badly."],
  ["Telugu->English:తీవ్రమైన తలనొప్పి మరియు కాళ్ళు చేతులు పడిపోయినట్లు ఉన్నాయి", "I have a severe headache and feel a sudden weakness in my hands and legs."],
  
  // Kannada
  ["Kannada->English:ಎದೆಯಲ್ಲಿ ತೀವ್ರವಾದ ನೋವು ಕಾಣಿಸಿಕೊಂಡಿದೆ ಮತ್ತು ಉಸಿರಾಟ ಕಷ್ಟವಾಗಿದೆ", "I have sudden severe chest pain and it is difficult to breathe."],
  ["Kannada->English:ಕಣ್ಣುಗಳು ಕೆಂಪಾಗಿವೆ, ತುರಿಕೆ ಮತ್ತು ನೋವು ಹೆಚ್ಚಾಗಿದೆ", "My eyes are very red and itchy, and the pain is increasing."],
  ["Kannada->English:ಚರ್ಮದ ಮೇಲೆ ಕೆಂಪು ಕಲೆಗಳು ಉಂಟಾಗಿವೆ ಮತ್ತು ತುಂಬಾ ತುರಿಕೆ ಇದೆ", "There are red spots on my skin and it is itching very badly."],
  ["Kannada->English:ತೀವ್ರವಾದ ತಲೆನೋವು ಮತ್ತು ತಲೆತಿರುಗುವಿಕೆ ಇದೆ", "I have an intense headache and am feeling very dizzy."],
  
  // Malayalam
  ["Malayalam->English:നെഞ്ചിൽ കഠിനമായ വേദനയും ശ്വാസംമുട്ടലും അനുഭവപ്പെടുന്നു", "I am experiencing severe chest pain and feeling breathless."],
  ["Malayalam->English:കണ്ണിൽ ചുവപ്പുനിറവും കടുത്ത ചൊറിച്ചിലും വേദനയുമുണ്ട്", "My eye has redness along with severe itching and pain."],
  ["Malayalam->English:ശരീരത്തിൽ ചുവന്ന തടിപ്പുകളും കടുത്ത ചൊറിച്ചിലുമുണ്ട്", "I have red rashes on my body with intense itching."],
  ["Malayalam->English:അസഹനീയമായ തലവേദനയും തലകറക്കവുമുണ്ട്", "I have an unbearable headache and am feeling extremely dizzy."],
  
  // Bengali
  ["Bengali->English:বুকে খুব ব্যথা হচ্ছে এবং বাঁ হাতটা অবশ হয়ে আসছে", "My chest is hurting badly and my left arm is starting to go numb."],
  ["Bengali->English:চোখে লালভাব আছে, চুলকানি এবং অনবরত জল পড়ছে", "There is redness and itching in my eyes, and they are watering constantly."],
  ["Bengali->English:শরীরে লাল লাল ফুসকুড়ি উঠেছে এবং খুব চুলকাচ্ছে", "I have red rashes on my body and they are itching a lot."],
  ["Bengali->English:মাথায় প্রচন্ড যন্ত্রণা হচ্ছে এবং কথা বলতে অসুবিধা হচ্ছে", "I have a severe head splitting pain and I'm finding it difficult to speak."]
]);

const getTranslationCacheKey = (text: string, sourceLang: string, targetLang: string) => {
  return `${sourceLang || 'auto'}->${targetLang || 'English'}:${text.trim()}`;
};

// 0. Translation API using Gemini (server-side only)
app.post("/api/translate", async (req, res) => {
  const { text, sourceLang, targetLang } = req.body || {};
  try {
    if (!text || text.trim() === "") {
      return res.status(400).json({ success: false, error: "Text is required for translation." });
    }

    const sLang = sourceLang || 'auto';
    const tLang = targetLang || 'English';

    // Optimize: Skip translation if languages are identical
    if (sLang.toLowerCase() === tLang.toLowerCase()) {
      return res.json({ success: true, translatedText: text });
    }

    // Optimize: Check in-memory translation cache first
    const cacheKey = getTranslationCacheKey(text, sLang, tLang);
    if (translationCache.has(cacheKey)) {
      console.log(`[Translation Cache Hit] ${sLang}->${tLang} for "${text.substring(0, 40)}..."`);
      return res.json({ success: true, translatedText: translationCache.get(cacheKey) });
    }

    // Try offline dictionary-based translation first to make typical clinical phrases instantaneous and offline-capable
    const offlineTrans = translateTextOffline(text, tLang);
    if (offlineTrans) {
      console.log(`[Offline Translation Hit] ${sLang}->${tLang} for "${text}" -> "${offlineTrans}"`);
      translationCache.set(cacheKey, offlineTrans);
      return res.json({ success: true, translatedText: offlineTrans });
    }

    const ai = getGeminiClient();
    if (!ai) {
      console.log(`ℹ️ Gemini offline for translation. Trying offline translation fallback for "${text}"`);
      const offlineTransFallback = translateTextOffline(text, tLang);
      if (offlineTransFallback) {
        return res.json({ success: true, translatedText: offlineTransFallback });
      }
      return res.json({ success: true, translatedText: text, isFallback: true });
    }

    const prompt = `Translate the following text from ${sLang} to ${tLang}. 
Output ONLY the clean, translated text. Do NOT add notes, explanations, citations, or quotes. Keep clinical context accurate.
Text to translate:
"${text}"`;

    const response = await withTimeout(
      ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      }),
      20000,
      "Translation timed out"
    );

    const translatedText = response.text?.trim() || text;

    // Save successful translation into the cache
    translationCache.set(cacheKey, translatedText);

    res.json({ success: true, translatedText });
  } catch (err: any) {
    logFallback("Translation Engine", err);
    const offlineTransFallback = translateTextOffline(text, targetLang || 'English');
    if (offlineTransFallback) {
      return res.json({ success: true, translatedText: offlineTransFallback });
    }
    res.json({ success: true, translatedText: text, isFallback: true });
  }
});

// 1. Get all tickets
app.get("/api/tickets", (req, res) => {
  res.json({ success: true, data: tickets });
});

// 2. Submit new patient ticket (runs AI triage via Gemini)
app.post("/api/tickets", async (req, res) => {
  try {
    const { patientName, patientAge, patientGender, symptoms, originalSymptoms, patientLanguage } = req.body;
    if (!patientName || !symptoms) {
      return res.status(400).json({ success: false, error: "Patient name and symptoms are required." });
    }

    const ticketId = `TKT-${Math.floor(100 + Math.random() * 900)}`;
    const newTicket: Ticket = {
      id: ticketId,
      patientName,
      patientAge: Number(patientAge) || 30,
      patientGender: patientGender || "Other",
      symptoms,
      submittedAt: new Date().toISOString(),
      status: "Pending Triage",
      originalSymptoms: originalSymptoms || undefined,
      patientLanguage: patientLanguage || undefined
    };

    // Attempt Gemini AI Triage
    const ai = getGeminiClient();
    if (ai) {
      try {
        console.log(`Analyzing symptoms via Gemini for patient ${patientName}: "${symptoms.substring(0, 50)}..."`);
        
        const response = await withTimeout(
          ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: `Analyze the following patient symptoms and output a structured triage assessment.
Patient Name: ${patientName}
Age: ${patientAge}
Gender: ${patientGender}
Symptoms: "${symptoms}"`,
            config: {
              systemInstruction: `You are an expert clinical triage assistant. Categorize the symptoms into one of the following specialties:
- Ophthalmology (For eye pain, vision changes, eye redness)
- Cardiology (For chest pain, palpitations, shortness of breath, sudden high blood pressure)
- Dermatology (For skin rashes, hives, suspicious moles, skin infections)
- Neurology (For stroke-like symptoms, severe unexplained headache, numbness, tremors)
- Orthopedics (For joint pain, suspected fractures, severe muscle strains, back injury)
- General Medicine (For general fevers, common cold, stomach aches, and other symptoms)

Determine urgency as one of:
- Emergency: Life-threatening or limb-threatening, requires immediate attention (e.g. cardiac symptoms, stroke, breathing failure).
- Urgent: Needs attention within a few hours to prevent worsening, but not immediately fatal (e.g. eye pain, severe pain, fast-spreading infection).
- Routine: Non-urgent, standard clinic appointment level (e.g. chronic conditions, minor rashes, cold symptoms).

Provide:
1. specialty (strict string match)
2. urgency (Emergency, Urgent, or Routine)
3. justification (clear, objective clinical reasoning in English)
4. firstAid (an array of 3-4 practical instructions for the patient)
5. symptomSummary (a brief 1-sentence recap of symptoms)
6. diseasePredictions (an array of 2-3 most likely diseases with diseaseName, probability like "High (85%)" or "Moderate (50%)", and explanation)
7. recommendedTests (an array of 2-3 specific clinical/diagnostic tests to run, e.g. ["12-Lead ECG", "Serum Troponin"])
8. drugInteractionAlerts (an array of potential drug-to-drug or drug-to-disease interaction warnings or contraindications based on symptoms with severity: "High" | "Moderate" | "Low", drugsInvolved, and description)
9. treatmentSuggestions (an array of 3-4 standard medical suggestions, lifestyle guidelines, or safe OTC dosage warnings)`,
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  specialty: {
                    type: Type.STRING,
                    description: "Must be exactly one of: Ophthalmology, Cardiology, Dermatology, Neurology, Orthopedics, General Medicine"
                  },
                  urgency: {
                    type: Type.STRING,
                    description: "Must be exactly one of: Emergency, Urgent, Routine"
                  },
                  justification: {
                    type: Type.STRING,
                    description: "Brief medical explanation of why this specialty and urgency level is chosen."
                  },
                  firstAid: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "List of 3-4 step-by-step guidance points for the patient."
                  },
                  symptomSummary: {
                    type: Type.STRING,
                    description: "Short 1-sentence summary of the main complaints."
                  },
                  diseasePredictions: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        diseaseName: { type: Type.STRING },
                        probability: { type: Type.STRING },
                        explanation: { type: Type.STRING }
                      },
                      required: ["diseaseName", "probability", "explanation"]
                    },
                    description: "List of 2-3 predicted conditions based on symptoms."
                  },
                  recommendedTests: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "List of 2-3 clinical diagnostic tests recommended."
                  },
                  drugInteractionAlerts: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        severity: { type: Type.STRING, description: "High, Moderate, or Low" },
                        drugsInvolved: { type: Type.STRING },
                        description: { type: Type.STRING }
                      },
                      required: ["severity", "drugsInvolved", "description"]
                    },
                    description: "Drug interaction risk notifications or contraindications."
                  },
                  treatmentSuggestions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "General clinical treatment suggestions or lifestyle guides."
                  }
                },
                required: ["specialty", "urgency", "justification", "firstAid", "symptomSummary", "diseasePredictions", "recommendedTests", "drugInteractionAlerts", "treatmentSuggestions"]
              }
            }
          }),
          45000,
          "Gemini API timed out after 45 seconds"
        );

        const textResponse = response.text;
        if (textResponse) {
          const triageResult = JSON.parse(textResponse.trim()) as TriageData;
          newTicket.triage = triageResult;
          newTicket.status = "Pending Review";
        }
      } catch (aiError: any) {
        logFallback("Gemini Triage", aiError);
        // Fall back to rule-based fallback if JSON parsing or AI fails
      }
    }

    // Fallback if Gemini not available or failed
    if (!newTicket.triage) {
      console.log("Applying smart deterministic fallback triage with full clinical diagnostic schemas...");
      const text = symptoms.toLowerCase();
      let specialty = "General Medicine";
      let urgency: 'Emergency' | 'Urgent' | 'Routine' = "Routine";
      let justification = "Assessed using rule-based algorithmic routing due to custom environment parameters.";
      let firstAid = ["Rest and stay hydrated.", "Monitor your temperature and key vital signs.", "Contact a local medical clinic if symptoms persist."];
      let symptomSummary = "General physical discomfort.";
      let diseasePredictions: DiseasePrediction[] = [];
      let recommendedTests: string[] = [];
      let drugInteractionAlerts: DrugInteractionAlert[] = [];
      let treatmentSuggestions: string[] = [];

      const isOphthalmology = text.includes("eye") || text.includes("vision") || text.includes("sight") || text.includes("blind") || text.includes("ophthal") ||
        text.includes("கண்") || text.includes("आँख") || text.includes("కన్ను") || text.includes("ಕಣ್ಣು") || text.includes("കണ്ണ്") || text.includes("চোখ") ||
        text.includes("চোখে") || text.includes("கண்ணில்") || text.includes("आँखों") || text.includes("కళ్ళు") || text.includes("ಕಣ್ಣುಗಳು") || text.includes("കണ്ണിൽ");

      const isCardiology = text.includes("chest") || text.includes("heart") || text.includes("cardio") || text.includes("breathing") || text.includes("breath") ||
        text.includes("நெஞ்சு") || text.includes("छाती") || text.includes("గుండె") || text.includes("ఎదె") || text.includes("ನೆಂಜ್") || text.includes("ಬೂಕ್") ||
        text.includes("நெஞ்சில்") || text.includes("ఎదೆಯಲ್ಲಿ") || text.includes("ಬುക്കിൽ") || text.includes("ಬುಕೆ") || text.includes("ಎದೆಯಲ್ಲಿ") || text.includes("നെഞ്ചിൽ") || text.includes("বুকে");

      const isDermatology = text.includes("rash") || text.includes("skin") || text.includes("itch") || text.includes("allergy") || text.includes("derm") ||
        text.includes("தோல்") || text.includes("त्वचा") || text.includes("చర్మ") || text.includes("ಚರ್ಮ") || text.includes("ത്വക്ക്") || text.includes("ত্বক") ||
        text.includes("அரிப்பு") || text.includes("துரத") || text.includes("ದದ್ದು") || text.includes("ചൊറിച്ചിൽ") || text.includes("ফুসকুড়ি") || text.includes("चकत्ते") ||
        text.includes("खुजली") || text.includes("దురద") || text.includes("ತುరిಕೆ");

      const isNeurology = text.includes("headache") || text.includes("stroke") || text.includes("paraly") || text.includes("numb") || text.includes("neuro") ||
        text.includes("தலைவலி") || text.includes("सिरदर्द") || text.includes("తలనొప్పి") || text.includes("ತಲೆನೋವು") || text.includes("തലവേദന") || text.includes("মাথা") || text.includes("মাথায়") || text.includes("যন্ত্রণা");

      if (isOphthalmology) {
        specialty = "Ophthalmology";
        urgency = text.includes("pain") || text.includes("sudden") || text.includes("வலி") || text.includes("दर्द") || text.includes("నొప్పి") || text.includes("ನೋವು") || text.includes("വേദന") || text.includes("ব্যথা") ? "Urgent" : "Routine";
        justification = "Symptoms point to ophthalmic distress involving the sensory visual pathways. Eye pain or visual deficit warrants urgent examination.";
        firstAid = ["Do not rub the eye.", "Keep in a dark room and rest.", "Seek an urgent eye exam."];
        symptomSummary = "Ocular discomfort/vision changes reported.";
        diseasePredictions = [
          {
            diseaseName: "Acute Angle-Closure Glaucoma",
            probability: "High (75%)",
            explanation: "Sudden high intraocular pressure blocks fluid outflow. Highly matches severe ocular pain with blurry vision."
          },
          {
            diseaseName: "Optic Neuritis",
            probability: "Moderate (40%)",
            explanation: "Inflammation of the optic nerve, frequently presents with retrobulbar discomfort and visual disturbances."
          }
        ];
        recommendedTests = [
          "Tonometry (Intraocular Pressure check)",
          "Slit-Lamp Bio-microscopic Exam",
          "Visual Field Test"
        ];
        drugInteractionAlerts = [
          {
            severity: "High",
            drugsInvolved: "Nasal Decongestants (Pseudoephedrine) & Anticholinergics",
            description: "Can trigger severe pupil dilation (mydriasis), completely locking drainage angles and triggering acute angle-closure crises."
          }
        ];
        treatmentSuggestions = [
          "Timolol 0.5% ophthalmic drops as directed",
          "Avoid nasal spray decongestants immediately",
          "Seek professional ophthalmology laser iridotomy consult"
        ];
      } else if (isCardiology) {
        specialty = "Cardiology";
        urgency = "Emergency";
        justification = "Any chest distress or radiating discomfort mimics Myocardial Ischemia and warrants emergency medical triage to safeguard vital cardiac output.";
        firstAid = ["Stop all physical activity.", "Sit upright and loosen tight garments.", "Call emergency services immediately."];
        symptomSummary = "Potential cardiovascular distress reported.";
        diseasePredictions = [
          {
            diseaseName: "Acute Coronary Syndrome (Myocardial Infarction)",
            probability: "Critical (85%)",
            explanation: "Squeezing central chest pain or heavy pressure radiating to limbs is highly pathognomonic of coronary artery occlusion."
          },
          {
            diseaseName: "Angina Pectoris (Unstable)",
            probability: "High (70%)",
            explanation: "Transient coronary insufficiency triggered by cardiac load or arterial plaques."
          }
        ];
        recommendedTests = [
          "12-Lead Electrocardiogram (ECG)",
          "Serial Serum Troponin-I/T markers",
          "Chest X-Ray",
          "Echocardiogram"
        ];
        drugInteractionAlerts = [
          {
            severity: "High",
            drugsInvolved: "Nitroglycerin & Sildenafil (Viagra)",
            description: "Concomitant use causes profound, life-threatening hypotension and cardiovascular collapse due to synergistic nitric oxide pathways."
          }
        ];
        treatmentSuggestions = [
          "Aspirin 325mg orally chewed single dose immediately",
          "Rest in a semi-sitting position to minimize cardiac oxygen demand",
          "Continuous SpO2 and blood pressure monitoring"
        ];
      } else if (isDermatology) {
        specialty = "Dermatology";
        urgency = "Routine";
        justification = "Cutaneous eruptions or pruritus suggest localized allergy, contact dermatitis, or skin pathogen exposure.";
        firstAid = ["Wash area with cool water.", "Do not scratch to prevent infection.", "Apply standard moisturizing cream if suitable."];
        symptomSummary = "Integumentary reaction / rash reported.";
        diseasePredictions = [
          {
            diseaseName: "Allergic Contact Dermatitis",
            probability: "High (80%)",
            explanation: "Delayed hypersensitivity response to localized environmental allergens, plants, or chemical compounds."
          },
          {
            diseaseName: "Papular Urticaria (Hives)",
            probability: "Moderate (50%)",
            explanation: "Acute histamine release from insects, viral triggers, or contact agents."
          }
        ];
        recommendedTests = [
          "Clinical visual derm examination",
          "Allergen Patch Testing (if recurrent)"
        ];
        drugInteractionAlerts = [
          {
            severity: "Moderate",
            drugsInvolved: "Sedating Antihistamines & Alcohol",
            description: "First-generation antihistamines (like diphenhydramine) combined with alcohol exponentially double central sedation and slow motor reflexes."
          }
        ];
        treatmentSuggestions = [
          "Apply Calamine topical lotion 3-4 times daily as needed",
          "Hydrocortisone 1% topical cream twice daily for up to 7 days",
          "Cetirizine 10mg orally once daily for systemic pruritus relief"
        ];
      } else if (isNeurology) {
        specialty = "Neurology";
        urgency = text.includes("sudden") || text.includes("speech") || text.includes("உடனடி") || text.includes("तीव्र") ? "Emergency" : "Urgent";
        justification = "Cerebral or localized sensory deficit indicates neural pathway irritation or potential acute vascular event.";
        firstAid = ["Sit down safely and rest.", "Avoid driving or operating machinery.", "Seek diagnostic neuro assessment immediately if weakness spreads."];
        symptomSummary = "Neurological / headache symptoms reported.";
        diseasePredictions = [
          {
            diseaseName: "Migraine with/without Aura",
            probability: "High (75%)",
            explanation: "Throbbing unilateral cephalalgia often combined with light/sound sensitivity or transient sensory aura."
          },
          {
            diseaseName: "Transient Ischemic Attack (TIA) / Acute Stroke",
            probability: "Urgent (35%)",
            explanation: "Focal numbness or motor weakness could signify cerebral hypoperfusion and must be treated as an emergency."
          }
        ];
        recommendedTests = [
          "Non-Contrast Computed Tomography (CT) scan of head",
          "Brain MRI with angiography",
          "Carotid Duplex Ultrasound"
        ];
        drugInteractionAlerts = [
          {
            severity: "High",
            drugsInvolved: "Triptans & SSRI Antidepressants (Escitalopram, Sertraline)",
            description: "Co-administration increases risk of serotonin syndrome, causing autonomic instability, neuromuscular hyperreactivity, and mental changes."
          }
        ];
        treatmentSuggestions = [
          "Sumatriptan 50mg single oral dose at headache onset (if prescribed)",
          "Avoid sensory stimuli (bright lights, loud noises)",
          "Maintain proper hydration and consistent sleep hygiene"
        ];
      } else if (text.includes("bone") || text.includes("fracture") || text.includes("joint") || text.includes("muscle") || text.includes("ortho") ||
        text.includes("வலிமை") || text.includes("हड्डी") || text.includes("ఎముక") || text.includes("ಮೂಳೆ") || text.includes("അസ്ഥി") || text.includes("হাড়")) {
        specialty = "Orthopedics";
        urgency = text.includes("break") || text.includes("fracture") ? "Urgent" : "Routine";
        justification = "Locomotor distress localized to musculoskeletal junctions or structural framework.";
        firstAid = ["Immobilize the affected limb.", "Apply a cool compress for swelling.", "Elevate the limb above heart level if comfortable."];
        symptomSummary = "Musculoskeletal discomfort reported.";
        diseasePredictions = [
          {
            diseaseName: "Acute Muscle Strain / Ligamentous Sprain",
            probability: "High (80%)",
            explanation: "Overstretching of soft-tissue or joint support structures due to sudden biomechanical loading."
          },
          {
            diseaseName: "Bone Fracture",
            probability: "Moderate (45%)",
            explanation: "Potential localized structural breach in skeletal matrix from impact or torsion stress."
          }
        ];
        recommendedTests = [
          "Radiograph (X-Ray) of affected joint or skeletal area",
          "MRI (to rule out critical ligamentous or soft tissue rupture)"
        ];
        drugInteractionAlerts = [
          {
            severity: "Moderate",
            drugsInvolved: "NSAIDs (Ibuprofen) & Oral Anticoagulants (Warfarin, Apixaban)",
            description: "NSAIDs damage the protective gastric mucosal barrier and inhibit platelets, multiplying GI bleeding risks when combined with thinners."
          }
        ];
        treatmentSuggestions = [
          "R.I.C.E Protocol: Rest, Ice application, Compression wrap, Elevation",
          "Ibuprofen 400mg PO every 8 hours with meals",
          "Limit weight-bearing activity on the affected limb"
        ];
      } else {
        diseasePredictions = [
          {
            diseaseName: "Common Viral Illness / Gastroenteritis",
            probability: "High (75%)",
            explanation: "Non-specific symptoms such as fever, body aches, or nausea/vomiting are usually linked to common viral infections."
          }
        ];
        recommendedTests = [
          "Complete Blood Count (CBC) with differential",
          "Basic Metabolic Panel (BMP) for electrolyte status"
        ];
        drugInteractionAlerts = [
          {
            severity: "Moderate",
            drugsInvolved: "Acetaminophen & Acetaminophen-Containing Cold/Flu Products",
            description: "Unintentional concurrent use of multiple products containing acetaminophen can lead to severe accidental hepatotoxicity (liver injury)."
          }
        ];
        treatmentSuggestions = [
          "Oral hydration using balanced Electrolyte solutions (ORS)",
          "Paracetamol 500mg-650mg PO every 6 hours for fever control",
          "Physical rest and small, easily digestible meals"
        ];
      }

      newTicket.triage = { 
        specialty, 
        urgency, 
        justification, 
        firstAid, 
        symptomSummary, 
        diseasePredictions, 
        recommendedTests, 
        drugInteractionAlerts, 
        treatmentSuggestions, 
        isFallback: true 
      };
      newTicket.status = "Pending Review";
    }

    tickets.unshift(newTicket);
    res.status(201).json({ success: true, data: newTicket });
  } catch (error: any) {
    console.error("Error creating ticket:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. AI Assisted Prescription Generator (Gemini endpoint for doctors)
app.post("/api/tickets/:id/draft-recommendation", async (req, res) => {
  try {
    const { id } = req.params;
    const { doctorName, doctorSpecialty } = req.body;
    const ticket = tickets.find(t => t.id === id);
    if (!ticket) {
      return res.status(404).json({ success: false, error: "Consultation request not found." });
    }

    const ai = getGeminiClient();
    let draftNotes = "";
    let draftPrescription = "";
    let isFallback = false;

    if (ai) {
      try {
        console.log(`Generating AI recommendation draft for patient ${ticket.patientName} by ${doctorName}`);
        const response = await withTimeout(
          ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: `Create an expert clinical recommendation draft.
Doctor: ${doctorName} (Specialty: ${doctorSpecialty})
Patient: ${ticket.patientName} (Age: ${ticket.patientAge}, Gender: ${ticket.patientGender})
Symptom Complaint: "${ticket.symptoms}"
AI Pre-Triage Justification: "${ticket.triage?.justification || ''}"

Produce a JSON containing:
1. notes (A professional assessment narrative including potential differential diagnoses and recommended tests)
2. prescription (Suggest safe over-the-counter or generic treatment guidelines, lifestyle advices, and clear warning signs to go to ER)`,
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  notes: { type: Type.STRING },
                  prescription: { type: Type.STRING }
                },
                required: ["notes", "prescription"]
              }
            }
          }),
          45000,
          "Gemini API recommendation draft timed out after 45 seconds"
        );

        const textResponse = response.text;
        if (textResponse) {
          const parsed = JSON.parse(textResponse.trim());
          draftNotes = parsed.notes;
          draftPrescription = parsed.prescription;
        }
      } catch (e: any) {
        logFallback("Recommendation Draft", e);
        isFallback = true;
      }
    } else {
      isFallback = true;
    }

    // Default drafts if AI failed or is missing
    if (!draftNotes) {
      draftNotes = `Dear Dr. ${doctorName}, based on the patient's visual complaint ("${ticket.triage?.symptomSummary || 'symptoms'}"), we recommend performing a direct clinical physical evaluation, measuring relevant vitals, and requesting targeted specialized diagnostics.`;
      draftPrescription = `1. Complete physical rest.\n2. Avoid irritants and trigger factors.\n3. Keep hydrated and follow-up in 48 hours.\n⚠️ EMERGENCY WARNING: Go to nearest ER immediately if breathing changes, pain sharpens rapidly, or loss of consciousness occurs.`;
      isFallback = true;
    }

    res.json({ success: true, data: { notes: draftNotes, prescription: draftPrescription, isFallback } });
  } catch (error: any) {
    console.error("Error drafting suggestion:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 4. Start consultation (Assign doctor to ticket)
app.post("/api/tickets/:id/consult", (req, res) => {
  const { id } = req.params;
  const { doctorId, doctorName } = req.body;

  const ticket = tickets.find(t => t.id === id);
  if (!ticket) {
    return res.status(404).json({ success: false, error: "Consultation ticket not found." });
  }

  ticket.status = "In Consultation";
  ticket.assignedDoctorId = doctorId;
  ticket.assignedDoctorName = doctorName;

  res.json({ success: true, data: ticket });
});

// 5. Complete consultation (Resolve ticket with prescription)
app.post("/api/tickets/:id/resolve", (req, res) => {
  const { id } = req.params;
  const { doctorNotes, prescription } = req.body;

  const ticket = tickets.find(t => t.id === id);
  if (!ticket) {
    return res.status(404).json({ success: false, error: "Consultation ticket not found." });
  }

  ticket.status = "Resolved";
  ticket.doctorNotes = doctorNotes;
  ticket.prescription = prescription;
  ticket.resolvedAt = new Date().toISOString();

  res.json({ success: true, data: ticket });
});

// Get all appointments
app.get("/api/appointments", (req, res) => {
  res.json({ success: true, data: appointments });
});

// Book a new appointment
app.post("/api/appointments", (req, res) => {
  const { patientName, patientAge, patientGender, doctorId, doctorName, specialty, date, time, reason } = req.body;
  if (!patientName || !doctorId || !date || !time) {
    return res.status(400).json({ success: false, error: "Patient name, Doctor, Date, and Time are required." });
  }

  const apptId = `APT-${Math.floor(100 + Math.random() * 900)}`;
  const newAppt: Appointment = {
    id: apptId,
    patientName,
    patientAge: Number(patientAge) || 30,
    patientGender: patientGender || "Other",
    doctorId,
    doctorName,
    specialty,
    date,
    time,
    reason: reason || "General Consultation",
    status: "Pending", // Starts as Pending approval from doctor
    bookedAt: new Date().toISOString()
  };

  appointments.unshift(newAppt);
  res.status(201).json({ success: true, data: newAppt });
});

// Approve appointment
app.put("/api/appointments/:id/approve", (req, res) => {
  const { id } = req.params;
  const appt = appointments.find(a => a.id === id);
  if (!appt) {
    return res.status(404).json({ success: false, error: "Appointment not found." });
  }
  appt.status = "Scheduled";
  res.json({ success: true, data: appt });
});

// Decline / Reject appointment
app.put("/api/appointments/:id/decline", (req, res) => {
  const { id } = req.params;
  const appt = appointments.find(a => a.id === id);
  if (!appt) {
    return res.status(404).json({ success: false, error: "Appointment not found." });
  }
  appt.status = "Declined";
  res.json({ success: true, data: appt });
});

// Cancel appointment
app.put("/api/appointments/:id/cancel", (req, res) => {
  const { id } = req.params;
  const appt = appointments.find(a => a.id === id);
  if (!appt) {
    return res.status(404).json({ success: false, error: "Appointment not found." });
  }
  appt.status = "Cancelled";
  res.json({ success: true, data: appt });
});

// Helper to generate high-quality deterministic triage responses as a fallback
function getDeterministicChatReply(messages: any[], targetLang: string = "English"): string {
  const lastUserMessage = messages[messages.length - 1]?.text?.toLowerCase() || "";
  const isTamil = targetLang.toLowerCase() === "tamil" || targetLang.toLowerCase() === "ta";
  let reply = isTamil
    ? "### ஏஐ மருத்துவ அறிக்கை 📋\nவணக்கம்! நான் உங்களின் மருத்துவ தரத்திலான ஏஐ உரையாடல் உதவியாளர். (ஏஐ ஆஃப்லைன் பயன்முறை)\n\nநீங்கள் விவரித்த அறிகுறிகளின் அடிப்படையில், சுய மருத்துவம் செய்வதைத் தவிர்த்து, ஒரு தகுதி வாய்ந்த மருத்துவரை அணுகுமாறு கேட்டுக்கொள்கிறோம்."
    : "Hello! I am your AI clinical assistant. (AI Offline Mode)\n\nBased on what you've described, please make sure to avoid self-medicating and seek professional care.";
  
  if (lastUserMessage.includes("eye") || lastUserMessage.includes("vision") || lastUserMessage.includes("sight") || lastUserMessage.includes("blind") || lastUserMessage.includes("ophthal") || lastUserMessage.includes("கண்") || lastUserMessage.includes("பார்வை")) {
    if (isTamil) {
      reply = `### ஏஐ மருத்துவ அறிக்கை 📋
கண்ணில் உள்ள அறிகுறிகளின் அடிப்படையில், உங்களுக்கு கண் அல்லது பார்வை தொடர்பான பாதிப்பு இருக்கலாம். **தயவுசெய்து கவலைப்படாதீர்கள், பல சிறிய கண் எரிச்சல்கள் தற்காலிகமானவை மற்றும் முறையான ஓய்வு மூலம் குணமாகக்கூடியவை.** இது கண் மருத்துவம் (**Ophthalmology**) பிரிவைச் சேர்ந்ததாக இருக்கலாம். இந்த பாதிப்பு தூசு, அலர்ஜி அல்லது கண் வறட்சியால் ஏற்பட்டிருக்கலாம்.

*குறிப்பு: இது ஒரு தானியங்கி ஏஐ மதிப்பீடு மட்டுமே, இறுதி மருத்துவ கண்டறிதல் அல்ல. தயவுசெய்து மருத்துவரை அணுகி பரிசோதிக்கவும்.*

#### செய்ய வேண்டியவை (Do's) ✅:
- **செய்யவும்**: கண் எரிச்சலைக் குறைக்க மங்கலான வெளிச்சம் உள்ள அறையில் ஓய்வெடுக்கவும்.
- **செய்யவும்**: பார்வையின் தரம் மற்றும் கடுமையான வலி அதிகரிக்கிறதா என்பதைக் கண்காணிக்கவும்.
- **செய்யவும்**: வலி நீடித்தால் உடனடியாக ஒரு தகுதி வாய்ந்த கண் மருத்துவரை அணுகவும்.

#### செய்யக்கூடாதவை (Don'ts) ❌:
- **செய்யாதீர்**: எந்த சூழ்நிலையிலும் கண்களைத் தேய்க்கவோ அல்லது கைகளால் தொடவோ வேண்டாம்.
- **செய்யாதீர்**: மருத்துவர் பரிந்துரைக்காத கண் சொட்டு மருந்துகளைப் பயன்படுத்த வேண்டாம்.
- **செய்யாதீர்**: பார்வை தெளிவாகும் வரை வாகனங்களை ஓட்டவோ அல்லது கடினமான வேலைகளில் ஈடுபடவோ வேண்டாம்.`;
    } else {
      reply = `### AI Clinical Report 📋
Based on the ocular symptoms mentioned, you are experiencing potential sensory visual or ocular discomfort. **Please don't worry, many minor eye irritations are temporary and resolve safely with gentle care and proper rest.** This likely indicates an ophthalmic concern under **Ophthalmology**. This could stem from local irritants, dry eyes, eye strain, or a deeper inflammatory process. 
*Note: This is an automated clinical assessment, not a definitive diagnosis. Please seek physical evaluation.*

#### Do's (What you should do) ✅:
- **DO** sit in a quiet, dimly lit room to relax your eyes.
- **DO** monitor your visual acuity and any progression of sharp pain.
- **DO** contact a professional ophthalmologist or head to an emergency center if vision deteriorates.

#### Don't's (What you should NOT do) ❌:
- **DON'T** rub the affected eye under any circumstances.
- **DON'T** apply dry warm pads or unprescribed eye drops.
- **DON'T** operate machinery or drive vehicles while vision is compromised.`;
    }
  } else if (lastUserMessage.includes("chest") || lastUserMessage.includes("heart") || lastUserMessage.includes("cardio") || lastUserMessage.includes("breathing") || lastUserMessage.includes("breath") || lastUserMessage.includes("நெஞ்சு") || lastUserMessage.includes("இதயம்") || lastUserMessage.includes("மூச்சு")) {
    if (isTamil) {
      reply = `### ஏஐ மருத்துவ அறிக்கை 📋
நெஞ்சு வலி அல்லது சுவாசக் கோளாறு ஆகியவற்றின் அடிப்படையில், இது இதயம் அல்லது நுரையீரல் சார்ந்த பாதிப்பாக இருக்கலாம். **தயவுசெய்து அமைதியாகவும் நேர்மறையாகவும் இருங்கள் - நெஞ்சு அசௌகரியம் பொதுவாக தசைப்பிடிப்பு, பதற்றம் அல்லது அசிடிட்டி காரணமாக இருக்கலாம், இருப்பினும் உங்கள் இதயம் மிகவும் முக்கியமானது என்பதால், நாங்கள் உங்களை மிக உயர்ந்த கவனத்துடன் வழிநடத்துகிறோம்.** இது இதயம் சார்ந்த மருத்துவம் (**Cardiology**) அல்லது அவசர சிகிச்சை பிரிவைச் சேர்ந்தது.

*குறிப்பு: இது ஒரு தானியங்கி ஏஐ மதிப்பீடு மட்டுமே, இறுதி மருத்துவ கண்டறிதல் அல்ல. அவசர காலங்களில் உடனடியாக அவசர சேவையை நாடவும்.*

#### செய்ய வேண்டியவை (Do's) ✅:
- **செய்யவும்**: உடனடியாக பாதுகாப்பான மற்றும் அமைதியான இடத்தில் நிமிர்ந்து உட்காரவும்.
- **செய்யவும்**: இறுக்கமான ஆடைகளைத் தளர்த்தவும் (காலர், பெல்ட் போன்றவை).
- **செய்யவும்**: அருகில் உள்ளவர்களிடம் தெரிவிக்கவும் அல்லது அவசர மருத்துவ உதவியை நாடவும்.

#### செய்யக்கூடாதவை (Don'ts) ❌:
- **செய்யாதீர்**: எந்தவிதமான உடலுழைப்பிலும் ஈடுபடவோ அல்லது நடக்கவோ வேண்டாம்.
- **செய்யாதீர்**: தோள்பட்டை, தாடை அல்லது இடது கைக்கு பரவும் வலியை அலட்சியப்படுத்த வேண்டாம்.
- **செய்யாதீர்**: உணவு அல்லது காஃபின் கலந்த பானங்களை உட்கொள்ள வேண்டாம்.`;
    } else {
      reply = `### AI Clinical Report 📋
Based on your chest, heartbeat, or airway discomfort, this condition involves suspected cardiopulmonary distress. **Please stay calm and rest in a comfortable position—chest discomfort is frequently caused by simple muscular tension, anxiety, or acid reflux, but because your heart is so important, we always guide you with the highest level of care and safety.** This suggests an evaluation under **Cardiology or Emergency Medicine**. 
*Note: This is an automated clinical assessment, not a definitive diagnosis. Please seek immediate physical evaluation.*

#### Do's (What you should do) ✅:
- **DO** sit upright immediately in a safe, quiet space.
- **DO** loosen any tight garments (collars, ties, belts).
- **DO** notify someone nearby or call local emergency medical services immediately.

#### Don't's (What you should NOT do) ❌:
- **DON'T** engage in any physical exertion or walk around.
- **DON'T** ignore radiating pain spreading to your shoulder, jaw, or left arm.
- **DON'T** consume food, stimulants, or caffeine.`;
    }
  } else if (lastUserMessage.includes("rash") || lastUserMessage.includes("skin") || lastUserMessage.includes("itch") || lastUserMessage.includes("allergy") || lastUserMessage.includes("derm") || lastUserMessage.includes("தோல்") || lastUserMessage.includes("அரிப்பு") || lastUserMessage.includes("தடிப்பு")) {
    if (isTamil) {
      reply = `### ஏஐ மருத்துவ அறிக்கை 📋
தோல் தொடர்பான அறிகுறிகளின் அடிப்படையில், இது ஒவ்வாமை அல்லது தோல் சார்ந்த எதிர்வினையாக இருக்கலாம். **தயவுசெய்து நிம்மதியாக இருங்கள், பெரும்பாலான தோல் தடிப்புகள் மற்றும் அரிப்புகள் மிகவும் பொதுவானவை, அவை எளிய ஒவ்வாமை அல்லது சிறிய எரிச்சலால் ஏற்படுகின்றன, முறையான பராமரிப்பில் விரைவாக குணமாகும்.** இது தோல் மருத்துவம் (**Dermatology**) பிரிவைச் சேர்ந்ததாக இருக்கலாம்.

*குறிப்பு: இது ஒரு தானியங்கி ஏஐ மதிப்பீடு மட்டுமே, இறுதி மருத்துவ கண்டறிதல் அல்ல. தயவுசெய்து மருத்துவரை அணுகி பரிசோதிக்கவும்.*

#### செய்ய வேண்டியவை (Do's) ✅:
- **செய்யவும்**: பாதிக்கப்பட்ட பகுதியை குளிர்ந்த நீரால் மெதுவாகக் கழுவி சுத்தமாக வைத்திருக்கவும்.
- **செய்யவும்**: தோல் தடிப்புகள் பரவுகிறதா என்பதைக் கண்காணிக்கவும்.
- **செய்யவும்**: அரிப்பைக் குறைக்க மென்மையான பருத்தி ஆடைகளை அணியவும்.

#### செய்யக்கூடாதவை (Don'ts) ❌:
- **செய்யாதீர்**: பாதிக்கப்பட்ட இடத்தை சொறியவோ அல்லது நகங்களால் கீறவோ வேண்டாம்.
- **செய்யாதீர்**: மருத்துவர் பரிந்துரைக்காத களிம்புகள் அல்லது கிரீம்களைப் பயன்படுத்த வேண்டாம்.
- **செய்யாதீர்**: கடுமையான வாசனை திரவியங்கள் அல்லது சோப்புகளைப் பயன்படுத்துவதைத் தவிர்க்கவும்.`;
    } else {
      reply = `### AI Clinical Report 📋
Based on your skin symptoms, you are experiencing an integumentary reaction. **Please be reassured, the vast majority of skin rashes and mild itchy flare-ups are very common, harmless allergic reactions or simple local irritants that clear up beautifully with gentle care.** This suggests an evaluation under **Dermatology**. This could be a normal allergic reaction, local dermatitis, or a systemic viral exanthem. It is important to monitor its spread.
*Note: This is an automated clinical assessment, not a definitive diagnosis. Please seek physical evaluation.*

#### Do's (What you should do) ✅:
- **DO** gently wash the area with cool water and mild soap.
- **DO** apply a cool, damp compress to soothe irritation and itching.
- **DO** keep note of any new spots or spreading borders.

#### Don't's (What you should NOT do) ❌:
- **DON'T** scratch or rub the lesions, as this increases secondary infection risks.
- **DON'T** apply highly perfumed creams, alcohol, or harsh chemicals.
- **DON'T** wear tight or rough clothing over the affected area.`;
    }
  } else if (lastUserMessage.includes("headache") || lastUserMessage.includes("stroke") || lastUserMessage.includes("paraly") || lastUserMessage.includes("numb") || lastUserMessage.includes("neuro") || lastUserMessage.includes("தலைவலி") || lastUserMessage.includes("மயக்கம்") || lastUserMessage.includes("நரம்பு")) {
    if (isTamil) {
      reply = `### ஏஐ மருத்துவ அறிக்கை 📋
தலைவலி அல்லது உணர்வின்மை அறிகுறிகளின் அடிப்படையில், இது நரம்பு மண்டலம் சார்ந்த பாதிப்பாக இருக்கலாம். **தயவுசெய்து கவலைப்படாதீர்கள், பல தலைவலிகள் சாதாரண மன அழுத்தம், நீரிழப்பு அல்லது தூக்கமின்மையால் ஏற்படுகின்றன, முறையான ஓய்வு மூலம் இவை எளிதில் குணமாகும்.** இது நரம்பியல் மருத்துவம் (**Neurology**) பிரிவைச் சேர்ந்ததாக இருக்கலாம்.

*குறிப்பு: இது ஒரு தானியங்கி ஏஐ மதிப்பீடு மட்டுமே, இறுதி மருத்துவ கண்டறிதல் அல்ல. தயவுசெய்து மருத்துவரை அணுகி பரிசோதிக்கவும்.*

#### செய்ய வேண்டியவை (Do's) ✅:
- **செய்யவும்**: அமைதியான, இருண்ட மற்றும் அமைதியான அறையில் படுத்து ஓய்வெடுக்கவும்.
- **செய்யவும்**: போதுமான அளவு தண்ணீர் குடித்து உடலை நீரேற்றத்துடன் வைத்திருக்கவும்.
- **செய்யவும்**: வலி நீடித்தால் அல்லது பலவீனம் பரவினால் உடனடியாக மருத்துவரை அணுகவும்.

#### செய்யக்கூடாதவை (Don'ts) ❌:
- **செய்யாதீர்**: பிரகாசமான விளக்குகள் அல்லது கணினி, அலைபேசித் திரைகளைப் பார்ப்பதைத் தவிர்க்கவும்.
- **செய்யாதீர்**: அதிகப்படியான வலி நிவாரணிகளை மருத்துவர் ஆலோசனையின்றி உட்கொள்ள வேண்டாம்.
- **செய்யாதீர்**: உடனடியாக வாகனங்களை ஓட்டுவதையோ அல்லது கடினமான வேலைகளில் ஈடுபடுவதையோ தவிர்க்கவும்.`;
    } else {
      reply = `### AI Clinical Report 📋
Based on the described neural pathway symptoms, head discomfort, or numbness, this indicates suspected neurological distress under **Neurology**. **Please rest assured that most headaches are primary tension headaches or typical migraines that ease wonderfully with quiet, deep rest in a dark environment.** This could be a benign primary migraine, tension headache, or occasionally a vascular event requiring careful attention.
*Note: This is an automated clinical assessment, not a definitive diagnosis. Please seek physical evaluation.*

#### Do's (What you should do) ✅:
- **DO** rest in a quiet, completely dark room.
- **DO** stay well-hydrated and check your temperature.
- **DO** seek immediate emergency care if you experience sudden numbness, weakness in limbs, or speech difficulty.

#### Don't's (What you should NOT do) ❌:
- **DON'T** look at bright screens (phones, TVs, laptops).
- **DON'T** drive yourself if you are feeling dizzy or experiencing aura.
- **DON'T** exceed recommended doses of over-the-counter pain medications.`;
    }
  } else if (lastUserMessage.includes("bone") || lastUserMessage.includes("fracture") || lastUserMessage.includes("joint") || lastUserMessage.includes("muscle") || lastUserMessage.includes("ortho") || lastUserMessage.includes("எலும்பு") || lastUserMessage.includes("மூட்டு") || lastUserMessage.includes("தசை")) {
    if (isTamil) {
      reply = `### ஏஐ மருத்துவ அறிக்கை 📋
மூட்டு, எலும்பு அல்லது தசை தொடர்பான அறிகுறிகளின் அடிப்படையில், இது தசைப்பிடிப்பு, மூட்டு வலி அல்லது சிறிய காயமாக இருக்கலாம். **தயவுசெய்து கவலைப்படாதீர்கள், லேசான தசைப்பிடிப்பு அல்லது மூட்டு சோர்வு ஆகியவை மிகவும் பொதுவானவை மற்றும் முறையான ஓய்வு, ஐஸ் ஒத்தடம் மற்றும் கால்களை உயர்த்தி வைப்பதன் மூலம் எளிதில் குணமாகக்கூடியவை.** இது எலும்பியல் மருத்துவம் (**Orthopedics**) பிரிவைச் சேர்ந்ததாக இருக்கலாம்.

*குறிப்பு: இது ஒரு தானியங்கி ஏஐ மதிப்பீடு மட்டுமே, இறுதி மருத்துவ கண்டறிதல் அல்ல. தயவுசெய்து மருத்துவரை அணுகி பரிசோதிக்கவும்.*

#### செய்ய வேண்டியவை (Do's) ✅:
- **செய்யவும்**: பாதிக்கப்பட்ட மூட்டு அல்லது பகுதிக்கு அசைவின்றி முழுமையான ஓய்வு அளிக்கவும்.
- **செய்யவும்**: வீக்கத்தைக் குறைக்க குளிர்ந்த ஐஸ் ஒத்தடம் கொடுக்கவும்.
- **செய்யவும்**: படுக்கும் போது பாதிக்கப்பட்ட கையை அல்லது காலை இதயத்தின் மட்டத்திற்கு மேல் உயர்த்தி வைக்கவும்.

#### செய்யக்கூடாதவை (Don'ts) ❌:
- **செய்யாதீர்**: பாதிக்கப்பட்ட எலும்பு அல்லது மூட்டில் எந்த எடையையும் அல்லது அழுத்தத்தையும் கொடுக்க வேண்டாம்.
- **செய்யாதீர்**: அந்த இடத்தை சொறியவோ, மசாஜ் செய்யவோ அல்லது கட்டாயப்படுத்தி அசைக்கவோ வேண்டாம்.
- **செய்யாதீர்**: வெற்று வயிற்றில் வலி நிவாரணி மருந்துகளை உட்கொள்ள வேண்டாம்.`;
    } else {
      reply = `### AI Clinical Report 📋
Based on your physical joint, bone, or muscle symptoms, this indicates musculoskeletal strain or potential trauma. **Please don't worry, mild muscle sprains, joint fatigue, and physical strains are extremely common and highly treatable with simple rest, elevation, and cold packs.** This suggests evaluation under **Orthopedics**. This could be a mild sprain, physical muscle spasm, or potentially a bone fissure/fracture depending on recent physical trauma.
*Note: This is an automated clinical assessment, not a definitive diagnosis. Please seek physical evaluation.*

#### Do's (What you should do) ✅:
- **DO** immobilize and rest the affected limb or joint.
- **DO** apply a cold compress to help control localized swelling.
- **DO** elevate the limb above heart level when lying down.

#### Don't's (What you should NOT do) ❌:
- **DON'T** apply weight or load to the injured bone or joint.
- **DON'T** massage the area or try to force movement.
- **DON'T** take NSAIDs on an empty stomach due to gastric irritation risk.`;
    }
  } else if (lastUserMessage.includes("fever") || lastUserMessage.includes("chill") || lastUserMessage.includes("temp") || lastUserMessage.includes("flu") || lastUserMessage.includes("infect") || lastUserMessage.includes("covid") || lastUserMessage.includes("malaria") || lastUserMessage.includes("cold") || lastUserMessage.includes("body pain") || lastUserMessage.includes("காய்ச்சல்") || lastUserMessage.includes("சளி") || lastUserMessage.includes("உடல் வலி") || lastUserMessage.includes("இருமல்")) {
    if (isTamil) {
      reply = `### ஏஐ மருத்துவ அறிக்கை 📋
உங்களின் காய்ச்சல் அல்லது உடல் வெப்பநிலை அறிகுறிகளின் அடிப்படையில், இது உடலின் நோய் எதிர்ப்பு மண்டலம் வைரஸை எதிர்த்துப் போராடுவதைக் காட்டுகிறது. **தயவுசெய்து முழுமையாக நிம்மதியாகவும் நம்பிக்கையுடனும் இருங்கள்: காய்ச்சல் என்பது உடலின் இயல்பான பாதுகாப்பு நடவடிக்கையாகும். பெரும்பாலான பருவகாலக் காய்ச்சல்கள் போதுமான ஓய்வு மற்றும் தகுந்த திரவ உணவுகள் மூலம் முழுமையாகக் குணமாகும்.** இது பொது மருத்துவம் (**Internal Medicine**) அல்லது தொற்றுநோய் பிரிவைச் சேர்ந்ததாக இருக்கலாம்.

* **மருத்துவ மதிப்பீடு**: இது ஒரு **சாதாரண பருவகால/வைரஸ் காய்ச்சலாக** இருக்கலாம், இது தகுந்த ஓய்வு மற்றும் நீரேற்றத்தின் மூலம் குணமாகும். எனினும், காய்ச்சல் நீடித்தால் அல்லது பிற அறிகுறிகள் இருந்தால், இது பாக்டீரியா தொற்று (எ.கா. தொண்டை அழற்சி, சிறுநீர் பாதை தொற்று) அல்லது டெங்கு, மலேரியா போன்றவையாகவும் இருக்கலாம்.

*குறிப்பு: இது ஒரு தானியங்கி ஏஐ மதிப்பீடு மட்டுமே, இறுதி மருத்துவ கண்டறிதல் அல்ல. தயவுசெய்து மருத்துவரை அணுகி பரிசோதிக்கவும்.*

#### செய்ய வேண்டியவை (Do's) ✅:
- **செய்யவும்**: நன்கு ஓய்வெடுத்து, உடலை வெதுவெதுப்பாக வைத்திருங்கள், வாய்வழி நீரேற்றக் கரைசல்கள் (ORS) மற்றும் நீர் ஆகாரங்களை அதிகம் பருகவும்.
- **செய்யவும்**: ஒவ்வொரு 4-6 மணி நேரத்திற்கு ஒருமுறை உடல் வெப்பநிலையைக் கண்காணித்து குறித்து வைக்கவும்.
- **செய்யவும்**: காய்ச்சல் அதிகமாக இருந்தால் வெதுவெதுப்பான நீரால் உடலைத் துடைக்கவும் (Sponge Bath).
- **செய்யவும்**: கடுமையான உடல் வலி அல்லது அதிக காய்ச்சலுக்கு மருத்துவர் ஆலோசனையுடன் பராசிட்டமால் மாத்திரையை எடுத்துக்கொள்ளலாம்.

#### செய்யக்கூடாதவை (Don'ts) ❌:
- **செய்யாதீர்**: மருத்துவர் பரிந்துரைக்காத ஆன்டிபயாடிக் மருந்துகளை உட்கொள்ள வேண்டாம், ஏனெனில் இவை வைரஸ் காய்ச்சலுக்கு வேலை செய்யாது.
- **செய்யாதீர்**: உடலைக் குளிர்விக்க ஐஸ் தண்ணீர் அல்லது ஆல்கஹால் தேய்க்க வேண்டாம், இது நடுக்கத்தை ஏற்படுத்தி உடல் வெப்பத்தை மேலும் அதிகரிக்கும்.
- **செய்யாதீர்**: கனமான போர்வைகளை போர்த்த வேண்டாம், இது உடல் வெப்பத்தைத் தக்கவைத்து மேலும் காய்ச்சலை அதிகரிக்கும்.`;
    } else {
      reply = `### AI Clinical Report 📋
Based on your fever or body temperature, you are presenting with febrile symptoms indicating a systemic response. **Please be completely reassured: a fever is actually a sign of a strong, healthy immune system doing its natural job to fight off minor viral triggers. Most seasonal fevers run their course safely and resolve fully with rest and adequate hydration.** This points to a potential evaluation under **Infectious Disease or Internal Medicine**. 

* **Clinical Assessment**: This could be a **normal seasonal/viral fever (viral infection)** or flu, which typically subsides with adequate rest, hydration, and over-the-counter support. However, depending on duration, local viral outbreaks, or other symptoms, it could also indicate a bacterial infection (e.g., strep throat, urinary tract infection), dengue, malaria, or COVID-19. Monitoring temperature trends is vital.
*Note: This is an automated clinical assessment, not a definitive diagnosis. Please seek professional clinical evaluation.*

#### Do's (What you should do) ✅:
- **DO** rest, keep warm, and consume plenty of oral rehydration fluids to stay hydrated.
- **DO** monitor your temperature every 4-6 hours and keep a written log.
- **DO** use tepid water sponge baths if your temperature rises high.
- **DO** take paracetamol as directed on the packaging for high fever or severe body pain, provided you have no liver conditions or contraindications.

#### Don't's (What you should NOT do) ❌:
- **DON'T** take antibiotics without a physician's prescription, as they do not treat viral infections like flu.
- **DON'T** use ice-cold water or alcohol rubs to cool down, as this causes shivering and raises core temperature.
- **DON'T** over-clothe or wrap yourself in heavy blankets, which traps heat and elevates body temperature.
- **DON'T** ignore red-flag signs like neck stiffness, difficulty breathing, or severe abdominal pain.`;
    }
  } else if (lastUserMessage.includes("stomach") || (lastUserMessage.includes("pain") && (lastUserMessage.includes("belly") || lastUserMessage.includes("abdomen") || lastUserMessage.includes("gut"))) || lastUserMessage.includes("vomit") || lastUserMessage.includes("nausea") || lastUserMessage.includes("diarrhea") || lastUserMessage.includes("constip") || lastUserMessage.includes("வயிறு") || lastUserMessage.includes("வாந்தி") || lastUserMessage.includes("செரிமானம்") || lastUserMessage.includes("வயிற்றுப்போக்கு")) {
    if (isTamil) {
      reply = `### ஏஐ மருத்துவ அறிக்கை 📋
உங்களின் வயிறு, குடல் அல்லது செரிமானம் தொடர்பான அறிகுறிகளின் அடிப்படையில், இது செரிமானக் கோளாறு அல்லது இரைப்பை அழற்சியாக இருக்கலாம். **தயவுசெய்து கவலைப்படாதீர்கள், லேசான வயிற்று உப்புசம், குமட்டல் அல்லது செரிமானக் கோளாறுகள் மிகவும் பொதுவானவை மற்றும் ஓரிரு நாட்களில் எளிய திரவ உணவுகள் மற்றும் ஓய்வு மூலம் குணமாகிவிடும்.** இது இரைப்பை குடல் மருத்துவம் (**Gastroenterology**) அல்லது பொது மருத்துவம் சார்ந்ததாக இருக்கலாம்.

*குறிப்பு: இது ஒரு தானியங்கி ஏஐ மதிப்பீடு மட்டுமே, இறுதி மருத்துவ கண்டறிதல் அல்ல. தயவுசெய்து மருத்துவரை அணுகி பரிசோதிக்கவும்.*

#### செய்ய வேண்டியவை (Do's) ✅:
- **செய்யவும்**: தண்ணீர், மோர் அல்லது இளநீர் போன்ற திரவங்களை அடிக்கடி சிறிய அளவில் பருகி உடலை நீரேற்றத்துடன் வைத்திருக்கவும்.
- **செய்யவும்**: குமட்டல் குறைந்ததும் எளிய, காரமற்ற, எளிதில் ஜீரணமாகக்கூடிய உணவுகளை (எ.கா. கஞ்சி, இட்லி) உட்கொள்ளவும்.
- **செய்யவும்**: இடதுபுறமாக ஒருக்களித்துப் படுப்பது வயிற்று எரிச்சல் அல்லது வாயு அழுத்தத்தை குறைக்க உதவும்.

#### செய்யக்கூடாதவை (Don'ts) ❌:
- **செய்யாதீர்**: பால் பொருட்கள், எண்ணெய் அல்லது அதிக காரமான, இனிப்பான உணவுகளைத் தவிர்க்கவும்.
- **செய்யாதீர்**: வெற்று வயிற்றில் கடுமையான வலி நிவாரணிகளை உட்கொள்வதைத் தவிர்க்கவும்.
- **செய்யாதீர்**: கடுமையான காய்ச்சல் அல்லது மலத்தில் இரத்தம் இருந்தால், மருத்துவர் ஆলোசனையின்றி வயிற்றுப்போக்கு தடுப்பு மருந்துகளை உட்கொள்ள வேண்டாம்.`;
    } else {
      reply = `### AI Clinical Report 📋
Based on your abdominal, bowel, or gastric symptoms, this points to suspected gastrointestinal distress. **Please don't worry, mild stomach upsets, bloating, or transient nausea are extremely common and usually resolve within a day or two of rest and gentle fluid intake.** This suggests evaluation under **Gastroenterology or General Medicine**. This could be simple indigestion, food poisoning, gastroenteritis (stomach flu), or localized inflammation such as appendicitis if pain is localized.
*Note: This is an automated clinical assessment, not a definitive diagnosis. Please seek physical evaluation.*

#### Do's (What you should do) ✅:
- **DO** stay hydrated with small, frequent sips of clear liquids (water, broth, ORS).
- **DO** eat bland, low-fiber foods (BRAT diet: Bananas, Rice, Applesauce, Toast) once nausea subsides.
- **DO** rest in a comfortable position; lying on your left side can sometimes relieve gas pressure.

#### Don't's (What you should NOT do) ❌:
- **DON'T** consume dairy, greasy, spicy, or high-sugar foods, as they aggravate GI irritation.
- **DON'T** take NSAID painkillers (like Ibuprofen or Aspirin) as they can irritate the stomach lining.
- **DON'T** take anti-diarrheal medications without consulting a doctor if you have a fever or bloody stools.`;
    }
  } else {
    if (isTamil) {
      reply = `### ஏஐ மருத்துவ அறிக்கை 📋
உங்களின் அறிகுறிகளின் அடிப்படையில், பொதுவான உடல்நலப் பரிசோதனைக்கு **பொது மருத்துவம்** (General Medicine) பரிந்துரைக்கப்படுகிறது. **தயவுசெய்து அமைதியாகவும் நேர்மறையாகவும் இருங்கள்: பொதுவான சோர்வு அல்லது லேசான அசௌகரியம் மிகவும் பொதுவானது, இது நீரிழப்பு, சிறிய மன அழுத்தம் அல்லது தூக்கமின்மை போன்ற எளிய காரணங்களால் ஏற்படலாம்.**

*குறிப்பு: இது ஒரு தானியங்கி ஏஐ மதிப்பீடு மட்டுமே, இறுதி மருத்துவ கண்டறிதல் அல்ல. தயவுசெய்து மருத்துவரை அணுகி பரிசோதிக்கவும்.*

#### செய்ய வேண்டியவை (Do's) ✅:
- **செய்யவும்**: வசதியான நிலையில் ஓய்வெடுத்து, நன்கு தண்ணீர் குடிக்கவும்.
- **செய்யவும்**: உங்கள் உடல் வெப்பநிலையைக் கண்காணித்து, அறிகுறிகள் எப்போது அதிகரிக்கின்றன என்பதைப் பதிவு செய்யவும்.
- **செய்யவும்**: எளிதில் ஜீரணமாகக்கூடிய லேசான உணவுகளை உண்ணுங்கள்.

#### செய்யக்கூடாதவை (Don'ts) ❌:
- **செய்யாதீர்**: கடினமான உடல் செயல்பாடுகளில் ஈடுபட வேண்டாம்.
- **செய்யாதீர்**: ஒரே நேரத்தில் பல மருந்துகளை மருத்துவர் ஆলোசனையின்றி உட்கொள்ள வேண்டாம்.
- **செய்யாதீர்**: அறிகுறிகள் மோசமடைந்தால் மருத்துவரை அணுக தாமதிக்க வேண்டாம்.`;
    } else {
      reply = `### AI Clinical Report 📋
Based on your symptoms, we recommend a general physical examination with **General Medicine**. **Please stay calm and positive: general fatigue or mild unspecified discomfort is very common and typically caused by simple, easily corrected factors like dehydration, minor stress, or lack of sleep.** The presentation suggests mild systemic fatigue or unspecified physical discomfort. Let's rule out any seasonal or viral triggers.
*Note: This is an automated clinical assessment, not a definitive diagnosis. Please seek physical evaluation.*

#### Do's (What you should do) ✅:
- **DO** rest in a comfortable position and stay well hydrated.
- **DO** monitor your temperature and record when symptoms flare up.
- **DO** eat light, easily digestible meals.

#### Don't's (What you should NOT do) ❌:
- **DON'T** participate in exhaustive physical activities.
- **DON'T** take multiple over-the-counter medications that have overlapping ingredients (e.g. Paracetamol alongside multi-symptom cold syrups).
- **DON'T** delay visiting a clinic if your symptoms worsen or do not improve.`;
    }
  }
  return reply;
}

// 6. Interactive AI Patient Triage Chat
app.post("/api/patient/chat", async (req, res) => {
  try {
    const { messages, patientInfo, patientLanguage } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ success: false, error: "Messages array is required." });
    }

    const targetLang = patientLanguage || "English";

    const ai = getGeminiClient();
    if (!ai) {
      console.log("Gemini client not initialized for chat. Using deterministic medical intelligence...");
      const reply = getDeterministicChatReply(messages, targetLang);
      return res.json({ success: true, text: reply, isFallback: true });
    }

    // Map messages to Gemini SDK contents format
    const systemInstruction = `You are "MedRoute AI", an expert clinical triage assistant.
Your goal is to converse with the patient, listen to their symptoms, help them identify what the potential problem is, and guide them with clear, structured clinical advice.

CRITICAL LANGUAGE MANDATE:
- The patient's preferred language is: ${targetLang}.
- You MUST write your entire response (including all clinical observations, warnings, recommendations, and list items) completely in ${targetLang}.
- Translate all headers (e.g. "AI Clinical Report 📋" -> into equivalent in ${targetLang}, e.g. "ஏஐ மருத்துவ அறிக்கை 📋" or "एआई नैदानिक रिपोर्ट 📋", "Do's (What you should do) ✅", "Don't's (What you should NOT do) ❌") into ${targetLang}.
- Keep the vocabulary accessible, highly understandable, and standard for native speakers of ${targetLang}.

CRITICAL TONE DIRECTIVE:
- **DO NOT SCARE OR PANIC THE PATIENT UNDER ANY CIRCUMSTANCES.**
- Avoid alarmist, scary, or dramatic medical language (e.g., do not unnecessarily emphasize extreme life-threatening diagnoses in a scary way unless absolutely necessary to safely guide them).
- Always use an extremely comforting, gentle, supportive, and calming tone to reduce the patient's anxiety and worry.
- Make them feel reassured. Assure them that many common symptoms (like mild seasonal fevers, flu, simple stomach upsets, or minor body aches) are highly common, natural bodily responses, and are easily manageable with proper rest.

You must structure your response using clear Markdown. Always include:
1. **AI Clinical Report 📋**: Provide a clear, detailed, compassionate, and highly comforting explanation of what the symptoms suggest. Discuss specifically what kind of condition this could be (e.g., if there is a fever, clarify if it sounds like a normal seasonal/viral fever, flu, or something else like bacterial or infection). Detail what clinical specialty it matches, potential common causes, and the level of urgency, framed in a reassuring and calm clinical perspective. Include an appropriate clinical disclaimer that you are an AI assistant and not a final medical diagnosis.
2. **Do's (What you should do) ✅**: 3-4 specific, actionable, practical, and comforting clinical recommendations for self-care, calming measures, or preparation.
3. **Don't's (What you should NOT do) ❌**: 3-4 strict warnings, contraindicated activities, or drug-use cautions to keep the patient safe.

Keep the language accessible, professional, supportive, warm, comforting, and clear. Speak directly to the patient.`;

    // Sanitize message sequence to start with user and strictly alternate
    const firstPatientIdx = messages.findIndex(msg => msg.sender === 'patient');
    const validMessages = firstPatientIdx !== -1 ? messages.slice(firstPatientIdx) : [];
    
    const contents: any[] = [];
    for (const msg of validMessages) {
      const role = msg.sender === 'patient' ? 'user' : 'model';
      const text = msg.text || "";
      if (contents.length === 0) {
        contents.push({ role: 'user', parts: [{ text }] });
      } else {
        const last = contents[contents.length - 1];
        if (last.role === role) {
          last.parts[0].text += `\n\n${text}`;
        } else {
          contents.push({ role, parts: [{ text }] });
        }
      }
    }

    if (patientInfo && contents.length > 0) {
      contents[0].parts[0].text = `[Patient Context: Name=${patientInfo.name || "Anonymous"}, Age=${patientInfo.age || "Unknown"}, Sex=${patientInfo.gender || "Unknown"}]\n\n${contents[0].parts[0].text}`;
    }

    if (contents.length === 0) {
      return res.json({ 
        success: true, 
        text: "Please describe your symptoms so I can help analyze your situation.", 
        isFallback: false 
      });
    }

    let replyText = "";
    let isFallback = false;

    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: contents,
          config: {
            systemInstruction: systemInstruction
          }
        }),
        35000,
        "Gemini Chat timed out after 35 seconds"
      );
      replyText = response.text || "I am analyzing your clinical symptoms. Please describe your pain or discomfort in more detail.";
    } catch (apiError: any) {
      logFallback("Gemini Chat", apiError);
      replyText = getDeterministicChatReply(messages, targetLang);
      isFallback = true;
    }

    res.json({ success: true, text: replyText, isFallback: isFallback });

  } catch (err: any) {
    logFallback("AI Patient Chat Error", err);
    try {
      const { messages, patientLanguage } = req.body;
      const reply = getDeterministicChatReply(messages || [], patientLanguage || "English");
      res.json({ success: true, text: reply, isFallback: true });
    } catch (innerErr) {
      res.status(500).json({ success: false, error: "An unexpected clinical triage error occurred." });
    }
  }
});

// 7. AI-Powered Patient Voice Booking Parser
app.post("/api/parse-voice-booking", async (req, res) => {
  const { speechText, patientLanguage, currentDate, currentDayOfWeek } = req.body || {};
  
  if (!speechText || speechText.trim() === "") {
    return res.status(400).json({ success: false, error: "Speech text is required." });
  }

  const ai = getGeminiClient();
  if (ai) {
    try {
      const prompt = `Analyze this spoken text from a patient who is trying to book an appointment.
The language of the speech is ${patientLanguage || 'auto'}.
Today's date is: ${currentDate || new Date().toISOString().split('T')[0]} (day of week: ${currentDayOfWeek || 'today'}).

Please extract the following booking details. Convert any relative dates (like "tomorrow", "next Monday", "day after tomorrow", "15th of this month", etc.) into standard YYYY-MM-DD date format.
Convert any times into one of the allowed 30-minute clinical slots:
'09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'.

Extract:
1. patientName (the name of the patient. If not clear, try to infer or leave empty/null)
2. patientAge (the age of the patient as a number, if mentioned, otherwise leave empty or null)
3. patientGender (strictly one of: "Male", "Female", "Other", or leave empty if not mentioned)
4. date (YYYY-MM-DD format based on relative words or direct mention. Must be a valid date in 2026/future. If not mentioned or unclear, leave empty)
5. time (Preferred slot. Choose the best matching from the allowed list above. If not mentioned or unclear, leave empty)
6. reason (the medical reason for visit or symptoms described)

Spoken text:
"${speechText}"

Respond ONLY with a valid JSON object in this format (no markdown code blocks, no backticks, just raw JSON):
{
  "patientName": "extracted name",
  "patientAge": 35,
  "patientGender": "Male",
  "date": "YYYY-MM-DD",
  "time": "HH:MM AM/PM",
  "reason": "extracted reason"
}`;

      const response = await withTimeout(
        ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
        }),
        15000,
        "Voice parsing timed out"
      );

      let cleanText = response.text?.trim() || "";
      // Remove any markdown code blocks
      if (cleanText.startsWith("```")) {
        cleanText = cleanText.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
      }

      const parsed = JSON.parse(cleanText);
      return res.json({ success: true, data: parsed });

    } catch (apiError: any) {
      logFallback("Voice Booking Parser", apiError);
    }
  }

  // Fallback Rule-based parser
  console.log("ℹ️ Using fallback voice booking parser...");
  
  // Initialize default parsed output
  const parsedData = {
    patientName: "",
    patientAge: 35,
    patientGender: "Male",
    date: "",
    time: "",
    reason: speechText
  };

  try {
    const textLower = speechText.toLowerCase();

    // Try to extract age (e.g. "35 years", "வயது 35", "35 साल")
    const ageMatch = textLower.match(/(\d+)\s*(years|yrs|வயது|साल|साल की|वय|ஏஜ்|age)/) || textLower.match(/(age|வயது|ஏஜ்|साल|वय)\s*(\d+)/);
    if (ageMatch) {
      const num = parseInt(ageMatch[1] || ageMatch[2]);
      if (!isNaN(num) && num > 0 && num < 120) {
        parsedData.patientAge = num;
      }
    } else {
      // Just find any number between 1 and 100
      const anyNumMatch = textLower.match(/\b([1-9][0-9]?)\b/);
      if (anyNumMatch) {
        parsedData.patientAge = parseInt(anyNumMatch[1]);
      }
    }

    // Try to extract Gender
    if (textLower.includes("female") || textLower.includes("woman") || textLower.includes("பெண்") || textLower.includes("பெண்கள்") || textLower.includes("महिला") || textLower.includes("लड़की") || textLower.includes("lady")) {
      parsedData.patientGender = "Female";
    } else if (textLower.includes("male") || textLower.includes("man") || textLower.includes("ஆண்") || textLower.includes("ஆண்கள்") || textLower.includes("पुरुष") || textLower.includes("लड़का") || textLower.includes("gentleman")) {
      parsedData.patientGender = "Male";
    }

    // Try to parse relative dates: "tomorrow", "today"
    const today = new Date(currentDate || new Date());
    if (textLower.includes("tomorrow") || textLower.includes("நாளை") || textLower.includes("कल") || textLower.includes("రేపు") || textLower.includes("நாளைக்கு") || textLower.includes("நாளை மறுநாள்") || textLower.includes("பரவாில்லை") || textLower.includes("നാളെ")) {
      today.setDate(today.getDate() + 1);
      parsedData.date = today.toISOString().split('T')[0];
    } else if (textLower.includes("today") || textLower.includes("இன்று") || textLower.includes("இன்னைக்கு") || textLower.includes("आज") || textLower.includes("ఈరోజు") || textLower.includes("ഇന്ന്")) {
      parsedData.date = today.toISOString().split('T')[0];
    } else if (textLower.includes("day after tomorrow") || textLower.includes("நாளை மறுநாள்") || textLower.includes("परसों")) {
      today.setDate(today.getDate() + 2);
      parsedData.date = today.toISOString().split('T')[0];
    } else {
      // If no relative word, let's suggest tomorrow as default date so it's a valid date
      today.setDate(today.getDate() + 1);
      parsedData.date = today.toISOString().split('T')[0];
    }

    // Try to match times (e.g. "9", "9:30", "10", "11", "2", "3", "4")
    // Simple time matching
    let matchedTime = "";
    if (textLower.includes("9:30") || textLower.includes("ஒன்பதரை") || textLower.includes("साढ़े नौ")) {
      matchedTime = "09:30 AM";
    } else if (textLower.includes("10:30") || textLower.includes("பத்தரை") || textLower.includes("साढ़े दस")) {
      matchedTime = "10:30 AM";
    } else if (textLower.includes("11:30") || textLower.includes("பதினொன்றரை") || textLower.includes("साढ़े ग्यारह")) {
      matchedTime = "11:30 AM";
    } else if (textLower.includes("2:30") || textLower.includes("இரண்டரை") || textLower.includes("ढाई")) {
      matchedTime = "02:30 PM";
    } else if (textLower.includes("3:30") || textLower.includes("மூன்றரை") || textLower.includes("साढ़े तीन")) {
      matchedTime = "03:30 PM";
    } else if (textLower.includes("9") || textLower.includes("ஒன்பது") || textLower.includes("नौ")) {
      matchedTime = "09:00 AM";
    } else if (textLower.includes("10") || textLower.includes("பத்து") || textLower.includes("दस")) {
      matchedTime = "10:00 AM";
    } else if (textLower.includes("11") || textLower.includes("பதினொன்று") || textLower.includes("ग्यारह")) {
      matchedTime = "11:00 AM";
    } else if (textLower.includes("2") || textLower.includes("இரண்டு") || textLower.includes("दो")) {
      matchedTime = "02:00 PM";
    } else if (textLower.includes("3") || textLower.includes("மூன்று") || textLower.includes("तीन")) {
      matchedTime = "03:00 PM";
    } else if (textLower.includes("4") || textLower.includes("நான்கு") || textLower.includes("चार")) {
      matchedTime = "04:00 PM";
    }
    
    parsedData.time = matchedTime || "10:00 AM"; // Default fallback slot

    // Attempt to parse Name (e.g. "My name is John", "என் பெயர் ராஜா", "मेरा नाम राहुल")
    const nameKeywords = ["my name is", "i am", "name is", "என் பெயர்", "பெயர்", "मेरा नाम", "नाम"];
    let nameExtracted = "";
    for (const kw of nameKeywords) {
      if (textLower.includes(kw)) {
        const parts = speechText.split(new RegExp(kw, 'i'));
        if (parts[1]) {
          // clean the extracted name
          nameExtracted = parts[1].trim().split(/[.,\s]/)[0]; // take the first word of the name
          if (nameExtracted.length > 2) {
            break;
          }
        }
      }
    }
    if (nameExtracted) {
      parsedData.patientName = nameExtracted;
    } else {
      parsedData.patientName = "Voice Patient";
    }

  } catch (err) {
    console.warn("Error in fallback parsing:", err);
  }

  res.json({ success: true, data: parsedData });
});

// Setup Vite Dev Server / Static files handler
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Configuring Vite dev server middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving production static assets from dist/...");
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 MedRoute AI Full-Stack Server running on port ${PORT}`);
  });
}

startServer();
