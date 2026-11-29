import { useState, useEffect } from "react";
import { X, ChevronRight, ChevronLeft, Check, BookOpen, Users, Upload, MessageSquare, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { subjects } from "@/lib/types";

const introSlides = [
  { title: "Share Your Knowledge", description: "Upload your notes, essays, and study guides to help fellow students and build your academic reputation.", image: "/onboarding-1.png", color: "bg-amber-50" },
  { title: "Earn Study Credits", description: "Get rewarded for your contributions and use credits to unlock premium materials from other students.", image: "/onboarding-2.png", color: "bg-blue-50" },
  { title: "Find Your Study Community", description: "Set up your classes and interests so your first feed is useful while keeping the full community one tap away.", image: "/onboarding-3.png", color: "bg-emerald-50" },
];

const goals = ["Prepare for an exam", "Improve my grades", "Find better notes", "Share what I know", "Meet study partners"];
const materialInterests = ["Notes", "Study Guide", "Practice Problems", "Summary", "Exam Prep"];
const gradeOptions = ["Middle school", "High school", "College", "Graduate school", "Other"];

export const CLASS_PREFERENCES_KEY = "studyshare_class_preferences";
export const ONBOARDING_PROFILE_KEY = "studyshare_onboarding_profile";
export const ONBOARDING_CHECKLIST_KEY = "studyshare_onboarding_checklist";
export const OPEN_ONBOARDING_EVENT = "studyshare:open-onboarding";
export const ONBOARDING_UPDATED_EVENT = "studyshare:onboarding-updated";

const readJson = <T,>(key: string, fallback: T): T => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
};

const readClassPreferences = (): string[] => {
  const saved = readJson<unknown>(CLASS_PREFERENCES_KEY, []);
  return Array.isArray(saved) ? saved.filter((value): value is string => typeof value === "string") : [];
};

type OnboardingProfile = {
  school: string;
  gradeLevel: string;
  goals: string[];
  materialInterests: string[];
  contributionPreference: string;
};

const defaultProfile: OnboardingProfile = {
  school: "",
  gradeLevel: "",
  goals: [],
  materialInterests: [],
  contributionPreference: "",
};

const OnboardingCarousel = () => {
  const totalSteps = introSlides.length + 4;
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [selectedClasses, setSelectedClasses] = useState<string[]>(readClassPreferences);
  const [profile, setProfile] = useState<OnboardingProfile>(() => readJson(ONBOARDING_PROFILE_KEY, defaultProfile));
  const [inviteCopied, setInviteCopied] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("hasSeenOnboarding")) setOpen(true);
    const handleOpen = () => {
      setSelectedClasses(readClassPreferences());
      setProfile(readJson(ONBOARDING_PROFILE_KEY, defaultProfile));
      setStep(introSlides.length);
      setOpen(true);
    };
    window.addEventListener(OPEN_ONBOARDING_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_ONBOARDING_EVENT, handleOpen);
  }, []);

  const saveAndClose = () => {
    localStorage.setItem("hasSeenOnboarding", "true");
    localStorage.setItem(CLASS_PREFERENCES_KEY, JSON.stringify(selectedClasses));
    localStorage.setItem(ONBOARDING_PROFILE_KEY, JSON.stringify(profile));
    localStorage.setItem(ONBOARDING_CHECKLIST_KEY, JSON.stringify({ classes: selectedClasses.length > 0, explored: false, contributed: false, invited: inviteCopied }));
    window.dispatchEvent(new Event("studyshare:class-preferences-updated"));
    window.dispatchEvent(new Event(ONBOARDING_UPDATED_EVENT));
    setOpen(false);
  };

  const completeOnboarding = () => {
    const firstVisit = !localStorage.getItem("hasSeenOnboarding");
    saveAndClose();
    if (firstVisit) window.location.href = "/auth";
  };

  const toggleValue = (field: "goals" | "materialInterests", value: string) => {
    setProfile((current) => ({
      ...current,
      [field]: current[field].includes(value) ? current[field].filter((item) => item !== value) : [...current[field], value],
    }));
  };

  const toggleClass = (subject: string) => {
    setSelectedClasses((current) => current.includes(subject) ? current.filter((item) => item !== subject) : [...current, subject]);
  };

  const copyInvite = async () => {
    const inviteUrl = window.location.origin + "/auth";
    try {
      if (navigator.share) await navigator.share({ title: "Join StudySwap", text: "Join me on StudySwap to share study materials.", url: inviteUrl });
      else await navigator.clipboard.writeText(inviteUrl);
      setInviteCopied(true);
    } catch {
      // Sharing can be cancelled; onboarding should remain usable.
    }
  };

  const next = () => step < totalSteps - 1 ? setStep((current) => current + 1) : completeOnboarding();
  const previous = () => step > 0 && setStep((current) => current - 1);
  if (!open) return null;

  const isClassStep = step === introSlides.length;
  const isProfileStep = step === introSlides.length + 1;
  const isInterestStep = step === introSlides.length + 2;
  const isCommunityStep = step === introSlides.length + 3;
  const intro = introSlides[Math.min(step, introSlides.length - 1)];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="relative w-full max-w-md bg-card rounded-3xl overflow-hidden shadow-2xl flex flex-col animate-in zoom-in-95 duration-300">
        <button onClick={saveAndClose} className="absolute top-4 right-4 z-10 p-2 rounded-full bg-background/80 hover:bg-background border border-border" aria-label="Close onboarding"><X className="w-4 h-4" /></button>
        {isClassStep ? (
          <div className="p-8 pt-12">
            <div className="mx-auto mb-5 w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center"><BookOpen className="w-7 h-7 text-primary" /></div>
            <h2 className="text-2xl font-bold text-center mb-2">What classes are you taking?</h2>
            <p className="text-sm text-muted-foreground text-center mb-6">Choose any subjects you want to see first. You can always explore all materials later.</p>
            <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
              {subjects.filter((subject) => subject !== "All").map((subject) => {
                const selected = selectedClasses.includes(subject);
                return <button key={subject} onClick={() => toggleClass(subject)} aria-pressed={selected} className={`rounded-xl border px-3 py-3 text-left text-sm ${selected ? "border-primary bg-primary/10 text-primary font-semibold" : "border-border hover:bg-muted"}`}><span className="flex justify-between gap-2">{subject}{selected && <Check className="w-4 h-4" />}</span></button>;
              })}
            </div>
            <p className="text-xs text-muted-foreground text-center mt-4">{selectedClasses.length ? `${selectedClasses.length} selected` : "You can skip this"}</p>
          </div>
        ) : isProfileStep ? (
          <div className="p-8 pt-12">
            <h2 className="text-2xl font-bold text-center mb-2">Tell us a little about you</h2>
            <p className="text-sm text-muted-foreground text-center mb-6">This helps StudySwap surface the right people and materials without making anything public that you do not choose to share.</p>
            <div className="space-y-4">
              <div><label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">School (optional)</label><input value={profile.school} onChange={(event) => setProfile({ ...profile, school: event.target.value })} placeholder="School or university" className="mt-1 w-full bg-card border border-border rounded-lg px-3 py-2.5 text-sm" /></div>
              <div><label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Education level</label><select value={profile.gradeLevel} onChange={(event) => setProfile({ ...profile, gradeLevel: event.target.value })} className="mt-1 w-full bg-card border border-border rounded-lg px-3 py-2.5 text-sm"><option value="">Choose one (optional)</option>{gradeOptions.map((option) => <option key={option}>{option}</option>)}</select></div>
              <div><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">What brings you here?</p><div className="flex flex-wrap gap-2">{goals.map((goal) => <button key={goal} onClick={() => toggleValue("goals", goal)} className={`px-3 py-2 rounded-full text-xs border ${profile.goals.includes(goal) ? "bg-primary text-primary-foreground border-primary" : "border-border hover:bg-muted"}`}>{goal}</button>)}</div></div>
            </div>
          </div>
        ) : isInterestStep ? (
          <div className="p-8 pt-12">
            <h2 className="text-2xl font-bold text-center mb-2">What should your feed include?</h2>
            <p className="text-sm text-muted-foreground text-center mb-6">We’ll use this to make your first visit more relevant. It will never hide the wider community permanently.</p>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Material interests</p>
            <div className="flex flex-wrap gap-2 mb-7">{materialInterests.map((interest) => <button key={interest} onClick={() => toggleValue("materialInterests", interest)} className={`px-3 py-2 rounded-full text-xs border ${profile.materialInterests.includes(interest) ? "bg-primary text-primary-foreground border-primary" : "border-border hover:bg-muted"}`}>{interest}</button>)}</div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">How do you want to participate?</p>
            <div className="grid grid-cols-2 gap-2">{["Mostly browse", "Share materials", "Ask questions", "Meet study partners"].map((option) => <button key={option} onClick={() => setProfile({ ...profile, contributionPreference: option })} className={`rounded-xl border px-3 py-3 text-sm text-left ${profile.contributionPreference === option ? "border-primary bg-primary/10 text-primary font-semibold" : "border-border hover:bg-muted"}`}>{option}</button>)}</div>
          </div>
        ) : isCommunityStep ? (
          <div className="p-8 pt-12">
            <div className="mx-auto mb-5 w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center"><Users className="w-7 h-7 text-primary" /></div>
            <h2 className="text-2xl font-bold text-center mb-2">Start with the community</h2>
            <p className="text-sm text-muted-foreground text-center mb-6">StudySwap works best when students share and respond to one another. Here are three easy first actions.</p>
            <div className="space-y-3"><div className="flex gap-3 rounded-xl border border-border p-3"><BookOpen className="w-5 h-5 text-primary shrink-0" /><div><p className="text-sm font-semibold">{selectedClasses.length > 0 ? "Classes selected" : "Choose your classes"}</p><p className="text-xs text-muted-foreground">{selectedClasses.length > 0 ? "Your first feed will prioritize these subjects." : "You can add classes later from your profile."}</p></div></div><div className="flex gap-3 rounded-xl border border-border p-3"><Upload className="w-5 h-5 text-primary shrink-0" /><div><p className="text-sm font-semibold">Share one resource</p><p className="text-xs text-muted-foreground">Your first upload earns credits and helps your class community grow.</p></div></div><div className="flex gap-3 rounded-xl border border-border p-3"><MessageSquare className="w-5 h-5 text-primary shrink-0" /><div><p className="text-sm font-semibold">Invite a classmate</p><p className="text-xs text-muted-foreground">Bring someone who can answer questions or add a different perspective.</p></div></div></div>
            <Button variant="outline" className="w-full mt-5" onClick={copyInvite}><Copy className="w-4 h-4 mr-2" />{inviteCopied ? "Invite link copied" : "Copy invite link"}</Button>
          </div>
        ) : (
          <><div className={`aspect-[4/5] flex items-center justify-center p-8 ${intro.color}`}><img src={intro.image} alt={intro.title} className="w-full h-full object-contain" /></div><div className="p-8 text-center"><h2 className="text-2xl font-bold mb-3">{intro.title}</h2><p className="text-sm text-muted-foreground leading-relaxed">{intro.description}</p></div></>
        )}
        <div className="px-8 pb-8 flex flex-col items-center text-center"><div className="flex gap-1.5 mb-6">{Array.from({ length: totalSteps }).map((_, index) => <div key={index} className={`h-1.5 rounded-full ${index === step ? "w-6 bg-primary" : "w-1.5 bg-border"}`} />)}</div><div className="flex gap-3 w-full">{step > 0 && <Button variant="outline" className="flex-1 rounded-xl py-6" onClick={previous}><ChevronLeft className="w-4 h-4 mr-2" />Back</Button>}<Button className="flex-1 rounded-xl py-6 text-base font-semibold" onClick={next}>{isCommunityStep ? "Start exploring" : "Next"}<ChevronRight className="w-4 h-4 ml-2" /></Button></div></div>
      </div>
    </div>
  );
};

export default OnboardingCarousel;
