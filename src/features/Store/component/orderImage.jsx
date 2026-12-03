import { useState } from "react";
import { ShoppingBag } from "lucide-react";

// Shows the image URL from the API response.
// No URL (or it fails to load) -> a neutral icon, never a bundled image.
const OrderImage = ({ src, className = "", iconSize = 44 }) => {
  const [failedSrc, setFailedSrc] = useState(null);
  const ok = src && failedSrc !== src;

  if (!ok) {
    return (
      <div
        className={`flex items-center justify-center text-primary/40 bg-[#E8F3F1] ${className}`}
        aria-hidden="true"
      >
        <ShoppingBag size={iconSize} strokeWidth={1.5} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt=""
      onError={() => setFailedSrc(src)}
      className={`object-cover ${className}`}
    />
  );
};

export default OrderImage;
