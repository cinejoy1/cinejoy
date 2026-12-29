'use client';

import PictureButton from '@/components/title/PictureButton';
import Rail from '@/components/ui/Rail';
import TmdbImage from '@/components/ui/TmdbImage';
import { tmdbImage } from '@/lib/images';

/** The scenes of a title. Each one opens large, together with the poster. */
export default function PictureRail({ name, poster, scenes }: { name: string; poster: string | null; scenes: string[] }) {
  return (
    <Rail label="Pictures">
      {scenes.map((scene, index) => (
        <li key={scene} className="w-60 sm:w-72">
          <PictureButton name={name} poster={poster} scenes={scenes} start={index + (poster ? 1 : 0)} label={`Enlarge picture ${index + 1}`} className="relative aspect-video w-full overflow-hidden rounded-art ring-1 ring-white/8 hover:ring-2 hover:ring-lime">
            <TmdbImage src={tmdbImage(scene, 'w500')} alt={`${name}, picture ${index + 1}`} fill sizes="288px" className="object-cover" />
          </PictureButton>
        </li>
      ))}
    </Rail>
  );
}
