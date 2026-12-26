import { type MapName, CLEARING, MAP_SCENES } from '@/constants/world'

type WorldSceneProps = Readonly<{
  map: MapName
}>

export const WorldScene = ({ map }: WorldSceneProps) => {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 grove">
      {Object.entries(MAP_SCENES).map(([name, source]) => {
        return (
          <img
            key={name}
            src={source}
            alt=""
            data-here={name === map ? '' : undefined}
            className="absolute inset-0 size-full object-cover roam"
          />
        )
      })}
      <div className="absolute inset-0 veil" />
      <div
        data-here={map === CLEARING ? '' : undefined}
        className="absolute inset-y-0 left-0 w-1/2 flank"
      />
      <div
        data-deep={map === CLEARING ? undefined : ''}
        className="absolute inset-0 deepen"
      />
      <div className="absolute inset-0 grain" />
    </div>
  )
}
