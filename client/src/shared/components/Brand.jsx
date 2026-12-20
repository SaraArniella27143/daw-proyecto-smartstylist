export function BrandContent() {
  return (
    <>
      <span className="brand-mark">S.S</span>
      <span>SmartStylist</span>
    </>
  );
}

export default function Brand({ className = '' }) {
  return (
    <a className={`brand ${className}`.trim()} href="/" aria-label="SmartStylist, inicio">
      <BrandContent />
    </a>
  );
}
