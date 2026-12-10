
import { useState } from "react";
import AppLayout from "../components/AppLayout";
import { invalidateProfileCompletionCache } from "../components/ProtectedRoute";
import {
  uploadResume,
  extractResumeProfile,
  updateMyProfile,
} from "../services/api";
import {
  Upload,
  FileText,
  Sparkles,
  Save,
  Plus,
  Trash2,
  User,
  GraduationCap,
  BriefcaseBusiness,
  Code,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";

const emptyProfile = {
  phone: "",
  location: "",
  headline: "",
  summary: "",
  skills: [],
  education: [],
  experience: [],
  linkedin_url: "",
  github_url: "",
  portfolio_url: "",
};

const inputClass =
  "w-full rounded-xl border border-[#D5E1E0] bg-white px-4 py-3 text-sm text-[#203536] outline-none transition placeholder:text-[#9AABAA] focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10";

const labelClass =
  "mb-2 block text-sm font-semibold text-[#203536]";

export default function ProfileSetup() {
  const [profile, setProfile] = useState(emptyProfile);
  const [candidate, setCandidate] = useState({
    name: "",
    email: "",
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  function updateField(field, value) {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
    setSaved(false);
  }

  function updateEducation(index, field, value) {
    setProfile((previous) => ({
      ...previous,
      education: previous.education.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
    setSaved(false);
  }

  function updateExperience(index, field, value) {
    setProfile((previous) => ({
      ...previous,
      experience: previous.experience.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
    setSaved(false);
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];

    setError("");
    setMessage("");
    setSaved(false);

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please select a PDF resume.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Resume must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  }

  async function handleResumeUpload() {
    if (!selectedFile) {
      setError("Please select your resume PDF first.");
      return;
    }

    setError("");
    setMessage("");
    setSaved(false);

    try {
      setUploading(true);

      const uploadResult = await uploadResume(selectedFile);

      if (!uploadResult.extracted_text) {
        throw new Error("No readable text was found in the PDF.");
      }

      setUploading(false);
      setExtracting(true);

      const extractionResult = await extractResumeProfile(
        uploadResult.extracted_text
      );

      if (!extractionResult.success || !extractionResult.profile) {
        throw new Error("AI could not extract your profile details.");
      }

      setCandidate(extractionResult.candidate || {
        name: "",
        email: "",
      });

      setProfile({
        ...emptyProfile,
        ...extractionResult.profile,
        skills: Array.isArray(extractionResult.profile.skills)
          ? extractionResult.profile.skills
          : [],
        education: Array.isArray(extractionResult.profile.education)
          ? extractionResult.profile.education
          : [],
        experience: Array.isArray(extractionResult.profile.experience)
          ? extractionResult.profile.experience
          : [],
      });

      setMessage(
        "Resume analyzed successfully! Review and edit your details below."
      );
    } catch (err) {
      setError(err.message || "Resume processing failed.");
    } finally {
      setUploading(false);
      setExtracting(false);
    }
  }

  function addEducation() {
    setProfile((previous) => ({
      ...previous,
      education: [
        ...previous.education,
        {
          qualification: "",
          institution: "",
          graduation_year: "",
          grade: "",
        },
      ],
    }));
    setSaved(false);
  }

  function removeEducation(index) {
    setProfile((previous) => ({
      ...previous,
      education: previous.education.filter((_, i) => i !== index),
    }));
    setSaved(false);
  }

  function addExperience() {
    setProfile((previous) => ({
      ...previous,
      experience: [
        ...previous.experience,
        {
          job_title: "",
          company: "",
          duration: "",
          description: "",
        },
      ],
    }));
    setSaved(false);
  }

  function removeExperience(index) {
    setProfile((previous) => ({
      ...previous,
      experience: previous.experience.filter((_, i) => i !== index),
    }));
    setSaved(false);
  }

  async function handleSaveProfile(event) {
    event.preventDefault();

    setError("");
    setMessage("");
    setSaved(false);

    try {
      setSaving(true);

      const cleanProfile = {
        ...profile,
        skills: profile.skills.filter((skill) => skill.trim()),
        education: profile.education,
        experience: profile.experience,
      };

      const result = await updateMyProfile(cleanProfile);
      invalidateProfileCompletionCache();

      setProfile(cleanProfile);
      setSaved(true);
      setMessage(
        result.message || "Your profile has been saved successfully!"
      );
    } catch (err) {
      setError(err.message || "Unable to save your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppLayout
      title="Complete Your Profile"
      subtitle="Build your professional profile using your resume."
    >
      <div className="mx-auto max-w-5xl space-y-7">

        {/* Resume Upload */}
        <section className="rounded-2xl border border-[#D5E1E0] bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-[#E3ECEB] p-3 text-[#167C78]">
              <Sparkles size={23} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-[#203536]">
                AI Resume Assistant
              </h2>
              <p className="text-sm text-[#667C7B]">
                Upload your resume and let AI fill in your profile.
              </p>
            </div>
          </div>

          <label
            htmlFor="resume"
            className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#A7CFCA] bg-[#F0F5F4] px-5 py-10 text-center transition hover:border-[#167C78]"
          >
            <div className="mb-3 rounded-full bg-white p-4 text-[#167C78] shadow-sm">
              <Upload size={27} />
            </div>

            <p className="font-semibold text-[#203536]">
              {selectedFile
                ? selectedFile.name
                : "Click to upload your resume"}
            </p>

            <p className="mt-2 text-xs text-[#667C7B]">
              PDF format only · Maximum 5 MB
            </p>

            <input
              id="resume"
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          {selectedFile && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#E3ECEB] p-3 text-sm text-[#203536]">
              <FileText size={19} className="text-[#167C78]" />
              <span className="min-w-0 flex-1 truncate">
                {selectedFile.name}
              </span>
              <CheckCircle2 size={18} className="text-[#167C78]" />
            </div>
          )}

          <button
            type="button"
            onClick={handleResumeUpload}
            disabled={!selectedFile || uploading || extracting}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#167C78] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#116663] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {uploading || extracting ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                {uploading ? "Uploading resume..." : "AI is analyzing..."}
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Extract Details with AI
              </>
            )}
          </button>

          {candidate.name && (
            <div className="mt-5 rounded-xl border border-[#D5E1E0] bg-[#F0F5F4] p-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#667C7B]">
                Candidate detected
              </p>
              <p className="font-semibold text-[#203536]">
                {candidate.name}
              </p>
              <p className="text-sm text-[#667C7B]">
                {candidate.email}
              </p>
              <p className="mt-2 text-xs text-[#667C7B]">
                These are extracted resume details. Your account name and
                email are not changed by this form.
              </p>
            </div>
          )}
        </section>

        {/* Messages */}
        {message && (
          <div className="flex items-start gap-3 rounded-xl border border-[#A7CFCA] bg-[#E3ECEB] p-4 text-sm text-[#203536]">
            <CheckCircle2 size={19} className="mt-0.5 shrink-0 text-[#167C78]" />
            {message}
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Editable Profile */}
        <form onSubmit={handleSaveProfile} className="space-y-7">

          {/* Personal Information */}
          <section className="rounded-2xl border border-[#D5E1E0] bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <User className="text-[#167C78]" size={22} />
              <h2 className="text-lg font-bold text-[#203536]">
                Personal Information
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Phone Number</label>
                <input
                  className={inputClass}
                  value={profile.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  placeholder="Enter phone number"
                />
              </div>

              <div>
                <label className={labelClass}>Location</label>
                <input
                  className={inputClass}
                  value={profile.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  placeholder="City, State"
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Professional Headline</label>
                <input
                  className={inputClass}
                  value={profile.headline}
                  onChange={(e) => updateField("headline", e.target.value)}
                  placeholder="e.g. Full Stack Developer"
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Professional Summary</label>
                <textarea
                  rows={5}
                  className={inputClass}
                  value={profile.summary}
                  onChange={(e) => updateField("summary", e.target.value)}
                  placeholder="Write a short professional summary..."
                />
              </div>
            </div>
          </section>

          {/* Skills */}
          <section className="rounded-2xl border border-[#D5E1E0] bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-5 flex items-center gap-3">
              <Code className="text-[#167C78]" size={22} />
              <h2 className="text-lg font-bold text-[#203536]">
                Skills
              </h2>
            </div>

            <label className={labelClass}>
              Enter skills separated by commas
            </label>

            <textarea
              rows={4}
              className={inputClass}
              value={profile.skills.join(", ")}
              onChange={(e) =>
                updateField(
                  "skills",
                  e.target.value.split(",").map((skill) => skill.trim())
                )
              }
              placeholder="Python, React, JavaScript, MongoDB..."
            />

            <div className="mt-4 flex flex-wrap gap-2">
              {profile.skills.filter(Boolean).map((skill, index) => (
                <span
                  key={`${skill}-${index}`}
                  className="rounded-full bg-[#E3ECEB] px-3 py-1.5 text-xs font-semibold text-[#167C78]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>

          {/* Education */}
          <section className="rounded-2xl border border-[#D5E1E0] bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <GraduationCap className="text-[#167C78]" size={23} />
                <h2 className="text-lg font-bold text-[#203536]">
                  Education
                </h2>
              </div>

              <button
                type="button"
                onClick={addEducation}
                className="flex items-center gap-1 rounded-lg bg-[#E3ECEB] px-3 py-2 text-xs font-bold text-[#167C78] hover:bg-[#A7CFCA]"
              >
                <Plus size={16} /> Add
              </button>
            </div>

            {profile.education.length === 0 && (
              <p className="text-sm text-[#667C7B]">
                No education details added yet.
              </p>
            )}

            {profile.education.map((item, index) => (
              <div
                key={index}
                className="mb-5 rounded-xl border border-[#D5E1E0] p-4"
              >
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm font-bold text-[#203536]">
                    Education {index + 1}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeEducation(index)}
                    className="text-red-500 hover:text-red-700"
                    aria-label="Remove education"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    ["qualification", "Qualification"],
                    ["institution", "Institution"],
                    ["graduation_year", "Graduation Year"],
                    ["grade", "Grade / Percentage"],
                  ].map(([field, label]) => (
                    <div key={field}>
                      <label className={labelClass}>{label}</label>
                      <input
                        className={inputClass}
                        value={item[field] || ""}
                        onChange={(e) =>
                          updateEducation(index, field, e.target.value)
                        }
                        placeholder={label}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </section>

          {/* Experience */}
          <section className="rounded-2xl border border-[#D5E1E0] bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <BriefcaseBusiness className="text-[#167C78]" size={22} />
                <h2 className="text-lg font-bold text-[#203536]">
                  Experience
                </h2>
              </div>

              <button
                type="button"
                onClick={addExperience}
                className="flex items-center gap-1 rounded-lg bg-[#E3ECEB] px-3 py-2 text-xs font-bold text-[#167C78] hover:bg-[#A7CFCA]"
              >
                <Plus size={16} /> Add
              </button>
            </div>

            {profile.experience.length === 0 && (
              <p className="text-sm text-[#667C7B]">
                No experience details added yet. You can add projects or internships too.
              </p>
            )}

            {profile.experience.map((item, index) => (
              <div
                key={index}
                className="mb-5 rounded-xl border border-[#D5E1E0] p-4"
              >
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm font-bold text-[#203536]">
                    Experience {index + 1}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeExperience(index)}
                    className="text-red-500 hover:text-red-700"
                    aria-label="Remove experience"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Job Title</label>
                    <input
                      className={inputClass}
                      value={item.job_title || ""}
                      onChange={(e) =>
                        updateExperience(index, "job_title", e.target.value)
                      }
                      placeholder="Job title"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Company</label>
                    <input
                      className={inputClass}
                      value={item.company || ""}
                      onChange={(e) =>
                        updateExperience(index, "company", e.target.value)
                      }
                      placeholder="Company name"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>Duration</label>
                    <input
                      className={inputClass}
                      value={item.duration || ""}
                      onChange={(e) =>
                        updateExperience(index, "duration", e.target.value)
                      }
                      placeholder="e.g. 2024 - 2026"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>Description</label>
                    <textarea
                      rows={4}
                      className={inputClass}
                      value={item.description || ""}
                      onChange={(e) =>
                        updateExperience(index, "description", e.target.value)
                      }
                      placeholder="Describe your responsibilities and achievements..."
                    />
                  </div>
                </div>
              </div>
            ))}
          </section>

          {/* Social Links */}
          <section className="rounded-2xl border border-[#D5E1E0] bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-5 text-lg font-bold text-[#203536]">
              Professional Links
            </h2>

            <div className="space-y-4">
              {[
                ["linkedin_url", "LinkedIn URL"],
                ["github_url", "GitHub URL"],
                ["portfolio_url", "Portfolio URL"],
              ].map(([field, label]) => (
                <div key={field}>
                  <label className={labelClass}>{label}</label>
                  <input
                    className={inputClass}
                    value={profile[field]}
                    onChange={(e) => updateField(field, e.target.value)}
                    placeholder={`https://...`}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Save */}
          <div className="flex flex-col items-stretch justify-between gap-4 rounded-2xl border border-[#D5E1E0] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
            <div>
              <p className="font-bold text-[#203536]">
                Ready to save your profile?
              </p>
              <p className="mt-1 text-xs text-[#667C7B]">
                Review your information before saving it.
              </p>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#167C78] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#116663] disabled:opacity-50"
            >
              {saving ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>

          {saved && (
            <p className="text-center text-sm font-semibold text-[#167C78]">
              <CheckCircle2 className="mr-1 inline" size={17} />
              Profile saved successfully!
            </p>
          )}
        </form>
      </div>
    </AppLayout>
  );
}
