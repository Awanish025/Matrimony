import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  deleteMyProfilePhoto,
  fetchMyProfile,
  saveProfileStep,
  setPrimaryProfilePhoto,
  uploadMyPhoto,
} from '../services/memberApi.js';
import { setAuthProfile } from '../store/slices/authSlice.js';
import {
  EDUCATION_OPTIONS,
  HEIGHT_OPTIONS,
  INCOME_OPTIONS,
  MARITAL_STATUS_OPTIONS,
  MOTHER_TONGUE_OPTIONS,
  SUB_COMMUNITY_OPTIONS,
} from '../data/constants.js';
import { Input } from '../components/common/Input.jsx';
import { Select } from '../components/common/Select.jsx';
import { Button } from '../components/common/Button.jsx';

const STEPS = [
  { num: 1, title: 'Basic Info' },
  { num: 2, title: 'Community' },
  { num: 3, title: 'Education & Career' },
  { num: 4, title: 'Family Details' },
  { num: 5, title: 'Lifestyle' },
  { num: 6, title: 'Preferences' },
];

export function ProfileWizardPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [profile, setProfile] = useState(null);

  const [form, setForm] = useState({
    profileCreatedBy: 'Self',
    displayName: '',
    gender: 'Male',
    dateOfBirth: '',
    height: "5' 8\"",
    maritalStatus: 'Never Married',
    subCommunity: 'Patel',
    nativePlace: '',
    motherTongue: 'Gujarati',
    religion: 'Hindu',
    communityPreferences: 'Open to all Patel families',
    highestEducation: '',
    educationCategory: 'Engineering & Tech',
    college: '',
    occupation: '',
    companyName: '',
    annualIncome: '15 - 25 LPA',
    workLocation: '',
    city: '',
    state: '',
    fatherOccupation: '',
    motherOccupation: '',
    brothers: 0,
    sisters: 0,
    familyType: 'Nuclear',
    familyValues: 'Moderate',
    familyLocation: '',
    diet: 'Vegetarian',
    smoking: 'Non-Smoker',
    drinking: 'Non-Drinker',
    hobbiesText: '',
    interestsText: '',
    aboutMe: '',
    minAge: 23,
    maxAge: 32,
    heightRange: '5\' 2" - 6\' 2"',
    prefEducation: 'Graduate / Post-Graduate',
    prefOccupation: 'Any',
    preferredLocation: 'Gujarat, Mumbai, Bengaluru',
    prefMaritalStatus: 'Never Married',
    expectations: '',
  });

  useEffect(() => {
    let active = true;
    fetchMyProfile()
      .then((p) => {
        if (!active || !p) return;
        setProfile(p);
        dispatch(setAuthProfile(p));
        setForm({
          profileCreatedBy: p.profileCreatedBy || 'Self',
          displayName: p.displayName || '',
          gender: p.gender || 'Male',
          dateOfBirth: p.dateOfBirth ? String(p.dateOfBirth).slice(0, 10) : '',
          height: p.height || "5' 8\"",
          maritalStatus: p.maritalStatus || 'Never Married',
          subCommunity: p.subCommunity || 'Patel',
          nativePlace: p.nativePlace || '',
          motherTongue: p.motherTongue || 'Gujarati',
          religion: p.religion || 'Hindu',
          communityPreferences: p.communityPreferences || 'Open to all Patel families',
          highestEducation: p.highestEducation || '',
          educationCategory: p.educationCategory || 'Engineering & Tech',
          college: p.college || '',
          occupation: p.occupation || '',
          companyName: p.companyName || '',
          annualIncome: p.annualIncome || '15 - 25 LPA',
          workLocation: p.workLocation || '',
          city: p.city || '',
          state: p.state || '',
          fatherOccupation: p.family?.fatherOccupation || '',
          motherOccupation: p.family?.motherOccupation || '',
          brothers: p.family?.brothers ?? 0,
          sisters: p.family?.sisters ?? 0,
          familyType: p.family?.familyType || 'Nuclear',
          familyValues: p.family?.familyValues || 'Moderate',
          familyLocation: p.family?.familyLocation || '',
          diet: p.lifestyle?.diet || 'Vegetarian',
          smoking: p.lifestyle?.smoking || 'Non-Smoker',
          drinking: p.lifestyle?.drinking || 'Non-Drinker',
          hobbiesText: (p.lifestyle?.hobbies || []).join(', '),
          interestsText: (p.lifestyle?.interests || []).join(', '),
          aboutMe: p.lifestyle?.aboutMe || '',
          minAge: p.partnerPreferences?.minAge || 23,
          maxAge: p.partnerPreferences?.maxAge || 32,
          heightRange: p.partnerPreferences?.heightRange || '5\' 2" - 6\' 2"',
          prefEducation: p.partnerPreferences?.education || 'Graduate / Post-Graduate',
          prefOccupation: p.partnerPreferences?.occupation || 'Any',
          preferredLocation: p.partnerPreferences?.preferredLocation || 'Gujarat, Mumbai',
          prefMaritalStatus: p.partnerPreferences?.maritalStatus || 'Never Married',
          expectations: p.partnerPreferences?.expectations || '',
        });
      })
      .catch((err) => toast.error(err.message))
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [dispatch]);

  const setField = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handlePhotoUpload = async () => {
    if (!selectedFile) return;
    setUploading(true);
    try {
      const res = await uploadMyPhoto(selectedFile, true);
      setProfile(res.profile);
      dispatch(setAuthProfile(res.profile));
      setSelectedFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl('');
      toast.success('Photo uploaded successfully!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSetPrimary = async (url) => {
    try {
      const updated = await setPrimaryProfilePhoto(url);
      setProfile(updated);
      dispatch(setAuthProfile(updated));
      toast.success('Primary photo updated.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeletePhoto = async (url) => {
    try {
      const updated = await deleteMyProfilePhoto(url);
      setProfile(updated);
      dispatch(setAuthProfile(updated));
      toast.success('Photo removed.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const buildStepPayload = (targetStep) => {
    if (targetStep === 1) {
      return {
        profileCreatedBy: form.profileCreatedBy,
        displayName: form.displayName,
        gender: form.gender,
        dateOfBirth: form.dateOfBirth || undefined,
        height: form.height,
        maritalStatus: form.maritalStatus,
      };
    }
    if (targetStep === 2) {
      return {
        subCommunity: form.subCommunity,
        nativePlace: form.nativePlace,
        motherTongue: form.motherTongue,
        religion: form.religion,
        communityPreferences: form.communityPreferences,
      };
    }
    if (targetStep === 3) {
      return {
        highestEducation: form.highestEducation,
        educationCategory: form.educationCategory,
        college: form.college,
        occupation: form.occupation,
        companyName: form.companyName,
        annualIncome: form.annualIncome,
        workLocation: form.workLocation,
        city: form.city,
        state: form.state,
      };
    }
    if (targetStep === 4) {
      return {
        fatherOccupation: form.fatherOccupation,
        motherOccupation: form.motherOccupation,
        brothers: Number(form.brothers) || 0,
        sisters: Number(form.sisters) || 0,
        familyType: form.familyType,
        familyValues: form.familyValues,
        familyLocation: form.familyLocation,
      };
    }
    if (targetStep === 5) {
      return {
        diet: form.diet,
        smoking: form.smoking,
        drinking: form.drinking,
        hobbies: form.hobbiesText.split(',').map((s) => s.trim()).filter(Boolean),
        interests: form.interestsText.split(',').map((s) => s.trim()).filter(Boolean),
        aboutMe: form.aboutMe,
      };
    }
    return {
      minAge: Number(form.minAge),
      maxAge: Number(form.maxAge),
      heightRange: form.heightRange,
      education: form.prefEducation,
      occupation: form.prefOccupation,
      preferredLocation: form.preferredLocation,
      maritalStatus: form.prefMaritalStatus,
      expectations: form.expectations,
    };
  };

  const handleSaveStep = async (e, advance = true) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      const updated = await saveProfileStep(step, buildStepPayload(step));
      setProfile(updated);
      dispatch(setAuthProfile(updated));
      toast.success(`Step ${step} saved!`);
      if (advance) {
        if (step < 6) setStep(step + 1);
        else navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="skeleton-shimmer h-96 rounded-2xl" />
      </div>
    );
  }

  return (
    <section className="bg-cream-50 py-10 sm:py-14">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="mb-8 rounded-2xl border border-gold-300/60 bg-white p-6 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
                Profile Creation & Editor
              </span>
              <h1 className="mt-1 font-display text-3xl font-bold text-maroon-900">
                Complete Your Matrimonial Profile
              </h1>
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Completion
              </span>
              <p className="font-display text-2xl font-bold text-maroon-800">
                {profile?.completionPercentage || 20}%
              </p>
            </div>
          </div>

          <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-cream-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-maroon-800 to-gold-500 transition-all duration-500"
              style={{ width: `${profile?.completionPercentage || 20}%` }}
            />
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-6">
            {STEPS.map((s) => {
              const done = profile?.completedSteps?.includes(s.num);
              const active = step === s.num;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setStep(s.num)}
                  className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left text-xs transition ${
                    active
                      ? 'border-maroon-800 bg-maroon-50 font-semibold text-maroon-900'
                      : done
                        ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                        : 'border-cream-300 bg-cream-50 text-stone-600 hover:bg-cream-100'
                  }`}
                >
                  <span className="flex w-full items-center justify-between">
                    <span>Step {s.num}</span>
                    {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />}
                  </span>
                  <span className="mt-0.5 line-clamp-1">{s.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        <form
          onSubmit={(e) => handleSaveStep(e, true)}
          className="rounded-2xl border border-cream-300 bg-white p-6 shadow-card sm:p-8"
        >
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="font-display text-2xl font-bold text-maroon-900">
                Step 1: Basic Information & Profile Photos
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Profile Created By"
                  value={form.profileCreatedBy}
                  onChange={setField('profileCreatedBy')}
                  options={[
                    { value: 'Self', label: 'Self' },
                    { value: 'Parent', label: 'Parent' },
                    { value: 'Guardian', label: 'Guardian' },
                    { value: 'Sibling', label: 'Sibling' },
                  ]}
                />
                <Input
                  label="Full Name"
                  value={form.displayName}
                  onChange={setField('displayName')}
                  required
                />
                <Select
                  label="Gender"
                  value={form.gender}
                  onChange={setField('gender')}
                  options={[
                    { value: 'Male', label: 'Male' },
                    { value: 'Female', label: 'Female' },
                  ]}
                />
                <Input
                  label="Date of Birth"
                  type="date"
                  value={form.dateOfBirth}
                  onChange={setField('dateOfBirth')}
                />
                <Select
                  label="Height"
                  value={form.height}
                  onChange={setField('height')}
                  options={HEIGHT_OPTIONS.map((h) => ({ value: h.value, label: h.label }))}
                />
                <Select
                  label="Marital Status"
                  value={form.maritalStatus}
                  onChange={setField('maritalStatus')}
                  options={MARITAL_STATUS_OPTIONS.filter((o) => o.value !== 'All')}
                />
              </div>

              <div className="rounded-xl border border-cream-300 bg-cream-50 p-5">
                <div className="flex items-center gap-2 font-semibold text-maroon-900">
                  <Camera className="h-4 w-4 text-gold-700" />
                  Profile Photo Gallery (JPEG, PNG, WebP up to 5 MB)
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-maroon-800 bg-white px-4 py-2 text-sm font-medium text-maroon-800 hover:bg-maroon-50">
                    <Upload className="h-4 w-4" />
                    Choose Photo
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                  </label>
                  {previewUrl && (
                    <div className="flex items-center gap-3">
                      <img
                        src={previewUrl}
                        alt="Upload preview"
                        className="h-14 w-14 rounded-xl object-cover ring-2 ring-gold-400"
                      />
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={handlePhotoUpload}
                        disabled={uploading}
                      >
                        {uploading ? 'Uploading...' : 'Upload Photo'}
                      </Button>
                    </div>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
                  {(profile?.photos || []).map((url) => {
                    const isPrimary = profile?.primaryPhoto === url;
                    return (
                      <div
                        key={url}
                        className="group relative overflow-hidden rounded-xl border border-cream-300 bg-white"
                      >
                        <img src={url} alt="Profile" className="h-24 w-full object-cover" />
                        <div className="flex items-center justify-between bg-white/95 px-1.5 py-1 text-[10px]">
                          <button
                            type="button"
                            onClick={() => handleSetPrimary(url)}
                            className={`inline-flex items-center gap-0.5 font-semibold ${
                              isPrimary ? 'text-gold-700' : 'text-stone-600 hover:text-maroon-800'
                            }`}
                          >
                            <Star className={`h-3 w-3 ${isPrimary ? 'fill-current' : ''}`} />
                            {isPrimary ? 'Primary' : 'Make Main'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePhoto(url)}
                            className="text-red-600 hover:text-red-800"
                            aria-label="Delete photo"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-maroon-900">
                Step 2: Community Details
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Patel Sub-Community (Optional)"
                  value={form.subCommunity}
                  onChange={setField('subCommunity')}
                  options={SUB_COMMUNITY_OPTIONS.filter((o) => o.value !== 'All')}
                />
                <Input
                  label="Native Place (Gam / District)"
                  placeholder="e.g. Anand, Gujarat"
                  value={form.nativePlace}
                  onChange={setField('nativePlace')}
                  required
                />
                <Select
                  label="Mother Tongue"
                  value={form.motherTongue}
                  onChange={setField('motherTongue')}
                  options={MOTHER_TONGUE_OPTIONS.filter((o) => o.value !== 'All')}
                />
                <Input
                  label="Religion"
                  value={form.religion}
                  onChange={setField('religion')}
                  required
                />
              </div>
              <Input
                label="Community Preferences"
                placeholder="e.g. Open to Leuva, Kadva, and all Patel families"
                value={form.communityPreferences}
                onChange={setField('communityPreferences')}
              />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-maroon-900">
                Step 3: Education & Career
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Highest Education"
                  placeholder="e.g. B.Tech Computer Science / MBA"
                  value={form.highestEducation}
                  onChange={setField('highestEducation')}
                  required
                />
                <Select
                  label="Education Field"
                  value={form.educationCategory}
                  onChange={setField('educationCategory')}
                  options={EDUCATION_OPTIONS.filter((o) => o.value !== 'All')}
                />
                <Input
                  label="College / University"
                  placeholder="e.g. Nirma University, Ahmedabad"
                  value={form.college}
                  onChange={setField('college')}
                />
                <Input
                  label="Occupation"
                  placeholder="e.g. Senior Software Engineer"
                  value={form.occupation}
                  onChange={setField('occupation')}
                  required
                />
                <Input
                  label="Company / Business Name"
                  value={form.companyName}
                  onChange={setField('companyName')}
                />
                <Select
                  label="Annual Income"
                  value={form.annualIncome}
                  onChange={setField('annualIncome')}
                  options={INCOME_OPTIONS.filter((o) => o.value !== 'All')}
                />
                <Input
                  label="Current City"
                  placeholder="e.g. Ahmedabad"
                  value={form.city}
                  onChange={setField('city')}
                  required
                />
                <Input
                  label="State"
                  placeholder="e.g. Gujarat"
                  value={form.state}
                  onChange={setField('state')}
                  required
                />
              </div>
              <Input
                label="Work Location"
                placeholder="e.g. Bengaluru / Remote / Ahmedabad"
                value={form.workLocation}
                onChange={setField('workLocation')}
              />
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-maroon-900">
                Step 4: Family Details
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Father's Occupation"
                  placeholder="e.g. Industrialist / Govt. Officer"
                  value={form.fatherOccupation}
                  onChange={setField('fatherOccupation')}
                  required
                />
                <Input
                  label="Mother's Occupation"
                  placeholder="e.g. Homemaker / Professor"
                  value={form.motherOccupation}
                  onChange={setField('motherOccupation')}
                  required
                />
                <Input
                  label="Number of Brothers"
                  type="number"
                  min={0}
                  max={15}
                  value={form.brothers}
                  onChange={setField('brothers')}
                />
                <Input
                  label="Number of Sisters"
                  type="number"
                  min={0}
                  max={15}
                  value={form.sisters}
                  onChange={setField('sisters')}
                />
                <Select
                  label="Family Type"
                  value={form.familyType}
                  onChange={setField('familyType')}
                  options={[
                    { value: 'Nuclear', label: 'Nuclear' },
                    { value: 'Joint', label: 'Joint' },
                  ]}
                />
                <Select
                  label="Family Values"
                  value={form.familyValues}
                  onChange={setField('familyValues')}
                  options={[
                    { value: 'Traditional', label: 'Traditional' },
                    { value: 'Moderate', label: 'Moderate' },
                    { value: 'Liberal', label: 'Liberal' },
                  ]}
                />
              </div>
              <Input
                label="Family Location"
                placeholder="e.g. Surat, Gujarat"
                value={form.familyLocation}
                onChange={setField('familyLocation')}
                required
              />
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-maroon-900">
                Step 5: Lifestyle & About Me
              </h2>
              <div className="grid gap-4 sm:grid-cols-3">
                <Select
                  label="Diet"
                  value={form.diet}
                  onChange={setField('diet')}
                  options={[
                    { value: 'Vegetarian', label: 'Vegetarian' },
                    { value: 'Jain / Swaminarayan Veg', label: 'Jain / Swaminarayan Veg' },
                    { value: 'Eggetarian', label: 'Eggetarian' },
                    { value: 'Non-Vegetarian', label: 'Non-Vegetarian' },
                  ]}
                />
                <Select
                  label="Smoking Habits"
                  value={form.smoking}
                  onChange={setField('smoking')}
                  options={[
                    { value: 'Non-Smoker', label: 'Non-Smoker' },
                    { value: 'Occasional', label: 'Occasional' },
                  ]}
                />
                <Select
                  label="Drinking Habits"
                  value={form.drinking}
                  onChange={setField('drinking')}
                  options={[
                    { value: 'Non-Drinker', label: 'Non-Drinker' },
                    { value: 'Social / Occasional', label: 'Social / Occasional' },
                  ]}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Hobbies (comma separated)"
                  placeholder="Reading, Classical Music, Trekking"
                  value={form.hobbiesText}
                  onChange={setField('hobbiesText')}
                />
                <Input
                  label="Interests (comma separated)"
                  placeholder="Travel, Investing, Cooking"
                  value={form.interestsText}
                  onChange={setField('interestsText')}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-maroon-900/80">
                  About Me
                </label>
                <textarea
                  rows={4}
                  value={form.aboutMe}
                  onChange={setField('aboutMe')}
                  required
                  minLength={20}
                  placeholder="Describe your personality, upbringing, values, and life goals..."
                  className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-stone-800 focus:border-maroon-700 focus:outline-none focus:ring-2 focus:ring-maroon-700/15"
                />
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-maroon-900">
                Step 6: Partner Preferences
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Preferred Min Age"
                  type="number"
                  min={18}
                  max={70}
                  value={form.minAge}
                  onChange={setField('minAge')}
                  required
                />
                <Input
                  label="Preferred Max Age"
                  type="number"
                  min={18}
                  max={75}
                  value={form.maxAge}
                  onChange={setField('maxAge')}
                  required
                />
                <Input
                  label="Preferred Height Range"
                  value={form.heightRange}
                  onChange={setField('heightRange')}
                />
                <Input
                  label="Preferred Education"
                  value={form.prefEducation}
                  onChange={setField('prefEducation')}
                />
                <Input
                  label="Preferred Occupation"
                  value={form.prefOccupation}
                  onChange={setField('prefOccupation')}
                />
                <Input
                  label="Preferred Location"
                  value={form.preferredLocation}
                  onChange={setField('preferredLocation')}
                  required
                />
                <Select
                  label="Preferred Marital Status"
                  value={form.prefMaritalStatus}
                  onChange={setField('prefMaritalStatus')}
                  options={[
                    { value: 'Never Married', label: 'Never Married' },
                    { value: 'Any', label: 'Any' },
                    { value: 'Divorced', label: 'Divorced' },
                  ]}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-maroon-900/80">
                  Other Expectations
                </label>
                <textarea
                  rows={4}
                  value={form.expectations}
                  onChange={setField('expectations')}
                  required
                  minLength={10}
                  placeholder="Share what you value most in a life partner and family..."
                  className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-stone-800 focus:border-maroon-700 focus:outline-none focus:ring-2 focus:ring-maroon-700/15"
                />
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-cream-200 pt-5">
            <Button
              type="button"
              variant="outline"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous Step
            </Button>
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="ghost"
                onClick={() => handleSaveStep(null, false)}
                disabled={saving}
              >
                Save Progress
              </Button>
              <Button type="submit" variant="primary" disabled={saving}>
                {saving
                  ? 'Saving...'
                  : step < 6
                    ? 'Save & Next Step'
                    : 'Save & Finish Profile'}
                {step < 6 && <ChevronRight className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
