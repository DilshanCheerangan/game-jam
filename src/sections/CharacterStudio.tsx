import { useState } from "react";
import { Shuffle, RotateCcw, Sparkles } from "lucide-react";
import {
  type CharacterConfig,
  backItems,
  defaultCharacter,
  eyewearOptions,
  hats,
  heldGear,
  outfitColors,
  outfits,
  randomCharacter,
  skinTones,
} from "../data/character";
import { CustomSprite } from "../components/CustomSprite";

type CategoryKey = "outfit" | "hat" | "eyewear" | "back" | "gear";

const categories: {
  key: CategoryKey;
  label: string;
  items: readonly string[];
}[] = [
  { key: "outfit", label: "Dresses & Outfits", items: outfits },
  { key: "hat", label: "Hats & Headwear", items: hats },
  { key: "eyewear", label: "Face & Glasses", items: eyewearOptions },
  { key: "back", label: "Capes & Wings", items: backItems },
  { key: "gear", label: "Held Gear", items: heldGear },
];

export function CharacterStudio({
  config,
  onChange,
}: {
  config: CharacterConfig;
  onChange: (next: CharacterConfig) => void;
}) {
  const [tab, setTab] = useState<CategoryKey>("outfit");
  const activeCategory = categories.find((c) => c.key === tab) ?? categories[0];

  const update = (key: keyof CharacterConfig, value: number) => {
    onChange({ ...config, [key]: value });
  };

  const summaryParts = [
    outfitColors[config.color].name,
    outfits[config.outfit],
    config.hat > 0 ? hats[config.hat] : null,
    config.eyewear > 0 ? eyewearOptions[config.eyewear] : null,
    config.back > 0 ? backItems[config.back] : null,
    config.gear > 0 ? heldGear[config.gear] : null,
  ].filter(Boolean);

  return (
    <section id="studio" className="section studio-section">
      <div className="split-heading reveal">
        <div>
          <p className="eyebrow">
            <span>05</span> CHARACTER STUDIO
          </p>
          <h2>
            Dress your
            <br />
            <em>pixel jammer.</em>
          </h2>
        </div>
        <p>
          Mix outfits, hats, visors, wings, and gear.
          <br />
          Your custom avatar carries straight into registration.
        </p>
      </div>

      <div className="studio-board reveal">
        <div className="studio-stage">
          <div className="studio-topline">
            <span>SPRITE_FORGE.EXE</span>
            <span>24×32 PIXEL</span>
          </div>

          <div className="studio-pedestal">
            <span className="studio-aura" aria-hidden="true" />
            <span className="studio-spark spark-a" aria-hidden="true">
              ✦
            </span>
            <span className="studio-spark spark-b" aria-hidden="true">
              +
            </span>
            <CustomSprite config={config} className="studio-sprite" />
            <span className="studio-ground" aria-hidden="true" />
          </div>

          <p className="studio-summary" aria-live="polite">
            {summaryParts.join(" · ")}
          </p>

          <div className="studio-stage-actions">
            <button
              type="button"
              className="studio-util-btn"
              onClick={() => onChange(randomCharacter())}
            >
              <Shuffle size={14} /> Surprise Look
            </button>
            <button
              type="button"
              className="studio-util-btn"
              onClick={() => onChange(defaultCharacter)}
            >
              <RotateCcw size={14} /> Reset
            </button>
            <a href="#register" className="studio-use-btn">
              <Sparkles size={14} /> Use in Registration
            </a>
          </div>
        </div>

        <div className="studio-wardrobe">
          <div className="studio-swatches">
            <div>
              <span className="studio-swatch-label">SKIN TONE</span>
              <div className="swatch-row" role="group" aria-label="Skin tone">
                {skinTones.map((tone, i) => (
                  <button
                    key={tone.name}
                    type="button"
                    aria-label={tone.name}
                    aria-pressed={config.skin === i}
                    className={`swatch-btn${config.skin === i ? " active" : ""}`}
                    style={{ background: tone.hex }}
                    onClick={() => update("skin", i)}
                    title={tone.name}
                  />
                ))}
              </div>
            </div>
            <div>
              <span className="studio-swatch-label">OUTFIT COLOR</span>
              <div className="swatch-row" role="group" aria-label="Outfit color">
                {outfitColors.map((c, i) => (
                  <button
                    key={c.name}
                    type="button"
                    aria-label={c.name}
                    aria-pressed={config.color === i}
                    className={`swatch-btn${config.color === i ? " active" : ""}`}
                    style={{ background: c.main }}
                    onClick={() => update("color", i)}
                    title={c.name}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="studio-tabs" role="group" aria-label="Accessory categories">
            {categories.map((cat) => (
              <button
                key={cat.key}
                type="button"
                aria-pressed={tab === cat.key}
                className={tab === cat.key ? "active" : ""}
                onClick={() => setTab(cat.key)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="studio-options" role="group" aria-label={activeCategory.label}>
            {activeCategory.items.map((item, idx) => {
              const selected = config[activeCategory.key] === idx;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={selected}
                  className={`studio-item${selected ? " active" : ""}`}
                  onClick={() => update(activeCategory.key, idx)}
                >
                  <span className="studio-item-preview">
                    <CustomSprite
                      config={{ ...config, [activeCategory.key]: idx }}
                    />
                  </span>
                  <span className="studio-item-name">{item}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
