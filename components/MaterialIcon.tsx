export default function MaterialIcon({ name, className = "" }: {
  name: string;
  className?: string;
}) {
  return <span className={`material-symbols-outlined ${className}`} aria-hidden="true">{name}</span>;
}
