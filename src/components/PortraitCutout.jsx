/**
 * Renders Bala Murali's clean studio transparent PNG cutout directly.
 * Zero runtime flood-fill overhead -> razor-sharp hair edges & instant load.
 */
export function PortraitCutout({ src, className = '', style }) {
  return (
    <img
      src={src}
      alt="Bala Murali"
      fetchPriority="high"
      decoding="async"
      className={className}
      style={style}
    />
  );
}
