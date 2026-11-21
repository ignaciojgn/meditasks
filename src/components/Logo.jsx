export default function Logo({ className = "text-4xl" }) {
  return (
    <span className={`font-extrabold tracking-tight text-navy ${className}`}>
      <span className="text-cyan">M</span>editasks
    </span>
  );
}