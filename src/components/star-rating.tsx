import { Star, StarHalf } from 'lucide-react';

type StarRatingProps = {
  rating: number;
  maxStars?: number;
};

export default function StarRating({ rating, maxStars = 5 }: StarRatingProps) {
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 >= 0.25 && rating % 1 < 0.75;
  const anotherFullStar = rating % 1 >= 0.75;
  
  const totalFullStars = fullStars + (anotherFullStar ? 1 : 0);
  const emptyStars = maxStars - totalFullStars - (halfStar ? 1 : 0);

  return (
    <div className="flex items-center gap-0.5 text-amber-500">
      {[...Array(totalFullStars)].map((_, i) => (
        <Star key={`full-${i}`} className="h-4 w-4 fill-current" />
      ))}
      {halfStar && <StarHalf key="half" className="h-4 w-4 fill-current" />}
      {[...Array(emptyStars > 0 ? emptyStars : 0)].map((_, i) => (
        <Star key={`empty-${i}`} className="h-4 w-4 text-muted-foreground/50 fill-current" />
      ))}
    </div>
  );
}
