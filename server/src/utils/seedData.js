import { Profile } from '../models/Profile.js';
import { User } from '../models/User.js';
import { MembershipPlan } from '../models/MembershipPlan.js';
import { env } from '../config/env.js';
import { hashPassword } from './security.js';

export const SEED_PROFILES = [
  {
    profileCode: 'PM-1001',
    profileCreatedBy: 'Parent',
    displayName: 'Aarav Patel',
    gender: 'Male',
    age: 28,
    height: '5\' 11"',
    heightInches: 71,
    maritalStatus: 'Never Married',
    primaryPhoto: '/images/groom-1.jpg',
    photos: ['/images/groom-1.jpg'],
    subCommunity: 'Leuva Patel',
    nativePlace: 'Anand, Gujarat',
    motherTongue: 'Gujarati',
    religion: 'Hindu',
    highestEducation: 'MBA, IIM Ahmedabad',
    educationCategory: 'Management & Finance',
    college: 'IIM Ahmedabad',
    occupation: 'Senior Product Manager',
    companyName: 'FinTech Ventures Pvt. Ltd.',
    annualIncome: '₹32 - 38 LPA',
    city: 'Ahmedabad',
    state: 'Gujarat',
    family: {
      fatherOccupation: 'Textile Business Owner',
      motherOccupation: 'Homemaker',
      brothers: 0,
      sisters: 1,
      familyType: 'Nuclear',
      familyValues: 'Moderate',
      familyLocation: 'Ahmedabad, Gujarat',
    },
    lifestyle: {
      diet: 'Vegetarian',
      smoking: 'Non-Smoker',
      drinking: 'Non-Drinker',
      hobbies: ['Classical Music', 'Trekking', 'Investing', 'Photography'],
      aboutMe:
        'Family-oriented yet ambitious professional raised in Ahmedabad with strong roots in Gujarati culture. Looking for a warm, educated partner who values mutual respect and family harmony.',
    },
    partnerPreferences: {
      ageRange: '24 - 28 Years',
      heightRange: '5\' 3" - 5\' 8"',
      education: 'Graduate / Post-Graduate',
      occupation: 'Working Professional or Homemaker',
      preferredLocation: 'Gujarat, Mumbai, Bengaluru',
      maritalStatus: 'Never Married',
      expectations: 'Kind-hearted, well-educated, family-oriented with modern outlook.',
    },
    isVerified: true,
    isFeatured: true,
    membershipTier: 'gold',
    lastActiveAt: new Date(Date.now() - 1000 * 60 * 35),
  },
  {
    profileCode: 'PM-1002',
    profileCreatedBy: 'Self',
    displayName: 'Kavya Patel',
    gender: 'Female',
    age: 26,
    height: '5\' 5"',
    heightInches: 65,
    maritalStatus: 'Never Married',
    primaryPhoto: '/images/bride-1.jpg',
    photos: ['/images/bride-1.jpg'],
    subCommunity: 'Kadva Patel',
    nativePlace: 'Mehsana, Gujarat',
    motherTongue: 'Gujarati',
    religion: 'Hindu',
    highestEducation: 'MDS (Orthodontics)',
    educationCategory: 'Medical & Healthcare',
    college: 'Government Dental College, Ahmedabad',
    occupation: 'Consultant Orthodontist',
    companyName: 'SmileCare Dental Studio',
    annualIncome: '₹18 - 22 LPA',
    city: 'Surat',
    state: 'Gujarat',
    family: {
      fatherOccupation: 'Civil Engineer (Govt.)',
      motherOccupation: 'School Principal',
      brothers: 1,
      sisters: 0,
      familyType: 'Nuclear',
      familyValues: 'Moderate',
      familyLocation: 'Surat, Gujarat',
    },
    lifestyle: {
      diet: 'Vegetarian',
      smoking: 'Non-Smoker',
      drinking: 'Non-Drinker',
      hobbies: ['Bharatanatyam', 'Reading', 'Baking', 'Travel'],
      aboutMe:
        'Passionate orthodontist who balances career and family traditions effortlessly. I enjoy cultural festivals, quiet weekend reads, and meaningful conversations.',
    },
    partnerPreferences: {
      ageRange: '26 - 30 Years',
      heightRange: '5\' 8" - 6\' 2"',
      education: 'Doctor / Engineer / MBA / CA',
      occupation: 'Well-settled Professional or Business',
      preferredLocation: 'Gujarat, Maharashtra, NCR',
      maritalStatus: 'Never Married',
      expectations: 'Respectful, empathetic, career-driven, and rooted in family values.',
    },
    isVerified: true,
    isFeatured: true,
    membershipTier: 'royal',
    lastActiveAt: new Date(Date.now() - 1000 * 60 * 15),
  },
  {
    profileCode: 'PM-1003',
    profileCreatedBy: 'Self',
    displayName: 'Rohan Patel',
    gender: 'Male',
    age: 29,
    height: '5\' 10"',
    heightInches: 70,
    maritalStatus: 'Never Married',
    primaryPhoto: '/images/groom-2.jpg',
    photos: ['/images/groom-2.jpg'],
    subCommunity: 'Leuva Patel',
    nativePlace: 'Rajkot, Gujarat',
    motherTongue: 'Gujarati',
    religion: 'Hindu',
    highestEducation: 'B.Tech, NIT Surat',
    educationCategory: 'Engineering & Tech',
    college: 'SVNIT Surat',
    occupation: 'Staff Software Engineer',
    companyName: 'CloudScale Technologies',
    annualIncome: '₹42 - 48 LPA',
    city: 'Bengaluru',
    state: 'Karnataka',
    family: {
      fatherOccupation: 'Agricultural & Manufacturing Business',
      motherOccupation: 'Homemaker',
      brothers: 1,
      sisters: 0,
      familyType: 'Joint',
      familyValues: 'Traditional',
      familyLocation: 'Rajkot, Gujarat',
    },
    lifestyle: {
      diet: 'Vegetarian',
      smoking: 'Non-Smoker',
      drinking: 'Non-Drinker',
      hobbies: ['Badminton', 'Cooking', 'Cycling', 'Tech Podcasts'],
      aboutMe:
        'Software engineer in Bengaluru who stays deeply connected with family in Rajkot. Value simplicity, honesty, and building a warm, supportive home.',
    },
    partnerPreferences: {
      ageRange: '24 - 28 Years',
      heightRange: '5\' 2" - 5\' 8"',
      education: 'Graduate / Post-Graduate',
      occupation: 'Any',
      preferredLocation: 'Bengaluru, Ahmedabad, Pune, Mumbai',
      maritalStatus: 'Never Married',
      expectations: 'Cheerful, understanding, and appreciative of joint family warmth.',
    },
    isVerified: true,
    isFeatured: true,
    membershipTier: 'gold',
    lastActiveAt: new Date(Date.now() - 1000 * 60 * 90),
  },
  {
    profileCode: 'PM-1004',
    profileCreatedBy: 'Parent',
    displayName: 'Diya Patel',
    gender: 'Female',
    age: 25,
    height: '5\' 4"',
    heightInches: 64,
    maritalStatus: 'Never Married',
    primaryPhoto: '/images/bride-2.jpg',
    photos: ['/images/bride-2.jpg'],
    subCommunity: 'Patel',
    nativePlace: 'Nadiad, Gujarat',
    motherTongue: 'Gujarati',
    religion: 'Hindu',
    highestEducation: 'Chartered Accountant (CA)',
    educationCategory: 'Management & Finance',
    college: 'ICAI',
    occupation: 'Senior Financial Analyst',
    companyName: 'KPMG India',
    annualIncome: '₹20 - 25 LPA',
    city: 'Mumbai',
    state: 'Maharashtra',
    family: {
      fatherOccupation: 'Pharmaceutical Distributor',
      motherOccupation: 'Boutique Designer',
      brothers: 0,
      sisters: 1,
      familyType: 'Nuclear',
      familyValues: 'Moderate',
      familyLocation: 'Vadodara, Gujarat',
    },
    lifestyle: {
      diet: 'Vegetarian',
      smoking: 'Non-Smoker',
      drinking: 'Non-Drinker',
      hobbies: ['Yoga', 'Art Exhibitions', 'Travel', 'Garba'],
      aboutMe:
        'Chartered Accountant working in Mumbai with close ties to Vadodara. Warm, grounded, and looking for a life partner who shares curiosity and family values.',
    },
    partnerPreferences: {
      ageRange: '26 - 30 Years',
      heightRange: '5\' 7" - 6\' 1"',
      education: 'CA / MBA / B.Tech / MD',
      occupation: 'Corporate Professional or Entrepreneur',
      preferredLocation: 'Mumbai, Ahmedabad, Vadodara, Pune',
      maritalStatus: 'Never Married',
      expectations: 'Honest, family-respecting, and open-minded.',
    },
    isVerified: true,
    isFeatured: true,
    membershipTier: 'gold',
    lastActiveAt: new Date(Date.now() - 1000 * 60 * 120),
  },
  {
    profileCode: 'PM-1005',
    profileCreatedBy: 'Parent',
    displayName: 'Vihaan Patel',
    gender: 'Male',
    age: 30,
    height: '6\' 0"',
    heightInches: 72,
    maritalStatus: 'Never Married',
    primaryPhoto: '/images/groom-3.jpg',
    photos: ['/images/groom-3.jpg'],
    subCommunity: 'Kadva Patel',
    nativePlace: 'Unjha, Gujarat',
    motherTongue: 'Gujarati',
    religion: 'Hindu',
    highestEducation: 'MS Engineering, Purdue University',
    educationCategory: 'Engineering & Tech',
    college: 'Purdue University',
    occupation: 'Director of Operations',
    companyName: 'Patel Agro Exports',
    annualIncome: '₹45 - 60 LPA',
    city: 'Vadodara',
    state: 'Gujarat',
    family: {
      fatherOccupation: 'Industrialist (Agro & Spices)',
      motherOccupation: 'Philanthropist & Homemaker',
      brothers: 0,
      sisters: 2,
      familyType: 'Joint',
      familyValues: 'Moderate',
      familyLocation: 'Vadodara, Gujarat',
    },
    lifestyle: {
      diet: 'Vegetarian',
      smoking: 'Non-Smoker',
      drinking: 'Non-Drinker',
      hobbies: ['Golf', 'Heritage Travel', 'Reading', 'Fitness'],
      aboutMe:
        'Returned to India after completing my MS in the US to expand our family enterprise. Looking for a compassionate, well-educated partner to share life with.',
    },
    partnerPreferences: {
      ageRange: '25 - 29 Years',
      heightRange: '5\' 4" - 5\' 9"',
      education: 'Graduate / Post-Graduate',
      occupation: 'Flexible',
      preferredLocation: 'Gujarat, Mumbai, Delhi NCR',
      maritalStatus: 'Never Married',
      expectations: 'Graceful, family-centered, and supportive.',
    },
    isVerified: true,
    isFeatured: true,
    membershipTier: 'royal',
    lastActiveAt: new Date(Date.now() - 1000 * 60 * 45),
  },
  {
    profileCode: 'PM-1006',
    profileCreatedBy: 'Sibling',
    displayName: 'Ananya Patel',
    gender: 'Female',
    age: 27,
    height: '5\' 6"',
    heightInches: 66,
    maritalStatus: 'Never Married',
    primaryPhoto: '/images/bride-3.jpg',
    photos: ['/images/bride-3.jpg'],
    subCommunity: 'Anjana Patel',
    nativePlace: 'Palanpur, Gujarat',
    motherTongue: 'Gujarati',
    religion: 'Hindu',
    highestEducation: 'M.Arch (Urban Design)',
    educationCategory: 'Arts & Science',
    college: 'CEPT University, Ahmedabad',
    occupation: 'Principal Architect',
    companyName: 'Aakriti Design Studio',
    annualIncome: '₹16 - 20 LPA',
    city: 'Pune',
    state: 'Maharashtra',
    family: {
      fatherOccupation: 'Retired Bank Manager',
      motherOccupation: 'Ayurvedic Practitioner',
      brothers: 1,
      sisters: 0,
      familyType: 'Nuclear',
      familyValues: 'Moderate',
      familyLocation: 'Ahmedabad, Gujarat',
    },
    lifestyle: {
      diet: 'Vegetarian',
      smoking: 'Non-Smoker',
      drinking: 'Non-Drinker',
      hobbies: ['Sketching', 'Pottery', 'Classical Vocal', 'Gardening'],
      aboutMe:
        'Architect trained at CEPT Ahmedabad, currently leading residential projects in Pune. Creative, calm, and deeply appreciative of sincere family bonds.',
    },
    partnerPreferences: {
      ageRange: '27 - 31 Years',
      heightRange: '5\' 8" - 6\' 2"',
      education: 'Post-Graduate / Professional Degree',
      occupation: 'Architect, Engineer, Doctor, or Business',
      preferredLocation: 'Pune, Mumbai, Ahmedabad',
      maritalStatus: 'Never Married',
      expectations: 'Thoughtful, grounded, and respectful of shared aspirations.',
    },
    isVerified: true,
    isFeatured: true,
    membershipTier: 'free',
    lastActiveAt: new Date(Date.now() - 1000 * 60 * 240),
  },
  {
    profileCode: 'PM-1007',
    profileCreatedBy: 'Self',
    displayName: 'Devansh Patel',
    gender: 'Male',
    age: 27,
    height: '5\' 9"',
    heightInches: 69,
    maritalStatus: 'Never Married',
    primaryPhoto: '/images/groom-1.jpg',
    photos: ['/images/groom-1.jpg'],
    subCommunity: 'Leuva Patel',
    nativePlace: 'Bhavnagar, Gujarat',
    motherTongue: 'Gujarati',
    religion: 'Hindu',
    highestEducation: 'MD (Internal Medicine)',
    educationCategory: 'Medical & Healthcare',
    college: 'B.J. Medical College, Ahmedabad',
    occupation: 'Consultant Physician',
    companyName: 'Sterling Hospital',
    annualIncome: '₹28 - 34 LPA',
    city: 'Ahmedabad',
    state: 'Gujarat',
    family: {
      fatherOccupation: 'Surgeon',
      motherOccupation: 'Gynecologist',
      brothers: 0,
      sisters: 1,
      familyType: 'Nuclear',
      familyValues: 'Moderate',
      familyLocation: 'Ahmedabad, Gujarat',
    },
    lifestyle: {
      diet: 'Vegetarian',
      smoking: 'Non-Smoker',
      drinking: 'Non-Drinker',
      hobbies: ['Tennis', 'Classical Instrumental', 'Volunteering'],
      aboutMe:
        'Physician from a warm medical family in Ahmedabad. Believe in lifelong companionship built on kindness, trust, and shared laughter.',
    },
    partnerPreferences: {
      ageRange: '24 - 27 Years',
      heightRange: '5\' 3" - 5\' 7"',
      education: 'Doctor / MBA / Graduate',
      occupation: 'Any',
      preferredLocation: 'Ahmedabad, Gandhinagar, Vadodara',
      maritalStatus: 'Never Married',
      expectations: 'Warm, caring, and family-oriented.',
    },
    isVerified: true,
    isFeatured: false,
    membershipTier: 'gold',
    lastActiveAt: new Date(Date.now() - 1000 * 60 * 180),
  },
  {
    profileCode: 'PM-1008',
    profileCreatedBy: 'Parent',
    displayName: 'Meera Patel',
    gender: 'Female',
    age: 28,
    height: '5\' 5"',
    heightInches: 65,
    maritalStatus: 'Never Married',
    primaryPhoto: '/images/bride-1.jpg',
    photos: ['/images/bride-1.jpg'],
    subCommunity: 'Kadva Patel',
    nativePlace: 'Morbi, Gujarat',
    motherTongue: 'Gujarati',
    religion: 'Hindu',
    highestEducation: 'MBA, NMIMS Mumbai',
    educationCategory: 'Management & Finance',
    college: 'NMIMS Mumbai',
    occupation: 'Brand Strategy Lead',
    companyName: 'Hindustan Consumer Brands',
    annualIncome: '₹24 - 28 LPA',
    city: 'Mumbai',
    state: 'Maharashtra',
    family: {
      fatherOccupation: 'Ceramic Export Business',
      motherOccupation: 'Homemaker',
      brothers: 1,
      sisters: 1,
      familyType: 'Joint',
      familyValues: 'Traditional',
      familyLocation: 'Morbi, Gujarat',
    },
    lifestyle: {
      diet: 'Vegetarian',
      smoking: 'Non-Smoker',
      drinking: 'Non-Drinker',
      hobbies: ['Running', 'Cooking Gujarati Cuisine', 'Podcasts'],
      aboutMe:
        'Modern professional with traditional Gujarati roots. Love hosting family gatherings and exploring coastal getaways.',
    },
    partnerPreferences: {
      ageRange: '28 - 32 Years',
      heightRange: '5\' 8" - 6\' 2"',
      education: 'MBA / Engineering / CA / Business',
      occupation: 'Well-settled',
      preferredLocation: 'Mumbai, Ahmedabad, Surat',
      maritalStatus: 'Never Married',
      expectations: 'Respectful, driven, and family-loving.',
    },
    isVerified: true,
    isFeatured: false,
    membershipTier: 'free',
    lastActiveAt: new Date(Date.now() - 1000 * 60 * 300),
  },
];

export const SEED_PLANS = [
  {
    code: 'free',
    name: 'Samaj Basic',
    tagline: 'Begin your search within the trusted Patel community',
    priceInr: 0,
    billingCycle: 'Free Forever',
    isPopular: false,
    dailyInterestLimit: 5,
    features: [
      'Create verified matrimonial profile',
      'Browse Patel community profiles',
      'Send up to 5 interests per day',
      'Basic search filters',
      'Privacy-protected photo controls',
    ],
  },
  {
    code: 'gold',
    name: 'Shubh Gold',
    tagline: 'Enhanced discovery & priority matching for serious families',
    priceInr: 2999,
    billingCycle: '3 Months',
    isPopular: true,
    dailyInterestLimit: 30,
    features: [
      'Up to 30 daily interests',
      'All advanced search & family filters',
      'See who shortlisted & viewed your profile',
      'Priority placement in match recommendations',
      'Direct real-time chat on mutual acceptance',
    ],
  },
  {
    code: 'royal',
    name: 'Kulin Royal',
    tagline: 'Dedicated relationship concierge & maximum trust visibility',
    priceInr: 5499,
    billingCycle: '6 Months',
    isPopular: false,
    dailyInterestLimit: 100,
    features: [
      'Unlimited daily interests',
      'Verified Royal badge & top search boost',
      'Full shortlist & profile visitor insights',
      'Dedicated Patel community match advisor',
      'Priority verification & family consultation',
    ],
  },
];

export async function ensureSeedData() {
  try {
    const planCount = await MembershipPlan.countDocuments();
    if (planCount === 0) {
      await MembershipPlan.insertMany(SEED_PLANS);
      console.log(`[Seed] Inserted ${SEED_PLANS.length} membership plans.`);
    }

    const adminEmail = env.adminSeedEmail.toLowerCase();
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const adminHash = await hashPassword(env.adminSeedPassword);
      await User.create({
        fullName: 'Patel Matrimony Admin',
        email: adminEmail,
        mobile: '+91 79 4008 9200',
        passwordHash: adminHash,
        gender: 'Male',
        dateOfBirth: new Date('1990-01-15'),
        accountType: 'Self',
        isPatelCommunityConfirmed: true,
        role: 'admin',
        isEmailVerified: true,
        isMobileVerified: true,
        membershipTier: 'royal',
      });
      console.log(`[Seed] Created admin account (${adminEmail}).`);
    }

    const profileCount = await Profile.countDocuments();
    if (profileCount === 0) {
      const demoPasswordHash = await hashPassword('Patel@1234');
      for (const item of SEED_PROFILES) {
        const slug = item.displayName.split(' ')[0].toLowerCase();
        const email = `${slug}.${item.profileCode.toLowerCase()}@patelmatrimony.in`;
        let user = await User.findOne({ email });
        if (!user) {
          const birthYear = new Date().getFullYear() - item.age;
          user = await User.create({
            fullName: item.displayName,
            email,
            mobile: `+91 98250 ${String(Math.floor(10000 + Math.random() * 89999))}`,
            passwordHash: demoPasswordHash,
            gender: item.gender,
            dateOfBirth: new Date(`${birthYear}-05-15`),
            accountType: item.profileCreatedBy,
            isPatelCommunityConfirmed: true,
            role: 'user',
            isEmailVerified: true,
            isMobileVerified: true,
            membershipTier: item.membershipTier || 'free',
          });
        }

        await Profile.create({
          ...item,
          userId: user._id,
          completedSteps: [1, 2, 3, 4, 5, 6],
          completionPercentage: 100,
          verificationStatus: item.isVerified ? 'verified' : 'unverified',
          partnerPreferences: {
            ...item.partnerPreferences,
            minAge: 23,
            maxAge: 33,
          },
        });
      }
      console.log(`[Seed] Inserted ${SEED_PROFILES.length} Patel profiles with member accounts.`);
    } else {
      // Ensure any existing seeded profiles without a userId get linked to a member account
      const orphanProfiles = await Profile.find({ userId: { $exists: false } });
      if (orphanProfiles.length > 0) {
        const demoPasswordHash = await hashPassword('Patel@1234');
        for (const prof of orphanProfiles) {
          const slug = prof.displayName.split(' ')[0].toLowerCase();
          const email = `${slug}.${prof.profileCode.toLowerCase()}@patelmatrimony.in`;
          let user = await User.findOne({ email });
          if (!user) {
            const birthYear = new Date().getFullYear() - prof.age;
            user = await User.create({
              fullName: prof.displayName,
              email,
              mobile: `+91 98250 ${String(Math.floor(10000 + Math.random() * 89999))}`,
              passwordHash: demoPasswordHash,
              gender: prof.gender,
              dateOfBirth: new Date(`${birthYear}-05-15`),
              accountType: prof.profileCreatedBy || 'Self',
              isPatelCommunityConfirmed: true,
              role: 'user',
              isEmailVerified: true,
              isMobileVerified: true,
              membershipTier: prof.membershipTier || 'free',
            });
          }
          prof.userId = user._id;
          prof.completedSteps = prof.completedSteps?.length ? prof.completedSteps : [1, 2, 3, 4, 5, 6];
          prof.completionPercentage = prof.completionPercentage || 100;
          prof.verificationStatus = prof.isVerified ? 'verified' : 'unverified';
          await prof.save();
        }
      }
    }
  } catch (err) {
    console.warn('[Seed] Skipped MongoDB seed:', err.message);
  }
}
