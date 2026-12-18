// One place for the image rules: alt text, real width/height, lazy loading and a face-safe crop.
// The CSS class sets the aspect ratio and object-fit: cover.
export default function Photo({ image, className, position, eager = false, ...rest }) {
  return (
    <img
      className={className}
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      loading={eager ? 'eager' : 'lazy'}
      style={{ objectPosition: position ?? image.position }}
      draggable="false"
      {...rest}
    />
  )
}
