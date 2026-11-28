export const BRAND = {
  name: 'Patel Matrimony',
  tagline: 'Connecting Hearts, Strengthening Families.',
  supportEmail: 'support@patelmatrimony.in',
  supportPhone: '+91 79 4008 9200',
  officeAddress: 'C.G. Road, Navrangpura, Ahmedabad, Gujarat 380009',
};

export const LOOKING_FOR_OPTIONS = [
  { value: 'bride', label: 'Bride' },
  { value: 'groom', label: 'Groom' },
];

export const AGE_OPTIONS = Array.from({ length: 30 }, (_, i) => {
  const age = 21 + i;
  return { value: String(age), label: `${age} Years` };
});

export const EDUCATION_OPTIONS = [
  { value: 'All', label: 'All Education Levels' },
  { value: 'Engineering & Tech', label: 'Engineering & Tech' },
  { value: 'Medical & Healthcare', label: 'Medical & Healthcare' },
  { value: 'Management & Finance', label: 'Management & Finance (MBA / CA)' },
  { value: 'Arts & Science', label: 'Arts, Architecture & Science' },
  { value: 'Doctorate / Law', label: 'Doctorate / Law' },
  { value: 'Business / Other', label: 'Business & Commerce' },
];

export const LOCATION_SUGGESTIONS = [
  'Ahmedabad',
  'Surat',
  'Vadodara',
  'Rajkot',
  'Anand',
  'Mumbai',
  'Pune',
  'Bengaluru',
  'Delhi NCR',
];

export const SUB_COMMUNITY_OPTIONS = [
  { value: 'All', label: 'All Patel Sub-Communities' },
  { value: 'Leuva Patel', label: 'Leuva Patel' },
  { value: 'Kadva Patel', label: 'Kadva Patel' },
  { value: 'Anjana Patel', label: 'Anjana Patel' },
  { value: 'Patel', label: 'Patel (General)' },
];

export const MARITAL_STATUS_OPTIONS = [
  { value: 'All', label: 'Any Marital Status' },
  { value: 'Never Married', label: 'Never Married' },
  { value: 'Divorced', label: 'Divorced' },
  { value: 'Widowed', label: 'Widowed' },
  { value: 'Awaiting Divorce', label: 'Awaiting Divorce' },
];

export const MOTHER_TONGUE_OPTIONS = [
  { value: 'All', label: 'Any Mother Tongue' },
  { value: 'Gujarati', label: 'Gujarati' },
  { value: 'Hindi', label: 'Hindi' },
  { value: 'Marathi', label: 'Marathi' },
  { value: 'English', label: 'English' },
];

export const FAMILY_TYPE_OPTIONS = [
  { value: 'All', label: 'Any Family Type' },
  { value: 'Nuclear', label: 'Nuclear' },
  { value: 'Joint', label: 'Joint' },
];

export const HEIGHT_OPTIONS = [
  { value: "4' 10\"", label: "4' 10\" (147 cm)", inches: 58 },
  { value: "5' 0\"", label: "5' 0\" (152 cm)", inches: 60 },
  { value: "5' 2\"", label: "5' 2\" (157 cm)", inches: 62 },
  { value: "5' 4\"", label: "5' 4\" (163 cm)", inches: 64 },
  { value: "5' 5\"", label: "5' 5\" (165 cm)", inches: 65 },
  { value: "5' 6\"", label: "5' 6\" (168 cm)", inches: 66 },
  { value: "5' 7\"", label: "5' 7\" (170 cm)", inches: 67 },
  { value: "5' 8\"", label: "5' 8\" (173 cm)", inches: 68 },
  { value: "5' 9\"", label: "5' 9\" (175 cm)", inches: 69 },
  { value: "5' 10\"", label: "5' 10\" (178 cm)", inches: 70 },
  { value: "5' 11\"", label: "5' 11\" (180 cm)", inches: 71 },
  { value: "6' 0\"", label: "6' 0\" (183 cm)", inches: 72 },
  { value: "6' 2\"", label: "6' 2\" (188 cm)", inches: 74 },
];

export const INCOME_OPTIONS = [
  { value: 'All', label: 'Any Annual Income' },
  { value: '5 - 10 LPA', label: '₹5 - 10 LPA' },
  { value: '10 - 15 LPA', label: '₹10 - 15 LPA' },
  { value: '15 - 25 LPA', label: '₹15 - 25 LPA' },
  { value: '25 - 40 LPA', label: '₹25 - 40 LPA' },
  { value: '40+ LPA', label: '₹40+ LPA' },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Create Your Profile',
    description:
      'Register in minutes as a candidate, parent, or sibling. Add family background, education, career, and partner preferences with full privacy control.',
  },
  {
    step: '02',
    title: 'Discover Compatible Matches',
    description:
      'Explore verified Patel profiles filtered by age, education, native place, profession, and family values — ranked thoughtfully around compatibility.',
  },
  {
    step: '03',
    title: 'Connect With Your Perfect Match',
    description:
      'Express interest with confidence. Once mutually accepted, communicate securely within our consent-first messaging space to take the next step.',
  },
];

export const WHY_CHOOSE_ITEMS = [
  {
    title: 'Exclusively for the Patel Community',
    description:
      'Designed around the traditions, values, and global diaspora of Leuva, Kadva, Anjana, and all Patel families across India and abroad.',
    badge: 'Community Focused',
  },
  {
    title: '100% Screened & Verified Profiles',
    description:
      'Multi-layer email, mobile, and document verification helps ensure genuine profiles and trustworthy introductions for every family.',
    badge: 'Trusted Verification',
  },
  {
    title: 'Privacy & Consent First',
    description:
      'Phone numbers, emails, and private photos stay protected. Contact details are never exposed without explicit mutual acceptance.',
    badge: 'Bank-Grade Privacy',
  },
  {
    title: 'Built for Individuals & Families',
    description:
      'Whether created by self, parents, guardians, or siblings, profiles showcase both personal aspirations and respected family heritage.',
    badge: 'Family Centric',
  },
  {
    title: 'Smart Compatibility Matching',
    description:
      'Match recommendations focus on education, lifestyle, career goals, and location compatibility — never discriminatory ranking.',
    badge: 'Intelligent Discovery',
  },
  {
    title: 'Dedicated Samaj Support',
    description:
      'Responsive community support from Ahmedabad to Mumbai, ensuring respectful conduct, photo moderation, and zero spam.',
    badge: 'Human Moderation',
  },
];

export const TESTIMONIALS = [
  {
    id: 1,
    couple: 'Harshil & Nidhi Patel',
    location: 'Ahmedabad & Vadodara',
    marriedDate: 'Married February 2026',
    quote:
      'Both our families wanted a respectful, transparent process without endless random calls. Patel Matrimony helped our parents connect warmly, and we knew within our first conversation that our values aligned.',
    storyTag: 'Leuva Patel Family Match',
  },
  {
    id: 2,
    couple: 'Krunal & Foram Patel',
    location: 'Surat & Mumbai',
    marriedDate: 'Married November 2025',
    quote:
      'What stood out was the verified profile quality and how clearly family background and career goals were presented. No clutter, no fake profiles — just genuine Patel families looking for lifelong companionship.',
    storyTag: 'Verified Professionals',
  },
  {
    id: 3,
    couple: 'Meet & Ishita Patel',
    location: 'Rajkot & Bengaluru',
    marriedDate: 'Engaged August 2026',
    quote:
      'Living in Bengaluru, I wanted someone grounded in Gujarati culture yet progressive in outlook. The compatibility filters brought Ishita’s profile right to us. Forever grateful to the team.',
    storyTag: 'Modern & Traditional Balance',
  },
];
