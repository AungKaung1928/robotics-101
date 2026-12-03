/** After a click that disables or removes `btn`, keep keyboard focus nearby instead of letting it drop to <body>:
 * the button's own line if it is still there, else the first enabled button in its panel. */
export function keepFocus(btn: HTMLElement): void {
  const area = btn.closest('.panel, section, main') ?? document.body
  requestAnimationFrame(() => {
    if (document.activeElement && document.activeElement !== document.body) return
    if (btn.isConnected && btn.parentElement) {
      btn.parentElement.tabIndex = -1
      btn.parentElement.focus()
      return
    }
    area.querySelector<HTMLElement>('button:not([disabled])')?.focus()
  })
}
