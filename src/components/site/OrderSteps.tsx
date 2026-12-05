import { reveal } from "@/lib/reveal";

const STEPS = [
  { title: "Изпращаш заявка", text: "Повод, вкус, брой парчета и снимка за вдъхновение, ако имаш." },
  { title: "Обаждаме ти се", text: "Уточняваме детайлите и цената по телефона." },
  { title: "Вземаш тортата", text: "В уговорения ден и час, от Розовата къща." },
];

/** The three real steps of a custom cake order – the only numbered list on the site. */
export function OrderSteps({ className = "" }: { className?: string }) {
  return (
    <ol className={`space-y-6 ${className}`}>
      {STEPS.map((s, i) => (
        <li key={s.title} className="grid grid-cols-[2.75rem_1fr] gap-4" {...reveal("up", 200 + i * 150)}>
          <span
            aria-hidden="true"
            className="flex size-11 items-center justify-center rounded-full border border-rose font-display text-xl text-wine"
          >
            {i + 1}
          </span>
          <div>
            <p className="font-display text-h3 text-wine">{s.title}</p>
            <p className="mt-1">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
