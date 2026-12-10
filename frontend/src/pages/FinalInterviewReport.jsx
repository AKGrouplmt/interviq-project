
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getFinalInterviewReport } from "../services/api";


const formatReportValue = (value) => {
  if (value === null || value === undefined) {
    return "";
  }

  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => formatReportValue(item))
      .filter(Boolean)
      .join("\n");
  }

  if (typeof value === "object") {
    return Object.entries(value)
      .map(([key, val]) => {
        return `${key.replace(/_/g, " ")}: ${formatReportValue(val)}`;
      })
      .join("\n");
  }

  return String(value);
};


export default function FinalInterviewReport() {
  const { interviewId } = useParams();
  const navigate = useNavigate();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadReport = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getFinalInterviewReport(interviewId);

        if (active) {
          setReport(result);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load your report.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadReport();

    return () => {
      active = false;
    };
  }, [interviewId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F0F5F4] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[#D5E1E0] border-t-[#167C78] rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#667C7B]">Preparing your final interview report...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F0F5F4] flex items-center justify-center p-5">
        <div className="bg-white rounded-2xl border border-[#D5E1E0] p-8 max-w-lg w-full text-center">
          <h2 className="text-xl font-semibold text-[#203536] mb-3">
            Report could not be loaded
          </h2>
          <p className="text-[#667C7B] mb-6">{error}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={() => window.location.reload()}
              className="bg-[#167C78] text-white px-5 py-2.5 rounded-lg"
            >
              Try again
            </button>
            <button
              onClick={() => navigate("/history")}
              className="border border-[#D5E1E0] text-[#203536] px-5 py-2.5 rounded-lg"
            >
              Back to history
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!report) return null;

  const score =
    report.overall_score === null || report.overall_score === undefined
        ? NaN
        : Number(report.overall_score);
  const hasScore = Number.isFinite(score);

  const Section = ({ title, children }) => (
    <section className="bg-white border border-[#D5E1E0] rounded-2xl p-5 md:p-6">
      <h2 className="text-lg font-semibold text-[#203536] mb-4">{title}</h2>
      {children}
    </section>
  );

  const TextList = ({ items, emptyText }) => (
    Array.isArray(items) && items.length > 0 ? (
      <ul className="space-y-3">
        {items.map((item, index) => (
          <li key={index} className="flex gap-3 text-[#526968] leading-relaxed">
            <span className="text-[#167C78] font-bold">•</span>
            <span className="whitespace-pre-wrap">
                {formatReportValue(item)}
            </span>
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-[#667C7B]">{emptyText}</p>
    )
  );

  return (
    <div className="min-h-screen bg-[#F0F5F4] px-4 py-8 md:px-8">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-7 print:hidden">
          <div>
            <p className="text-sm text-[#167C78] font-semibold mb-1">
              INTERVIQ / INTERVIEW RESULTS
            </p>
            <h1 className="text-2xl md:text-3xl font-bold text-[#203536]">
              Final Interview Report
            </h1>
            <p className="text-[#667C7B] mt-2">
              Your performance analysis and improvement plan
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => navigate("/history")}
              className="px-4 py-2.5 rounded-lg border border-[#D5E1E0] bg-white text-[#203536]"
            >
              Back to history
            </button>
            <button
              onClick={() => window.print()}
              className="px-4 py-2.5 rounded-lg bg-[#167C78] text-white"
            >
              Print / Save PDF
            </button>
          </div>
        </div>

        {/* Interview overview */}
        <div className="bg-white border border-[#D5E1E0] rounded-2xl p-5 md:p-7 mb-5">
          <div className="flex flex-col md:flex-row justify-between gap-6">
            <div>
              <span className="inline-block bg-[#E3ECEB] text-[#167C78] text-sm font-semibold px-3 py-1 rounded-full mb-3">
                Interview completed
              </span>

              <h2 className="text-2xl font-bold text-[#203536]">
                {report.role || "Interview"}
              </h2>

              <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 text-sm text-[#667C7B]">
                <span>{report.experience || "Experience not specified"}</span>
                <span>{report.difficulty || "Difficulty not specified"} difficulty</span>
                <span>{report.interview_type || "Interview"}</span>
              </div>
            </div>

            <div className="bg-[#E3ECEB] rounded-2xl p-5 min-w-36 text-center">
              <p className="text-sm text-[#667C7B] mb-1">Overall score</p>
              <p className="text-4xl font-bold text-[#167C78]">
                {hasScore ? score : "—"}
                <span className="text-xl">/10</span>
              </p>
              <p className="text-xs text-[#667C7B] mt-2">
                {report.answered_questions ?? 0} of {report.total_questions ?? 0} questions answered
              </p>
            </div>
          </div>
        </div>

        {/* Overall summary */}
        <div className="space-y-5">
          <Section title="Overall Performance Summary">
            <p className="text-[#526968] leading-7">
              {formatReportValue(report.overall_summary) || "No overall summary is available."}
            </p>
          </Section>

          <Section title="Technical Analysis">
            <p className="text-[#526968] leading-7">
              {formatReportValue(report.technical_analysis) || "No technical analysis is available."}
            </p>
          </Section>

          <Section title="Communication Analysis">
            <p className="text-[#526968] leading-7">
              {formatReportValue(report.communication_analysis) || "No communication analysis is available."}
            </p>
            <p className="text-xs text-[#667C7B] mt-4 border-t border-[#D5E1E0] pt-3">
              Note: Communication analysis is based on written answers. Speaking
              skills, pronunciation and voice cannot be assessed from text answers.
            </p>
          </Section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Section title="Your Strengths">
              <TextList
                items={report.strengths}
                emptyText="No strengths were listed in this report."
              />
            </Section>

            <Section title="Areas to Improve">
              <TextList
                items={report.weaknesses}
                emptyText="No significant weaknesses were identified."
              />
            </Section>
          </div>

          <Section title="Personalized Recommendations">
            <TextList
              items={report.recommendations}
              emptyText="No recommendations are available."
            />
          </Section>

          {/* Question-wise analysis */}
          <Section title="Question-wise Analysis">
            {Array.isArray(report.question_analysis) &&
            report.question_analysis.length > 0 ? (
              <div className="space-y-5">
                {report.question_analysis.map((item, index) => (
                  <div
                    key={index}
                    className="border border-[#D5E1E0] rounded-xl p-4 md:p-5"
                  >
                    <div className="flex justify-between items-center gap-3 mb-3">
                      <h3 className="font-semibold text-[#167C78]">
                        Question {item.question_number || index + 1}
                      </h3>

                      <span className="bg-[#E3ECEB] text-[#167C78] px-3 py-1 rounded-full text-sm font-semibold">
                        {item.score ?? "N/A"}
                        {item.score !== null && item.score !== undefined ? "/10" : ""}
                      </span>
                    </div>

                    <p className="text-[#203536] leading-7 mb-4">
                      {formatReportValue(item.question) || "Question not available."}
                    </p>

                    <div className="mb-4">
                      <p className="text-sm font-semibold text-[#667C7B] mb-2">
                        Your Answer
                      </p>
                      <p className="text-[#526968] whitespace-pre-wrap leading-6">
                        {formatReportValue(item.answer) || "No answer recorded."}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-[#667C7B] mb-2">
                        AI Feedback
                      </p>
                      <div className="bg-[#F0F5F4] rounded-lg p-4 text-[#526968] whitespace-pre-wrap leading-7">
                        {formatReportValue(item.evaluation) || "No evaluation available."}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[#667C7B]">
                Question-wise analysis is not available.
              </p>
            )}
          </Section>
        </div>

        <div className="text-center text-sm text-[#667C7B] mt-8 print:mt-5">
          Generated by INTERVIQ AI Interview Platform
        </div>
      </div>

      <style>{`
        @media print {
          body {
            background: white !important;
          }
          .print\\:hidden {
            display: none !important;
          }
          section, .bg-white {
            break-inside: avoid;
          }
        }
      `}</style>
    </div>
  );
}
