const logoSrc = `${import.meta.env.BASE_URL}logo.svg`;

const sizeClasses = {
  sm: "h-9 w-9",
  md: "h-11 w-11",
  lg: "h-14 w-14",
};

export default function BrandLogo({ size = "md", className = "" }) {
  return (
    <img
      src={logoSrc}
      alt="AI Traffic Analysis logo"
      className={`${sizeClasses[size] || sizeClasses.md} select-none ${className}`.trim()}
    />
  );
}
