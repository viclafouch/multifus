type SceneProps = Readonly<{
  scenes: Readonly<Record<string, string>>
  here: string
}>

export const Scene = ({ scenes, here }: SceneProps) => {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 grove">
      {Object.entries(scenes).map(([name, source]) => {
        return (
          <img
            key={name}
            src={source}
            alt=""
            data-here={name === here ? '' : undefined}
            className="absolute inset-0 size-full object-cover drift"
          />
        )
      })}
      <div className="absolute inset-0 grove-shade" />
      <div className="absolute inset-0 grain" />
    </div>
  )
}
