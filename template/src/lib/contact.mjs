/**
 * The one band of the home page that is `#contact` — where the navigation's
 * «Contact» and every button with no link of its own lead: the first band
 * that carries the enquiry form; else the band that says where to find the
 * business (`cta_banner`, the looks' Contact section), the last of them;
 * else the last band.
 *
 * «Else the last band» alone was wrong for a booking page: its contact band
 * has no form (the page books) and its posts come after it, so `#contact`
 * went to the gallery, which takes no such id, and nothing on the page was
 * `#contact` — the header's «Контакти» led nowhere
 * («atmosfera_beauty_studio2020» on staging, 8 December 2026).
 *
 * @param {readonly { type: string, value: (key: string) => unknown }[]} blocks the page's blocks, in order
 * @param {number} skipped the block drawn as the first screen, never #contact (-1 for none)
 * @returns {number} the band's place among the blocks, -1 for a page with none
 */
export function contactBand(blocks, skipped = -1) {
  const withForm = blocks.findIndex((block, at) => at !== skipped && block.value('form') === true);
  if (withForm !== -1) return withForm;
  for (let at = blocks.length - 1; at >= 0; at--) {
    if (at !== skipped && blocks[at].type === 'cta_banner') return at;
  }
  return blocks.length - 1;
}
