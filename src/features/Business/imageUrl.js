// The API sends { thumbnail, medium, original }, or null when no image is uploaded.
export const imageUrl = (image) => image?.original || null;
