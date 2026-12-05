/** Tiny pre-paint script: hides the promo if this exact promo was dismissed before. */
export function promoScript(storageKey: string) {
  return `try{if(localStorage.getItem("sweethouse-promo-dismissed")===${JSON.stringify(storageKey)})document.documentElement.dataset.promoDismissed="1"}catch(e){}`;
}
