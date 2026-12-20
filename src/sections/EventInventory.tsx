import { event } from "../data/event";
import { PixelIcon } from "../components/PixelIcon";
export function EventInventory() {
  const items = [
    ["DATE", event.date],
    ["PLAY TIME", event.time],
    ["LOCATION", event.venue],
    ["PLAYER LEVEL", `Ages ${event.ages}`],
    ["PARTY SIZE", `${event.teams} participants`],
    ["ENTRY COST", "Free"],
    ["CAPACITY", `${event.capacity} teenagers`],
  ];
  return (
    <section id="inventory" className="section inventory-section">
      <div className="split-heading reveal">
        <div>
          <p className="eyebrow">
            <span>03</span> JAM SPECS
          </p>
          <h2>
            The essentials.
            <br />
            <em>No fluff.</em>
          </h2>
        </div>
        <p>
          Everything you need to know
          <br />
          before jam day.
        </p>
      </div>
      <div className="inventory-grid reveal">
        {items.map(([label, value], i) => (
          <div className="inventory-slot" key={label}>
            <span className="inventory-icon">
              <PixelIcon kind={i} />
            </span>
            <span className="inventory-label">{label}</span>
            <strong>{value}</strong>
            <span className="slot-number">0{i + 1}</span>
          </div>
        ))}
      </div>
      <p className="inventory-footnote">
        ✦ Bring a laptop if you have one—no prior game-dev experience required.
      </p>
    </section>
  );
}
