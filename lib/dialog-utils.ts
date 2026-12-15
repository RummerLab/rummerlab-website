export interface RectLike {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/**
 * Return true when pointer coordinates fall outside the dialog's bounding box
 * (i.e. on the backdrop rather than inside the dialog content or padding).
 */
export const isPointOutsideRect = (
  clientX: number,
  clientY: number,
  rect: RectLike,
): boolean => {
  return (
    clientX < rect.left ||
    clientX > rect.right ||
    clientY < rect.top ||
    clientY > rect.bottom
  );
};
