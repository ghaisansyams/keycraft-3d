import { COLORWAYS, SWITCHES } from '../lib/config'
import { useStore } from '../store'

function Divider() {
  return <span className="h-9 w-px shrink-0 bg-white/10" />
}

function Group({ label, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-white/30">
        {label}
      </span>
      <div className="flex items-center gap-1.5">{children}</div>
    </div>
  )
}

function Pill({ active, onClick, children, title }) {
  return (
    <button
      onClick={onClick}
      title={title}
      aria-pressed={active}
      className={`rounded-md border px-2.5 py-[7px] text-[11px] transition ${
        active
          ? 'border-white/45 bg-white/10 text-white'
          : 'border-white/10 text-white/45 hover:border-white/25 hover:text-white/80'
      }`}
    >
      {children}
    </button>
  )
}

export default function UI() {
  const {
    colorwayIndex,
    switchIndex,
    legends,
    glow,
    muted,
    setColorway,
    setSwitch,
    toggleLegends,
    toggleGlow,
    toggleMuted,
  } = useStore()

  return (
    <>
      <header className="pointer-events-none absolute left-0 top-0 p-6 sm:p-8">
        <h1 className="text-[13px] font-semibold uppercase tracking-[0.32em] text-white">
          Keycraft
        </h1>
        <p className="mt-2 max-w-[24ch] text-[13px] leading-relaxed text-white/45">
          A 60% build you can spin, press, and repaint.
        </p>
        <p className="mt-5 text-[12px] text-white/30">
          Drag to orbit · click a key · or just start typing
        </p>
      </header>

      <div className="absolute bottom-5 left-1/2 flex w-[min(94vw,940px)] -translate-x-1/2 flex-wrap items-center justify-center gap-x-5 gap-y-3 rounded-2xl border border-white/10 bg-white/[0.05] px-5 py-3 backdrop-blur-xl">
        <Group label="Colorway">
          {COLORWAYS.map((c, i) => (
            <button
              key={c.name}
              onClick={() => setColorway(i)}
              title={c.name}
              aria-label={c.name}
              aria-pressed={colorwayIndex === i}
              className={`rounded-md border p-[3px] transition ${
                colorwayIndex === i
                  ? 'border-white/60 bg-white/10'
                  : 'border-white/10 hover:border-white/30'
              }`}
            >
              <span className="flex h-5 w-9 overflow-hidden rounded-[3px]">
                {c.swatch.map((s) => (
                  <i key={s} className="flex-1" style={{ background: s }} />
                ))}
              </span>
            </button>
          ))}
        </Group>

        <Divider />

        <Group label={`Switch — ${SWITCHES[switchIndex].name.toLowerCase()}`}>
          {SWITCHES.map((s, i) => (
            <Pill key={s.name} active={switchIndex === i} onClick={() => setSwitch(i)} title={s.blurb}>
              <span className="flex items-center gap-1.5">
                <i className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                {s.name}
              </span>
            </Pill>
          ))}
        </Group>

        <Divider />

        <Group label="Display">
          <Pill active={legends} onClick={toggleLegends}>
            Legends
          </Pill>
          <Pill active={glow} onClick={toggleGlow}>
            Underglow
          </Pill>
          <Pill active={!muted} onClick={toggleMuted}>
            Sound
          </Pill>
        </Group>
      </div>
    </>
  )
}
