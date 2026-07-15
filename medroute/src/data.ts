export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  title: string;
  avatarColor: string;
  availability: 'Active' | 'Busy';
  rating: number;
  casesHandled: number;
  contact: string;
  address: string;
}

export const DOCTORS: Doctor[] = [
  {
    id: "DOC-001",
    name: "Dr. Marcus Vance",
    specialty: "Ophthalmology",
    title: "Chief of Ophthalmology & Corneal Surgeon",
    avatarColor: "bg-teal-500/10 border-teal-500/20 text-teal-400",
    availability: "Active",
    rating: 4.92,
    casesHandled: 1240,
    contact: "+91 94440 12345",
    address: "MedRoute Clinic, Ophthalmology Suite, Block B, Floor 2"
  },
  {
    id: "DOC-002",
    name: "Dr. Sophia Chen",
    specialty: "Cardiology",
    title: "Senior Cardiovascular Disease Specialist",
    avatarColor: "bg-rose-500/10 border-rose-500/20 text-rose-400",
    availability: "Active",
    rating: 4.95,
    casesHandled: 1890,
    contact: "+91 98840 54321",
    address: "Heart & Vascular Center, Block A, Floor 1"
  },
  {
    id: "DOC-003",
    name: "Dr. Elena Rostova",
    specialty: "Dermatology",
    title: "Consultant Dermatologist & Allergen Analyst",
    avatarColor: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
    availability: "Busy",
    rating: 4.88,
    casesHandled: 950,
    contact: "+91 97721 98765",
    address: "Skin and Allergy Division, Block C, Floor 3"
  },
  {
    id: "DOC-004",
    name: "Dr. Liam Patel",
    specialty: "Neurology",
    title: "Clinical Neurophysiologist & Brain Specialist",
    avatarColor: "bg-purple-500/10 border-purple-500/20 text-purple-400",
    availability: "Active",
    rating: 4.91,
    casesHandled: 1100,
    contact: "+91 91234 56789",
    address: "Neurological Sciences Wing, Block D, Floor 4"
  },
  {
    id: "DOC-005",
    name: "Dr. Sarah Jenkins",
    specialty: "Orthopedics",
    title: "Chief Orthopedic Surgeon & Trauma Lead",
    avatarColor: "bg-amber-500/10 border-amber-500/20 text-amber-400",
    availability: "Active",
    rating: 4.87,
    casesHandled: 1420,
    contact: "+91 90012 34567",
    address: "Orthopedics & Joint Care Institute, Block B, Floor 1"
  }
];

export interface SymptomTemplate {
  title: string;
  text: string;
}

export const SAMPLE_SYMPTOM_TEMPLATES: SymptomTemplate[] = [
  {
    title: "Ophthalmic Emergency (Acute Pain & Redness)",
    text: "I am experiencing sudden blurry vision in my right eye accompanied by sharp pain and redness. It started 2 hours ago."
  },
  {
    title: "Cardiology Emergency (Chest Pressure)",
    text: "I feel a heavy pressure in the center of my chest. It radiates slightly to my left shoulder and jaw, and I'm sweating cold sweat."
  },
  {
    title: "Dermatology Consultation (Spreading Itchy Rash)",
    text: "I have a highly itchy, red rash spreading all over my hands and forearms. It started after I went hiking yesterday. I feel some bumps."
  },
  {
    title: "Neurology Evaluation (Severe Migraine & Speech Impairment)",
    text: "I have a severe head splitting pain that started suddenly and I'm finding it difficult to speak clearly. My left arm feels slightly weak."
  }
];

export const SPECIALTY_ICONS = {};
