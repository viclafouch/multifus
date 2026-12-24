import React from 'react'
import { useLingui } from '@lingui/react'
import { TRAILER, TRAILER_TITLE } from '@/constants/trailer'
import { useLanguage } from '@/hooks/use-language'
import { usePageLoaded } from '@/hooks/use-page-loaded'
import { ENTRANCE_SIZES, sourcesOf } from '@/lib/media'
import { playerOf, YOUTUBE_ALLOWED } from '@/lib/youtube'

export const TrailerPlate = () => {
  const { i18n } = useLingui()
  const language = useLanguage()
  const isPageLoaded = usePageLoaded()
  const [isReady, setIsReady] = React.useState(false)
  const thumbnailOfYouTube = TRAILER.posters[TRAILER.spoken]

  const handleReady = () => {
    setIsReady(true)
  }

  return (
    <div className="youtube-slot">
      <div className="stage carried youtube-bleed">
        <div className="youtube-screen relative">
          <img
            src={thumbnailOfYouTube.full.src}
            srcSet={sourcesOf(thumbnailOfYouTube)}
            sizes={ENTRANCE_SIZES}
            alt=""
            width={thumbnailOfYouTube.full.width}
            height={thumbnailOfYouTube.full.height}
            className="absolute inset-0 size-full object-cover"
          />
          {isPageLoaded ? (
            // oxlint-disable-next-line react/iframe-missing-sandbox -- the YouTube player needs allow-scripts and allow-same-origin together, and the pair cancels the sandbox
            <iframe
              src={playerOf(TRAILER, language)}
              title={i18n._(TRAILER_TITLE)}
              allow={YOUTUBE_ALLOWED}
              allowFullScreen
              data-ready={isReady ? '' : undefined}
              className="youtube-film absolute inset-0 size-full"
              onLoad={handleReady}
            />
          ) : null}
        </div>
      </div>
    </div>
  )
}
