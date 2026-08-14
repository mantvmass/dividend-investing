import { useState } from 'react'
import { LuDownload } from 'react-icons/lu'
import { isIosDevice, useInstallPrompt } from '../model/use-install-prompt'
import { useDict } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog'

/**
 * Adds the app to a home screen or a desktop. Chromium hands us its own
 * install dialog; every other browser gets the manual steps, because there is
 * no API to open the share sheet on iOS.
 */
export function InstallButton() {
  const d = useDict()
  const { canPrompt, installed, install } = useInstallPrompt()
  const [helpOpen, setHelpOpen] = useState(false)

  // Nothing to offer once it is already an app.
  if (installed) return null

  const guides = [
    { key: 'ios', guide: d.common.install.ios },
    { key: 'android', guide: d.common.install.android },
    { key: 'desktop', guide: d.common.install.desktop },
  ]
  // Whoever is reading this on an iPhone should not have to scroll for it.
  if (isIosDevice()) guides.sort((a, b) => (a.key === 'ios' ? -1 : b.key === 'ios' ? 1 : 0))

  const onClick = () => {
    if (canPrompt) {
      void install()
      return
    }
    setHelpOpen(true)
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={onClick}
        title={d.common.install.action}
        className="px-2 sm:px-3"
      >
        <LuDownload aria-hidden />
        <span className="sr-only sm:not-sr-only">{d.common.install.action}</span>
      </Button>

      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="max-h-[85svh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{d.common.install.title}</DialogTitle>
            <DialogDescription>{d.common.install.description}</DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-5">
            {guides.map(({ key, guide }) => (
              <section key={key}>
                <h3 className="text-sm font-medium">{guide.title}</h3>
                <ol className="text-muted-foreground mt-2 list-decimal space-y-1 pl-5 text-sm leading-relaxed">
                  {guide.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </section>
            ))}
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">{d.common.install.close}</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
