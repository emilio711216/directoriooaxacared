import Image from 'next/image';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import StarRating from './star-rating';
import type { Business } from '@/lib/data';
import { PlaceHolderImages } from '@/lib/placeholder-images';

type BusinessCardProps = {
  business: Business;
};

export default function BusinessCard({ business }: BusinessCardProps) {
  const image = PlaceHolderImages.find((img) => img.id === business.image);
  
  // Si no hay id, no renderizar la tarjeta o enlazar a una página de error
  if (!business.id) {
    return null;
  }

  return (
    <Link href={`/directorio/${business.id}`} className="group block h-full">
      <Card className="flex flex-col h-full overflow-hidden transition-all duration-300 group-hover:shadow-xl group-hover:-translate-y-1">
        <CardHeader className="p-0">
          <div className="relative h-48 w-full">
            {image ? (
              <Image
                src={image.imageUrl}
                alt={business.name}
                fill
                className="object-cover"
                data-ai-hint={image.imageHint}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-muted">
                <span className="text-muted-foreground">Sin imagen</span>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-4 flex flex-col flex-grow">
          <Badge variant="secondary" className="mb-2 self-start">
            {business.category}
          </Badge>
          <CardTitle className="mb-1 text-xl font-headline group-hover:text-primary">
            {business.name}
          </CardTitle>
          <CardDescription className="mb-3 line-clamp-2 flex-grow">
            {business.description}
          </CardDescription>
          <div className="flex items-center justify-between mt-auto">
            <StarRating rating={business.rating} />
            <span className="text-sm text-muted-foreground">
              ({business.reviewsCount} reseñas)
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
