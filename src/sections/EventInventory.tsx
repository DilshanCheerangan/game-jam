import { event } from "../data/event";
import { PixelIcon } from "../components/PixelIcon";
export function EventInventory() {
  const items = [
    ["DATE", event.date],
    ["PLAY TIME", event.time],
    ["LOCATION", event.venue],
    ["PLAYER LEVEL", `Ages ${event.ages}`],
    ["PARTY SIZE", `${event.teams} participants`],
    ["ENTRY COST", "Absolutely free"],
    ["CAPACITY", `${event.capacity} teenagers`],
  ];
  return (
    <section id="inventory" className="section inventory-section">
      <div className="split-heading reveal">
        <div>
          <p className="eyebrow">
            <span>03</span> YOUR INVENTORY
          </p>
          <h2>
            The essentials.
            <br />
            <em>All packed.</em>
          </h2>
        </div>
        <p>
          Everything you need to know
          <br />
          before you press start.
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
        ✦ Bring your curiosity. Leave “I can’t do this” at the door.
      </p>
    </section>
  );
}
