
import {
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  BrainCircuit,
  BookOpen,
  Target
} from "lucide-react";

function parseFeedback(feedback) {
  const lines = String(feedback || "")
    .replace(/\r\n?/g, "\n")
    .split("\n");

  const sections = [];
  let current = null;
  let preamble = [];

  for (const line of lines) {
    const match = line.match(
      /^\s*(?:(?:\d+[.)]|[-*•])\s*)?\*\*(.+?)\*\*\s*:?\s*(.*)$/
    );

    if (match) {
      if (current) sections.push(current);

      if (!current && preamble.some(item => item.trim())) {
        sections.push({ title: "Overview", lines: preamble });
      }

      current = {
        title: match[1].replace(/:$/, "").trim(),
        lines: match[2] ? [match[2]] : []
      };

      preamble = [];
    } else if (current) {
      current.lines.push(line);
    } else {
      preamble.push(line);
    }
  }

  if (current) sections.push(current);

  if (!sections.length && preamble.some(item => item.trim())) {
    sections.push({ title: "AI Feedback", lines: preamble });
  }

  return sections.filter(
    section => !/^score(\s+out\s+of\s+10)?$/i.test(section.title)
  );
}

function getStyle(title) {
  const value = title.toLowerCase();

  if (value.includes("strength")) {
    return {
      icon: CheckCircle2,
      color: "text-[#167C78]",
      background: "bg-[#E8F3F0]",
      border: "border-[#CDE3DE]"
    };
  }

  if (value.includes("weakness") || value.includes("missing")) {
    return {
      icon: AlertCircle,
      color: "text-amber-700",
      background: "bg-amber-50",
      border: "border-amber-200"
    };
  }

  if (value.includes("suggestion") || value.includes("improv")) {
    return {
      icon: Lightbulb,
      color: "text-[#167C78]",
      background: "bg-[#EAF4F3]",
      border: "border-[#D1E5E2]"
    };
  }

  if (value.includes("accuracy")) {
    return {
      icon: Target,
      color: "text-[#267D87]",
      background: "bg-[#EAF3F5]",
      border: "border-[#D3E4E6]"
    };
  }

  if (value.includes("concept") || value.includes("answer")) {
    return {
      icon: BookOpen,
      color: "text-[#426B70]",
      background: "bg-[#EDF3F2]",
      border: "border-[#D9E5E3]"
    };
  }

  return {
    icon: BrainCircuit,
    color: "text-[#167C78]",
    background: "bg-[#E8F1F0]",
    border: "border-[#D5E3E1]"
  };
}

function cleanText(text) {
  return text.replace(/\*\*/g, "").replace(/`/g, "").trim();
}

function formatEntries(lines) {
  const entries = [];
  let paragraph = [];

  function flush() {
    if (paragraph.length) {
      entries.push({
        type: "paragraph",
        text: paragraph.join(" ")
      });
      paragraph = [];
    }
  }

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      flush();
      continue;
    }

    const bullet = trimmed.match(/^(?:[-–—•*]|\d+[.)])\s+(.+)$/);

    if (bullet) {
      flush();
      entries.push({
        type: "bullet",
        text: bullet[1]
      });
    } else {
      paragraph.push(trimmed);
    }
  }

  flush();
  return entries;
}

export default function FeedbackDisplay({ feedback }) {
  if (!feedback) {
    return (
      <div className="rounded-xl border border-[#D5E1E0] bg-white p-4">
        <p className="text-sm text-[#667C7B]">
          AI feedback is not available yet.
        </p>
      </div>
    );
  }

  const sections = parseFeedback(feedback);

  if (!sections.length) {
    return (
      <p className="whitespace-pre-wrap text-sm leading-7 text-[#405756]">
        {cleanText(String(feedback))}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {sections.map((section, index) => {
        const style = getStyle(section.title);
        const Icon = style.icon;
        const entries = formatEntries(section.lines);

        return (
          <article
            key={`${section.title}-${index}`}
            className={`rounded-2xl border ${style.border} ${style.background} p-5 transition-shadow hover:shadow-sm`}
          >
            <h4
              className={`flex items-center gap-2 text-sm font-bold ${style.color}`}
            >
              <Icon size={19} />
              {section.title}
            </h4>

            <div className="mt-3 space-y-3">
              {entries.map((entry, entryIndex) =>
                entry.type === "bullet" ? (
                  <div
                    key={entryIndex}
                    className="flex items-start gap-3 text-sm leading-7 text-[#405756]"
                  >
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#167C78]" />
                    <p>{cleanText(entry.text)}</p>
                  </div>
                ) : (
                  <p
                    key={entryIndex}
                    className="text-sm leading-7 text-[#405756]"
                  >
                    {cleanText(entry.text)}
                  </p>
                )
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
