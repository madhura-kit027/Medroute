import React, { useState, useEffect, useRef } from "react";
import { 
  Activity, 
  HeartPulse, 
  Eye, 
  Sparkles, 
  Brain, 
  Stethoscope, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  User, 
  Plus, 
  ArrowRight, 
  FileText, 
  Wand2, 
  Send, 
  Check, 
  RotateCcw,
  Search,
  ChevronRight,
  ShieldAlert,
  Sliders,
  Award,
  Pill,
  FlaskConical,
  Copy,
  MessageSquare,
  MessageCircle,
  Phone,
  MapPin,
  Calendar,
  CalendarClock,
  Lock,
  LogOut,
  Globe,
  Volume2,
  VolumeX,
  Mic
} from "lucide-react";
import { DOCTORS, SPECIALTY_ICONS, SAMPLE_SYMPTOM_TEMPLATES, Doctor } from "./data";
import { Ticket, Appointment } from "./types";

const WELCOME_MESSAGES: { [key: string]: string } = {
  en: `### Welcome to MedRoute AI Symptom Checker 🩺

I am your clinical-grade interactive triage assistant. Describe your symptoms or ask any health concerns in your own words. 

I will analyze your symptoms and provide:
1. **AI Clinical Report 📋**: An analysis explaining if this sounds like a normal seasonal/viral fever or something else (infection, flu, etc.), potential causes, and urgency level.
2. **Do's (What you should do) ✅**: Actionable steps to guide your immediate recovery.
3. **Don'ts (What you should NOT do) ❌**: Strict precautions to keep you safe.

*Note: This is an AI assessment. For critical emergencies, please contact emergency services immediately.*`,

  ta: `### மெட்ரௌட் ஏஐ நோயாளி உதவி மையத்திற்கு வரவேற்கிறோம் 🩺

நான் உங்களின் மருத்துவ தரத்திலான உரையாடல் உதவி மென்பொருள். உங்களின் உடல்நலக் குறைபாடுகள் அல்லது அறிகுறிகளை உங்கள் சொந்த வார்த்தைகளில் விவரிக்கவும்.

நான் உங்களின் அறிகுறிகளை பகுப்பாய்வு செய்து பின்வருவனவற்றை வழங்குவேன்:
1. **ஏஐ மருத்துவ அறிக்கை 📋**: இது சாதாரண காய்ச்சலா அல்லது தொற்றுநோயா, அதற்கான காரணங்கள் மற்றும் அவசரநிலை என்ன என்பதை விளக்கும் பகுப்பாய்வு.
2. **செய்ய வேண்டியவை (Do's) ✅**: நீங்கள் உடனடியாக குணமடைய செய்ய வேண்டிய நடவடிக்கைகள்.
3. **செய்யக்கூடாதவை (Don'ts) ❌**: பாதுகாப்பாக இருக்க நீங்கள் தவிர்க்க வேண்டிய எச்சரிக்கைகள்.

*குறிப்பு: இது ஒரு ஏஐ மதிப்பீடு மட்டுமே. அவசர காலங்களில் உடனடியாக மருத்துவரை அணுகவும்.*`,

  hi: `### मेडरूट एआई लक्षण जांचकर्ता में आपका स्वागत है 🩺

मैं आपका नैदानिक-स्तरीय संवादात्मक ट्राइएज सहायक हूँ। अपने शब्दों में अपने लक्षणों का वर्णन करें या स्वास्थ्य संबंधी चिंताएँ पूछें।

मैं आपके लक्षणों का विश्लेषण करूँगा और प्रदान करूँगा:
1. **एआई नैदानिक रिपोर्ट 📋**: एक विश्लेषण जो यह स्पष्ट करता है कि क्या यह सामान्य मौसमी/वायरल बुखार है या कुछ और, इसके संभावित कारण और तात्कालिकता स्तर।
2. **क्या करें (Do's) ✅**: आपकी तुरंत रिकवरी के लिए व्यावहारिक कदम।
3. **क्या न करें (Don'ts) ❌**: आपको सुरक्षित रखने के लिए कड़े परहेज।

*नोट: यह एक एआई मूल्यांकन है। गंभीर आपातकालीन स्थिति में तुरंत आपातकालीन सेवाओं से संपर्क करें।*`,

  te: `### మెడ్‌రూట్ AI సింప్టమ్ చెకర్‌కు స్వాగతం 🩺

నేను మీ క్లినికల్-గ్రేడ్ ఇంటరాక్టివ్ ట్రయాజ్ అసిస్టెంట్‌ని. మీ స్వంత మాటలలో మీ లక్షణాలను వివరించండి లేదా మీ ఆరోగ్య సమస్యలను అడగండి.

నేను మీ లక్షణాలను విశ్లేషించి కింది సమాచారాన్ని అందిస్తాను:
1. **AI క్లినికల్ రిపోర్ట్ 📋**: ఇది సాధారణ జ్వరమా లేదా మరేదైనా అనే విశ్లేషణ, సంభావ్య కారణాలు మరియు అత్యవసర స్థాయి.
2. **చేయవలసినవి (Do's) ✅**: మీ తక్షణ కోలుకోవడానికి ఉపయోగపడే చిట్కాలు.
3. **చేయకూడనివి (Don'ts) ❌**: మిమ్మల్ని సురక్షితంగా ఉంచడానికి తీసుకోవాల్సిన జాగ్రತ್ತలు.

*గమనిక: ఇది AI అంచనా మాత్రమే. అత్యవసర పరిస్థితుల్లో దయచేసి వెంటనే వైద్యుడిని సంಪ್ರదించండి.*`,

  kn: `### ಮೆಡ್‌ರೂಟ್ ಎಐ ರೋಗ ಲಕ್ಷಣ ಪರೀಕ್ಷಕಕ್ಕೆ ಸುಸ್ವಾಗತ 🩺

ನಾನು ನಿಮ್ಮ ವೈದ್ಯಕೀಯ ಮಟ್ಟದ ಸಂವಾದಾತ್ಮಕ ಸಹಾಯಕಿ. ನಿಮ್ಮ ರೋಗಲಕ್ಷಣಗಳನ್ನು ಅಥವಾ ಆರೋಗ್ಯ ಕಾಳಜಿಗಳನ್ನು ನಿಮ್ಮದೇ ಆದ ಮಾತುಗಳಲ್ಲಿ ವಿವರಿಸಿ.

ನಾನು ನಿಮ್ಮ ರೋಗಲಕ್ಷಣಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಿ ಇದನ್ನು ನೀಡುತ್ತೇನೆ:
1. **ಎಐ ವೈದ್ಯಕೀಯ ವರದಿ 📋**: ಇದು ಸಾಮಾನ್ಯ ಜ್ವರವೇ ಅಥವಾ ಬೇರೇನಾದರೂ ಎಂಬ ವಿಶ್ಲೇಷಣೆ, ಸಂಭಾವ್ಯ ಕಾರಣಗಳು ಮತ್ತು ತುರ್ತು ಮಟ್ಟ.
2. **ಮಾಡಬೇಕಾದ ಕೆಲಸಗಳು (Do's) ✅**: ನಿಮ್ಮ ತ್ವರಿತ ಚೇತರಿಕೆಗೆ ಸಹಕಾರಿಯಾದ ಸಲಹೆಗಳು.
3. **ಮಾಡಬಾರದ ಕೆಲಸಗಳು (Don'ts) ❌**: ನಿಮ್ಮ ಸುರಕ್ಷತೆಗಾಗಿ ತೆಗೆದುಕೊಳ್ಳಬೇಕಾದ ಮುನ್ನೆಚ್ಚರಿಕೆಗಳು.

*ಗಮನಿಸಿ: ಇದು ಕೇವಲ ಎಐ ಮೌಲ್ಯಮಾಪನ. ತುರ್ತು ಸಂದರ್ಭಗಳಲ್ಲಿ ದಯವಿಟ್ಟು ತಕ್ಷಣ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.*`,

  ml: `### മെഡ്‌റൂട്ട് എഐ ലക്ഷണ പരിശോധനയിലേക്ക് സ്വാഗതം 🩺

ഞാൻ നിങ്ങളുടെ ക്ലിനിയൽ ഗ്രേഡ് ഇന്ററാക്ടീവ് ട്രയാജ് അസിസ്റ്റന്റാണ്. നിങ്ങളുടെ ലക്ഷണങ്ങളോ ആരോഗ്യപരമായ ആശങ്കകളോ സ്വന്തം വാക്കുകളിൽ വിവരിക്കുക.

ഞാൻ നിങ്ങളുടെ ലക്ഷണങ്ങൾ വിശകലനം ചെയ്ത് താഴെ പറയുന്നവ നൽകും:
1. **എഐ ക്ലിനിക്കൽ റിപ്പോർട്ട് 📋**: ഇത് സാധാരണ പനിയാണോ അതോ മറ്റെന്തെങ്കിലും ലക്ഷണമാണോ എന്ന വിശകലനം, സാധ്യതയുള്ള കാരണങ്ങൾ, അടിയന്തിര അവസ്ഥ എന്നിവ.
2. **ചെയ്യേണ്ടവ (Do's) ✅**: നിങ്ങൾ പെട്ടെന്ന് സുഖം പ്രാപിക്കുന്നതിനുള്ള നടപടികൾ.
3. **ചെയ്യരുതാത്തവ (Don'ts) ❌**: നിങ്ങളെ സുരക്ഷിതമായി സൂക്ഷിക്കുന്നതിനുള്ള കർശനമായ മുൻകരുതലുകൾ.

*ശ്രദ്ധിക്കുക: ഇതൊരു എഐ വിലയിരുത്തൽ മാത്രമാണ്. അടിയന്തിര സാഹചര്യങ്ങളിൽ ദയവായി ഡോക്ടറെ ബന്ധപ്പെടുക.*`,

  bn: `### মেডরুট এআই লক্ষণ পরীক্ষক-এ আপনাকে স্বাগত 🩺

আমি আপনার ক্লিনিকাল-গ্রেড ইন্টারেক্টিভ ট্রায়াজ সহকারী। আপনার নিজের ভাষায় আপনার শারীরিক লক্ষণ বা স্বাস্থ্য সংক্রান্ত সমস্যাগুলি বর্ণনা করুন।

আমি আপনার লক্ষণগুলি বিশ্লেষণ করে নিম্নলিখিত তথ্য সরবরাহ করব:
1. **এআই ক্লিনিকাল রিপোর্ট 📋**: এটি সাধারণ জ্বর নাকি অন্য কোনো সমস্যা, এর সম্ভাব্য কারণ এবং গুরুত্বের মাত্রা সম্পর্কিত বিশ্লেষণ।
2. **করণীয় (Do's) ✅**: আপনার দ্রুত আরোগ্যের জন্য প্রয়োজনীয় পদক্ষেপ।
3. **বর্জনীয় (Don'ts) ❌**: আপনাকে সুরক্ষিত রাখতে প্রয়োজনীয় সতর্কবার্তা।

*সতর্কতা: এটি একটি এআই মূল্যায়ন মাত্র। জরুরি অবস্থায় অবিলম্বে চিকিৎসকের পরামর্শ নিন।*`
};

const VOICE_PRESETS: { [key: string]: { native: string, meaning: string, translation: string }[] } = {
  ta: [
    { 
      native: "எனக்கு நெஞ்சு வலிக்குது, இடது கையும் வலிக்கிறது போல இருக்கு", 
      meaning: "Chest pain spreading to left arm (Cardiology)",
      translation: "I am experiencing severe chest pain that is spreading down my left arm." 
    },
    { 
      native: "கண்ணில் சிவப்பு நிறமாக இருக்கிறது, அரிப்பு மற்றும் வலி உள்ளது", 
      meaning: "Redness, itching, and pain in the eye (Ophthalmology)",
      translation: "My eyes are very red, and there is severe itching and burning pain." 
    },
    { 
      native: "கை மற்றும் காலில் தோல் தடிப்பு, கடுமையான அரிப்பு உள்ளது", 
      meaning: "Skin rash, severe itching on hands and legs (Dermatology)",
      translation: "I have developed a skin rash with red bumps and severe itching on both my hands and legs." 
    },
    { 
      native: "எனக்கு கடுமையான தலைவலி உள்ளது, மயக்கம் வருவது போல் இருக்கிறது", 
      meaning: "Severe headache and feeling dizzy (Neurology)",
      translation: "I have an extremely severe headache and I am feeling very dizzy and lightheaded." 
    }
  ],
  hi: [
    { 
      native: "मेरी छाती में तेज दर्द हो रहा है और सांस लेने में कठिनाई हो रही है", 
      meaning: "Severe chest pain and difficulty breathing (Cardiology)",
      translation: "I have severe chest pain and am finding it difficult to breathe." 
    },
    { 
      native: "मेरी आँखों में जलन और लालिमा है, धुंधला दिखाई दे रहा है", 
      meaning: "Burning sensation, redness and blurred vision in eyes (Ophthalmology)",
      translation: "My eyes have a burning sensation and redness, and my vision is blurry." 
    },
    { 
      native: "शरीर पर लाल चकत्ते हो गए हैं और बहुत खुजली हो रही है", 
      meaning: "Red rashes on body with severe itching (Dermatology)",
      translation: "There are red rashes on my body that are causing severe itching." 
    },
    { 
      native: "मुझे बहुत तेज सिरदर्द है और शरीर का आधा हिस्सा सुन्न लग रहा है", 
      meaning: "Severe headache and numbness on half of the body (Neurology)",
      translation: "I have an intense headache and one side of my body feels numb." 
    }
  ],
  te: [
    { 
      native: "గుండెల్లో విపరీతమైన నొప్పి వస్తోంది మరియు ఎడమ చేయి లాగుతోంది", 
      meaning: "Severe chest pain and left arm pain (Cardiology)",
      translation: "I am experiencing extreme pain in my chest that is pulling down my left arm." 
    },
    { 
      native: "కళ్ళు ఎర్రగా అయ్యాయి, నీరు కారుతోంది మరియు మంటగా ఉంది", 
      meaning: "Eyes turned red, watering and burning (Ophthalmology)",
      translation: "My eyes have turned completely red, watering constantly with a burning sensation." 
    },
    { 
      native: "చర్మంపై ఎర్రటి దద్దుర్లు వచ్చాయి మరియు విపరీతంగా దురద పెడుతోంది", 
      meaning: "Red rashes on skin with extreme itching (Dermatology)",
      translation: "I have red rashes on my skin and they are itching extremely badly." 
    },
    { 
      native: "తీవ్రమైన తలనొప్పి మరియు కాళ్ళు చేతులు పడిపోయినట్లు ఉన్నాయి", 
      meaning: "Severe headache with weakness in hands and legs (Neurology)",
      translation: "I have a severe headache and feel a sudden weakness in my hands and legs." 
    }
  ],
  kn: [
    { 
      native: "ಎದೆಯಲ್ಲಿ ತೀವ್ರವಾದ ನೋವು ಕಾಣಿಸಿಕೊಂಡಿದೆ ಮತ್ತು ಉಸಿರಾಟ ಕಷ್ಟವಾಗಿದೆ", 
      meaning: "Severe chest pain and difficulty in breathing (Cardiology)",
      translation: "I have sudden severe chest pain and it is difficult to breathe." 
    },
    { 
      native: "ಕಣ್ಣುಗಳು ಕೆಂಪಾಗಿವೆ, ತುರಿಕೆ ಮತ್ತು ನೋವು ಹೆಚ್ಚಾಗಿದೆ", 
      meaning: "Eyes are red with increased itching and pain (Ophthalmology)",
      translation: "My eyes are very red and itchy, and the pain is increasing." 
    },
    { 
      native: "ಚರ್ಮದ ಮೇಲೆ ಕೆಂಪು ಕಲೆಗಳು ಉಂಟಾಗಿವೆ ಮತ್ತು ತುಂಬಾ ತುರಿಕೆ ಇದೆ", 
      meaning: "Red spots on skin with severe itching (Dermatology)",
      translation: "There are red spots on my skin and it is itching very badly." 
    },
    { 
      native: "ತೀವ್ರವಾದ ತಲೆನೋವು ಮತ್ತು ತಲೆತಿರುಗುವಿಕೆ ಇದೆ", 
      meaning: "Severe headache and dizziness (Neurology)",
      translation: "I have an intense headache and am feeling very dizzy." 
    }
  ],
  ml: [
    { 
      native: "നെഞ്ചിൽ കഠിനമായ വേദനയും ശ്വാസംമുട്ടലും അനുഭവപ്പെടുന്നു", 
      meaning: "Severe chest pain and breathlessness (Cardiology)",
      translation: "I am experiencing severe chest pain and feeling breathless." 
    },
    { 
      native: "കണ്ണിൽ ചുവപ്പുനിറവും കടുത്ത ചൊറിച്ചിലും വേദനയുമുണ്ട്", 
      meaning: "Redness, severe itching and pain in the eye (Ophthalmology)",
      translation: "My eye has redness along with severe itching and pain." 
    },
    { 
      native: "ശരീരത്തിൽ ചുവന്ന തടിപ്പുകളും കടുത്ത ചൊറിച്ചിലുമുണ്ട്", 
      meaning: "Red rashes on body with severe itching (Dermatology)",
      translation: "I have red rashes on my body with intense itching." 
    },
    { 
      native: "അസഹനീയമായ തലവേദനയും തലകറക്കവുമുണ്ട്", 
      meaning: "Unbearable headache and dizziness (Neurology)",
      translation: "I have an unbearable headache and am feeling extremely dizzy." 
    }
  ],
  bn: [
    { 
      native: "বুকে খুব ব্যথা হচ্ছে এবং বাঁ হাতটা অবশ হয়ে আসছে", 
      meaning: "Severe chest pain and left hand turning numb (Cardiology)",
      translation: "My chest is hurting badly and my left arm is starting to go numb." 
    },
    { 
      native: "চোখে লালভাব আছে, চুলকানি এবং অনবরত জল পড়ছে", 
      meaning: "Redness, itching, and constant watering in the eyes (Ophthalmology)",
      translation: "There is redness and itching in my eyes, and they are watering constantly." 
    },
    { 
      native: "শরীরে লাল লাল ফুসকুড়ি উঠেছে এবং খুব চুলকাচ্ছে", 
      meaning: "Red rashes on body with severe itching (Dermatology)",
      translation: "I have red rashes on my body and they are itching a lot." 
    },
    { 
      native: "মাথায় প্রচন্ড যন্ত্রণা হচ্ছে এবং কথা বলতে অসুবিধা হচ্ছে", 
      meaning: "Severe headache and difficulty in speaking (Neurology)",
      translation: "I have a severe head splitting pain and I'm finding it difficult to speak." 
    }
  ]
};

const LANGUAGE_INSTRUCTIONS: Record<string, string> = {
  en: "👉 Once selected, click the '🔊 Listen to Doctor Details' button under any doctor to hear their profile read aloud in English!",
  ta: "👉 உங்கள் மொழியைத் தேர்ந்தெடுத்த பின், எந்தவொரு மருத்துவரின் கீழும் உள்ள '🔊 விபரங்களை தமிழில் கேட்க' பொத்தானை அழுத்தவும்!",
  hi: "👉 भाषा चुनने के बाद, डॉक्टर के विवरण सुनने के लिए उनके नीचे दिए गए '🔊 डॉक्टर विवरण सुनें' बटन पर क्लिक करें!",
  te: "👉 భాషను ఎంచుకున్న తర్వాత, డాక్టర్ వివరాలను వినడానికి వారి కింద ఉన్న '🔊 డాక్టర్ వివరాలు తెలుగులో వినండి' బటన్‌పై క్లిక్ చేయండి!",
  kn: "👉 ಭಾಷೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿದ ನಂತರ, ವೈದ್ಯರ ವಿವರಗಳನ್ನು ಕೇಳಲು ಅವರ ಕೆಳಗಿರುವ '🔊 ವಿವರಗಳನ್ನು ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ' ಬಟನ್ ಕ್ಲಿಕ್ ಮಾಡಿ!",
  ml: "👉 ഭാഷ തിരഞ്ഞെടുത്ത് കഴിഞ്ഞാൽ, വിവരങ്ങൾ കേൾക്കാൻ ഡോക്ടറുടെ താഴെയുള്ള '🔊 വിവരങ്ങൾ മലയാളത്തിൽ കേൾക്കുക' ബട്ടൺ അമർത്തുക!",
  bn: "👉 ভাষা নির্বাচন করার পর, ডাক্তারের বিবরণ শোনার জন্য নিচে '🔊 ডাক্তারের বিবরণ বাংলায় শুনুন' বাটনে ক্লিক করুন!"
};

const APPOINTMENT_VOICE_PRESETS: Record<string, { native: string, meaning: string }[]> = {
  en: [
    { native: "My name is John, I am 40 years old male, booking for tomorrow morning at 10 AM for my checkup", meaning: "Book John, 40M, Tomorrow, 10:00 AM" },
    { native: "I am Priya, 28 years female, want to book for next Monday at 2:30 PM due to skin irritation", meaning: "Book Priya, 28F, Next Monday, 02:30 PM" }
  ],
  ta: [
    { native: "என் பெயர் குமார், எனக்கு வயது நாற்பது, ஆண். நாளை காலை பத்து மணிக்கு கண் வலிக்காக வர விரும்புகிறேன்", meaning: "நாளை காலை 10:00 AM, குமார் (40)" },
    { native: "என் பெயர் அனிதா, வயது இருபத்தைந்து, பெண். நாளை மறுநாள் மதியம் இரண்டரை மணிக்கு தோல் அலர்ஜிக்காக முன்பதிவு செய்ய வேண்டும்", meaning: "நாளை மறுநாள் 02:30 PM, அனிதா (25)" }
  ],
  hi: [
    { native: "मेरा नाम राहुल है, उम्र 35 वर्ष, पुरुष। मैं कल सुबह साढ़े नौ बजे सिरदर्द के लिए अपॉइंटमेंट बुक करना चाहता हूँ", meaning: "कल 09:30 AM, राहुल (35)" },
    { native: "मेरा नाम सुनीता है, उम्र 30 वर्ष, महिला। मैं परसों दोपहर तीन बजे पेट दर्द के लिए बुक करना चाहती हूँ", meaning: "परसों 03:00 PM, सुनीता (30)" }
  ],
  te: [
    { native: "నా పేరు వెంకట్, వయస్సు నలభై ఐదు. రేపు ఉదయం పది గంటలకు రావాలనుకుంటున్నాను", meaning: "రేపు 10:00 AM, వెంకట్ (45)" }
  ],
  kn: [
    { native: "ನನ್ನ ಹೆಸರು ರಮೇಶ್, ವಯಸ್ಸು ಮೂವತ್ತೆಂಟು. ನಾಳೆ ಬೆಳಿಗ್ಗೆ ಒಂಬತ್ತೂವರೆಗೆ ಬರಲು ಬಯಸುತ್ತೇನೆ", meaning: "ನಾಳೆ 09:30 AM, ರಮೇಶ್ (38)" }
  ],
  ml: [
    { native: "എന്റെ പേര് രാജേഷ്, പ്രായം നാൽപ്പത്. നാಳೆ രാവിലെ പത്തു മണിക്ക് അപ്പോയിന്റ്മെന്റ് വേണം", meaning: "ನಾಳೆ 10:00 AM, രാജേഷ് (40)" }
  ],
  bn: [
    { native: "আমার নাম অমিত, বয়স পয়ত্রিশ। আমি কাল সকাল দশটায় ডাক্তার দেখাতে চাই", meaning: "কাল 10:00 AM, अमित (35)" }
  ]
};

export default function App() {
  // Navigation & Role states
  const [activeTab, setActiveTab] = useState<'patient' | 'doctor' | 'doctors_directory'>('patient');
  
  // Expanded diagnosis report for Patient side
  const [expandedPatientId, setExpandedPatientId] = useState<string | null>(null);
  
  // Doctor console active doctor state
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor>(DOCTORS[0]);
  const [doctorFilter, setDoctorFilter] = useState<'assigned' | 'all'>('assigned');

  // Doctor Auth states
  const [loggedInDoctor, setLoggedInDoctor] = useState<Doctor | null>(null);
  const [doctorLoginId, setDoctorLoginId] = useState<string>("");
  const [doctorPassword, setDoctorPassword] = useState<string>("");
  const [doctorLoginError, setDoctorLoginError] = useState<string | null>(null);

  // Hardcoded passwords mapping for specialty doctors
  const DOCTOR_PASSWORDS: Record<string, string> = {
    "DOC-001": "vance123",     // Dr. Marcus Vance
    "DOC-002": "chen123",      // Dr. Sophia Chen
    "DOC-003": "rostova123",   // Dr. Elena Rostova
    "DOC-004": "patel123",     // Dr. Liam Patel
    "DOC-005": "jenkins123"    // Dr. Sarah Jenkins
  };

  // Doctors Directory and interactive call/location states
  const [doctorSearchQuery, setDoctorSearchQuery] = useState<string>("");
  const [dialingDoctorId, setDialingDoctorId] = useState<string | null>(null);
  const [viewingLocationDocId, setViewingLocationDocId] = useState<string | null>(null);
  const [directoryStatusQuery, setDirectoryStatusQuery] = useState<string>("");
  const [expandedStatusTicketId, setExpandedStatusTicketId] = useState<string | null>(null);

  // Appointments states
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState<boolean>(true);
  const [bookingDoctor, setBookingDoctor] = useState<Doctor | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [apptPatientName, setApptPatientName] = useState<string>("");
  const [apptPatientAge, setApptPatientAge] = useState<number>(35);
  const [apptPatientGender, setApptPatientGender] = useState<string>("Male");
  const [apptDate, setApptDate] = useState<string>("");
  const [apptTime, setApptTime] = useState<string>("");
  const [apptReason, setApptReason] = useState<string>("");
  const [bookingSubmitLoading, setBookingSubmitLoading] = useState<boolean>(false);
  const [isListeningAppt, setIsListeningAppt] = useState<boolean>(false);
  const [apptVoiceParsing, setApptVoiceParsing] = useState<boolean>(false);
  const [apptFilter, setApptFilter] = useState<'mine' | 'all'>('mine');
  const [apptSearchQuery, setApptSearchQuery] = useState<string>("");

  // App tickets state
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [drafting, setDrafting] = useState<boolean>(false);
  const [resolving, setResolving] = useState<boolean>(false);

  // New ticket form states
  const [patientName, setPatientName] = useState<string>("");
  const [patientAge, setPatientAge] = useState<number>(35);
  const [patientGender, setPatientGender] = useState<string>("Male");
  const [symptoms, setSymptoms] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Multi-language and Translation States
  const [patientLanguage, setPatientLanguage] = useState<string>("ta");
  const [doctorComfortableLang, setDoctorComfortableLang] = useState<string>("en");
  const [translatedSymptomsForDoctor, setTranslatedSymptomsForDoctor] = useState<string>("");
  const [translatingSymptomsForDoctor, setTranslatingSymptomsForDoctor] = useState<boolean>(false);
  const [translating, setTranslating] = useState<boolean>(false);
  const [originalSymptoms, setOriginalSymptoms] = useState<string>("");
  const [isListeningSymptoms, setIsListeningSymptoms] = useState<boolean>(false);
  const [isListeningChat, setIsListeningChat] = useState<boolean>(false);
  const [ttsPlayingId, setTtsPlayingId] = useState<string | null>(null);
  const [translatedResponses, setTranslatedResponses] = useState<Record<string, { notes: string, prescription: string, lang: string, loading: boolean }>>({});
  const [translatedDoctors, setTranslatedDoctors] = useState<Record<string, Record<string, string>>>({});
  const [translatingDoctorId, setTranslatingDoctorId] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const recordedTranscriptRef = useRef<string>("");

  // Speech recognition and Text-to-Speech support
  const startSpeechRecognition = (target: 'symptoms' | 'chat' | 'appt') => {
    // If currently listening, toggle off
    if (target === 'symptoms' && isListeningSymptoms) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {
          console.warn(e);
        }
      }
      setIsListeningSymptoms(false);
      return;
    }

    if (target === 'chat' && isListeningChat) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {
          console.warn(e);
        }
      }
      setIsListeningChat(false);
      return;
    }

    if (target === 'appt' && isListeningAppt) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {
          console.warn(e);
        }
      }
      setIsListeningAppt(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Please use the simulated voice presets below to test voice translation!");
      return;
    }

    // Stop any stale instances cleanly by aborting
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (e) {
        console.warn(e);
      }
      recognitionRef.current = null;
    }

    // Reset transcript accumulation ref before starting
    recordedTranscriptRef.current = "";

    // Self-healing: Reset any stuck translating/submitting states when starting a new recording
    if (target === 'symptoms') {
      setTranslating(false);
      setSubmitting(false);
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    const langMap: { [key: string]: string } = {
      en: 'en-US',
      ta: 'ta-IN',
      hi: 'hi-IN',
      te: 'te-IN',
      kn: 'kn-IN',
      ml: 'ml-IN',
      bn: 'bn-IN'
    };
    recognition.lang = langMap[patientLanguage] || 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true; // Use true to get live, word-by-word updates on the screen

    if (target === 'symptoms') {
      setIsListeningSymptoms(true);
    } else if (target === 'appt') {
      setIsListeningAppt(true);
    } else {
      setIsListeningChat(true);
    }

    recognition.onresult = (event: any) => {
      let finalTranscript = "";
      let interimTranscript = "";

      for (let i = 0; i < event.results.length; ++i) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + " ";
        } else {
          interimTranscript += transcript;
        }
      }

      const currentText = (finalTranscript + interimTranscript).trim();

      if (currentText) {
        recordedTranscriptRef.current = currentText;
      }

      if (target === 'symptoms') {
        if (currentText) {
          setSymptoms(currentText);
          setOriginalSymptoms(currentText);
        }
      } else if (target === 'appt') {
        if (currentText) {
          setApptReason(currentText);
        }
      } else {
        if (currentText) {
          setCurrentChatMessage(currentText);
        }
      }
    };

    recognition.onerror = (event: any) => {
      console.warn("Speech recognition handled:", event.error);
      if (event.error === 'not-allowed') {
        alert("Microphone permission was denied. You can still test this using the 'Mock Voice Input' presets in the language toolbar!");
      }
      if (target === 'symptoms') {
        setIsListeningSymptoms(false);
      } else if (target === 'appt') {
        setIsListeningAppt(false);
      } else {
        setIsListeningChat(false);
      }
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
      }
    };

    recognition.onend = async () => {
      if (target === 'symptoms') {
        setIsListeningSymptoms(false);
        // Only trigger auto submit if we have successfully recorded a transcript
        const finalText = recordedTranscriptRef.current;
        if (finalText && finalText.trim() !== "") {
          console.log("Speech finished. Auto-submitting ticket:", finalText);
          await autoSubmitTicket(finalText, finalText);
        }
      } else if (target === 'appt') {
        setIsListeningAppt(false);
        const finalText = recordedTranscriptRef.current;
        if (finalText && finalText.trim() !== "") {
          console.log("Speech finished. Parsing booking:", finalText);
          await handleParseVoiceBooking(finalText);
        }
      } else {
        setIsListeningChat(false);
      }
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
      }
    };

    // Use a small timeout to let any abort cycles completely finish before starting a new session
    setTimeout(() => {
      try {
        recognition.start();
      } catch (startErr) {
        console.error("Failed to start speech recognition:", startErr);
        if (target === 'symptoms') {
          setIsListeningSymptoms(false);
        } else if (target === 'appt') {
          setIsListeningAppt(false);
        } else {
          setIsListeningChat(false);
        }
        recognitionRef.current = null;
      }
    }, 50);
  };

  const handleParseVoiceBooking = async (transcript: string) => {
    try {
      setApptVoiceParsing(true);
      setBookingError(null);
      
      const todayDateStr = new Date().toISOString().split('T')[0];
      const todayDayOfWeek = new Date().toLocaleDateString('en-US', { weekday: 'long' });

      const res = await fetch("/api/parse-voice-booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          speechText: transcript,
          patientLanguage: patientLanguage,
          currentDate: todayDateStr,
          currentDayOfWeek: todayDayOfWeek
        })
      });

      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          const { patientName: parsedName, patientAge: parsedAge, patientGender: parsedGender, date: parsedDate, time: parsedTime, reason: parsedReason } = json.data;
          
          if (parsedName) setApptPatientName(parsedName);
          if (parsedAge) setApptPatientAge(Number(parsedAge) || 35);
          if (parsedGender) setApptPatientGender(parsedGender);
          if (parsedDate) setApptDate(parsedDate);
          if (parsedTime) setApptTime(parsedTime);
          if (parsedReason) setApptReason(parsedReason);

          // Voice feedback confirmation in patient's language
          const announceTexts: Record<string, string> = {
            en: `Thank you. I have pre-filled the booking details for ${parsedName || 'the patient'} on ${parsedDate || 'date'} at ${parsedTime || 'time'}. Please review and click Book Appointment.`,
            ta: `நன்றி. ${parsedName || 'நோயாளி'} அவர்களுக்கு ${parsedDate || 'தேதி'} அன்று ${parsedTime || 'நேரம்'} அளவில் முன்பதிவு விவரங்கள் நிரப்பப்பட்டுள்ளன. சரிபார்த்து உறுதி செய்யவும்.`,
            hi: `धन्यवाद। मैंने ${parsedName || 'मरीज'} के लिए ${parsedDate || 'दिनांक'} को ${parsedTime || 'समय'} पर अपॉइंटमेंट विवरण भर दिया है। कृपया जांचें और बुक करें।`,
            te: `ధన్యవాదాలు. ${parsedName || 'రోగి'} కోసం ${parsedDate || 'తేదీ'} న ${parsedTime || 'సమయం'} కు అపాయింట్‌మెంట్ వివరాలు నింపబడ్డాయి. దయచేసి ధృవీకరించండి.`,
            kn: `ಧನ್ಯವಾದಗಳು. ${parsedName || 'ರೋಗಿ'} ಅವರಿಗೆ ${parsedDate || 'ದಿನಾಂಕ'} ರಂದು ${parsedTime || 'ಸമಯ'} ಕ್ಕೆ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ವಿವರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಲಾಗಿದೆ. ಪರಿಶೀಲಿಸಿ ಬುಕ್ ಮಾಡಿ.`,
            ml: `നന്ദി. ${parsedName || 'രോഗി'}ക്കായി ${parsedDate || 'തീയതി'}ൽ ${parsedTime || 'സമയം'} ഉള്ള അപ്പോയിന്റ്മെന്റ് വിവരങ്ങൾ പൂരിപ്പിച്ചിട്ടുണ്ട്. പരിശോധിച്ച് ബുക്ക് ചെയ്യുക.`,
            bn: `ধন্যবাদ। আমি ${parsedName || 'রোগী'}-এর জন্য ${parsedDate || 'তারিখ'} তারিখে ${parsedTime || 'সময়'}-এ বুকিং বিবরণ পূরণ করেছি। দয়া করে যাচাই করে বুক করুন।`
          };

          const speakMsg = announceTexts[patientLanguage] || announceTexts.en;
          speakText(speakMsg, patientLanguage, "appt-voice-prefill-announcement");
        } else {
          setBookingError("Could not extract booking details clearly from your voice. Please try again or fill manually.");
        }
      } else {
        setBookingError("Failed to contact Voice Booking AI.");
      }
    } catch (err) {
      console.error("Voice booking error:", err);
      setBookingError("Error processing voice booking.");
    } finally {
      setApptVoiceParsing(false);
    }
  };

  const autoSubmitTicket = async (translatedText: string, originalText: string) => {
    const langNames: { [key: string]: string } = {
      en: 'English',
      ta: 'Tamil',
      hi: 'Hindi',
      te: 'Telugu',
      kn: 'Kannada',
      ml: 'Malayalam',
      bn: 'Bengali'
    };
    const currentLangName = langNames[patientLanguage] || 'Native';
    const finalName = patientName.trim() || `Voice Patient (${currentLangName})`;

    if (!patientName.trim()) {
      setPatientName(finalName);
    }

    try {
      setSubmitting(true);
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientName: finalName,
          patientAge,
          patientGender,
          symptoms: translatedText,
          originalSymptoms: originalText || undefined,
          patientLanguage: currentLangName
        })
      });
      
      let json: any = null;
      if (res.ok) {
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          json = await res.json();
        }
      }

      if (json && json.success) {
        setSuccessMessage(`Ticket ${json.data.id} automatically submitted to doctor & prioritized.`);
        // Reset symptoms
        setSymptoms("");
        setOriginalSymptoms("");
        // Only reset name if it was a default voice name or empty
        if (!patientName.trim() || patientName.includes("Voice Patient")) {
          setPatientName("");
        }
        // Refresh ticket list to show the new ticket
        await fetchTickets();
        
        // Auto dismiss success alert after 6s
        setTimeout(() => setSuccessMessage(null), 6000);
      } else {
        console.error("Error submitting ticket automatically:", json);
      }
    } catch (err) {
      console.error("Error submitting ticket automatically:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleTranslateText = async (text: string, fromCode: string, toCode: string, target: 'symptoms', preTranslated?: string) => {
    if (!text.trim()) return;
    setTranslating(true);
    try {
      if (preTranslated) {
        if (target === 'symptoms') {
          setSymptoms(preTranslated);
          await autoSubmitTicket(preTranslated, text);
        }
        setTranslating(false);
        return;
      }

      const langNames: { [key: string]: string } = {
        en: 'English',
        ta: 'Tamil',
        hi: 'Hindi',
        te: 'Telugu',
        kn: 'Kannada',
        ml: 'Malayalam',
        bn: 'Bengali'
      };
      
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          sourceLang: langNames[fromCode] || 'auto',
          targetLang: langNames[toCode] || 'English'
        })
      });

      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          if (target === 'symptoms') {
            setSymptoms(json.translatedText);
            await autoSubmitTicket(json.translatedText, text);
          }
        }
      }
    } catch (err) {
      console.warn("Translation status:", err);
    } finally {
      setTranslating(false);
    }
  };

  const speakText = (text: string, langCode: string, id: string) => {
    if (ttsPlayingId === id) {
      window.speechSynthesis.cancel();
      setTtsPlayingId(null);
      return;
    }

    window.speechSynthesis.cancel(); // Stop any current speech
    
    // Clean markdown before speaking
    const cleanText = text
      .replace(/[#*`_~]/g, '') // strip markdown characters
      .replace(/\[.*?\]/g, '') // strip brackets
      .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '') // remove emojis
      .substring(0, 400); // safety length limit
      
    const utterance = new SpeechSynthesisUtterance(cleanText);
    const bcp47Map: { [key: string]: string } = {
      en: 'en-US',
      ta: 'ta-IN',
      hi: 'hi-IN',
      te: 'te-IN',
      kn: 'kn-IN',
      ml: 'ml-IN',
      bn: 'bn-IN'
    };
    const targetLangTag = bcp47Map[langCode] || 'en-US';
    utterance.lang = targetLangTag;
    utterance.rate = 0.85; // Comfortable, clinical pacing for clear audibility
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    
    // Select the browser voice matching the target language
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const voices = window.speechSynthesis.getVoices();
      let matchedVoice = voices.find(v => v.lang.toLowerCase() === targetLangTag.toLowerCase());
      if (!matchedVoice) {
        matchedVoice = voices.find(v => v.lang.toLowerCase().startsWith(langCode.toLowerCase()));
      }
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }
    }
    
    utterance.onend = () => {
      setTtsPlayingId(null);
    };
    utterance.onerror = () => {
      setTtsPlayingId(null);
    };

    setTtsPlayingId(id);
    window.speechSynthesis.speak(utterance);
  };

  const getLangCode = (lang: string | undefined): string => {
    if (!lang) return 'en';
    const normalized = lang.trim().toLowerCase();
    if (normalized === 'tamil' || normalized === 'ta' || normalized === 'ta-in') return 'ta';
    if (normalized === 'hindi' || normalized === 'hi' || normalized === 'hi-in') return 'hi';
    if (normalized === 'telugu' || normalized === 'te' || normalized === 'te-in') return 'te';
    if (normalized === 'kannada' || normalized === 'kn' || normalized === 'kn-in') return 'kn';
    if (normalized === 'malayalam' || normalized === 'ml' || normalized === 'ml-in') return 'ml';
    if (normalized === 'bengali' || normalized === 'bn' || normalized === 'bn-in') return 'bn';
    return 'en';
  };

  const getLangName = (langCode: string): string => {
    const names: { [key: string]: string } = {
      en: 'English',
      ta: 'Tamil',
      hi: 'Hindi',
      te: 'Telugu',
      kn: 'Kannada',
      ml: 'Malayalam',
      bn: 'Bengali'
    };
    return names[langCode] || 'English';
  };

  const VOICE_READER_LABELS: Record<string, { play: string, stop: string, loading: string }> = {
    en: {
      play: "🔊 Listen to Doctor Details",
      stop: "⏹️ Stop Voice Reader",
      loading: "⚡ Translating Details..."
    },
    ta: {
      play: "🔊 விபரங்களை தமிழில் கேட்க (Play)",
      stop: "⏹️ குரலை நிறுத்தவும் (Stop)",
      loading: "⚡ மொழிபெயர்க்கிறது..."
    },
    hi: {
      play: "🔊 डॉक्टर विवरण हिन्दी में सुनें (Play)",
      stop: "⏹️ आवाज़ बंद करें (Stop)",
      loading: "⚡ अनुवाद किया जा रहा है..."
    },
    te: {
      play: "🔊 డాక్టర్ వివరాలు తెలుగులో వినండి (Play)",
      stop: "⏹️ వాయిస్ ఆపండి (Stop)",
      loading: "⚡ అనువదిస్తోంది..."
    },
    kn: {
      play: "🔊 ವೈದ್ಯರ ವಿವರಗಳನ್ನು ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ (Play)",
      stop: "⏹️ ಧ್ವನಿ ನಿಲ್ಲಿಸಿ (Stop)",
      loading: "⚡ ಅನುವಾದಿಸಲಾಗುತ್ತಿದೆ..."
    },
    ml: {
      play: "🔊 ഡോക്ടറുടെ വിവരങ്ങൾ മലയാളത്തിൽ കേൾക്കുക (Play)",
      stop: "⏹️ ശബ്ദം നിർത്തുക (Stop)",
      loading: "⚡ വിവർത്തനം ചെയ്യുന്നു..."
    },
    bn: {
      play: "🔊 ডাক্তারের বিবরণ বাংলায় শুনুন (Play)",
      stop: "⏹️ ভয়েস বন্ধ করুন (Stop)",
      loading: "⚡ অনুবাদ করা হচ্ছে..."
    }
  };

  const speakDoctorDetails = async (doc: Doctor) => {
    const id = `doctor-voice-${doc.id}`;
    if (ttsPlayingId === id) {
      window.speechSynthesis.cancel();
      setTtsPlayingId(null);
      return;
    }

    const currentLang = patientLanguage;
    const engText = `Doctor ${doc.name} is a specialist in ${doc.specialty}. Clinical Title: ${doc.title}. Rating is ${doc.rating.toFixed(2)} with ${doc.casesHandled} cases handled successfully. Address: ${doc.address}. Contact: ${doc.contact}. Click the book appointment button below to schedule your consultation with this doctor.`;

    if (currentLang === 'en') {
      speakText(engText, 'en', id);
      return;
    }

    if (translatedDoctors[doc.id]?.[currentLang]) {
      speakText(translatedDoctors[doc.id][currentLang], currentLang, id);
      return;
    }

    try {
      setTranslatingDoctorId(doc.id);
      const targetLangName = getLangName(currentLang);

      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: engText,
          sourceLang: "English",
          targetLang: targetLangName
        })
      });
      
      const json = await res.json();
      if (json.success && json.translatedText) {
        setTranslatedDoctors(prev => ({
          ...prev,
          [doc.id]: {
            ...(prev[doc.id] || {}),
            [currentLang]: json.translatedText
          }
        }));
        speakText(json.translatedText, currentLang, id);
      } else {
        speakText(engText, 'en', id);
      }
    } catch (err) {
      console.warn("Doctor translation error:", err);
      speakText(engText, 'en', id);
    } finally {
      setTranslatingDoctorId(null);
    }
  };

  const handlePlayDoctorResponse = async (ticket: Ticket) => {
    const ticketId = ticket.id;
    if (translatedResponses[ticketId]?.loading) return;

    // Determine the target language code
    let targetLangCode = getLangCode(ticket.patientLanguage);
    let targetLangName = getLangName(targetLangCode);

    // Fallback to the current comfortable language selected in the app if ticket language is English or not set
    if (targetLangCode === 'en' && patientLanguage !== 'en') {
      targetLangCode = patientLanguage;
      targetLangName = getLangName(patientLanguage);
    }

    const id = `doctor-notes-${ticketId}`;

    if (ttsPlayingId === id) {
      window.speechSynthesis.cancel();
      setTtsPlayingId(null);
      return;
    }

    // If it's English, we can just play it directly
    if (targetLangCode === 'en') {
      const speechText = `Clinical assessment notes: ${ticket.doctorNotes || ""}. Treatment prescription: ${ticket.prescription || ""}.`;
      speakText(speechText, 'en', id);
      return;
    }

    // Check if we already have the translation
    const cached = translatedResponses[ticketId];
    if (cached && cached.lang === targetLangCode && cached.notes && !cached.loading) {
      const speechTextUniversal = `${cached.notes}. ${cached.prescription}.`;
      speakText(speechTextUniversal, targetLangCode, id);
      return;
    }

    // Otherwise, translate it first
    try {
      setTranslatedResponses(prev => ({
        ...prev,
        [ticketId]: { notes: '', prescription: '', lang: targetLangCode, loading: true }
      }));

      // Translate doctorNotes
      const notesRes = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: ticket.doctorNotes || "",
          sourceLang: "English",
          targetLang: targetLangName
        })
      });
      let notesJson = await notesRes.json();
      const translatedNotes = notesJson.success ? notesJson.translatedText : (ticket.doctorNotes || "");

      // Translate prescription
      const rxRes = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: ticket.prescription || "",
          sourceLang: "English",
          targetLang: targetLangName
        })
      });
      let rxJson = await rxRes.json();
      const translatedRx = rxJson.success ? rxJson.translatedText : (ticket.prescription || "");

      setTranslatedResponses(prev => ({
        ...prev,
        [ticketId]: { notes: translatedNotes, prescription: translatedRx, lang: targetLangCode, loading: false }
      }));

      const speechTextUniversal = `${translatedNotes}. ${translatedRx}.`;
      speakText(speechTextUniversal, targetLangCode, id);
    } catch (err) {
      console.error("Error translating doctor notes:", err);
      setTranslatedResponses(prev => ({
        ...prev,
        [ticketId]: { notes: ticket.doctorNotes || '', prescription: ticket.prescription || '', lang: targetLangCode, loading: false }
      }));
      // Play in English as fallback
      const speechText = `Clinical assessment notes: ${ticket.doctorNotes || ""}. Treatment prescription: ${ticket.prescription || ""}.`;
      speakText(speechText, 'en', id);
    }
  };

  // Patient Sub-tab toggling ('chat' vs 'request' vs 'appointments')
  const [patientSubTab, setPatientSubTab] = useState<'chat' | 'request' | 'appointments'>('chat');

  // Doctor Sub-tab toggling ('cases' vs 'appointments')
  const [doctorSubTab, setDoctorSubTab] = useState<'cases' | 'appointments'>('cases');

  // Interactive AI Triage Chat states
  const [chatMessages, setChatMessages] = useState<{
    sender: 'patient' | 'ai';
    text: string;
    timestamp: string;
  }[]>([
    {
      sender: 'ai',
      text: WELCOME_MESSAGES.ta,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [currentChatMessage, setCurrentChatMessage] = useState<string>("");
  const [chatLoading, setChatLoading] = useState<boolean>(false);

  // Send chat message to AI Triager
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentChatMessage.trim() || chatLoading) return;

    const userText = currentChatMessage;
    const newMessage = {
      sender: 'patient' as const,
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, newMessage]);
    setCurrentChatMessage("");
    setChatLoading(true);

    try {
      const patientInfo = patientName ? { name: patientName, age: patientAge, gender: patientGender } : undefined;
      const historyToSend = [...chatMessages, newMessage].map(msg => ({
        sender: msg.sender,
        text: msg.text
      }));

      const langNames: { [key: string]: string } = {
        en: 'English',
        ta: 'Tamil',
        hi: 'Hindi',
        te: 'Telugu',
        kn: 'Kannada',
        ml: 'Malayalam',
        bn: 'Bengali'
      };

      const res = await fetch("/api/patient/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: historyToSend,
          patientInfo,
          patientLanguage: langNames[patientLanguage] || 'English'
        })
      });

      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setChatMessages(prev => [...prev, {
            sender: 'ai' as const,
            text: json.text,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }]);
        } else {
          throw new Error(json.error || "Failed to get AI reply");
        }
      } else {
        throw new Error("Server error");
      }
    } catch (err: any) {
      console.error("Chat error:", err);
      setChatMessages(prev => [...prev, {
        sender: 'ai' as const,
        text: "⚠️ **System Communication Issue**: I had difficulty processing your request. Please check your internet connection or try rephrasing your symptoms.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setChatLoading(false);
    }
  };

  // Convert Chat conversation into symptoms intake form and switch tab
  const handleAutofillFromChat = () => {
    const userMsgs = chatMessages.filter(msg => msg.sender === 'patient');
    if (userMsgs.length > 0) {
      const combinedSymptoms = userMsgs.map(msg => msg.text).join("\n\n");
      setSymptoms(combinedSymptoms);
      setSuccessMessage("Symptoms successfully transferred to intake form! Please fill in your name and submit.");
    } else {
      setSuccessMessage("Please chat with the AI first to describe your symptoms before transferring!");
    }
    setPatientSubTab('request');
    setTimeout(() => setSuccessMessage(null), 5000);
  };

  // Active review states (Doctor side)
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [doctorNotes, setDoctorNotes] = useState<string>("");
  const [prescription, setPrescription] = useState<string>("");
  const [draftIsFallback, setDraftIsFallback] = useState<boolean>(false);

  // Search filter
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Load tickets on mount
  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/tickets");
      let json: any = null;
      if (res.ok) {
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          json = await res.json();
        }
      }
      if (json && json.success) {
        setTickets(json.data);
        // Pre-select the first ticket for the doctor side if available
        if (json.data.length > 0 && !selectedTicketId) {
          setSelectedTicketId(json.data[0].id);
        }
      }
    } catch (err) {
      console.error("Error fetching tickets:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // If there is only one message in the chat and it is from the AI, update it to match the current selected language's welcome message.
    if (chatMessages.length === 1 && chatMessages[0].sender === 'ai') {
      setChatMessages([
        {
          sender: 'ai',
          text: WELCOME_MESSAGES[patientLanguage] || WELCOME_MESSAGES.en,
          timestamp: chatMessages[0].timestamp
        }
      ]);
    }
  }, [patientLanguage]);

  // Automatically translate resolved doctor notes and prescription when active language shifts or new resolved tickets load
  useEffect(() => {
    const translateResolvedTickets = async () => {
      if (patientLanguage === 'en') return;

      const targetLangName = getLangName(patientLanguage);

      for (const t of tickets) {
        if (t.status !== 'Resolved') continue;

        const ticketId = t.id;
        const cached = translatedResponses[ticketId];

        // Only translate if not already cached for the current patientLanguage and not currently loading
        if (cached && cached.lang === patientLanguage && !cached.loading) {
          continue;
        }

        if (cached?.loading) continue;

        // Trigger translation
        try {
          setTranslatedResponses(prev => ({
            ...prev,
            [ticketId]: { notes: '', prescription: '', lang: patientLanguage, loading: true }
          }));

          const notesRes = await fetch("/api/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              text: t.doctorNotes || "",
              sourceLang: "English",
              targetLang: targetLangName
            })
          });
          const notesJson = await notesRes.json();
          const translatedNotes = notesJson.success ? notesJson.translatedText : (t.doctorNotes || "");

          const rxRes = await fetch("/api/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              text: t.prescription || "",
              sourceLang: "English",
              targetLang: targetLangName
            })
          });
          const rxJson = await rxRes.json();
          const translatedRx = rxJson.success ? rxJson.translatedText : (t.prescription || "");

          setTranslatedResponses(prev => ({
            ...prev,
            [ticketId]: { notes: translatedNotes, prescription: translatedRx, lang: patientLanguage, loading: false }
          }));
        } catch (err) {
          console.warn("Auto-translating resolved ticket failed:", err);
          setTranslatedResponses(prev => ({
            ...prev,
            [ticketId]: { notes: t.doctorNotes || "", prescription: t.prescription || "", lang: patientLanguage, loading: false }
          }));
        }
      }
    };

    translateResolvedTickets();
  }, [tickets, patientLanguage]);

  useEffect(() => {
    fetchTickets();
    fetchAppointments();
  }, []);

  // Submit new ticket
  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !symptoms.trim()) return;

    try {
      setSubmitting(true);
      const langNames: { [key: string]: string } = {
        en: 'English',
        ta: 'Tamil',
        hi: 'Hindi',
        te: 'Telugu',
        kn: 'Kannada',
        ml: 'Malayalam',
        bn: 'Bengali'
      };

      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientName,
          patientAge,
          patientGender,
          symptoms,
          originalSymptoms: originalSymptoms || undefined,
          patientLanguage: langNames[patientLanguage] || 'English'
        })
      });
      
      let json: any = null;
      if (res.ok) {
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          json = await res.json();
        }
      }

      if (json && json.success) {
        setSuccessMessage(`Ticket ${json.data.id} successfully queued & prioritized.`);
        // Reset symptoms but preserve the patient name for easy testing / repeated triage
        setSymptoms("");
        setOriginalSymptoms("");
        // Refresh ticket list
        await fetchTickets();
        
        // Auto dismiss alert
        setTimeout(() => setSuccessMessage(null), 6000);
      } else {
        console.error("Error submitting ticket: Server returned unsuccessful response", json);
      }
    } catch (err) {
      console.error("Error submitting ticket:", err);
    } finally {
      setSubmitting(false);
    }
  };

  // Fetch appointments
  const fetchAppointments = async () => {
    try {
      setLoadingAppointments(true);
      const res = await fetch("/api/appointments");
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setAppointments(json.data);
        }
      }
    } catch (err) {
      console.error("Error fetching appointments:", err);
    } finally {
      setLoadingAppointments(false);
    }
  };

  // Book a new appointment
  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingDoctor || !apptPatientName.trim() || !apptDate || !apptTime) {
      setBookingError("Please fill in all required fields.");
      return;
    }

    try {
      setBookingSubmitLoading(true);
      setBookingError(null);
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientName: apptPatientName,
          patientAge: apptPatientAge,
          patientGender: apptPatientGender,
          doctorId: bookingDoctor.id,
          doctorName: bookingDoctor.name,
          specialty: bookingDoctor.specialty,
          date: apptDate,
          time: apptTime,
          reason: apptReason
        })
      });

      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setSuccessMessage(`Appointment successfully booked with ${bookingDoctor.name} for ${apptDate} at ${apptTime}.`);
          // Reset form fields
          setApptPatientName("");
          setApptPatientAge(35);
          setApptPatientGender("Male");
          setApptDate("");
          setApptTime("");
          setApptReason("");
          setBookingDoctor(null); // close booking dialog/form
          setBookingError(null);
          // Refresh appointments list
          await fetchAppointments();
          setTimeout(() => setSuccessMessage(null), 6000);
        } else {
          setBookingError(json.error || "Failed to book appointment.");
        }
      } else {
        setBookingError("Server error booking appointment.");
      }
    } catch (err) {
      console.error("Error booking appointment:", err);
      setBookingError("Network error booking appointment.");
    } finally {
      setBookingSubmitLoading(false);
    }
  };

  // Handle Doctor Login
  const handleDoctorLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setDoctorLoginError(null);
    const docId = doctorLoginId.trim().toUpperCase();
    const password = doctorPassword.trim();

    if (!docId || !password) {
      setDoctorLoginError("Please enter both Doctor ID and password.");
      return;
    }

    const expectedPassword = DOCTOR_PASSWORDS[docId];
    // Universal fallback 'doctor123' as well as custom passwords
    if (expectedPassword && (password === expectedPassword || password === "doctor123")) {
      const doc = DOCTORS.find(d => d.id === docId);
      if (doc) {
        setLoggedInDoctor(doc);
        setSelectedDoctor(doc);
        setDoctorLoginId("");
        setDoctorPassword("");
        setDoctorLoginError(null);
        // Auto select first ticket for doctor's specialty
        const firstDocTicket = tickets.find(
          t => t.triage?.specialty === doc.specialty && t.status !== 'Resolved'
        ) || tickets.find(t => t.triage?.specialty === doc.specialty);
        if (firstDocTicket) {
          setSelectedTicketId(firstDocTicket.id);
        }
        return;
      }
    }

    setDoctorLoginError("Invalid Doctor ID or password. Please use the correct credentials.");
  };

  // Handle Doctor Logout
  const handleDoctorLogout = () => {
    setLoggedInDoctor(null);
    setSelectedDoctor(DOCTORS[0]);
    setDoctorLoginId("");
    setDoctorPassword("");
    setDoctorLoginError(null);
  };

  // Cancel an appointment
  const handleCancelAppointment = async (apptId: string) => {
    try {
      const res = await fetch(`/api/appointments/${apptId}/cancel`, {
        method: "PUT"
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setSuccessMessage("Appointment has been cancelled successfully.");
          await fetchAppointments();
          setTimeout(() => setSuccessMessage(null), 5000);
        }
      }
    } catch (err) {
      console.error("Error cancelling appointment:", err);
    }
  };

  // Approve an appointment (by Doctor)
  const handleApproveAppointment = async (apptId: string) => {
    try {
      const res = await fetch(`/api/appointments/${apptId}/approve`, {
        method: "PUT"
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setSuccessMessage(`Appointment ${apptId} has been successfully approved & scheduled!`);
          await fetchAppointments();
          setTimeout(() => setSuccessMessage(null), 5000);
        }
      }
    } catch (err) {
      console.error("Error approving appointment:", err);
    }
  };

  // Decline/Reject an appointment (by Doctor)
  const handleDeclineAppointment = async (apptId: string) => {
    try {
      const res = await fetch(`/api/appointments/${apptId}/decline`, {
        method: "PUT"
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setSuccessMessage(`Appointment ${apptId} has been declined.`);
          await fetchAppointments();
          setTimeout(() => setSuccessMessage(null), 5000);
        }
      }
    } catch (err) {
      console.error("Error declining appointment:", err);
    }
  };

  // Draft prescription recommendation using Gemini
  const handleDraftAIRecommendation = async (ticketId: string) => {
    try {
      setDrafting(true);
      setDraftIsFallback(false);
      const res = await fetch(`/api/tickets/${ticketId}/draft-recommendation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorName: selectedDoctor.name,
          doctorSpecialty: selectedDoctor.specialty
        })
      });
      
      let json: any = null;
      if (res.ok) {
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          json = await res.json();
        }
      }

      if (json && json.success) {
        setDoctorNotes(json.data.notes);
        setPrescription(json.data.prescription);
        if (json.data.isFallback) {
          setDraftIsFallback(true);
        }
      } else {
        // Fallback draft directly on client side if server failed to provide JSON or failed completely
        setDraftIsFallback(true);
        const ticket = tickets.find(t => t.id === ticketId);
        setDoctorNotes(`Dear Dr. ${selectedDoctor.name}, based on the patient's visual complaint ("${ticket?.triage?.symptomSummary || 'symptoms'}"), we recommend performing a direct clinical physical evaluation, measuring relevant vitals, and requesting targeted specialized diagnostics.`);
        setPrescription(`1. Complete physical rest.\n2. Avoid irritants and trigger factors.\n3. Keep hydrated and follow-up in 48 hours.\n⚠️ EMERGENCY WARNING: Go to nearest ER immediately if breathing changes, pain sharpens rapidly, or loss of consciousness occurs.`);
      }
    } catch (err) {
      console.error("Error drafting recommendation:", err);
      setDraftIsFallback(true);
      const ticket = tickets.find(t => t.id === ticketId);
      setDoctorNotes(`Dear Dr. ${selectedDoctor.name}, based on the patient's visual complaint ("${ticket?.triage?.symptomSummary || 'symptoms'}"), we recommend performing a direct clinical physical evaluation, measuring relevant vitals, and requesting targeted specialized diagnostics.`);
      setPrescription(`1. Complete physical rest.\n2. Avoid irritants and trigger factors.\n3. Keep hydrated and follow-up in 48 hours.\n⚠️ EMERGENCY WARNING: Go to nearest ER immediately if breathing changes, pain sharpens rapidly, or loss of consciousness occurs.`);
    } finally {
      setDrafting(false);
    }
  };

  // Accept/Start consultation
  const handleStartConsultation = async (ticketId: string) => {
    try {
      const res = await fetch(`/api/tickets/${ticketId}/consult`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId: selectedDoctor.id,
          doctorName: selectedDoctor.name
        })
      });
      let json: any = null;
      if (res.ok) {
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          json = await res.json();
        }
      }
      if (json && json.success) {
        // Refresh
        await fetchTickets();
      }
    } catch (err) {
      console.error("Error starting consult:", err);
    }
  };

  // Submit diagnosis & resolve
  const handleResolveTicket = async (ticketId: string) => {
    if (!doctorNotes.trim() || !prescription.trim()) return;
    try {
      setResolving(true);

      // If still pending review, auto-start consultation first
      if (selectedTicket && selectedTicket.status === "Pending Review") {
        const consultRes = await fetch(`/api/tickets/${ticketId}/consult`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            doctorId: selectedDoctor.id,
            doctorName: selectedDoctor.name
          })
        });
        if (consultRes.ok) {
          const contentType = consultRes.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            await consultRes.json();
          }
        }
      }

      const res = await fetch(`/api/tickets/${ticketId}/resolve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorNotes,
          prescription
        })
      });
      let json: any = null;
      if (res.ok) {
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          json = await res.json();
        }
      }
      if (json && json.success) {
        // Clear notes form
        setDoctorNotes("");
        setPrescription("");
        // Refresh tickets
        await fetchTickets();
      }
    } catch (err) {
      console.error("Error resolving ticket:", err);
    } finally {
      setResolving(false);
    }
  };

  // Apply template
  const handleApplyTemplate = (text: string) => {
    setSymptoms(text);
  };

  // Get matching ticket for the doctor side
  const selectedTicket = tickets.find(t => t.id === selectedTicketId);

  // Sync draft fields when selected ticket changes
  useEffect(() => {
    setDraftIsFallback(false);
    if (selectedTicket) {
      if (selectedTicket.status === 'Resolved') {
        setDoctorNotes(selectedTicket.doctorNotes || "");
        setPrescription(selectedTicket.prescription || "");
      } else {
        setDoctorNotes("");
        setPrescription("");
      }
    }
  }, [selectedTicketId]);

  // Synchronize doctor's comfortable language translation when selected ticket or preferred language changes
  useEffect(() => {
    const translateSymptomsForDoctor = async () => {
      if (!selectedTicket) {
        setTranslatedSymptomsForDoctor("");
        return;
      }

      const ticketLangCode = getLangCode(selectedTicket.patientLanguage);
      const containsNonEnglish = /[^\x00-\x7F]/.test(selectedTicket.symptoms);

      // If patient's language matches doctor's comfortable language, and there is no non-English content, no translation needed
      if (ticketLangCode === doctorComfortableLang && !containsNonEnglish) {
        setTranslatedSymptomsForDoctor(selectedTicket.symptoms);
        return;
      }

      // Otherwise, translate to doctor's comfortable language
      setTranslatingSymptomsForDoctor(true);
      try {
        const sourceLanguageName = containsNonEnglish && ticketLangCode === doctorComfortableLang 
          ? "auto" 
          : getLangName(ticketLangCode);

        const res = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: selectedTicket.symptoms,
            sourceLang: sourceLanguageName,
            targetLang: getLangName(doctorComfortableLang)
          })
        });

        if (res.ok) {
          const json = await res.json();
          if (json.success && json.translatedText) {
            setTranslatedSymptomsForDoctor(json.translatedText);
          } else {
            setTranslatedSymptomsForDoctor(selectedTicket.symptoms);
          }
        } else {
          setTranslatedSymptomsForDoctor(selectedTicket.symptoms);
        }
      } catch (err) {
        console.warn("Failed to translate symptoms for doctor:", err);
        setTranslatedSymptomsForDoctor(selectedTicket.symptoms);
      } finally {
        setTranslatingSymptomsForDoctor(false);
      }
    };

    translateSymptomsForDoctor();
  }, [selectedTicketId, doctorComfortableLang, tickets]);

  // Render appropriate specialty icon
  const renderSpecialtyIcon = (specialty: string) => {
    const iconClass = "w-5 h-5";
    switch (specialty) {
      case "Ophthalmology":
        return <Eye className={`${iconClass} text-teal-400`} />;
      case "Cardiology":
        return <HeartPulse className={`${iconClass} text-rose-400`} />;
      case "Dermatology":
        return <Sparkles className={`${iconClass} text-emerald-400`} />;
      case "Neurology":
        return <Brain className={`${iconClass} text-purple-400`} />;
      case "Orthopedics":
        return <Activity className={`${iconClass} text-amber-400`} />;
      default:
        return <Stethoscope className={`${iconClass} text-blue-400`} />;
    }
  };

  // Render urgency badge
  const renderUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case "Emergency":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
            <ShieldAlert className="w-3.5 h-3.5 animate-pulse" />
            Emergency
          </span>
        );
      case "Urgent":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
            <AlertTriangle className="w-3.5 h-3.5" />
            Urgent
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <Clock className="w-3.5 h-3.5" />
            Routine
          </span>
        );
    }
  };

  // Filtered tickets list for the doctor view
  const filteredTicketsForDoctor = tickets.filter(ticket => {
    // Search query matches
    const matchesSearch = 
      ticket.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.symptoms.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ticket.triage?.specialty || "").toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    // Specialty filter
    if (doctorFilter === 'assigned') {
      return ticket.triage?.specialty === selectedDoctor.specialty;
    }
    return true; // Show all
  });

  // Stats Counters
  const totalCases = tickets.length;
  const emergencyCount = tickets.filter(t => t.triage?.urgency === 'Emergency').length;
  const pendingTriageCount = tickets.filter(t => t.status === 'Pending Triage').length;
  const activeConsultCount = tickets.filter(t => t.status === 'In Consultation').length;
  const resolvedCount = tickets.filter(t => t.status === 'Resolved').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-teal-500 selection:text-slate-900">
      {/* Premium Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-teal-500/20">
              <Activity className="w-6 h-6 text-slate-950 stroke-[2.5]" id="logo-icon" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold tracking-tight text-white">MedRoute</span>
                <span className="px-2 py-0.5 rounded-md text-[10px] uppercase tracking-wider font-extrabold bg-teal-500 text-slate-950">AI Triager</span>
              </div>
              <p className="text-xs text-slate-400">Clinical-Grade AI Multi-Specialty Routing & Collaboration Engine</p>
            </div>
          </div>



          {/* Mode Switcher */}
          <div className="flex items-center bg-slate-900 p-1.5 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('patient')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'patient' 
                  ? 'bg-gradient-to-r from-teal-500/10 to-emerald-500/10 text-teal-400 border border-teal-500/30' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              id="btn-tab-patient"
            >
              <User className="w-4 h-4" />
              Patient Portal
            </button>
            <button
              onClick={() => setActiveTab('doctors_directory')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'doctors_directory'
                  ? 'bg-gradient-to-r from-teal-500/10 to-emerald-500/10 text-teal-400 border border-teal-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              id="btn-tab-doctors-directory"
            >
              <Search className="w-4 h-4" />
              Doctors Directory
            </button>
            <button
              onClick={() => setActiveTab('doctor')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'doctor' 
                  ? 'bg-gradient-to-r from-teal-500/10 to-emerald-500/10 text-teal-400 border border-teal-500/30' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              id="btn-tab-doctor"
            >
              <Stethoscope className="w-4 h-4" />
              Doctor Console
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Banner Alert */}
        {successMessage && (
          <div className="mb-6 p-4 rounded-xl border bg-emerald-500/10 border-emerald-500/30 text-emerald-400 flex items-center justify-between shadow-xl animate-fade-in" id="alert-success">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/20">
                <Check className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-semibold text-sm">Patient Routed Instantly</h4>
                <p className="text-xs text-emerald-400/80">{successMessage}</p>
              </div>
            </div>
            <button 
              onClick={() => setSuccessMessage(null)} 
              className="text-emerald-400 hover:text-white text-xs px-2 py-1 rounded hover:bg-emerald-500/20"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* ==================================== */}
        {/*           PATIENT PORTAL TAB         */}
        {/* ==================================== */}
        {activeTab === 'patient' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Side: Interactive Chat OR Intake Form */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Language Toolbar Card */}
              <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-teal-500/10 rounded-lg text-teal-400">
                      <Globe className="w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Comfortable Language / மொழிகள்</h4>
                      <p className="text-[10px] text-slate-500">Choose your language to listen to Doctor profiles and AI assessments</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <select
                      value={patientLanguage}
                      onChange={(e) => {
                        setPatientLanguage(e.target.value);
                        if (e.target.value === 'en') {
                          setOriginalSymptoms("");
                        }
                      }}
                      className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-teal-500 cursor-pointer font-bold"
                    >
                      <option value="en">🇺🇸 English (US)</option>
                      <option value="ta">🔊 Tamil (தமிழ்)</option>
                      <option value="hi">🔊 Hindi (हिन्दी)</option>
                      <option value="te">🔊 Telugu (తెలుగు)</option>
                      <option value="kn">🔊 Kannada (ಕನ್ನಡ)</option>
                      <option value="ml">🔊 Malayalam (മലയാളം)</option>
                      <option value="bn">🔊 Bengali (বাংলা)</option>
                    </select>
                  </div>
                </div>

                <p className="text-[10px] text-teal-400/80 italic font-medium bg-slate-950/20 px-2.5 py-1.5 rounded-lg border border-slate-900/40">
                  {LANGUAGE_INSTRUCTIONS[patientLanguage] || LANGUAGE_INSTRUCTIONS.en}
                </p>
              </div>

              {/* Patient Sub-tab Selector */}
              <div className="flex flex-col sm:flex-row bg-slate-900/60 p-1.5 rounded-xl border border-slate-800 gap-1.5 sm:gap-0">
                <button
                  onClick={() => setPatientSubTab('chat')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    patientSubTab === 'chat'
                      ? 'bg-slate-950 text-teal-400 border border-slate-800 shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  id="btn-subtab-chat"
                >
                  <MessageSquare className="w-4 h-4 text-teal-400" />
                  Interactive AI Chat
                </button>
                <button
                  onClick={() => setPatientSubTab('request')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    patientSubTab === 'request'
                      ? 'bg-slate-950 text-teal-400 border border-slate-800 shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  id="btn-subtab-request"
                >
                  <FileText className="w-4 h-4 text-teal-400" />
                  Submit Medical Request
                </button>
                <button
                  onClick={() => setPatientSubTab('appointments')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    patientSubTab === 'appointments'
                      ? 'bg-slate-950 text-teal-400 border border-slate-800 shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  id="btn-subtab-appointments"
                >
                  <Calendar className="w-4 h-4 text-emerald-400" />
                  My Appointments
                  {appointments.filter(a => a.status === 'Scheduled').length > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full text-[9px] font-extrabold bg-emerald-500 text-slate-950 ml-1">
                      {appointments.filter(a => a.status === 'Scheduled').length}
                    </span>
                  )}
                </button>
              </div>

              {patientSubTab === 'chat' && (
                /* INTERACTIVE CHAT VIEW */
                <div className="bg-slate-900/40 rounded-2xl border border-slate-900 shadow-xl overflow-hidden flex flex-col h-[640px] relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>
                  
                  {/* Chat Header */}
                  <div className="bg-slate-950 px-6 py-4 border-b border-slate-900 flex items-center justify-between z-10">
                    <div className="flex items-center gap-2.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-pulse"></div>
                      <div>
                        <h3 className="font-bold text-sm text-slate-200">Interactive AI Symptom Analyst</h3>
                        <p className="text-[10px] text-slate-500 font-medium">Powered by Gemini 3.5 Clinical Core</p>
                      </div>
                    </div>
                    <button
                      onClick={handleAutofillFromChat}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-teal-500/10 text-teal-400 border border-teal-500/20 hover:bg-teal-500 hover:text-slate-950 transition-all cursor-pointer"
                      id="btn-autofill-chat"
                      title="Copy symptoms from this chat to official registration intake form"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Convert to Ticket
                    </button>
                  </div>

                  {/* Messages Area */}
                  <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar flex flex-col bg-slate-950/20">
                    {chatMessages.map((msg, idx) => (
                      <div 
                        key={idx} 
                        className={`flex flex-col max-w-[85%] ${
                          msg.sender === 'patient' ? 'ml-auto items-end' : 'mr-auto items-start'
                        }`}
                      >
                        <div 
                          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                            msg.sender === 'patient' 
                              ? 'bg-gradient-to-tr from-teal-600/10 to-emerald-600/10 text-slate-100 border border-teal-500/20 rounded-tr-none' 
                              : 'bg-slate-900/80 text-slate-200 border border-slate-850 rounded-tl-none'
                          }`}
                        >
                          {msg.sender === 'patient' ? (
                            <p className="text-xs text-slate-100">{msg.text}</p>
                          ) : (
                            <div className="space-y-1">
                              {/* Render formatted markdown */}
                              {msg.text.split('\n').map((line, lIdx) => {
                                if (line.startsWith('### ')) {
                                  return <h4 key={lIdx} className="text-sm font-bold text-teal-400 mt-2 mb-1 flex items-center gap-1">{line.replace('### ', '')}</h4>;
                                }
                                if (line.startsWith('#### ')) {
                                  return <h5 key={lIdx} className="text-xs font-bold text-slate-200 mt-2 mb-1 uppercase tracking-wider">{line.replace('#### ', '')}</h5>;
                                }
                                if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
                                  const cleanLine = line.trim().replace(/^[\*\-]\s+/, '');
                                  const parts = cleanLine.split(/\*\*([^*]+)\*\*/g);
                                  return (
                                    <div key={lIdx} className="flex items-start gap-1.5 ml-2 my-1 text-xs text-slate-300">
                                      <span className="text-teal-500 mt-1">•</span>
                                      <span>
                                        {parts.map((p, pIdx) => pIdx % 2 === 1 ? <strong key={pIdx} className="text-slate-100 font-semibold">{p}</strong> : p)}
                                      </span>
                                    </div>
                                  );
                                }
                                if (line.trim() === '') {
                                  return <div key={lIdx} className="h-1.5" />;
                                }
                                const parts = line.split(/\*\*([^*]+)\*\*/g);
                                return (
                                  <p key={lIdx} className="text-xs text-slate-300">
                                    {parts.map((p, pIdx) => pIdx % 2 === 1 ? <strong key={pIdx} className="text-slate-100 font-semibold">{p}</strong> : p)}
                                  </p>
                                );
                              })}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-3 mt-1 px-1">
                          <span className="text-[9px] text-slate-600 font-mono">{msg.timestamp}</span>
                          <button
                            type="button"
                            onClick={() => speakText(msg.text, patientLanguage, `chat-msg-${idx}`)}
                            className={`flex items-center gap-1 text-[10px] font-bold transition-colors cursor-pointer hover:text-teal-400 ${
                              ttsPlayingId === `chat-msg-${idx}` ? 'text-teal-400' : 'text-slate-500'
                            }`}
                            title="Listen to this message"
                          >
                            {ttsPlayingId === `chat-msg-${idx}` ? (
                              <>
                                <VolumeX className="w-3 h-3 animate-pulse text-teal-400" />
                                <span className="text-[9px]">Stop</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3 h-3" />
                                <span className="text-[9px]">Hear</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                    
                    {chatLoading && (
                      <div className="flex items-center gap-2 mr-auto bg-slate-900/40 border border-slate-850 rounded-2xl rounded-tl-none px-4 py-3 max-w-[80%]">
                        <div className="flex space-x-1.5">
                          <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                          <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                          <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                        </div>
                        <span className="text-xs text-slate-400 font-medium ml-1">Analyzing symptoms...</span>
                      </div>
                    )}
                  </div>

                  {/* Regional language presets helper inside the chat window */}
                  {patientLanguage !== 'en' && VOICE_PRESETS[patientLanguage] && (
                    <div className="px-6 py-3 bg-slate-950/80 border-t border-slate-900/60 space-y-2">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-teal-400 uppercase tracking-wider">
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Tap to simulate local voice input / குரல் பதிவு மாதிரி</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {VOICE_PRESETS[patientLanguage].map((preset, pIdx) => (
                          <button
                            key={pIdx}
                            type="button"
                            onClick={() => {
                              setCurrentChatMessage(preset.native);
                            }}
                            className="text-left text-[10px] text-slate-300 hover:text-white bg-slate-900/40 p-2 rounded-lg border border-slate-800 hover:border-teal-500/40 transition-all cursor-pointer"
                          >
                            <span className="font-semibold block text-slate-200 line-clamp-1">🎙️ "{preset.native}"</span>
                            <span className="text-[8px] text-slate-500 block truncate">English: {preset.meaning}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Chat Input Area */}
                  <form onSubmit={handleSendChatMessage} className="p-4 bg-slate-950 border-t border-slate-900 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => startSpeechRecognition('chat')}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-center flex-shrink-0 ${
                        isListeningChat 
                          ? 'bg-rose-600 border-rose-500 text-white animate-pulse' 
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-750'
                      }`}
                      title={isListeningChat ? "Listening... click to stop" : `Speak in ${patientLanguage === 'en' ? 'English' : 'Native Language'}`}
                    >
                      {isListeningChat ? (
                        <div className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
                          <span className="text-[10px] font-bold">REC</span>
                        </div>
                      ) : (
                        <Mic className="w-4 h-4" />
                      )}
                    </button>

                    <input
                      type="text"
                      value={currentChatMessage}
                      onChange={(e) => setCurrentChatMessage(e.target.value)}
                      disabled={chatLoading}
                      placeholder={chatLoading ? "AI is processing your query..." : `Describe symptoms in ${patientLanguage === 'en' ? 'English' : 'your local language'}...`}
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-colors disabled:opacity-50"
                      id="input-chat-message"
                    />
                    <button
                      type="submit"
                      disabled={chatLoading || !currentChatMessage.trim()}
                      className="p-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-bold hover:brightness-110 active:scale-98 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                      id="btn-send-chat"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              )}

              {patientSubTab === 'request' && (
                /* INTAKE FORM VIEW */
                <>
                  <div className="bg-slate-900/40 rounded-2xl border border-slate-900 p-6 md:p-8 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>
                    
                    <h2 className="text-2xl font-bold tracking-tight text-white mb-2">Smart Clinical Intake</h2>
                    <p className="text-slate-400 text-sm mb-6">
                      Submit your physical complaints. Our automated Gemini Clinical Core analyzes the input to map your case to appropriate medical specialties, prioritize urgency, and deliver immediate safety recommendations.
                    </p>

                    {/* Form */}
                    <form onSubmit={handleSubmitTicket} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                        <div className="md:col-span-6">
                          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Patient Full Name</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Anandha Krishnan"
                            value={patientName}
                            onChange={(e) => setPatientName(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-teal-500 transition-colors"
                            id="input-name"
                          />
                        </div>
                        <div className="md:col-span-3">
                          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Age</label>
                          <input
                            type="number"
                            required
                            min="1"
                            max="125"
                            value={patientAge}
                            onChange={(e) => setPatientAge(Number(e.target.value))}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-teal-500 transition-colors"
                            id="input-age"
                          />
                        </div>
                        <div className="md:col-span-3">
                          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Biological Sex</label>
                          <select
                            value={patientGender}
                            onChange={(e) => setPatientGender(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-teal-500 transition-colors"
                            id="select-gender"
                          >
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Symptom Statement & Severity</label>
                          <span className="text-[10px] text-teal-400/80 bg-teal-500/5 px-2 py-0.5 rounded-full border border-teal-500/10">Clinical NLP Active</span>
                        </div>

                        {/* Speech & Translation helper */}
                        {patientLanguage !== 'en' ? (
                          <div className="mb-4 bg-slate-950/80 border border-slate-900 rounded-xl p-4 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900 pb-3">
                              <div>
                                <span className="text-xs font-bold text-teal-400 block uppercase tracking-wider">🎙️ AI Automatic Voice Ticket Submission (குரல் மூலம் தானியங்கி பதிவு)</span>
                                <span className="text-[10px] text-slate-500">Record in your local language. It will be sent directly to the doctor in your language without any translation delay.</span>
                              </div>
                              <button
                                type="button"
                                disabled={submitting || translating}
                                onClick={() => startSpeechRecognition('symptoms')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                                  isListeningSymptoms 
                                    ? 'bg-rose-600 text-white animate-pulse' 
                                    : 'bg-teal-500/10 text-teal-400 border border-teal-500/25 hover:bg-teal-500 hover:text-slate-950'
                                }`}
                              >
                                {isListeningSymptoms ? (
                                  <>
                                    <div className="w-2 h-2 rounded-full bg-white animate-ping" />
                                    Listening... (குரல் பதிவு செய்யப்படுகிறது)
                                  </>
                                ) : (
                                  <>
                                    <Mic className="w-3.5 h-3.5" />
                                    Record Voice ({patientLanguage === 'ta' ? 'குரல் பதிவு' : 'க்ளிக்'})
                                  </>
                                )}
                              </button>
                            </div>

                            {/* Voice Presets / Quick Simulation */}
                            {VOICE_PRESETS[patientLanguage] && (
                              <div className="space-y-2">
                                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Simulated Regional Speech Presets:</span>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                  {VOICE_PRESETS[patientLanguage].map((preset, pIdx) => (
                                    <button
                                      key={pIdx}
                                      type="button"
                                      disabled={submitting || translating}
                                      onClick={async () => {
                                        setSymptoms(preset.native);
                                        setOriginalSymptoms(preset.native);
                                        await autoSubmitTicket(preset.native, preset.native);
                                      }}
                                      className="text-left text-[10px] bg-slate-900 border border-slate-800 p-2.5 rounded-lg hover:border-teal-500/35 transition-all text-slate-300 hover:text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                      <span className="font-semibold block text-slate-200">🎙️ "{preset.native}"</span>
                                      <span className="text-[9px] text-slate-500 block truncate">Target Specialty: {preset.meaning}</span>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Translation Status */}
                            {translating && (
                              <div className="flex items-center gap-2 text-xs text-teal-400 font-semibold animate-pulse">
                                <div className="w-3 h-3 border border-teal-400 border-t-transparent rounded-full animate-spin" />
                                Translating local voice transcript to English...
                              </div>
                            )}

                            {originalSymptoms && (
                              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-3">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-bold text-teal-400 uppercase tracking-wider flex items-center gap-1.5">
                                    <Globe className="w-3.5 h-3.5 text-teal-500" />
                                    Transcribed Regional Text (Feel free to edit/correct)
                                  </span>
                                  {translating ? (
                                    <span className="text-[10px] text-teal-400 animate-pulse font-medium">Translating...</span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => handleTranslateText(originalSymptoms, patientLanguage, 'en', 'symptoms')}
                                      className="text-[10px] text-teal-400 hover:text-white font-bold bg-teal-500/10 px-2.5 py-1 rounded-lg border border-teal-500/25 hover:bg-teal-500/25 transition-all cursor-pointer"
                                    >
                                      🔄 Re-Translate
                                    </button>
                                  )}
                                </div>
                                <textarea
                                  value={originalSymptoms}
                                  onChange={(e) => {
                                    setOriginalSymptoms(e.target.value);
                                  }}
                                  rows={2}
                                  className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-teal-500 transition-colors resize-none"
                                  placeholder="Transcribed native speech will appear here..."
                                />
                              </div>
                            )}
                          </div>
                        ) : null}

                        <div className="relative">
                          <textarea
                            required
                            rows={5}
                            value={symptoms}
                            onChange={(e) => setSymptoms(e.target.value)}
                            placeholder={patientLanguage === 'en' 
                              ? "Describe exactly what you are feeling. Be detailed: Mention when it started, severity, localization of pain, whether symptoms spread, or if you feel feverish..."
                              : "The English translation will appear here automatically for doctor's triage routing..."
                            }
                            className={`w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-teal-500 transition-colors resize-none ${
                              patientLanguage !== 'en' ? 'bg-slate-950/40 text-slate-300 italic' : ''
                            }`}
                            id="textarea-symptoms"
                          ></textarea>
                          {patientLanguage !== 'en' && symptoms && (
                            <div className="absolute bottom-3 right-3 text-[10px] font-bold text-teal-400/80 bg-teal-500/5 px-2 py-1 rounded border border-teal-500/15 backdrop-blur">
                              English Translation Ready
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 pt-2">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <Clock className="w-4 h-4" />
                          <span>Average AI routing time: &lt; 1.5 seconds</span>
                        </div>

                        <button
                          type="submit"
                          disabled={submitting}
                          className="flex items-center gap-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 px-6 py-3 rounded-xl font-bold hover:brightness-110 active:scale-98 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          id="btn-submit-ticket"
                        >
                          {submitting ? (
                            <>
                              <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                              Processing Clinical Data...
                            </>
                          ) : (
                            <>
                              Submit & Route Request
                              <ArrowRight className="w-4 h-4" />
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Advanced Interactive Templates */}
                  <div className="bg-slate-900/20 rounded-2xl border border-slate-900 p-6">
                    <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
                      <Award className="w-4 h-4 text-teal-400" />
                      Hackathon Evaluation Presets (Click to autofill)
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {SAMPLE_SYMPTOM_TEMPLATES.map((tpl, i) => (
                        <button
                          key={i}
                          onClick={() => handleApplyTemplate(tpl.text)}
                          className="text-left bg-slate-950/60 p-4 rounded-xl border border-slate-900 hover:border-slate-800 transition-all cursor-pointer hover:bg-slate-900/40 hover:scale-[1.01] flex flex-col justify-between"
                        >
                          <div>
                            <h4 className="text-sm font-semibold text-slate-200 mb-1.5">{tpl.title}</h4>
                            <p className="text-xs text-slate-500 line-clamp-2">{tpl.text}</p>
                          </div>
                          <span className="text-[10px] text-teal-400 mt-3 flex items-center gap-1 self-end font-medium">
                            Apply Template <ChevronRight className="w-3 h-3" />
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {patientSubTab === 'appointments' && (
                /* APPOINTMENTS VIEW */
                <div className="bg-slate-900/40 rounded-2xl border border-slate-900 p-6 md:p-8 shadow-xl relative overflow-hidden" id="tab-patient-appointments">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>
                  
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-lg font-bold text-white">Your Scheduled Appointments</h3>
                      <p className="text-xs text-slate-400">Direct bookings with clinical specialists</p>
                    </div>
                    <button 
                      onClick={fetchAppointments}
                      className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white cursor-pointer"
                      title="Refresh Appointments"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>

                  {/* PROMINENT BOOKING GUIDE BANNER */}
                  <div className="bg-gradient-to-r from-teal-500/10 to-emerald-500/5 border border-teal-500/20 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-teal-500/10 flex items-center justify-center text-teal-400 border border-teal-500/20">
                        <CalendarClock className="w-5 h-5 text-emerald-400" />
                      </div>
                      <div>
                        <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">Book a New Appointment</h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">Choose your specialist doctor from the directory to request a booking slot.</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveTab('doctors_directory')}
                      className="px-4 py-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-extrabold text-xs rounded-lg transition-all hover:brightness-110 shrink-0 cursor-pointer shadow-md"
                    >
                      Browse Specialists & Book
                    </button>
                  </div>

                  {loadingAppointments ? (
                    <div className="py-12 flex flex-col items-center justify-center gap-3">
                      <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-xs text-slate-500">Loading appointments...</span>
                    </div>
                  ) : appointments.length === 0 ? (
                    <div className="py-12 text-center text-slate-500 text-xs border border-dashed border-slate-800 rounded-xl bg-slate-950/20 p-6">
                      <Calendar className="w-8 h-8 text-slate-600 mx-auto mb-3" />
                      <p className="font-semibold text-slate-400">No appointments scheduled yet</p>
                      <p className="text-slate-500 mt-1">Navigate to the "Doctors Directory" tab to select a specialist and book an appointment directly.</p>
                      <button
                        onClick={() => setActiveTab('doctors_directory')}
                        className="mt-4 px-4 py-2 bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 text-xs font-bold rounded-lg border border-teal-500/20 transition-all cursor-pointer"
                      >
                        Browse Specialists
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4 max-h-[580px] overflow-y-auto pr-1 custom-scrollbar">
                      {appointments.map((appt) => {
                        // Find doctor details
                        const doc = DOCTORS.find(d => d.id === appt.doctorId);
                        const isUpcoming = appt.status === 'Scheduled' || appt.status === 'Pending';
                        
                        return (
                          <div 
                            key={appt.id} 
                            className={`p-4 rounded-xl border transition-all ${
                              isUpcoming 
                                ? appt.status === 'Pending'
                                  ? 'border-amber-500/20 bg-slate-950/40 hover:border-amber-500/30'
                                  : 'border-slate-800 bg-slate-950/60 hover:border-slate-700' 
                                : 'border-slate-900 bg-slate-950/20 opacity-70'
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs border ${doc?.avatarColor || 'bg-slate-800 border-slate-700 text-slate-300'}`}>
                                  {doc?.name.split(" ")[1]?.substring(0, 2) || "MD"}
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-bold text-sm text-white">{doc?.name || 'Healthcare Specialist'}</h4>
                                    <span className="text-[10px] text-teal-400 font-semibold px-1.5 py-0.5 rounded bg-teal-500/5 border border-teal-500/10">
                                      {doc?.specialty}
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                                    <User className="w-3.5 h-3.5 text-slate-500" />
                                    Patient: <span className="text-slate-300 font-semibold">{appt.patientName}</span> ({appt.patientAge}y/o {appt.patientGender})
                                  </p>
                                </div>
                              </div>

                              <div className="flex sm:flex-col items-start sm:items-end gap-1.5 sm:text-right">
                                <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase border ${
                                  appt.status === 'Scheduled' 
                                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                                    : appt.status === 'Pending'
                                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse'
                                    : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                }`}>
                                  {appt.status === 'Pending' 
                                    ? 'Pending Approval' 
                                    : appt.status === 'Scheduled' 
                                    ? 'Confirmed & Scheduled' 
                                    : appt.status === 'Declined'
                                    ? 'Declined by Doctor'
                                    : 'Cancelled'}
                                </span>
                                <span className="text-[10px] text-slate-500 font-mono">
                                  ID: {appt.id}
                                </span>
                              </div>
                            </div>

                            <div className="mt-4 pt-3 border-t border-slate-900/60 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-400">
                              <div className="flex items-center gap-2 bg-slate-900/40 p-2 rounded-lg border border-slate-900">
                                <Calendar className="w-3.5 h-3.5 text-teal-400" />
                                <span>Date: <strong className="text-slate-200">{appt.date}</strong></span>
                              </div>
                              <div className="flex items-center gap-2 bg-slate-900/40 p-2 rounded-lg border border-slate-900">
                                <Clock className="w-3.5 h-3.5 text-teal-400" />
                                <span>Time slot: <strong className="text-slate-200">{appt.time}</strong></span>
                              </div>
                            </div>

                            {appt.reason && (
                              <div className="mt-2 p-2 rounded-lg bg-slate-950 border border-slate-900/50 text-[11px] text-slate-400">
                                <strong className="text-slate-500 block text-[9px] uppercase tracking-wider font-bold mb-0.5">Complaints/Reason:</strong>
                                "{appt.reason}"
                              </div>
                            )}

                            {isUpcoming && (
                              <div className="mt-3 flex justify-end">
                                <button
                                  onClick={() => handleCancelAppointment(appt.id)}
                                  className="px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 hover:border-rose-500/35 transition-all cursor-pointer"
                                >
                                  Cancel Booking
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Side: Active Consultations & Queue Status */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-slate-900/40 rounded-2xl border border-slate-900 p-6 shadow-xl">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-white">Your Medical Requests</h3>
                    <p className="text-xs text-slate-400">Interactive live ticket status</p>
                  </div>
                  <button 
                    onClick={fetchTickets}
                    className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white"
                    title="Refresh Queue"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>

                {loading ? (
                  <div className="py-12 flex flex-col items-center justify-center gap-3">
                    <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-xs text-slate-500">Retrieving system states...</span>
                  </div>
                ) : tickets.length === 0 ? (
                  <div className="py-12 text-center">
                    <p className="text-slate-500 text-sm">No active healthcare tickets in the system.</p>
                    <p className="text-xs text-slate-600 mt-1">Submit the form above to trigger clinical triage.</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                    {tickets.map((t) => {
                      const isUpcoming = t.status === 'Pending Triage' || t.status === 'Pending Review' || t.status === 'In Consultation';
                      
                      return (
                        <div 
                          key={t.id} 
                          className="p-4 rounded-xl border border-slate-800 bg-slate-950/60 hover:border-slate-700 space-y-4"
                        >
                          {/* Ticket Header */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-white">Ticket #{t.id}</span>
                              <span className="text-[10px] text-slate-400 font-mono">
                                {new Date(t.submittedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                              </span>
                            </div>
                            <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase border ${
                              t.status === 'Resolved'
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                : t.status === 'In Consultation'
                                ? 'bg-sky-500/10 text-sky-400 border-sky-500/20 animate-pulse'
                                : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            }`}>
                              {t.status}
                            </span>
                          </div>

                          {/* Patient Details */}
                          <div className="text-xs text-slate-400">
                            Patient: <span className="text-slate-200 font-semibold">{t.patientName}</span> ({t.patientAge}y/o {t.patientGender})
                            {t.patientLanguage && (
                              <span className="ml-2 text-slate-500">
                                Language: {t.patientLanguage}
                              </span>
                            )}
                          </div>

                          {/* Complaints */}
                          <div className="text-xs text-slate-300 italic bg-slate-900/40 p-2.5 rounded border border-slate-900 leading-relaxed">
                            "{t.symptoms}"
                          </div>

                          {/* Active Triage Info (if not resolved) */}
                          {t.status !== 'Resolved' && t.triage && (
                            <div className="space-y-3 pt-2 border-t border-slate-900">
                              <div className="flex items-center gap-1.5 text-[10px] font-bold text-teal-400 uppercase tracking-wider">
                                <Wand2 className="w-3.5 h-3.5 text-teal-400" />
                                <span>AI Pre-Triage Assessment</span>
                              </div>
                              <div className="flex flex-wrap gap-2 text-[10px]">
                                <span className="bg-slate-950 border border-slate-800 px-2 py-0.5 rounded text-slate-300">
                                  Specialty: {t.triage.specialty}
                                </span>
                                <span className={`px-2 py-0.5 rounded border ${
                                  t.triage.urgency === 'Emergency'
                                    ? 'bg-rose-500/10 text-rose-400 border-rose-500/20 font-black'
                                    : t.triage.urgency === 'Urgent'
                                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 font-bold'
                                    : 'bg-slate-950 text-slate-400 border-slate-800'
                                }`}>
                                  Urgency: {t.triage.urgency}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400 italic">
                                "{t.triage.justification}"
                              </p>

                              {/* 2. Safety & Medicine Interaction Alerts */}
                              {t.triage.drugInteractionAlerts && t.triage.drugInteractionAlerts.length > 0 && (
                                <div className="mt-3">
                                  <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-rose-400 mb-2 flex items-center gap-1.5">
                                    <ShieldAlert className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                                    Safety & Medicine Interaction Alerts
                                  </h4>
                                  <div className="space-y-2">
                                    {t.triage.drugInteractionAlerts.map((dia, idx) => (
                                      <div key={idx} className="bg-rose-500/5 p-2.5 rounded-lg border border-rose-500/15">
                                        <div className="flex items-center gap-1.5 mb-1 text-[11px] font-bold text-rose-400">
                                          <Pill className="w-3.5 h-3.5 text-rose-400" />
                                          <span>{dia.drugsInvolved}</span>
                                          <span className="text-[9px] bg-rose-500/10 px-1.5 rounded border border-rose-500/25 uppercase font-black ml-auto">{dia.severity} Risk</span>
                                        </div>
                                        <p className="text-[11px] text-slate-400 leading-normal">{dia.description}</p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* 3. Recommended Tests */}
                              {t.triage.recommendedTests && t.triage.recommendedTests.length > 0 && (
                                <div className="mt-3">
                                  <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-1.5">
                                    <FlaskConical className="w-3.5 h-3.5 text-indigo-400" />
                                    Recommended Clinical Exams
                                  </h4>
                                  <div className="flex flex-wrap gap-1.5">
                                    {t.triage.recommendedTests.map((test, idx) => (
                                      <span key={idx} className="bg-indigo-500/5 text-indigo-300 px-2 py-1 rounded-md border border-indigo-500/10 text-[10px] font-medium">
                                        🧪 {test}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* 4. Treatment Suggestions */}
                              {t.triage.treatmentSuggestions && t.triage.treatmentSuggestions.length > 0 && (
                                <div className="mt-3">
                                  <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-1.5">
                                    <HeartPulse className="w-3.5 h-3.5 text-emerald-400" />
                                    Treatment Suggestions & Care
                                  </h4>
                                  <ul className="space-y-1 bg-slate-950/40 p-2.5 rounded-lg border border-slate-900 list-disc list-inside text-slate-300 text-[11px]">
                                    {t.triage.treatmentSuggestions.map((sug, idx) => (
                                      <li key={idx} className="leading-relaxed">{sug}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Resolved Clinical Notes */}
                          {t.status === 'Resolved' && (() => {
                            let btnTargetLangCode = getLangCode(t.patientLanguage);
                            let btnTargetLangName = getLangName(btnTargetLangCode);
                            if (btnTargetLangCode === 'en' && patientLanguage !== 'en') {
                              btnTargetLangCode = patientLanguage;
                              btnTargetLangName = getLangName(patientLanguage);
                            }

                            return (
                              <div className="mt-3 bg-emerald-500/5 p-3 rounded-lg border border-emerald-500/10 space-y-3">
                                <div className="flex items-center justify-between gap-2 mb-1">
                                  <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-semibold">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>Completed by {t.assignedDoctorName}</span>
                                  </div>
                                  
                                  {/* Audio Response Button */}
                                  <button
                                    onClick={() => handlePlayDoctorResponse(t)}
                                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border transition-all cursor-pointer ${
                                      ttsPlayingId === `doctor-notes-${t.id}`
                                        ? 'bg-rose-500 text-white border-rose-500 animate-pulse'
                                        : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/25'
                                    }`}
                                    title="Listen to doctor's response in comfortable language"
                                  >
                                    {translatedResponses[t.id]?.loading ? (
                                      <>
                                        <span className="w-2 h-2 rounded-full border-b border-current animate-spin"></span>
                                        Translating Voice...
                                      </>
                                    ) : ttsPlayingId === `doctor-notes-${t.id}` ? (
                                      <>
                                        <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                                        Stop Audio
                                      </>
                                    ) : (
                                      <>
                                        <span>🔊 Listen in {btnTargetLangName}</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                                
                                <div>
                                  <span className="text-[9px] font-bold text-slate-500 block uppercase tracking-wider mb-0.5">Doctor's Assessment (English):</span>
                                  <p className="text-[11px] text-slate-400 italic">
                                    "{t.doctorNotes}"
                                  </p>
                                </div>
                                <div className="bg-slate-950 p-2 rounded border border-slate-900">
                                  <span className="text-[9px] font-bold text-emerald-400 block uppercase tracking-wider mb-0.5">Assigned Prescription (English):</span>
                                  <p className="text-[10px] text-slate-300">{t.prescription}</p>
                                </div>

                                {/* Show native language translation if target language is not English */}
                                {btnTargetLangCode !== 'en' && (
                                  <div className="pt-2 border-t border-slate-900 space-y-2">
                                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-400 uppercase tracking-wider">
                                      <Globe className="w-3 h-3" />
                                      <span>Translation ({btnTargetLangName})</span>
                                    </div>
                                    {translatedResponses[t.id]?.loading ? (
                                      <div className="text-[10px] text-slate-500 italic animate-pulse">
                                        Translating medical assessment...
                                      </div>
                                    ) : translatedResponses[t.id]?.notes ? (
                                      <div className="space-y-3 pt-1">
                                        <div className="bg-slate-900/40 p-2.5 rounded border border-slate-850 space-y-1.5 relative">
                                          <div className="flex items-center justify-between gap-2">
                                            <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider block">Assessment ({btnTargetLangName}):</span>
                                            <button
                                              type="button"
                                              onClick={() => speakText(translatedResponses[t.id].notes, btnTargetLangCode, `doctor-notes-translated-${t.id}`)}
                                              className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold transition-all cursor-pointer ${
                                                ttsPlayingId === `doctor-notes-translated-${t.id}`
                                                  ? 'bg-rose-500 text-white animate-pulse'
                                                  : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20'
                                              }`}
                                              title="Listen to Tamil Translation notes"
                                            >
                                              {ttsPlayingId === `doctor-notes-translated-${t.id}` ? 'Stop Audio ⏹️' : '🔊 Play Voice'}
                                            </button>
                                          </div>
                                          <p className="text-[11px] text-indigo-300 italic">
                                            "{translatedResponses[t.id].notes}"
                                          </p>
                                        </div>

                                        <div className="bg-indigo-950/30 p-2.5 rounded border border-indigo-900/30 space-y-1.5 relative">
                                          <div className="flex items-center justify-between gap-2">
                                            <span className="text-[9px] font-bold text-indigo-400 block uppercase tracking-wider">Prescription ({btnTargetLangName}):</span>
                                            <button
                                              type="button"
                                              onClick={() => speakText(translatedResponses[t.id].prescription, btnTargetLangCode, `doctor-rx-translated-${t.id}`)}
                                              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-extrabold tracking-wide uppercase transition-all cursor-pointer ${
                                                ttsPlayingId === `doctor-rx-translated-${t.id}`
                                                  ? 'bg-rose-500 text-white animate-pulse shadow-lg'
                                                  : 'bg-teal-500/10 text-teal-400 border border-teal-500/25 hover:bg-teal-500 hover:text-slate-950'
                                              }`}
                                              title="Listen to Tamil Prescription"
                                            >
                                              {ttsPlayingId === `doctor-rx-translated-${t.id}` ? 'Stop Voice ⏹️' : '🔊 Play Prescription Voice'}
                                            </button>
                                          </div>
                                          <p className="text-[11px] font-medium text-indigo-200">{translatedResponses[t.id].prescription}</p>
                                        </div>
                                      </div>
                                    ) : (
                                      <button
                                        onClick={() => handlePlayDoctorResponse(t)}
                                        className="text-[10px] text-slate-500 hover:text-indigo-400 underline cursor-pointer"
                                      >
                                        Show translation in {btnTargetLangName}
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* ==================================== */}
        {/*        DOCTORS DIRECTORY TAB         */}
        {/* ==================================== */}
        {activeTab === 'doctors_directory' && (
          <div className="space-y-8 animate-fade-in">
            {/* Introductory Banner */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-900/40 to-slate-900 p-6 md:p-8 rounded-2xl border border-slate-900 relative overflow-hidden animate-fade-in" id="directory-banner">
              <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>
              <div className="relative z-10 max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-teal-500/10 text-teal-400 border border-teal-500/20 mb-3">
                  <Award className="w-3.5 h-3.5" />
                  Clinical Specialties & Live Directory
                </div>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2">Our Healthcare Specialists</h2>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Browse elite healthcare practitioners, view instant contact details, copy facility addresses, and track interactive live ticket statuses to see exactly where your routed clinical case is in real-time.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Doctor Directory Search & Profiles */}
              <div className="lg:col-span-8 space-y-6">

                {/* Comfortable Language Selector Card */}
                <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-teal-500/10 rounded-lg text-teal-400">
                        <Globe className="w-5 h-5 animate-pulse" />
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Comfortable Language / மொழிகள்</h4>
                        <p className="text-[10px] text-slate-500">Choose your language to listen to Doctor profiles and details</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <select
                        value={patientLanguage}
                        onChange={(e) => {
                          setPatientLanguage(e.target.value);
                          if (e.target.value === 'en') {
                            setOriginalSymptoms("");
                          }
                        }}
                        className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-teal-500 cursor-pointer font-bold"
                      >
                        <option value="en">🇺🇸 English (US)</option>
                        <option value="ta">🔊 Tamil (தமிழ்)</option>
                        <option value="hi">🔊 Hindi (हिन्दी)</option>
                        <option value="te">🔊 Telugu (తెలుగు)</option>
                        <option value="kn">🔊 Kannada (ಕನ್ನಡ)</option>
                        <option value="ml">🔊 Malayalam (മലയാളം)</option>
                        <option value="bn">🔊 Bengali (বাংলা)</option>
                      </select>
                    </div>
                  </div>

                  <p className="text-[10px] text-teal-400/80 italic font-medium bg-slate-950/20 px-2.5 py-1.5 rounded-lg border border-slate-900/40">
                    {LANGUAGE_INSTRUCTIONS[patientLanguage] || LANGUAGE_INSTRUCTIONS.en}
                  </p>
                </div>
                
                {/* Search Bar */}
                <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-900 shadow-lg flex items-center gap-3">
                  <Search className="w-5 h-5 text-slate-500" />
                  <input
                    type="text"
                    value={doctorSearchQuery}
                    onChange={(e) => setDoctorSearchQuery(e.target.value)}
                    placeholder="Search specialists by name, specialty, or clinical title..."
                    className="flex-1 bg-transparent border-none text-sm text-slate-100 placeholder-slate-550 focus:outline-none"
                    id="input-doctor-search"
                  />
                  {doctorSearchQuery && (
                    <button 
                      onClick={() => setDoctorSearchQuery("")}
                      className="text-xs text-slate-500 hover:text-slate-300"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {/* Directory List */}
                <div className="grid grid-cols-1 gap-6">
                  {DOCTORS.filter(doc => {
                    const term = doctorSearchQuery.toLowerCase();
                    return doc.name.toLowerCase().includes(term) ||
                           doc.specialty.toLowerCase().includes(term) ||
                           doc.title.toLowerCase().includes(term);
                  }).length === 0 ? (
                    <div className="text-center py-12 bg-slate-900/20 rounded-2xl border border-slate-900">
                      <p className="text-slate-500 text-sm">No specialists found matching "{doctorSearchQuery}".</p>
                      <button 
                        onClick={() => setDoctorSearchQuery("")}
                        className="text-xs text-teal-400 font-bold underline mt-2"
                      >
                        Reset search filters
                      </button>
                    </div>
                  ) : (
                    DOCTORS.filter(doc => {
                      const term = doctorSearchQuery.toLowerCase();
                      return doc.name.toLowerCase().includes(term) ||
                             doc.specialty.toLowerCase().includes(term) ||
                             doc.title.toLowerCase().includes(term);
                    }).map(doc => {
                      const isDialing = dialingDoctorId === doc.id;
                      const isViewingLocation = viewingLocationDocId === doc.id;

                      return (
                        <div 
                          key={doc.id}
                          className="bg-slate-900/30 rounded-2xl border border-slate-900 p-6 shadow-xl relative overflow-hidden hover:border-slate-800 transition-all"
                          id={`doctor-card-${doc.id}`}
                        >
                          {/* Online status accent */}
                          <div className={`absolute top-0 left-0 w-1.5 h-full ${doc.availability === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'}`} />

                          <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                            <div className="flex items-center gap-4">
                              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border font-bold text-xl relative ${doc.avatarColor}`}>
                                {doc.name.split(" ")[1]?.substring(0, 2) || "MD"}
                                <span className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-slate-950 ${
                                  doc.availability === 'Active' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                                }`} />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <h3 className="font-bold text-white text-lg">{doc.name}</h3>
                                  <span className="px-2 py-0.5 rounded-md text-[9px] font-extrabold uppercase bg-slate-950 text-teal-400 border border-slate-850">
                                    {doc.id}
                                  </span>
                                </div>
                                <p className="text-xs text-teal-400 font-semibold">{doc.specialty}</p>
                                <p className="text-xs text-slate-400">{doc.title}</p>
                                
                                {/* Comfort Voice Reader Option */}
                                <div className="mt-3">
                                  <button
                                    type="button"
                                    onClick={() => speakDoctorDetails(doc)}
                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition-all border shadow-sm cursor-pointer ${
                                      ttsPlayingId === `doctor-voice-${doc.id}`
                                        ? 'bg-rose-500 text-white border-rose-400 animate-pulse'
                                        : translatingDoctorId === doc.id
                                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/25'
                                        : 'bg-teal-500/10 text-teal-400 border-teal-500/20 hover:bg-teal-500 hover:text-slate-950'
                                    }`}
                                    title="Listen to Doctor details in your language"
                                  >
                                    {translatingDoctorId === doc.id ? (
                                      <>
                                        <span className="w-3 h-3 border-2 border-amber-400 border-t-transparent rounded-full animate-spin"></span>
                                        <span>{VOICE_READER_LABELS[patientLanguage]?.loading || "Translating..."}</span>
                                      </>
                                    ) : ttsPlayingId === `doctor-voice-${doc.id}` ? (
                                      <>
                                        <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
                                        <span>{VOICE_READER_LABELS[patientLanguage]?.stop || "Stop Voice"}</span>
                                      </>
                                    ) : (
                                      <>
                                        <Volume2 className="w-3.5 h-3.5" />
                                        <span>{VOICE_READER_LABELS[patientLanguage]?.play || "Listen to Details"}</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                            </div>

                            <div className="flex sm:flex-col items-end gap-2 text-right">
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400 bg-amber-500/5 border border-amber-500/10 px-2 py-1 rounded-lg">
                                ★ {doc.rating.toFixed(2)}
                              </span>
                              <span className="text-[10px] text-slate-500 font-mono">
                                {doc.casesHandled} Cases Handled
                              </span>
                            </div>
                          </div>

                          {/* Contact and Location Fields */}
                          <div className="mt-6 pt-5 border-t border-slate-900 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Contact Card */}
                            <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-900 space-y-2">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                  <Phone className="w-3.5 h-3.5 text-teal-500" />
                                  Direct Contact
                                </span>
                                <button 
                                  onClick={() => {
                                    navigator.clipboard.writeText(doc.contact);
                                    setSuccessMessage(`Copied contact number: ${doc.contact}`);
                                    setTimeout(() => setSuccessMessage(null), 4000);
                                  }}
                                  className="text-[10px] text-teal-400 hover:text-white flex items-center gap-1 font-bold cursor-pointer"
                                  title="Copy Phone Number"
                                >
                                  <Copy className="w-3 h-3" /> Copy
                                </button>
                              </div>
                              <p className="font-mono text-sm font-bold text-slate-200">{doc.contact}</p>
                              
                              <button
                                onClick={() => {
                                  if (isDialing) {
                                    setDialingDoctorId(null);
                                  } else {
                                    setDialingDoctorId(doc.id);
                                    setTimeout(() => {
                                      setDialingDoctorId(null);
                                    }, 4000); // 4 seconds simulated call
                                  }
                                }}
                                className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                                  isDialing 
                                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' 
                                    : 'bg-teal-500 text-slate-950 hover:brightness-110'
                                }`}
                              >
                                <Phone className="w-3.5 h-3.5" />
                                {isDialing ? "Calling Specialist (Dialing...)" : "Call Specialist Clinic"}
                              </button>
                            </div>

                            {/* Address Card */}
                            <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-900 space-y-2">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                  <MapPin className="w-3.5 h-3.5 text-rose-500" />
                                  Clinic Facility
                                </span>
                                <button 
                                  onClick={() => {
                                    navigator.clipboard.writeText(doc.address);
                                    setSuccessMessage(`Copied address: ${doc.address}`);
                                    setTimeout(() => setSuccessMessage(null), 4000);
                                  }}
                                  className="text-[10px] text-teal-400 hover:text-white flex items-center gap-1 font-bold cursor-pointer"
                                  title="Copy Address"
                                >
                                  <Copy className="w-3 h-3" /> Copy
                                </button>
                              </div>
                              <p className="text-xs text-slate-300 line-clamp-1 h-5">{doc.address}</p>

                              <button
                                onClick={() => setViewingLocationDocId(isViewingLocation ? null : doc.id)}
                                className="w-full py-2 px-3 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800 transition-all flex items-center justify-center gap-2 cursor-pointer"
                              >
                                <MapPin className="w-3.5 h-3.5 text-teal-400" />
                                {isViewingLocation ? "Hide Clinic Location Map" : "View Clinic Facilities"}
                              </button>
                            </div>
                          </div>

                          {/* Direct Appointment Booking Action */}
                          <div className="mt-4 pt-4 border-t border-slate-900/60">
                            <button
                              onClick={() => {
                                setBookingDoctor(doc);
                                setApptPatientName(patientName || "");
                                setApptPatientAge(patientAge || 35);
                                setApptPatientGender(patientGender || "Male");
                                const tomorrow = new Date();
                                tomorrow.setDate(tomorrow.getDate() + 1);
                                setApptDate(tomorrow.toISOString().split('T')[0]);
                                setApptTime("10:00 AM");
                                setApptReason(symptoms || "");
                              }}
                              className="w-full py-2.5 px-4 rounded-xl text-xs font-extrabold bg-gradient-to-r from-teal-500/10 to-emerald-500/10 hover:from-teal-500/20 hover:to-emerald-500/20 text-teal-400 hover:text-teal-300 border border-teal-500/20 hover:border-teal-500/40 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
                              id={`btn-book-appt-${doc.id}`}
                            >
                              <CalendarClock className="w-4 h-4 text-emerald-400" />
                              Book Appointment Directly
                            </button>
                          </div>

                          {/* Dialing Screen Overlay Simulator */}
                          {isDialing && (
                            <div className="mt-4 p-4 rounded-xl bg-teal-500/10 border border-teal-500/20 animate-fade-in flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></div>
                                <div className="text-xs">
                                  <p className="font-bold text-slate-200">Connecting to {doc.name}...</p>
                                  <p className="text-slate-400 text-[10px]">Calling {doc.contact} via MedRoute Secure SIP</p>
                                </div>
                              </div>
                              <button 
                                onClick={() => setDialingDoctorId(null)}
                                className="px-3 py-1 bg-rose-500 text-slate-950 text-[10px] font-extrabold rounded-md hover:bg-rose-600 transition-all cursor-pointer"
                              >
                                Disconnect
                              </button>
                            </div>
                          )}

                          {/* Location details card */}
                          {isViewingLocation && (
                            <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-slate-850 space-y-3 animate-fade-in text-xs text-slate-300">
                              <h4 className="font-bold text-slate-200 flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                                <MapPin className="w-3.5 h-3.5 text-rose-500" />
                                Facility & Map Directions: {doc.specialty} Division
                              </h4>
                              <div className="grid grid-cols-2 gap-4 text-[11px] pt-1">
                                <div className="bg-slate-900/50 p-2.5 rounded-lg border border-slate-900">
                                  <span className="text-[9px] uppercase tracking-wider text-slate-500 font-bold block mb-1">Operating Hours</span>
                                  <p className="text-slate-300 font-medium">Mon - Fri: 08:30 AM - 05:00 PM</p>
                                  <p className="text-slate-500">Emergency Care: 24/7 On-Call</p>
                                </div>
                                <div className="bg-slate-900/50 p-2.5 rounded-lg border border-slate-900">
                                  <span className="text-[9px] uppercase tracking-wider text-slate-500 font-bold block mb-1">Location Details</span>
                                  <p className="text-slate-300 font-medium">Main Building, 3rd Floor</p>
                                  <p className="text-slate-500">Suite {doc.id.replace("DOC-", "R-")}</p>
                                </div>
                              </div>
                              <p className="text-[11px] text-slate-400 bg-slate-900/20 p-2 rounded border border-slate-900/50">
                                🗺️ <strong>Directions:</strong> Enter via the North Wing Lobby elevators, proceed to level 3, and turn left toward the specialized clinical suites signs. Parking is available in Sector C.
                              </p>
                            </div>
                          )}

                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Right Column: Registry Appointments */}
              <div className="lg:col-span-4 space-y-6">
                {/* DIRECT SCHEDULED APPOINTMENTS */}
                <div className="bg-slate-900/40 rounded-2xl border border-slate-900 p-6 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>

                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-lg font-bold text-white">Registry Appointments</h3>
                      <p className="text-xs text-slate-400">Direct booking appointments registry</p>
                    </div>
                    <button 
                      onClick={fetchAppointments}
                      className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white cursor-pointer"
                      title="Refresh Appointments"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>

                  {loadingAppointments ? (
                    <div className="py-8 flex flex-col items-center justify-center gap-2">
                      <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-[10px] text-slate-500">Retrieving schedule...</span>
                    </div>
                  ) : appointments.length === 0 ? (
                    <div className="py-8 text-center text-slate-500 text-xs border border-dashed border-slate-850 rounded-xl bg-slate-950/20 p-4">
                      No appointments currently registered.
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
                      {appointments.map((appt) => {
                        const doc = DOCTORS.find(d => d.id === appt.doctorId);
                        const isUpcoming = appt.status === 'Scheduled' || appt.status === 'Pending';
                        return (
                          <div 
                            key={appt.id}
                            className={`p-3 rounded-xl border text-xs transition-all ${
                              isUpcoming 
                                ? appt.status === 'Pending'
                                  ? 'bg-slate-950 border-amber-500/20'
                                  : 'bg-slate-950 border-slate-900' 
                                : 'bg-slate-950/40 border-slate-950 opacity-60'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <div>
                                <p className="font-bold text-white">{appt.patientName}</p>
                                <p className="text-[10px] text-slate-500 font-mono">Age: {appt.patientAge} • {appt.patientGender}</p>
                              </div>
                              <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase border ${
                                appt.status === 'Scheduled' 
                                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                                  : appt.status === 'Pending'
                                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse'
                                  : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                              }`}>
                                {appt.status === 'Pending' ? 'Pending Approval' : appt.status}
                              </span>
                            </div>
                            <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-900 text-[10px] text-slate-400 space-y-1">
                              <p className="flex items-center gap-1">
                                <Stethoscope className="w-3 h-3 text-teal-400" />
                                <span>Doctor: <strong className="text-slate-200">{doc?.name || appt.doctorId}</strong></span>
                              </p>
                              <p className="flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-teal-400" />
                                <span>Slot: <strong className="text-slate-200">{appt.date} @ {appt.time}</strong></span>
                              </p>
                            </div>
                            {isUpcoming && (
                              <div className="mt-2 flex justify-end">
                                <button
                                  onClick={() => handleCancelAppointment(appt.id)}
                                  className="text-[9px] font-extrabold uppercase text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
                                >
                                  Cancel Booking
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>

            </div>
          </div>
        )}

        {/* ==================================== */}
        {/*           DOCTOR CONSOLE TAB         */}
             {/* ==================================== */}
        {/*           DOCTOR CONSOLE TAB         */}
        {/* ==================================== */}
        {activeTab === 'doctor' && (
          <div className="space-y-6 w-full">
            {!loggedInDoctor ? (
              /* DOCTOR LOGIN PORTAL SCREEN WITH LIVE SPECIALTY WORKLOAD STATISTICS */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start my-4 max-w-6xl mx-auto w-full animate-fade-in">
                
                {/* Left Side: Live Specialty Workloads Dashboard */}
                <div className="lg:col-span-7 bg-slate-900/20 border border-slate-900/80 p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden" id="live-specialty-dashboard">
                  <div className="absolute top-0 left-0 w-32 h-32 bg-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>
                  <div className="absolute bottom-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>
                  
                  <div className="flex items-center gap-2.5 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/25 flex items-center justify-center text-teal-400">
                      <Activity className="w-4 h-4 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white tracking-tight">Active Clinical Specialty Workloads</h3>
                      <p className="text-[10px] text-slate-500 font-medium font-mono">LIVE STATUS MONITOR • REFRESHED</p>
                    </div>
                  </div>
                  
                  <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                    Real-time visual metrics of emergency triggers, active consultations, and total patient cases. Clinical experts can monitor current backlog pressures before authentication.
                  </p>

                  <div className="space-y-3.5">
                    {DOCTORS.map((doc) => {
                      const docTickets = tickets.filter(t => t.triage?.specialty === doc.specialty);
                      const docEmergency = docTickets.filter(t => t.triage?.urgency === 'Emergency' && t.status !== 'Resolved').length;
                      const docActive = docTickets.filter(t => t.status === 'In Consultation' || t.status === 'Pending Review' || t.status === 'Pending Triage').length;
                      const docResolved = docTickets.filter(t => t.status === 'Resolved').length;
                      const totalPatients = docTickets.length;

                      return (
                        <div key={doc.id} className="bg-slate-950/50 border border-slate-900/90 hover:border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`w-1.5 h-1.5 rounded-full ${doc.availability === 'Active' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></span>
                              <span className="font-bold text-slate-200 text-xs sm:text-sm">{doc.name}</span>
                              <span className="text-[9px] bg-slate-900 px-2 py-0.5 border border-slate-800 text-teal-400 font-mono rounded font-extrabold uppercase tracking-wider">{doc.specialty}</span>
                            </div>
                            <p className="text-[10px] text-slate-500">{doc.title} • Suite {doc.id.replace("DOC-", "R-")}</p>
                          </div>

                          <div className="grid grid-cols-4 gap-1.5 text-center shrink-0">
                            <div className="bg-slate-900/60 border border-slate-900/60 px-2 py-1 rounded-lg flex flex-col justify-center min-w-[54px] sm:min-w-[62px]">
                              <span className="text-[8px] text-rose-400/80 font-extrabold uppercase tracking-wider">🚨 Emer</span>
                              <strong className={`text-xs font-mono font-extrabold ${docEmergency > 0 ? 'text-rose-400' : 'text-slate-600'}`}>{docEmergency}</strong>
                            </div>
                            <div className="bg-slate-900/60 border border-slate-900/60 px-2 py-1 rounded-lg flex flex-col justify-center min-w-[54px] sm:min-w-[62px]">
                              <span className="text-[8px] text-amber-400/80 font-extrabold uppercase tracking-wider">⏳ Active</span>
                              <strong className={`text-xs font-mono font-extrabold ${docActive > 0 ? 'text-amber-400' : 'text-slate-600'}`}>{docActive}</strong>
                            </div>
                            <div className="bg-slate-900/60 border border-slate-900/60 px-2 py-1 rounded-lg flex flex-col justify-center min-w-[54px] sm:min-w-[62px]">
                              <span className="text-[8px] text-emerald-400/80 font-extrabold uppercase tracking-wider">✅ Res</span>
                              <strong className={`text-xs font-mono font-extrabold ${docResolved > 0 ? 'text-emerald-400' : 'text-slate-600'}`}>{docResolved}</strong>
                            </div>
                            <div className="bg-slate-950 border border-slate-900/60 px-2 py-1 rounded-lg flex flex-col justify-center min-w-[54px] sm:min-w-[62px]">
                              <span className="text-[8px] text-slate-400 font-extrabold uppercase tracking-wider">Total</span>
                              <strong className="text-xs font-mono font-extrabold text-slate-200">{totalPatients}</strong>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Side: Doctor Login Portal Card */}
                <div className="lg:col-span-5 bg-slate-900/40 rounded-3xl border border-slate-900 p-6 md:p-8 shadow-2xl relative overflow-hidden" id="doctor-login-panel">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>
                  <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>

                  <div className="text-center mb-6">
                    <div className="mx-auto w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-500/10 to-indigo-500/10 flex items-center justify-center border border-teal-500/20 text-teal-400 mb-4 shadow-lg shadow-teal-500/5">
                      <Lock className="w-6 h-6 stroke-[2]" />
                    </div>
                    <h3 className="text-xl font-bold text-white tracking-tight">Clinical Expert Portal</h3>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                      Provide your clinical ID and security key to securely access your specialty's patient triage records and appointment registry.
                    </p>
                  </div>

                  <form onSubmit={handleDoctorLogin} className="space-y-4">
                    {doctorLoginError && (
                      <div className="p-3.5 bg-rose-500/10 text-rose-400 border border-rose-500/25 rounded-xl text-xs font-bold leading-relaxed animate-fade-in flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0"></span>
                        <span>{doctorLoginError}</span>
                      </div>
                    )}

                    <div>
                      <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-1.5">Specialist Account ID</label>
                      <select
                        value={doctorLoginId}
                        onChange={(e) => {
                          setDoctorLoginId(e.target.value);
                          setDoctorLoginError(null);
                          // Auto-populate password field for ease of testing!
                          const defaultPwd = DOCTOR_PASSWORDS[e.target.value];
                          if (defaultPwd) {
                            setDoctorPassword(defaultPwd);
                          } else {
                            setDoctorPassword("");
                          }
                        }}
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-3 text-xs text-slate-100 focus:outline-none focus:border-teal-500 transition-colors cursor-pointer"
                        id="input-doctor-login-id"
                      >
                        <option value="">-- Choose Specialist Account --</option>
                        {DOCTORS.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.id} • {d.name} ({d.specialty})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-1.5">Security Passkey</label>
                      <input
                        type="password"
                        placeholder="Enter security key..."
                        value={doctorPassword}
                        onChange={(e) => {
                          setDoctorPassword(e.target.value);
                          setDoctorLoginError(null);
                        }}
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-700 focus:outline-none focus:border-teal-500 transition-colors"
                        id="input-doctor-password"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 bg-gradient-to-r from-teal-500 to-emerald-500 hover:brightness-110 text-slate-950 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-lg shadow-teal-500/10 cursor-pointer"
                    >
                      Authenticate Console 🔐
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              /* REST OF THE DOCTOR CONSOLE TAB */
              <>
                {/* Specialist Sub-Tab Navigation Bar & Header with Logout */}
                <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-900 pb-4 mb-6 gap-4" id="doctor-console-header">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center border font-bold text-sm ${loggedInDoctor.avatarColor}`}>
                      {loggedInDoctor.name.split(" ")[1]?.substring(0, 2) || "MD"}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{loggedInDoctor.name}</span>
                        <span className="text-[9px] font-extrabold bg-teal-500/10 text-teal-400 border border-teal-500/20 px-1.5 py-0.5 rounded-md uppercase tracking-wider">
                          {loggedInDoctor.specialty} Specialist
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 font-mono">Duty Suite: {loggedInDoctor.id.replace("DOC-", "R-")} • Active Session</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    {/* Sub-tabs inside the header for perfect horizontal organization */}
                    <div className="flex gap-2 items-center bg-slate-950/60 p-1 rounded-xl border border-slate-900">
                      <button
                        onClick={() => setDoctorSubTab('cases')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                          doctorSubTab === 'cases' 
                            ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' 
                            : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Patient Cases
                      </button>
                      
                      <button
                        onClick={() => setDoctorSubTab('appointments')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                          doctorSubTab === 'appointments' 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                            : 'text-slate-500 hover:text-slate-300'
                        }`}
                        id="btn-subtab-appointments-registry"
                      >
                        <CalendarClock className="w-3.5 h-3.5" />
                        Appointments Registry
                        {(() => {
                          const pendingCount = appointments.filter(a => a.status === 'Pending').length;
                          if (pendingCount > 0) {
                            return (
                              <span className="px-1.5 py-0.5 bg-amber-500 text-slate-950 font-black rounded text-[8px] animate-pulse">
                                {pendingCount}
                              </span>
                            );
                          }
                          return null;
                        })()}
                      </button>
                    </div>

                    {/* Doctor's Comfortable Language Selection */}
                    <div className="flex items-center gap-2 bg-slate-950/60 px-3 py-1.5 rounded-xl border border-slate-900">
                      <Globe className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider hidden lg:inline font-sans">Preferred Language:</span>
                      <select
                        value={doctorComfortableLang}
                        onChange={(e) => setDoctorComfortableLang(e.target.value)}
                        className="bg-transparent text-xs text-slate-200 font-bold focus:outline-none cursor-pointer border-none p-0 pr-1 select-none font-sans"
                      >
                        <option value="en" className="bg-slate-950 text-slate-200">English</option>
                        <option value="ta" className="bg-slate-950 text-slate-200">Tamil (தமிழ்)</option>
                        <option value="hi" className="bg-slate-950 text-slate-200">Hindi (हिंदी)</option>
                        <option value="te" className="bg-slate-950 text-slate-200">Telugu (తెలుగు)</option>
                        <option value="kn" className="bg-slate-950 text-slate-200">Kannada (ಕನ್ನಡ)</option>
                        <option value="ml" className="bg-slate-950 text-slate-200">Malayalam (മലയാളം)</option>
                        <option value="bn" className="bg-slate-950 text-slate-200">Bengali (বাংলা)</option>
                      </select>
                    </div>

                    <div className="h-4 w-[1px] bg-slate-800 hidden md:block"></div>

                    <button
                      onClick={handleDoctorLogout}
                      className="py-1.5 px-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                      id="btn-doctor-logout"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>

            {doctorSubTab === 'cases' ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
                
                {/* Left Column: Doctor Identity Switcher & Queue Filter */}
                <div className="lg:col-span-4 space-y-6">
                  
                  {/* Specialty Workload Metrics */}
                  <div className="bg-slate-900/40 rounded-2xl border border-slate-900 p-6 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>
                    
                    <h3 className="font-bold text-sm text-white uppercase tracking-wider mb-4 flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2">
                        <span className="w-1.5 h-3 bg-teal-500 rounded-full"></span>
                        Workload Metrics
                      </span>
                      <span className="text-[9px] text-slate-500 font-mono font-medium lowercase">
                        ({doctorFilter === 'all' ? 'All specialties' : `${loggedInDoctor.specialty} specialty`})
                      </span>
                    </h3>

                    <div className="grid grid-cols-2 gap-3">
                      {(() => {
                        const scopeTickets = doctorFilter === 'all'
                          ? tickets
                          : tickets.filter(t => t.triage?.specialty === loggedInDoctor.specialty);
                        const unresolvedCount = scopeTickets.filter(t => t.status !== 'Resolved').length;
                        const resolvedCount = scopeTickets.filter(t => t.status === 'Resolved').length;
                        const emergencyCount = scopeTickets.filter(t => (t.triage?.urgency === 'Emergency' || t.triage?.urgency === 'Urgent') && t.status !== 'Resolved').length;

                        return (
                          <>
                            <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-900">
                              <span className="text-[10px] text-slate-500 font-semibold block uppercase tracking-wider">Unresolved Cases</span>
                              <strong className="text-xl font-mono text-teal-400 font-black block mt-1">{unresolvedCount}</strong>
                            </div>
                            <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-900">
                              <span className="text-[10px] text-slate-500 font-semibold block uppercase tracking-wider">Resolved Cases</span>
                              <strong className="text-xl font-mono text-emerald-400 font-black block mt-1">{resolvedCount}</strong>
                            </div>
                            <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-900 col-span-2 flex justify-between items-center">
                              <span className="text-[10px] text-slate-400 font-medium">Critical Emergencies:</span>
                              <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                                emergencyCount > 0
                                  ? 'bg-rose-500/20 text-rose-400 animate-pulse border border-rose-500/30'
                                  : 'bg-slate-900 text-slate-500'
                              }`}>
                                {emergencyCount} Active
                              </span>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Patient Queue & Search filters */}
                  <div className="bg-slate-900/40 rounded-2xl border border-slate-900 p-6 shadow-xl">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-sm text-white uppercase tracking-wider">Patient Triage Queue</h3>
                      <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-900">
                        <button
                          onClick={() => setDoctorFilter('assigned')}
                          className={`px-2 py-1 rounded text-[10px] font-bold ${
                            doctorFilter === 'assigned'
                              ? 'bg-teal-500/15 text-teal-400 border border-teal-500/20'
                              : 'text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          My Cases
                        </button>
                        <button
                          onClick={() => setDoctorFilter('all')}
                          className={`px-2 py-1 rounded text-[10px] font-bold ${
                            doctorFilter === 'all'
                              ? 'bg-teal-500/15 text-teal-400 border border-teal-500/20'
                              : 'text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          All Cases
                        </button>
                      </div>
                    </div>

                    {/* Search Inputs */}
                    <div className="relative mb-4">
                      <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-600" />
                      <input
                        type="text"
                        placeholder="Search symptoms, name, ticket ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-teal-500 transition-all"
                      />
                    </div>

                    {/* Patient List */}
                    {filteredTicketsForDoctor.length === 0 ? (
                      <div className="py-8 text-center text-slate-500 text-xs">
                        No clinical tickets found matching this filter.
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                        {filteredTicketsForDoctor.map((ticket) => {
                          const isSelected = selectedTicketId === ticket.id;
                          const matchesSpecialty = ticket.triage?.specialty === selectedDoctor.specialty;
                          
                          return (
                            <button
                              key={ticket.id}
                              onClick={() => setSelectedTicketId(ticket.id)}
                              className={`w-full text-left p-3 rounded-xl border transition-all flex flex-col gap-1.5 ${
                                isSelected
                                  ? 'bg-slate-900 border-teal-500/50 text-white'
                                  : 'bg-slate-950/40 border-slate-900 text-slate-400 hover:border-slate-800'
                              }`}
                            >
                              <div className="flex items-center justify-between w-full">
                                <span className="text-[11px] font-mono text-teal-500 font-semibold">{ticket.id}</span>
                                <span className="text-[10px] text-slate-500">
                                  {new Date(ticket.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>

                              <div className="flex items-center justify-between w-full">
                                <h4 className="text-xs font-semibold text-slate-200 truncate max-w-[150px]">{ticket.patientName}</h4>
                                <div className="flex items-center gap-1">
                                  {renderSpecialtyIcon(ticket.triage?.specialty || "")}
                                  {matchesSpecialty && (
                                    <span className="text-[9px] font-bold text-teal-400 bg-teal-500/10 px-1 rounded">My Spec</span>
                                  )}
                                </div>
                              </div>

                              <p className="text-[10px] text-slate-400 line-clamp-1 italic">
                                "{ticket.symptoms}"
                              </p>

                              <div className="flex items-center justify-between mt-1 pt-1.5 border-t border-slate-900">
                                {renderUrgencyBadge(ticket.triage?.urgency || "Routine")}
                                <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                                  ticket.status === 'Resolved'
                                    ? 'bg-emerald-500/10 text-emerald-400'
                                    : ticket.status === 'In Consultation'
                                    ? 'bg-amber-500/10 text-amber-400 animate-pulse'
                                    : 'bg-slate-900 text-slate-400'
                                }`}>
                                  {ticket.status}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Compact Appointments Shortcut Link */}
                  <div className="bg-slate-900/40 rounded-2xl border border-slate-900 p-4 shadow-xl flex items-center justify-between gap-3 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-12 h-12 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none"></div>
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/25">
                        <CalendarClock className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white">Appointments Registry</h4>
                        <p className="text-[10px] text-slate-400">
                          {appointments.filter(a => a.status === 'Pending').length} pending approval request(s)
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setDoctorSubTab('appointments')}
                      className="px-2.5 py-1 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-400 font-bold text-[9px] uppercase tracking-wider rounded-lg transition-all cursor-pointer"
                    >
                      Open
                    </button>
                  </div>

                </div>

            {/* Right Column: Case Review and Consultation Workstation */}
            <div className="lg:col-span-8">
              {!selectedTicket ? (
                <div className="bg-slate-900/40 rounded-2xl border border-slate-900 p-12 text-center shadow-xl">
                  <Activity className="w-10 h-10 text-slate-600 mx-auto mb-3 animate-pulse" />
                  <p className="text-slate-400 text-sm font-semibold">No Consultation Ticket Selected</p>
                  <p className="text-xs text-slate-500 mt-1">Choose an active patient from the triage queue in the left panel.</p>
                </div>
              ) : (
                <div className="bg-slate-900/40 rounded-2xl border border-slate-900 p-6 md:p-8 shadow-xl space-y-6 relative">
                  
                  {/* Status Strip */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-900">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono font-bold text-teal-400 px-2 py-0.5 rounded bg-teal-500/10 border border-teal-500/20">{selectedTicket.id}</span>
                        <h2 className="text-xl font-bold text-white">{selectedTicket.patientName}</h2>
                        <span className="text-xs text-slate-500">•</span>
                        <span className="text-xs text-slate-400">{selectedTicket.patientAge} years old ({selectedTicket.patientGender})</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">Submitted at {new Date(selectedTicket.submittedAt).toLocaleString()}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400">Triage:</span>
                      {renderUrgencyBadge(selectedTicket.triage?.urgency || "Routine")}
                    </div>
                  </div>

                  {/* Core Clinical complaint */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-teal-400">Patient Symptom Complaints (நோயாளி அறிக்கை)</label>
                      <button
                        onClick={() => {
                          const bcp47Codes: { [key: string]: string } = {
                            'Tamil': 'ta',
                            'Hindi': 'hi',
                            'Telugu': 'te',
                            'Kannada': 'kn',
                            'Malayalam': 'ml',
                            'Bengali': 'bn',
                            'English': 'en'
                          };
                          const code = bcp47Codes[selectedTicket.patientLanguage || ''] || 'en';
                          speakText(selectedTicket.symptoms, code, `doctor-ticket-${selectedTicket.id}-en`);
                        }}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                          ttsPlayingId === `doctor-ticket-${selectedTicket.id}-en`
                            ? 'bg-teal-500 text-slate-950 shadow-md'
                            : 'bg-teal-500/10 text-teal-400 border border-teal-500/25 hover:bg-teal-500 hover:text-slate-950'
                        }`}
                        title={`Listen in ${selectedTicket.patientLanguage || 'Patient\'s Language'}`}
                      >
                        {ttsPlayingId === `doctor-ticket-${selectedTicket.id}-en` ? (
                          <>
                            <VolumeX className="w-3.5 h-3.5 animate-pulse text-slate-950" />
                            Stop Playback
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5" />
                            Listen in {selectedTicket.patientLanguage || 'Patient\'s Language'}
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-sm text-slate-200 italic leading-relaxed">
                      "{selectedTicket.symptoms}"
                    </p>

                    {/* Doctor's Comfortable Language Translation block */}
                    {(getLangCode(selectedTicket.patientLanguage) !== doctorComfortableLang || /[^\x00-\x7F]/.test(selectedTicket.symptoms)) && (
                      <div className="pt-2.5 mt-2.5 border-t border-slate-900 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-teal-400 flex items-center gap-1">
                            <Wand2 className="w-3 h-3 text-teal-500" />
                            Doctor's Comfortable Language / டாக்டரின் விருப்ப மொழி ({getLangName(doctorComfortableLang)})
                          </span>
                          <button
                            onClick={() => speakText(translatedSymptomsForDoctor, doctorComfortableLang, `doctor-ticket-${selectedTicket.id}-doc-comfort`)}
                            disabled={translatingSymptomsForDoctor}
                            className={`flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-bold border transition-all cursor-pointer ${
                              ttsPlayingId === `doctor-ticket-${selectedTicket.id}-doc-comfort`
                                ? 'bg-teal-500 text-slate-950 border-teal-500 animate-pulse'
                                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-850'
                            }`}
                            title="Listen to translation in your preferred language"
                          >
                            {ttsPlayingId === `doctor-ticket-${selectedTicket.id}-doc-comfort` ? (
                              <>
                                <VolumeX className="w-3 h-3" />
                                Stop Voice
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3 h-3" />
                                Listen in {getLangName(doctorComfortableLang)}
                              </>
                            )}
                          </button>
                        </div>
                        {translatingSymptomsForDoctor ? (
                          <div className="flex items-center gap-2 text-xs text-slate-500 italic bg-slate-900/60 p-2.5 rounded-lg border border-slate-900">
                            <span className="w-3 h-3 border-2 border-teal-500 border-t-transparent rounded-full animate-spin"></span>
                            Translating complaints...
                          </div>
                        ) : (
                          <p className="text-xs text-slate-300 italic leading-relaxed bg-slate-900/60 p-2.5 rounded-lg border border-slate-900">
                            "{translatedSymptomsForDoctor || selectedTicket.symptoms}"
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* AI Triage Diagnosis Assist */}
                  {selectedTicket.triage && (
                    <div className="bg-slate-950 p-5 rounded-xl border border-slate-900 space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-900 pb-3">
                        <div className="flex items-center gap-2">
                          <Wand2 className="w-4 h-4 text-teal-400" />
                          <h4 className="text-xs font-bold uppercase tracking-wider text-white">Pre-Triage Diagnosis Assist</h4>
                        </div>
                        {selectedTicket.triage.isFallback ? (
                          <span className="text-[10px] text-amber-400 bg-amber-500/5 px-2 py-0.5 rounded-full border border-amber-500/20">Local Table Fallback</span>
                        ) : (
                          <span className="text-[10px] text-teal-400 bg-teal-500/5 px-2 py-0.5 rounded-full border border-teal-500/20">Clinical AI Verified</span>
                        )}
                      </div>

                      {selectedTicket.triage.isFallback && (
                        <div className="bg-amber-500/5 border border-amber-500/10 p-3 rounded-lg text-amber-400 text-xs flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                          <div>
                            <span className="font-semibold block text-slate-200">Clinical Router Fallback Active</span>
                            <span>The primary Gemini model is experiencing high demand (503 Service Busy). To prioritize patient safety and prevent any routing delay, the triage was completed using our local deterministic clinical decision tree.</span>
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div>
                          <span className="text-slate-500 block mb-1 font-semibold uppercase tracking-wider text-[9px]">Suggested Specialty:</span>
                          <span className="text-slate-200 text-sm font-semibold flex items-center gap-1.5">
                            {renderSpecialtyIcon(selectedTicket.triage.specialty)}
                            {selectedTicket.triage.specialty}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block mb-1 font-semibold uppercase tracking-wider text-[9px]">Symptom Severity Metric:</span>
                          <span>{renderUrgencyBadge(selectedTicket.triage.urgency)}</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-slate-500 block mb-1 font-semibold uppercase tracking-wider text-[9px]">AI Justification & Differential Diagnoses:</span>
                        <p className="text-xs text-slate-400 leading-relaxed bg-slate-900/30 p-3 rounded-lg border border-slate-900/60">
                          {selectedTicket.triage.justification}
                        </p>
                      </div>

                      <div>
                        <span className="text-slate-500 block mb-1.5 font-semibold uppercase tracking-wider text-[9px]">Urgent First-Aid Advice Rendered to Patient:</span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {selectedTicket.triage.firstAid.map((fa, i) => (
                            <div key={i} className="flex items-start gap-2 bg-slate-900/20 p-2.5 rounded-lg border border-slate-800/40">
                              <span className="text-[10px] bg-teal-500/10 text-teal-400 w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 font-bold">{i+1}</span>
                              <p className="text-[11px] text-slate-300 leading-normal">{fa}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Advanced AI Diagnostics Support (Disease predictions, drug interactions, and test orders with rapid-inject triggers) */}
                      <div className="border-t border-slate-900/60 pt-4 mt-4 space-y-4">
                        <div className="flex items-center gap-1.5 text-teal-400">
                          <Sparkles className="w-4 h-4 animate-pulse" />
                          <h5 className="text-[11px] font-bold uppercase tracking-wider">Physician Interactive AI Decision Support</h5>
                        </div>

                        {/* Disease Predictions */}
                        {selectedTicket.triage.diseasePredictions && selectedTicket.triage.diseasePredictions.length > 0 && (
                          <div className="space-y-2">
                            <span className="text-slate-500 block font-semibold uppercase tracking-wider text-[9px]">Predicted Disease Likelihood & Explanations:</span>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {selectedTicket.triage.diseasePredictions.map((dp, idx) => (
                                <div key={idx} className="bg-slate-900/40 p-3 rounded-lg border border-slate-850 flex flex-col justify-between gap-2 text-xs">
                                  <div>
                                    <div className="flex justify-between items-center mb-1">
                                      <span className="font-bold text-slate-200">{dp.diseaseName}</span>
                                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase ${
                                        dp.probability.includes("High") || dp.probability.includes("Critical")
                                          ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                                          : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                                      }`}>{dp.probability}</span>
                                    </div>
                                    <p className="text-[10px] text-slate-450 leading-relaxed mb-2">{dp.explanation}</p>
                                  </div>
                                  <button
                                    onClick={() => {
                                      const appendText = `- Suspected condition: ${dp.diseaseName} (${dp.probability})\n- Justification: ${dp.explanation}`;
                                      setDoctorNotes(prev => prev ? prev + "\n" + appendText : appendText);
                                    }}
                                    className="w-full py-1 px-2 rounded bg-slate-950 hover:bg-slate-900 border border-slate-800 text-[10px] font-bold text-teal-400 flex items-center justify-center gap-1 transition-all cursor-pointer"
                                  >
                                    <Plus className="w-3 h-3" />
                                    Inject to Notes
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Interactive Drug Interactions */}
                        {selectedTicket.triage.drugInteractionAlerts && selectedTicket.triage.drugInteractionAlerts.length > 0 && (
                          <div className="space-y-2">
                            <span className="text-rose-400/90 block font-semibold uppercase tracking-wider text-[9px] flex items-center gap-1">
                              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                              Active Drug Interaction / Contraindication Advisories:
                            </span>
                            <div className="space-y-2">
                              {selectedTicket.triage.drugInteractionAlerts.map((dia, idx) => (
                                <div key={idx} className="bg-rose-950/20 p-3 rounded-xl border border-rose-950/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                                  <div className="text-xs">
                                    <div className="flex items-center gap-1.5 mb-1">
                                      <Pill className="w-4 h-4 text-rose-400" />
                                      <strong className="text-slate-200">{dia.drugsInvolved}</strong>
                                      <span className="text-[8px] font-bold uppercase bg-rose-500/10 text-rose-400 border border-rose-500/20 px-1.5 py-0.2 rounded ml-2">{dia.severity} Risk</span>
                                    </div>
                                    <p className="text-[11px] text-slate-400 leading-relaxed">{dia.description}</p>
                                  </div>
                                  <button
                                    onClick={() => {
                                      const alertText = `⚠️ DRUG CONTRAINDICATION ALERT:\nDrugs involved: ${dia.drugsInvolved}\nRisk severity: ${dia.severity}\nClinical notes: ${dia.description}`;
                                      setPrescription(prev => prev ? prev + "\n\n" + alertText : alertText);
                                    }}
                                    className="whitespace-nowrap px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer"
                                  >
                                    <Plus className="w-3 h-3" />
                                    Add Warning
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Interactive Recommended Tests & Standard Treatments */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {selectedTicket.triage.recommendedTests && selectedTicket.triage.recommendedTests.length > 0 && (
                            <div className="space-y-2 bg-slate-900/20 p-3 rounded-xl border border-slate-850">
                              <span className="text-slate-500 block font-semibold uppercase tracking-wider text-[9px] flex items-center gap-1">
                                <FlaskConical className="w-3.5 h-3.5 text-indigo-400" />
                                Recommended Diagnostic Exams (Click to add)
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {selectedTicket.triage.recommendedTests.map((test, idx) => (
                                  <button
                                    key={idx}
                                    onClick={() => {
                                      const testText = `- Order diagnostic investigation: ${test}`;
                                      setDoctorNotes(prev => prev ? prev + "\n" + testText : testText);
                                    }}
                                    className="bg-indigo-500/5 hover:bg-indigo-500/15 text-indigo-300 hover:text-indigo-200 px-2.5 py-1 rounded-md border border-indigo-500/15 text-[10px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
                                    title="Click to add to Assessment Notes"
                                  >
                                    <Plus className="w-3 h-3" />
                                    {test}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {selectedTicket.triage.treatmentSuggestions && selectedTicket.triage.treatmentSuggestions.length > 0 && (
                            <div className="space-y-2 bg-slate-900/20 p-3 rounded-xl border border-slate-850">
                              <span className="text-slate-500 block font-semibold uppercase tracking-wider text-[9px] flex items-center gap-1">
                                <HeartPulse className="w-3.5 h-3.5 text-emerald-400" />
                                Suggested Interventions (Click to add)
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {selectedTicket.triage.treatmentSuggestions.map((sug, idx) => (
                                  <button
                                    key={idx}
                                    onClick={() => {
                                      setPrescription(prev => prev ? prev + "\n" + sug : sug);
                                    }}
                                    className="bg-emerald-500/5 hover:bg-emerald-500/15 text-emerald-300 hover:text-emerald-200 px-2.5 py-1 rounded-md border border-emerald-500/15 text-[10px] font-medium flex items-center gap-1 transition-colors cursor-pointer text-left"
                                    title="Click to add to Prescription"
                                  >
                                    <Plus className="w-3 h-3 flex-shrink-0" />
                                    <span className="truncate max-w-[150px]">{sug}</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                      </div>
                    </div>
                  )}

                  {/* Consultation Interactive Board */}
                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-900 pt-6">
                      <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-white">Clinical Assessment & Action</h3>
                        <p className="text-xs text-slate-500">Provide medical decisions and prescription guidelines.</p>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Status indicators */}
                        {selectedTicket.status === 'Pending Review' && (
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-amber-400 bg-amber-500/5 px-2 py-1 rounded border border-amber-500/20 font-bold uppercase">Awaiting Claim</span>
                            <button
                              onClick={() => handleStartConsultation(selectedTicket.id)}
                              className="bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer"
                            >
                              Claim Case
                            </button>
                          </div>
                        )}
                        {selectedTicket.status === 'In Consultation' && (
                          <span className="text-[10px] text-teal-400 bg-teal-500/5 px-2 py-1 rounded border border-teal-500/20 font-bold uppercase animate-pulse">In Active Consultation</span>
                        )}

                        {/* AI assisted Recommendation Generator button (available in both Pending and Consultation state!) */}
                        {selectedTicket.status !== 'Resolved' && (
                          <button
                            onClick={() => handleDraftAIRecommendation(selectedTicket.id)}
                            disabled={drafting}
                            className="flex items-center gap-2 bg-slate-950 hover:bg-slate-900 text-teal-400 border border-teal-500/30 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                          >
                            {drafting ? (
                              <>
                                <div className="w-3.5 h-3.5 border-2 border-teal-400 border-t-transparent rounded-full animate-spin"></div>
                                AI Drafting...
                              </>
                            ) : (
                              <>
                                <Wand2 className="w-3.5 h-3.5 animate-pulse" />
                                Draft with Gemini AI
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Specialty mismatch alert */}
                    {selectedTicket.status !== 'Resolved' && selectedTicket.triage?.specialty !== selectedDoctor.specialty && (
                      <div className="bg-amber-500/5 border border-amber-500/10 p-3 rounded-lg text-amber-400/90 text-xs flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                        <span>This case is matched to <strong>{selectedTicket.triage?.specialty}</strong>. As acting expert, you can still resolve and prescribe.</span>
                      </div>
                    )}

                    {/* Draft fallback alert */}
                    {draftIsFallback && (
                      <div className="bg-amber-500/5 border border-amber-500/10 p-3 rounded-lg text-amber-400/90 text-xs flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold block text-slate-200">Local Draft Recommendations Loaded</span>
                          <span>The primary Gemini model is experiencing high demand (503 Service Busy). To prioritize speed and prevent workflow interruption, a standardized medical draft recommendation template has been loaded locally.</span>
                        </div>
                      </div>
                    )}

                    {/* Doctor Notes Form */}
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Physician Assessment & Observations</label>
                        <textarea
                          disabled={selectedTicket.status === 'Resolved' || resolving}
                          rows={3}
                          placeholder="Enter physical observations, secondary differential diagnoses, advice or clinic instructions..."
                          value={doctorNotes}
                          onChange={(e) => setDoctorNotes(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-teal-500 transition-colors disabled:opacity-75"
                        ></textarea>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Prescription & Lifestyle Directives</label>
                        <textarea
                          disabled={selectedTicket.status === 'Resolved' || resolving}
                          rows={4}
                          placeholder="Specify medication dosage guidelines, follow-up parameters, or immediate emergency red flags..."
                          value={prescription}
                          onChange={(e) => setPrescription(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-teal-500 transition-colors disabled:opacity-75 font-mono"
                        ></textarea>
                      </div>

                      {/* Status/Submit Action buttons */}
                      {selectedTicket.status !== 'Resolved' && (
                        <div className="flex justify-end pt-2">
                          <button
                            disabled={resolving || !doctorNotes.trim() || !prescription.trim()}
                            onClick={() => handleResolveTicket(selectedTicket.id)}
                            className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 px-6 py-2.5 rounded-xl font-bold hover:brightness-110 active:scale-98 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                          >
                            {resolving ? (
                              <>
                                <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                                Submitting Consultation...
                              </>
                            ) : (
                              <>
                                <Check className="w-4 h-4" />
                                {selectedTicket.status === 'Pending Review' ? "Claim & Resolve Case" : "Submit Consultation & Resolve Ticket"}
                              </>
                            )}
                          </button>
                        </div>
                      )}

                      {selectedTicket.status === 'Resolved' && (
                        <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl flex items-center gap-3 text-emerald-400 text-xs">
                          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                          <div>
                            <p className="font-semibold">Case Resolved & Finalized</p>
                            <p className="text-emerald-400/80">This ticket has been signed off by <strong>{selectedTicket.assignedDoctorName || selectedDoctor.name}</strong>. Directives are transmitted to the Patient Portal database safely.</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              )}
            </div>
          </div>
        ) : (
              /* ======================================================== */
              /*           APPOINTMENTS REGISTRY WORKSTATION (TAB)        */
              /* ======================================================== */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
                
                {/* Left Column: Switch Acting Doctor & Filter Stats */}
                <div className="lg:col-span-4 space-y-6">
                  
                  {/* Acting Doctor Panel for easy context matching */}
                  <div className="bg-slate-900/40 rounded-2xl border border-slate-900 p-6 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>
                    
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-emerald-400 mb-3">Acting Specialist</label>
                    <div className="flex items-center gap-3 mb-6">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center border font-bold text-lg ${selectedDoctor.avatarColor}`}>
                        {selectedDoctor.name.split(" ")[1]?.substring(0, 2) || "MD"}
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-base leading-tight">{selectedDoctor.name}</h3>
                        <p className="text-xs text-emerald-400 font-semibold">{selectedDoctor.specialty}</p>
                        <p className="text-[10px] text-slate-500">{selectedDoctor.title}</p>
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-4 border-t border-slate-900/80">
                      <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-900 flex items-center justify-between text-xs">
                        <span className="text-slate-400 font-semibold">Duty Room</span>
                        <span className="text-emerald-400 font-bold">Suite {selectedDoctor.id.replace("DOC-", "R-")}</span>
                      </div>
                      <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-900 flex items-center justify-between text-xs">
                        <span className="text-slate-400 font-semibold">Consultant ID</span>
                        <span className="font-mono text-slate-200 font-bold">{selectedDoctor.id}</span>
                      </div>
                      <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-900 flex items-center justify-between text-xs">
                        <span className="text-slate-400 font-semibold">Registry Access</span>
                        <span className="text-teal-400 font-bold">Granted (TLS v1.3)</span>
                      </div>
                    </div>
                  </div>

                  {/* Registry Quick Stats */}
                  <div className="bg-slate-900/40 rounded-2xl border border-slate-900 p-6 shadow-xl">
                    <h3 className="font-bold text-sm text-white uppercase tracking-wider mb-4">Registry Overview</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-slate-950 p-3 rounded-xl border border-slate-900">
                        <span className="text-[10px] text-slate-500 block font-bold uppercase">Pending OK</span>
                        <strong className="text-xl text-amber-400 font-extrabold font-mono">
                          {appointments.filter(a => a.status === 'Pending').length}
                        </strong>
                      </div>
                      <div className="bg-slate-950 p-3 rounded-xl border border-slate-900">
                        <span className="text-[10px] text-slate-500 block font-bold uppercase">Confirmed</span>
                        <strong className="text-xl text-emerald-400 font-extrabold font-mono">
                          {appointments.filter(a => a.status === 'Scheduled').length}
                        </strong>
                      </div>
                      <div className="bg-slate-950 p-3 rounded-xl border border-slate-900 col-span-2 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-slate-500 block font-bold uppercase">Total Bookings</span>
                          <strong className="text-base text-slate-200 font-extrabold font-mono">{appointments.length}</strong>
                        </div>
                        <span className="text-[10px] text-slate-500 bg-slate-900 px-2 py-1 rounded">Clinic-wide</span>
                      </div>
                    </div>

                    {/* Registry Specific Search */}
                    <div className="relative mt-4">
                      <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-600" />
                      <input
                        type="text"
                        placeholder="Search patient, specialty, doctor..."
                        value={apptSearchQuery}
                        onChange={(e) => setApptSearchQuery(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-all"
                      />
                    </div>
                  </div>

                </div>

                {/* Right Column: Full registry workstation list */}
                <div className="lg:col-span-8 space-y-6">
                  
                  {/* Top bar with filters and refresh action */}
                  <div className="bg-slate-900/40 rounded-2xl border border-slate-900 p-6 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h3 className="font-extrabold text-base text-white tracking-tight flex items-center gap-2">
                          <CalendarClock className="w-5 h-5 text-emerald-400" />
                          Appointments Approval Center
                        </h3>
                        <p className="text-xs text-slate-400">Manage, confirm, and schedule patient visit requests</p>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={fetchAppointments}
                          className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 cursor-pointer transition-colors flex items-center gap-1.5 text-xs"
                          title="Sync Schedule"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Refresh
                        </button>
                      </div>
                    </div>

                    {/* Filter Selector Row */}
                    <div className="flex flex-col sm:flex-row gap-3 mt-6 pt-6 border-t border-slate-900">
                      {/* Doctor-specific vs All Clinic filter */}
                      <div className="flex gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-850 flex-1">
                        <button
                          onClick={() => setApptFilter('mine')}
                          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            apptFilter === 'mine'
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                              : 'text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          My Requests ({appointments.filter(a => a.doctorId === selectedDoctor.id).length})
                        </button>
                        <button
                          onClick={() => setApptFilter('all')}
                          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            apptFilter === 'all'
                              ? 'bg-slate-900 text-slate-300 border border-slate-850'
                              : 'text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          All Clinic ({appointments.length})
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Main List Registry */}
                  {loadingAppointments ? (
                    <div className="bg-slate-900/40 rounded-2xl border border-slate-900 p-12 flex flex-col items-center justify-center gap-3">
                      <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-xs text-slate-500">Retrieving clinic appointments database...</span>
                    </div>
                  ) : (
                    (() => {
                      // Filter by mine/all
                      let filtered = appointments.filter(appt => 
                        apptFilter === 'mine' ? appt.doctorId === selectedDoctor.id : true
                      );

                      // Filter by apptSearchQuery
                      if (apptSearchQuery.trim()) {
                        const q = apptSearchQuery.toLowerCase();
                        filtered = filtered.filter(a => 
                          a.patientName.toLowerCase().includes(q) ||
                          (a.doctorName || "").toLowerCase().includes(q) ||
                          (a.reason || "").toLowerCase().includes(q)
                        );
                      }

                      if (filtered.length === 0) {
                        return (
                          <div className="bg-slate-900/40 rounded-2xl border border-slate-900 p-12 text-center text-slate-500">
                            <Calendar className="w-10 h-10 text-slate-750 mx-auto mb-3" />
                            <p className="font-semibold text-slate-400">No appointments found</p>
                            <p className="text-xs text-slate-500 mt-1">There are no pending or confirmed requests registered under this criteria.</p>
                          </div>
                        );
                      }

                      return (
                        <div className="space-y-4">
                          {filtered.map((appt) => {
                            const doc = DOCTORS.find(d => d.id === appt.doctorId);
                            return (
                              <div 
                                key={appt.id}
                                className={`bg-slate-900/40 rounded-2xl border p-5 md:p-6 transition-all relative overflow-hidden ${
                                  appt.status === 'Pending' 
                                    ? 'border-amber-500/20 shadow-lg shadow-amber-500/5 bg-slate-900/60' 
                                    : appt.status === 'Scheduled'
                                    ? 'border-slate-900 bg-slate-900/20'
                                    : 'border-slate-950 bg-slate-950/10 opacity-60'
                                }`}
                              >
                                {appt.status === 'Pending' && (
                                  <div className="absolute top-0 left-0 w-1 h-full bg-amber-500 animate-pulse"></div>
                                )}
                                {appt.status === 'Scheduled' && (
                                  <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
                                )}

                                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                                  <div className="flex items-start gap-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center border font-bold text-sm shrink-0 ${doc?.avatarColor || 'bg-slate-800 border-slate-700 text-slate-300'}`}>
                                      {doc?.name.split(" ")[1]?.substring(0, 2) || "MD"}
                                    </div>
                                    <div>
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <h4 className="font-extrabold text-sm text-white">{appt.patientName}</h4>
                                        <span className="text-[10px] text-slate-400 font-mono bg-slate-950 px-1.5 py-0.5 rounded border border-slate-850">
                                          ({appt.patientAge}y/o • {appt.patientGender})
                                        </span>
                                        {appt.status === 'Pending' && (
                                          <span className="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse">
                                            Awaiting Doctor Approval
                                          </span>
                                        )}
                                        {appt.status === 'Scheduled' && (
                                          <span className="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                            Confirmed & Scheduled
                                          </span>
                                        )}
                                        {appt.status === 'Declined' && (
                                          <span className="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase bg-rose-500/10 text-rose-400 border border-rose-500/20">
                                            Declined by Doctor
                                          </span>
                                        )}
                                        {appt.status === 'Cancelled' && (
                                          <span className="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase bg-rose-500/10 text-rose-400 border border-rose-500/20">
                                            Cancelled
                                          </span>
                                        )}
                                      </div>
                                      <p className="text-xs text-slate-400 mt-1">
                                        Requested Specialist: <strong className="text-slate-200">{doc?.name || appt.doctorName}</strong> ({doc?.specialty})
                                      </p>
                                    </div>
                                  </div>

                                  <div className="text-[10px] text-slate-500 font-mono self-start md:self-auto">
                                    Booking ID: {appt.id}
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-400 bg-slate-950 p-3 rounded-xl border border-slate-900">
                                  <div className="flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-emerald-400" />
                                    <span>Date Slot: <strong className="text-slate-200">{appt.date}</strong></span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-emerald-400" />
                                    <span>Time Slot: <strong className="text-slate-200">{appt.time}</strong></span>
                                  </div>
                                </div>

                                {appt.reason && (
                                  <div className="mt-3 p-3 rounded-xl bg-slate-950/40 border border-slate-900/80 text-xs text-slate-400">
                                    <span className="font-bold text-[9px] uppercase tracking-wider text-slate-500 block mb-1">Reason for consultation:</span>
                                    "{appt.reason}"
                                  </div>
                                )}

                                {/* ACTION HANDLERS */}
                                {appt.status === 'Pending' && (
                                  <div className="mt-4 pt-3 border-t border-slate-900 flex items-center justify-end gap-3">
                                    <button
                                      onClick={() => handleDeclineAppointment(appt.id)}
                                      className="px-3.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                                    >
                                      Decline Booking
                                    </button>
                                    <button
                                      onClick={() => handleApproveAppointment(appt.id)}
                                      className="px-4 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/35 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 shadow-lg shadow-emerald-500/5"
                                    >
                                      <Check className="w-4 h-4" />
                                      Approve & Confirm OK
                                    </button>
                                  </div>
                                )}

                                {appt.status === 'Scheduled' && (
                                  <div className="mt-4 pt-3 border-t border-slate-900 flex items-center justify-between">
                                    <span className="text-[10px] text-slate-500 flex items-center gap-1">
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                      Patients see this slot live in their portal.
                                    </span>
                                    <button
                                      onClick={() => handleCancelAppointment(appt.id)}
                                      className="px-3 py-1 rounded bg-rose-500/5 text-rose-400 hover:bg-rose-500/10 border border-rose-500/10 font-bold text-[10px] uppercase cursor-pointer transition-all"
                                    >
                                      Cancel Booking Slot
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()
                  )}
                </div>

              </div>
            )}
              </>
            )}
          </div>
        )}

      </main>

      {/* Footer Details */}
      <footer className="border-t border-slate-900 bg-slate-950/60 py-6 text-center text-slate-600 text-[11px]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 MedRoute AI Clinical Workspace. Engineered with Gemini 3.5 LLM Intelligent Routing.</p>
          <div className="flex items-center gap-3 text-slate-500">
            <span>HIPAA-Aligned Privacy Core</span>
            <span>•</span>
            <span>Real-Time Triage Engine</span>
          </div>
        </div>
      </footer>

      {/* DIRECT BOOKING MODAL */}
      {bookingDoctor && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in" id="modal-booking-appt">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 w-full max-w-3xl shadow-2xl relative overflow-hidden">
            {/* Ambient visual glowing bubble */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>
            
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-500/10 flex items-center justify-center text-teal-400 border border-teal-500/20 font-bold text-sm">
                  {bookingDoctor.name.split(" ")[1]?.substring(0, 2) || "MD"}
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">Book Appointment</h3>
                  <p className="text-[11px] text-teal-400 font-semibold">{bookingDoctor.name} ({bookingDoctor.specialty})</p>
                </div>
              </div>
              <button 
                onClick={() => setBookingDoctor(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer text-xs"
              >
                ✕ Close
              </button>
            </div>

            <form onSubmit={handleBookAppointment} className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              {/* Left Column: AI VOICE ASSISTANT */}
              <div className="md:col-span-5 bg-slate-950/60 border border-slate-850 p-4 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-400">🎙️ AI Voice Booking</span>
                  {apptVoiceParsing && (
                    <span className="text-[9px] text-teal-400 animate-pulse font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-ping"></span>
                      Parsing...
                    </span>
                  )}
                </div>
                
                <button
                  type="button"
                  onClick={() => startSpeechRecognition('appt')}
                  className={`w-full py-2 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-2 cursor-pointer ${
                    isListeningAppt
                      ? 'bg-rose-600/20 text-rose-300 border-rose-500 shadow-lg shadow-rose-500/10 animate-pulse'
                      : 'bg-teal-500/10 text-teal-300 border-teal-500/30 hover:bg-teal-500/20'
                  }`}
                >
                  {isListeningAppt ? (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping"></span>
                      <span className="text-[10px]">Listening...</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5 text-teal-400" />
                      <span>Click & Speak Details</span>
                    </>
                  )}
                </button>

                <p className="text-[9px] text-slate-400 leading-relaxed">
                  🗣️ Say your <em>Name, Age, Gender, Date</em> (e.g. tomorrow), <em>Time</em>, and <em>Reason</em>.
                </p>

                {/* Clickable Preset Quick Simulations */}
                {APPOINTMENT_VOICE_PRESETS[patientLanguage] && (
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider block">Quick Speech Presets:</span>
                    <div className="grid grid-cols-1 gap-1.5">
                      {APPOINTMENT_VOICE_PRESETS[patientLanguage].map((p, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={async () => {
                            await handleParseVoiceBooking(p.native);
                          }}
                          disabled={apptVoiceParsing || isListeningAppt}
                          className="text-left text-[9px] bg-slate-900 border border-slate-850 p-2 rounded-xl text-slate-300 hover:text-white hover:border-teal-500/40 transition-colors cursor-pointer disabled:opacity-40"
                        >
                          <span className="font-bold text-teal-400/90 block">🎙️ "{p.native}"</span>
                          <span className="text-[8px] text-slate-500 italic block">{p.meaning}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Form Inputs */}
              <div className="md:col-span-7 space-y-3">
                {bookingError && (
                  <div className="p-2.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-xl text-xs font-semibold">
                    ⚠️ {bookingError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-1">Patient Name *</label>
                    <input
                      type="text"
                      required
                      value={apptPatientName}
                      onChange={(e) => setApptPatientName(e.target.value)}
                      placeholder="Enter full name"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-teal-500 transition-colors"
                      id="input-appt-patient-name"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-1">Age</label>
                      <input
                        type="number"
                        value={apptPatientAge}
                        onChange={(e) => setApptPatientAge(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-teal-500 transition-colors"
                        id="input-appt-patient-age"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-1">Gender</label>
                      <select
                        value={apptPatientGender}
                        onChange={(e) => setApptPatientGender(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-xs text-slate-100 focus:outline-none focus:border-teal-500 transition-colors cursor-pointer"
                        id="select-appt-patient-gender"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-1">Appointment Date *</label>
                    <input
                      type="date"
                      required
                      value={apptDate}
                      onChange={(e) => setApptDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-teal-500 transition-colors cursor-pointer"
                      id="input-appt-date"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-1">Preferred Time *</label>
                    <select
                      required
                      value={apptTime}
                      onChange={(e) => setApptTime(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-teal-500 transition-colors cursor-pointer"
                      id="select-appt-time"
                    >
                      <option value="09:00 AM">09:00 AM</option>
                      <option value="09:30 AM">09:30 AM</option>
                      <option value="10:00 AM">10:00 AM</option>
                      <option value="10:30 AM">10:30 AM</option>
                      <option value="11:00 AM">11:00 AM</option>
                      <option value="11:30 AM">11:30 AM</option>
                      <option value="02:00 PM">02:00 PM</option>
                      <option value="02:30 PM">02:30 PM</option>
                      <option value="03:00 PM">03:00 PM</option>
                      <option value="03:30 PM">03:30 PM</option>
                      <option value="04:00 PM">04:00 PM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-1">Reason for Visit / Symptoms</label>
                  <textarea
                    rows={2}
                    value={apptReason}
                    onChange={(e) => setApptReason(e.target.value)}
                    placeholder="Describe symptoms..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-teal-500 transition-colors"
                    id="input-appt-reason"
                  />
                </div>

                <div className="bg-teal-500/5 p-2 rounded-xl border border-teal-500/10 text-[9px] text-teal-400/80 leading-relaxed">
                  ℹ️ <strong>Notice:</strong> Please arrive 10 minutes prior to your slot.
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setBookingDoctor(null)}
                    className="px-3.5 py-1.5 bg-slate-950 hover:bg-slate-850 text-slate-300 border border-slate-850 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={bookingSubmitLoading}
                    className="px-4 py-1.5 bg-gradient-to-r from-teal-500 to-emerald-500 hover:brightness-110 text-slate-950 rounded-xl text-xs font-bold transition-all disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                    id="btn-submit-appt-booking"
                  >
                    {bookingSubmitLoading ? (
                      <>
                        <div className="w-3 h-3 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                        Booking...
                      </>
                    ) : (
                      <>
                        <Calendar className="w-3.5 h-3.5" />
                        Confirm
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
