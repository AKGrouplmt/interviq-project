
export default function StatCard({
  title,
  value,
  caption,
  icon: Icon,
  tone = "teal",
}) {
  const tones = {
    teal: "bg-[#E3ECEB] text-[#167C78]",
    blue: "bg-[#E3ECEB] text-[#167C78]",
    amber: "bg-[#E3ECEB] text-[#167C78]",
    green: "bg-[#E3ECEB] text-[#167C78]",
    violet: "bg-[#E3ECEB] text-[#167C78]",
  };

  return (
    <div className="rounded-2xl border border-[#D5E1E0] bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[#667C7B]">
          {title}
        </p>

        <span className={`rounded-xl p-3 ${tones[tone] || tones.teal}`}>
          {Icon && <Icon size={20} />}
        </span>
      </div>

      <p className="mt-5 font-['Manrope'] text-3xl font-extrabold tracking-tight text-[#203536]">
        {value}
      </p>

      <p className="mt-1 text-xs text-[#91A4A2]">
        {caption}
      </p>
    </div>
  );
}
