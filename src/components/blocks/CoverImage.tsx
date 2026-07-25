import {BlurhashImage} from "@/components/blocks/BlurhashImage.tsx";
import type {components} from "@/generated/mb-api";

export type Cover = components['schemas']['SeriesV2Full']['cover'];

export function CoverImage(
  {
    cover,
    forceBlur = false,
  }: { cover: Cover, forceBlur?: boolean }
) {
  return (
    <div>
      {
        cover.x350 && cover.blurhash && cover.width && cover.height ? (
          <BlurhashImage
            src={cover.x350}
            hash={cover.blurhash}
            alt={'Cover image'}
            width={cover.width}
            height={cover.height}
            forceBlur={forceBlur}
          />
        ) : (
          <div>
            <div className="px-1 py-0.5 text-sm font-medium text-center bg-destructive/50">Missing cover</div>
            <img src={'https://mangabaka.org/images/missing-cover.png'} alt="Missing cover"/>
          </div>
        )
      }
    </div>
  );
}
