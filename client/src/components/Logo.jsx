export default function Logo() {
  return (
    <div className="flex items-center gap-2 select-none">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#2563eb"/><path d="M7 12l5-5 5 5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M7 16l5-5 5 5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
      <span className="text-xl font-bold text-blue-700 tracking-tight">ShareBox</span>
    </div>
  );
}
