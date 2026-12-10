
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import { getMyProfile } from "../services/api";
import {
  UserRound,
  MapPin,
  Phone,
  Mail,
  GraduationCap,
  BriefcaseBusiness,
  Code,
  Code2,
  Globe,
  Pencil,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

function Section({ icon: Icon, title, children }) {
  return (
    <section className="rounded-2xl border border-[#D5E1E0] bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-xl bg-[#E3ECEB] p-2.5 text-[#167C78]">
          <Icon size={21} />
        </div>
        <h2 className="text-lg font-bold text-[#203536]">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function DisplayValue({ label, value }) {
  return (
    <div>
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[#91A4A2]">
        {label}
      </p>
      <p className="break-words text-sm text-[#203536]">
        {value || "Not provided"}
      </p>
    </div>
  );
}

function getExternalUrl(value) {
  if (!value || value === "N/A") return null;

  return /^https?:\/\//i.test(value)
    ? value
    : `https://${value}`;
}

export default function MyProfile() {
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const result = await getMyProfile();
        setData(result);
      } catch (err) {
        setError(err.message || "Unable to load your profile.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  if (loading) {
    return (
      <AppLayout title="My Profile" subtitle="Your professional information.">
        <div className="flex min-h-64 items-center justify-center gap-3 text-[#167C78]">
          <LoaderCircle className="animate-spin" size={24} />
          <span className="text-sm font-medium">Loading your profile...</span>
        </div>
      </AppLayout>
    );
  }

  if (error) {
    return (
      <AppLayout title="My Profile" subtitle="Your professional information.">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
          <div className="flex items-center gap-2 font-semibold">
            <AlertCircle size={20} />
            Could not load your profile
          </div>
          <p className="mt-2 text-sm">{error}</p>
          <button
            onClick={() => navigate("/profile/setup")}
            className="mt-4 rounded-xl bg-[#167C78] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Complete Profile
          </button>
        </div>
      </AppLayout>
    );
  }

  const profile = data?.profile || {};

  const name =
    profile.name || data?.name || "Your Name";

  const email =
    profile.email || data?.email || "No email available";

  const skills = Array.isArray(profile.skills) ? profile.skills : [];
  const education = Array.isArray(profile.education)
    ? profile.education
    : [];
  const experience = Array.isArray(profile.experience)
    ? profile.experience
    : [];

  const links = [
    {
      label: "LinkedIn",
      value: profile.linkedin_url,
      icon: BriefcaseBusiness,
    },
    {
    label: "GitHub",
    value: profile.github_url,
    icon: Code2,
    },
    {
      label: "Portfolio",
      value: profile.portfolio_url,
      icon: Globe,
    },
  ].filter((link) => getExternalUrl(link.value));

  return (
    <AppLayout
      title="My Profile"
      subtitle="View and manage your professional identity."
    >
      <div className="mx-auto max-w-5xl space-y-6">

        {/* Profile Header */}
        <section className="overflow-hidden rounded-2xl border border-[#D5E1E0] bg-white shadow-sm">
          <div className="h-28 bg-gradient-to-r from-[#167C78] to-[#A7CFCA]" />

          <div className="flex flex-col gap-5 px-6 pb-7 sm:flex-row sm:items-end sm:justify-between">
            <div className="-mt-12 flex items-end gap-4">
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-[#E3ECEB] text-[#167C78] shadow-sm">
                <UserRound size={42} />
              </div>

              <div className="pb-1">
                <h2 className="text-xl font-bold text-[#203536]">
                  {name}
                </h2>
                <p className="mt-1 text-sm text-[#667C7B]">
                  {profile.headline || "Professional Profile"}
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate("/profile/setup")}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#167C78] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#116663]"
            >
              <Pencil size={17} />
              Edit Profile
            </button>
          </div>
        </section>

        {/* Contact Information */}
        <Section icon={UserRound} title="Personal Information">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <Mail size={18} className="mt-1 text-[#167C78]" />
              <DisplayValue label="Email" value={email} />
            </div>

            <div className="flex items-start gap-3">
              <Phone size={18} className="mt-1 text-[#167C78]" />
              <DisplayValue label="Phone" value={profile.phone} />
            </div>

            <div className="flex items-start gap-3 sm:col-span-2">
              <MapPin size={18} className="mt-1 text-[#167C78]" />
              <DisplayValue label="Location" value={profile.location} />
            </div>
          </div>
        </Section>

        {/* Summary */}
        <Section icon={UserRound} title="Professional Summary">
          <p className="text-sm leading-7 text-[#667C7B]">
            {profile.summary || "No professional summary added yet."}
          </p>
        </Section>

        {/* Skills */}
        <Section icon={Code} title="Skills">
          {skills.length ? (
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, index) => (
                <span
                  key={`${skill}-${index}`}
                  className="rounded-full bg-[#E3ECEB] px-4 py-2 text-sm font-semibold text-[#167C78]"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#667C7B]">No skills added yet.</p>
          )}
        </Section>

        {/* Education */}
        <Section icon={GraduationCap} title="Education">
          {education.length ? (
            <div className="space-y-4">
              {education.map((item, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-[#D5E1E0] p-4"
                >
                  <h3 className="font-bold text-[#203536]">
                    {item.qualification || "Qualification"}
                  </h3>
                  <p className="mt-1 text-sm text-[#667C7B]">
                    {item.institution || "Institution not provided"}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#667C7B]">
                    {item.graduation_year && (
                      <span>Year: {item.graduation_year}</span>
                    )}
                    {item.grade && <span>Grade: {item.grade}</span>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#667C7B]">
              No education details added yet.
            </p>
          )}
        </Section>

        {/* Experience */}
        <Section icon={BriefcaseBusiness} title="Experience">
          {experience.length ? (
            <div className="space-y-4">
              {experience.map((item, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-[#D5E1E0] p-4"
                >
                  <h3 className="font-bold text-[#203536]">
                    {item.job_title || "Position"}
                  </h3>
                  <p className="mt-1 text-sm text-[#167C78]">
                    {item.company || "Company not provided"}
                  </p>
                  {item.duration && (
                    <p className="mt-2 text-xs text-[#91A4A2]">
                      {item.duration}
                    </p>
                  )}
                  {item.description && (
                    <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[#667C7B]">
                      {item.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#667C7B]">
              No experience details added yet.
            </p>
          )}
        </Section>

        {/* Professional Links */}
        <Section icon={Globe} title="Professional Links">
          {links.length ? (
            <div className="flex flex-wrap gap-3">
              {links.map((link) => {
                const Icon = link.icon;

                return (
                  <a
                    key={link.label}
                    href={getExternalUrl(link.value)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-xl border border-[#D5E1E0] px-4 py-3 text-sm font-semibold text-[#167C78] transition hover:bg-[#E3ECEB]"
                  >
                    <Icon size={18} />
                    {link.label}
                  </a>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-[#667C7B]">
              No professional links added yet.
            </p>
          )}
        </Section>

        {/* Edit Button */}
        <div className="flex justify-end">
          <button
            onClick={() => navigate("/profile/setup")}
            className="flex items-center gap-2 rounded-xl bg-[#167C78] px-6 py-3 font-semibold text-white hover:bg-[#116663]"
          >
            <Pencil size={17} />
            Update My Information
          </button>
        </div>
      </div>
    </AppLayout>
  );
}
