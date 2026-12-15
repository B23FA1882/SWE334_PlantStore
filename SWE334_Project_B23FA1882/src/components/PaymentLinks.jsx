import { Fragment, useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'

// Icons from qpay.mn and s3.qpay.mn. Only bundled images can be selected by a scheme.
const files = import.meta.glob('../assets/payment-apps/*', {
  eager: true, query: '?no-inline', import: 'default',
})
const logos = new Map(Object.entries(files).map(([path, src]) => [
  path.split('/').pop().split('.')[0], src,
]))

function AppIcon({ scheme, name }) {
  const [broken, setBroken] = useState(false)
  const src = logos.get(scheme)
  if (src && !broken) {
    return <img src={src} alt="" width="32" height="32" onError={() => setBroken(true)}
      className="size-8 shrink-0 rounded-full object-contain" />
  }
  const initials = name.split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase()
  return <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-[#dce8d8]">{initials}</span>
}

export default function PaymentLinks({ links, isMobile }) {
  const [selection, setSelection] = useState(null)
  const timer = useRef(null)
  const hint = useRef(null)

  useEffect(() => {
    function reset() {
      clearTimeout(timer.current)
      setSelection(null)
    }
    function onVisibilityChange() {
      if (document.hidden) reset()
    }
    window.addEventListener('pagehide', reset)
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      clearTimeout(timer.current)
      window.removeEventListener('pagehide', reset)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])

  useEffect(() => {
    if (selection?.help) hint.current?.scrollIntoView({ block: 'nearest' })
  }, [selection])

  function onBankClick(event, index) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    // Keep the original QPay href and native tap. The timer only offers help.
    clearTimeout(timer.current)
    setSelection({ index, help: false })
    timer.current = setTimeout(() => {
      if (!document.hidden) setSelection({ index, help: true })
    }, 2000)
  }

  if (!isMobile) return (
    <div className="mt-5">
      <p className="text-center text-xs text-[#65766b] mb-3">Веб төлбөрийн холбоос</p>
      <div className="flex flex-wrap gap-2 justify-center">
        {links.map(({ link, name }, i) => (
          <a key={i} href={link} target="_blank" rel="noopener noreferrer" className="secondary-btn text-xs">
            {name || 'Банкны апп'} <ArrowRight size={14}/>
          </a>
        ))}
      </div>
    </div>
  )

  // Show help directly below the tapped row, including an incomplete final row.
  const rowEnd = selection && Math.min(2 * Math.floor(selection.index / 2) + 1, links.length - 1)
  return (
    <div className="mt-5">
      <p className="text-center text-xs text-[#65766b] mb-3">Банкны апп-аар төлөх (апп суулгасан байх шаардлагатай)</p>
      <div className="grid grid-cols-2 gap-2">
        {links.map(({ link, name: label }, i) => {
          const scheme = new URL(link).protocol.slice(0, -1)
          const name = label || 'Банкны апп'
          const selected = selection?.index === i
          return (
            <Fragment key={i}>
              <a href={link} target="_self" rel="noopener noreferrer"
                onClick={scheme === 'https' ? undefined : event => onBankClick(event, i)}
                aria-describedby={selected && selection.help ? 'bank-app-help' : undefined}
                className={`flex min-h-14 items-center gap-2 rounded-2xl border p-2 text-xs font-semibold text-[#31593f] max-[370px]:flex-col max-[370px]:text-center hover:bg-[#edf1e7] focus-visible:outline-2 ${selected ? 'border-[#31593f] bg-[#e6efe3]' : 'border-[#c9d4c6]'}`}>
                <AppIcon scheme={scheme} name={name}/>
                <span className="min-w-0 [overflow-wrap:anywhere]">{name}</span>
              </a>
              {selection?.help && i === rowEnd && (
                <p id="bank-app-help" ref={hint} role="status" className="col-span-full rounded-xl bg-[#e6efe3] p-3 text-sm leading-5 text-[#254b37]">
                  <strong>{links[selection.index].name || 'Банкны апп'} нээгдээгүй бол</strong> утсандаа аппыг суулгасан эсэхээ шалгаад сайтаа Chrome эсвэл Safari-аар нээгээрэй. Компьютер дээр байгаа бол QR кодыг утасныхаа банкны аппаар уншуулна уу.
                </p>
              )}
            </Fragment>
          )
        })}
      </div>
    </div>
  )
}
