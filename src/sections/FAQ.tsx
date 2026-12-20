import { Plus } from "lucide-react";
import { faqs } from "../data/event";
export function FAQ() {
  return (
    <section id="faq" className="section faq-section">
      <div className="faq-intro reveal">
        <p className="eyebrow">
          <span>06</span> THE GUILD
        </p>
        <h2>
          A little
          <br />
          <em>quest guidance.</em>
        </h2>
        <p>
          New adventures come with questions.
          <br />
          Here are a few answers.
        </p>
        <span className="faq-decoration" aria-hidden="true">
          ?
        </span>
      </div>
      <div className="faq-list reveal">
        {faqs.map(([question, answer], i) => (
          <details key={question}>
            <summary>
              <span className="faq-number">0{i + 1}</span>
              <span>{question}</span>
              <Plus size={19} />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
