import { useState, useEffect } from "react";
import { X, ChevronRight, ChevronLeft, Check, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { subjects } from "@/lib/types";

const slides = [
  {
    title: "Share Your Knowledge",
    description: "Upload your notes, essays, and study guides to help fellow students and build your academic reputation.",
    image: "/onboarding-1.png",
    color: "bg-amber-50",
  },
  {
    title: "Earn Study Credits",
    description: "Get rewarded for your contributions! Use credits to unlock premium materials from top students.",
    image: "/onboarding-2.png",
    color: "bg-blue-50",
  },
  {
    title: "Find Your Study Community",
    description: "Choose the classes you are taking and start with materials that are most useful to you. You can always explore everything later.",
    image: "/onboarding-3.png",
    color: "bg-emerald-50",
  },
];

export const CLASS_PREFERENCES_KEY = "studyshare_class_preferences";
export const OPEN_ONBOARDING_EVENT = "studyshare:open-onboarding";

const readClassPreferences = (): string[] => {
  try {
    const saved = localStorage.getItem(CLASS_PREFERENCES_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === "string") : [];
  } catch {
    return [];
  }
};

const OnboardingCarousel = () => {
  const [open, setOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedClasses, setSelectedClasses] = useState<string[]>(readClassPreferences);

  useEffect(() => {
    if (!localStorage.getItem("hasSeenOnboarding")) setOpen(true);

    const handleOpen = () => {
      setSelectedClasses(readClassPreferences());
      setCurrentSlide(slides.length);
      setOpen(true);
    };
    window.addEventListener(OPEN_ONBOARDING_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_ONBOARDING_EVENT, handleOpen);
  }, []);

  const saveAndClose = () => {
    localStorage.setItem("hasSeenOnboarding", "true");
    localStorage.setItem(CLASS_PREFERENCES_KEY, JSON.stringify(selectedClasses));
    window.dispatchEvent(new Event("studyshare:class-preferences-updated"));
    setOpen(false);
  };

  const handleClassComplete = () => {
    const firstVisit = !localStorage.getItem("hasSeenOnboarding");
    saveAndClose();
    if (firstVisit) window.location.href = "/auth";
  };

  const toggleClass = (subject: string) => {
    setSelectedClasses((current) =>
      current.includes(subject) ? current.filter((item) => item !== subject) : [...current, subject],
    );
  };

  const nextSlide = () => {
    if (currentSlide < slides.length) setCurrentSlide((prev) => prev + 1);
    else saveAndClose();
  };

  const prevSlide = () => {
    if (currentSlide > 0) setCurrentSlide((prev) => prev - 1);
  };

  if (!open) return null;
  const isClassSlide = currentSlide === slides.length;
  const slide = slides[Math.min(currentSlide, slides.length - 1)];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="relative w-full max-w-md bg-card rounded-3xl overflow-hidden shadow-2xl flex flex-col animate-in zoom-in-95 duration-300">
        <button onClick={saveAndClose} className="absolute top-4 right-4 z-10 p-2 rounded-full bg-background/80 hover:bg-background transition-colors border border-border" aria-label="Close onboarding">
          <X className="w-4 h-4 text-foreground" />
        </button>

        {isClassSlide ? (
          <div className="p-8 pt-12">
            <div className="mx-auto mb-5 w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
              <BookOpen className="w-7 h-7 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-foreground text-center mb-2">What classes are you taking?</h2>
            <p className="text-sm text-muted-foreground text-center leading-relaxed mb-6">
              Pick one or more subjects. Your feed will start with materials from these classes, and you can change this anytime.
            </p>
            <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
              {subjects.filter((subject) => subject !== "All").map((subject) => {
                const selected = selectedClasses.includes(subject);
                return (
                  <button
                    key={subject}
                    onClick={() => toggleClass(subject)}
                    className={`rounded-xl border px-3 py-3 text-left text-sm transition-colors ${selected ? "border-primary bg-primary/10 text-primary font-semibold" : "border-border bg-card text-foreground hover:bg-muted"}`}
                    aria-pressed={selected}
                  >
                    <span className="flex items-center justify-between gap-2">
                      {subject}
                      {selected && <Check className="w-4 h-4 shrink-0" />}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground text-center mt-4">
              {selectedClasses.length ? `${selectedClasses.length} selected` : "You can skip this and explore all materials"}
            </p>
          </div>
        ) : (
          <>
            <div className={`aspect-[4/5] flex items-center justify-center p-8 transition-colors duration-500 ${slide.color}`}>
              <img src={slide.image} alt={slide.title} className="w-full h-full object-contain animate-in slide-in-from-bottom-8 duration-500" />
            </div>
            <div className="p-8 flex flex-col items-center text-center">
              <h2 className="text-2xl font-bold text-foreground mb-3 tracking-tight">{slide.title}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed mb-8">{slide.description}</p>
            </div>
          </>
        )}

        <div className="px-8 pb-8 flex flex-col items-center text-center">
          <div className="flex gap-1.5 mb-6">
            {[...slides, { title: "Classes" }].map((_, index) => (
              <div key={index} className={`h-1.5 rounded-full transition-all duration-300 ${index === currentSlide ? "w-6 bg-primary" : "w-1.5 bg-border"}`} />
            ))}
          </div>
          <div className="flex gap-3 w-full">
            {currentSlide > 0 && (
              <Button variant="outline" className="flex-1 rounded-xl py-6" onClick={prevSlide}>
                <ChevronLeft className="w-4 h-4 mr-2" /> Back
              </Button>
            )}
            <Button className="flex-1 rounded-xl py-6 text-base font-semibold" onClick={isClassSlide ? handleClassComplete : nextSlide}>
              {isClassSlide ? "Start exploring" : "Next"}
              {isClassSlide ? <Check className="w-4 h-4 ml-2" /> : <ChevronRight className="w-4 h-4 ml-2" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingCarousel;
