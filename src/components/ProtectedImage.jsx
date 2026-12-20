// A lightweight deterrent against casual right-click-save / drag-save / copy-image-address.
// Note: this cannot stop a determined visitor (browser dev tools, view-source, and
// screenshots always work) — it only removes the easy, one-click ways of grabbing the file.
export default function ProtectedImage({ src, alt, className = "" }) {
  const safeSrc = src ? encodeURI(src) : "";

  return (
    <div
      role="img"
      aria-label={alt}
      onContextMenu={(e) => e.preventDefault()}
      className={`bg-surface-2 bg-cover bg-center bg-no-repeat select-none ${className}`}
      style={safeSrc ? { backgroundImage: `url("${safeSrc}")` } : undefined}
      draggable={false}
    />
  );
}
