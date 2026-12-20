import { useEffect, useRef, useState } from "react";
import { Check, ShieldCheck, Sparkles, RotateCcw } from "lucide-react";
import { Sprite } from "../components/Sprite";
import { CustomSprite } from "../components/CustomSprite";
import { defaultCharacter, type CharacterConfig } from "../data/character";
const characters = [
  {
    name: "The Coder",
    role: "MAKE IT WORK",
    description:
      "Gameplay, movement, collisions, and making the mechanics tick.",
  },
  {
    name: "The Artist",
    role: "MAKE IT BEAUTIFUL",
    description:
      "Sprites, palettes, UI, and giving the world its look.",
  },
  {
    name: "The Designer",
    role: "MAKE IT FEEL RIGHT",
    description:
      "Levels, pacing, game feel, and playtesting what’s fun.",
  },
  {
    name: "The Explorer",
    role: "TRY A LITTLE OF EVERYTHING",
    description:
      "Jump between code, art, sound, and whatever the team needs.",
  },
];
type Profile = {
  name: string;
  age: string;
  experience: string;
  email: string;
  mode: "solo" | "team";
  teamName: string;
  teamSize: string;
};
const empty: Profile = {
  name: "",
  age: "",
  experience: "",
  email: "",
  mode: "solo",
  teamName: "",
  teamSize: "2",
};
const steps = ["Character", "Player profile", "Your squad", "Review"];
export function Registration({
  customSprite = defaultCharacter,
}: {
  customSprite?: CharacterConfig;
}) {
  const [step, setStep] = useState(0);
  const [character, setCharacter] = useState<number | null>(null);
  const [profile, setProfile] = useState<Profile>({ ...empty });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [complete, setComplete] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const previousStage = useRef({ step, complete });
  useEffect(() => {
    if (
      previousStage.current.step !== step ||
      previousStage.current.complete !== complete
    )
      heading.current?.focus();
    previousStage.current = { step, complete };
  }, [step, complete]);
  const update = (key: keyof Profile, value: string) => {
    setProfile((p) => ({ ...p, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };
  const validate = () => {
    const next: Record<string, string> = {};
    if (step === 1) {
      if (!profile.name.trim()) next.name = "Enter a fictional full name.";
      if (
        !/^\d+$/.test(profile.age) ||
        Number(profile.age) < 13 ||
        Number(profile.age) > 19
      )
        next.age = "Players must be aged 13–19.";
      if (!profile.experience) next.experience = "Choose an experience level.";
      if (profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email))
        next.email = "Enter a valid email or leave this field blank.";
    }
    if (step === 2 && profile.mode === "team") {
      if (!profile.teamName.trim()) next.teamName = "Give your team a name.";
      if (!["2", "3"].includes(profile.teamSize))
        next.teamSize = "Choose a team of 2 or 3.";
    }
    setErrors(next);
    if (Object.keys(next).length) {
      requestAnimationFrame(() =>
        document.getElementById(`field-${Object.keys(next)[0]}`)?.focus(),
      );
      return false;
    }
    return true;
  };
  const error = (key: string) =>
    errors[key] ? (
      <span id={`error-${key}`} className="field-error" role="alert">
        {errors[key]}
      </span>
    ) : null;
  const reset = () => {
    setProfile({ ...empty });
    setCharacter(null);
    setErrors({});
    setStep(0);
    setComplete(false);
  };
  return (
    <section id="register" className="section registration-section">
      <div className="registration-intro reveal">
        <p className="eyebrow">
          <span>06</span> CHARACTER CREATION
        </p>
        <h2>
          Build your
          <br />
          <em>jammer profile.</em>
        </h2>
        <p>
          No pro portfolio needed.
          <br />
          Pick a role and test the demo flow.
        </p>
        <div className="demo-notice">
          <ShieldCheck size={21} />
          <span>
            <strong>DEMO REGISTRATION</strong>Try it with fictional information.
            Nothing is sent or saved.
          </span>
        </div>
        <div className="registration-art" aria-hidden="true">
          <span className="orbit orbit-one" />
          <span className="orbit orbit-two" />
          <CustomSprite config={customSprite} />
          <span className="character-shadow" />
          <span className="floating-star star-one">✦</span>
          <span className="floating-star star-two">+</span>
        </div>
        <p className="sample-registration">
          Sample event instruction:
          <br />
          <strong>“Register through the link in bio”</strong>
          <br />
          No live registration link is part of this exercise.
        </p>
      </div>
      <div className="wizard reveal">
        {complete ? (
          <div className="completion">
            <div className="confetti" aria-hidden="true">
              {Array.from({ length: 18 }, (_, i) => (
                <i key={i} style={{ "--i": i } as React.CSSProperties} />
              ))}
            </div>
            <span className="achievement">
              <Sparkles size={42} />
            </span>
            <p className="eyebrow">ACHIEVEMENT UNLOCKED</p>
            <h3 ref={heading} tabIndex={-1}>
              QUEST ACCEPTED
            </h3>
            <span className="complete-badge">DEMO COMPLETE</span>
            <p>
              Demo profile built. On jam day,
              <br />
              you’ll team up and start prototyping.
            </p>
            <div className="completion-summary">
              <CustomSprite config={customSprite} />
              <div>
                <strong>{profile.name}</strong>
                <span>
                  {character === null
                    ? "Curious creator"
                    : characters[character].name}{" "}
                  ·{" "}
                  {profile.mode === "team"
                    ? profile.teamName
                    : "Solo adventurer"}
                </span>
              </div>
            </div>
            <p className="privacy-copy">
              No real registration has been submitted. Your demo information
              exists only in this page and disappears when you reset or reload.
            </p>
            <button className="button secondary" onClick={reset}>
              <RotateCcw size={16} /> START AGAIN
            </button>
          </div>
        ) : (
          <>
            <div className="wizard-topline">
              <span>NEW ADVENTURE</span>
              <span>PLAYER_001</span>
            </div>
            <ol className="wizard-progress" aria-label="Registration progress">
              {steps.map((label, i) => (
                <li
                  key={label}
                  className={
                    i === step ? "current" : i < step ? "finished" : ""
                  }
                  aria-current={i === step ? "step" : undefined}
                >
                  <span>{i < step ? <Check size={13} /> : i + 1}</span>
                  <small>{label}</small>
                </li>
              ))}
            </ol>
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                if (validate()) {
                  if (step === 3) setComplete(true);
                  else setStep(step + 1);
                }
              }}
            >
              <div className="wizard-stage" key={step}>
                <p className="eyebrow">STEP 0{step + 1} / 04</p>
                <h3 ref={heading} tabIndex={-1}>
                  {
                    [
                      "Choose your character.",
                      "Tell us about your player.",
                      "Assemble your squad.",
                      "Ready for your adventure?",
                    ][step]
                  }
                </h3>
                {step === 0 && (
                  <>
                    <p className="wizard-help">
                      Pick a creative side of you. Or keep exploring — this is
                      optional.
                    </p>
                    <fieldset className="character-grid">
                      <legend className="sr-only">
                        Optional creative preference
                      </legend>
                      {characters.map((c, i) => (
                        <label
                          key={c.name}
                          className={`character-option ${character === i ? "selected" : ""}`}
                        >
                          <input
                            type="radio"
                            name="character"
                            value={c.name}
                            checked={character === i}
                            onChange={() => setCharacter(i)}
                          />
                          <span className="selection-check">
                            {character === i ? <Check size={12} /> : null}
                          </span>
                          <Sprite variant={i} />
                          <strong>{c.name}</strong>
                          <small>{c.role}</small>
                        </label>
                      ))}
                    </fieldset>
                    <p className="character-description" aria-live="polite">
                      {character === null
                        ? "Your character is a creative preference, not an eligibility requirement."
                        : characters[character].description}
                    </p>
                  </>
                )}
                {step === 1 && (
                  <div className="profile-fields">
                    <label className="field full">
                      Full name{" "}
                      <span className="field-hint">Use a fictional name</span>
                      <input
                        id="field-name"
                        value={profile.name}
                        autoComplete="off"
                        maxLength={80}
                        aria-required="true"
                        aria-invalid={!!errors.name}
                        aria-describedby={
                          errors.name ? "error-name" : undefined
                        }
                        onChange={(e) => update("name", e.target.value)}
                        placeholder="e.g. Alex Pixel"
                      />
                      {error("name")}
                    </label>
                    <label className="field">
                      Age{" "}
                      <input
                        id="field-age"
                        type="number"
                        min="13"
                        max="19"
                        value={profile.age}
                        aria-required="true"
                        aria-invalid={!!errors.age}
                        aria-describedby={errors.age ? "error-age" : undefined}
                        onChange={(e) => update("age", e.target.value)}
                        placeholder="13–19"
                      />
                      {error("age")}
                    </label>
                    <label className="field">
                      Experience level
                      <select
                        id="field-experience"
                        value={profile.experience}
                        aria-required="true"
                        aria-invalid={!!errors.experience}
                        aria-describedby={
                          errors.experience ? "error-experience" : undefined
                        }
                        onChange={(e) => update("experience", e.target.value)}
                      >
                        <option value="">Select your level</option>
                        <option>First adventure</option>
                        <option>Tried a little</option>
                        <option>Built a game before</option>
                      </select>
                      {error("experience")}
                    </label>
                    <label className="field full">
                      Email{" "}
                      <span className="field-hint">
                        Optional · fictional is encouraged
                      </span>
                      <input
                        id="field-email"
                        type="email"
                        autoComplete="off"
                        maxLength={120}
                        value={profile.email}
                        aria-invalid={!!errors.email}
                        aria-describedby={
                          errors.email ? "error-email" : undefined
                        }
                        onChange={(e) => update("email", e.target.value)}
                        placeholder="player@example.com"
                      />
                      {error("email")}
                    </label>
                  </div>
                )}
                {step === 2 && (
                  <>
                    <p className="wizard-help">
                      The best worlds are built together. Teams have 2–3
                      players.
                    </p>
                    <fieldset className="squad-options">
                      <legend className="sr-only">How are you joining?</legend>
                      <label
                        className={profile.mode === "solo" ? "selected" : ""}
                      >
                        <input
                          type="radio"
                          name="mode"
                          checked={profile.mode === "solo"}
                          onChange={() => update("mode", "solo")}
                        />
                        <span>
                          <strong>Joining solo</strong>
                          <small>Find a party at team formation.</small>
                        </span>
                      </label>
                      <label
                        className={profile.mode === "team" ? "selected" : ""}
                      >
                        <input
                          type="radio"
                          name="mode"
                          checked={profile.mode === "team"}
                          onChange={() => update("mode", "team")}
                        />
                        <span>
                          <strong>Joining with a team</strong>
                          <small>Bring your creative companions.</small>
                        </span>
                      </label>
                    </fieldset>
                    {profile.mode === "team" && (
                      <div className="profile-fields team-fields">
                        <label className="field full">
                          Team name
                          <input
                            id="field-teamName"
                            value={profile.teamName}
                            maxLength={60}
                            aria-required="true"
                            aria-invalid={!!errors.teamName}
                            aria-describedby={
                              errors.teamName ? "error-teamName" : undefined
                            }
                            onChange={(e) => update("teamName", e.target.value)}
                            placeholder="e.g. The Pixel Pals"
                          />
                          {error("teamName")}
                        </label>
                        <label className="field full">
                          Team size
                          <select
                            id="field-teamSize"
                            value={profile.teamSize}
                            onChange={(e) => update("teamSize", e.target.value)}
                          >
                            <option value="2">2 participants</option>
                            <option value="3">3 participants</option>
                          </select>
                        </label>
                      </div>
                    )}
                  </>
                )}
                {step === 3 && (
                  <>
                    <p className="wizard-help">
                      Take one last look. You can go back to change any detail.
                    </p>
                    <dl className="review-list">
                      {[
                        [
                          "Character",
                          character === null
                            ? "Still exploring"
                            : characters[character].name,
                        ],
                        ["Player", profile.name],
                        ["Age", profile.age],
                        ["Experience", profile.experience],
                        ["Email", profile.email || "Not provided"],
                        [
                          "Squad",
                          profile.mode === "team"
                            ? `${profile.teamName} · ${profile.teamSize} participants`
                            : "Joining solo",
                        ],
                      ].map(([key, value]) => (
                        <div key={key}>
                          <dt>{key}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="review-notice">
                      <ShieldCheck size={18} /> Completing this demo does not
                      register you for an event.
                    </p>
                  </>
                )}
              </div>
              <div className="wizard-actions">
                <button
                  className="back-button"
                  type="button"
                  disabled={step === 0}
                  onClick={() => {
                    setErrors({});
                    setStep(step - 1);
                  }}
                >
                  Back
                </button>
                <button className="button primary" type="submit">
                  {step === 3 ? "COMPLETE DEMO" : "CONTINUE"}{" "}
                  <Sparkles size={15} />
                </button>
              </div>
            </form>
            <div className="wizard-footer">
              <ShieldCheck size={14} /> FRONTEND DEMO · NO DATA TRANSMITTED
            </div>
          </>
        )}
      </div>
    </section>
  );
}
