// Artwork overlays use the same proportions in the editor and on the print canvas.
const frameArtwork = {
 polaroid: '<path fill="#fff" fill-rule="evenodd" d="M0 0h200v400H0z M10 10h180v360H10z"/>' +
  '<text x="100" y="390" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="8" letter-spacing="1.8" fill="#7d6a8c">POPOMO</text>',
 stamp: '<rect x="6" y="6" width="188" height="388" fill="none" stroke="#fff" stroke-width="12" stroke-dasharray="10 5"/>' +
  '<rect x="13" y="13" width="174" height="374" fill="none" stroke="#f8f7fd" stroke-width="3"/>',
 film: '<defs><pattern id="holes" width="5" height="16" patternUnits="userSpaceOnUse">' +
  '<rect width="5" height="8" rx="1" fill="#f8f7fd"/></pattern></defs>' +
  '<path fill="#18071a" fill-opacity=".92" fill-rule="evenodd" d="M0 0h200v400H0z M11 9h178v382H11z"/>' +
  '<path fill="url(#holes)" d="M3 16h5v368H3z M192 16h5v368h-5z"/>',
 pop: '<rect x="4" y="4" width="192" height="392" fill="none" stroke="#5c2662" stroke-width="8"/>' +
  '<rect x="9.5" y="9.5" width="181" height="381" fill="none" stroke="#fff" stroke-width="3"/>' +
  '<rect x="12" y="12" width="176" height="376" fill="none" stroke="#18071a" stroke-width="2"/>',
 starlight: '<rect x="3.5" y="3.5" width="193" height="393" fill="none" stroke="#602b87" stroke-opacity=".88" stroke-width="7"/>' +
  '<rect x="8.5" y="8.5" width="183" height="383" fill="none" stroke="#fff" stroke-opacity=".88" stroke-width="3"/>' +
  '<path fill="#fff" d="m171 16 2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>' +
  '<path fill="none" stroke="#fff" d="m183 24 1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/>' +
  '<path fill="#5c2662" d="m29 369 2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>' +
  '<path fill="none" stroke="#5c2662" d="m17 367 1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/>',
 checker: '<defs><pattern id="checker" width="16" height="16" patternUnits="userSpaceOnUse">' +
  '<rect width="16" height="16" fill="#f8f7fd"/><path fill="#18071a" d="M0 0h8v8H0z M8 8h8v8H8z"/></pattern></defs>' +
  '<path fill="url(#checker)" fill-rule="evenodd" d="M0 0h200v400H0z M12 12h176v376H12z"/>',
 gold: '<rect x="2" y="2" width="196" height="396" fill="none" stroke="#d4a94e" stroke-width="4"/>' +
  '<rect x="6.5" y="6.5" width="187" height="387" fill="none" stroke="#fff" stroke-opacity=".78" stroke-width="5"/>' +
  '<rect x="10" y="10" width="180" height="380" fill="none" stroke="#d4a94e" stroke-width="2"/>',
};

export const isCaseFrame = frame => typeof frame === 'string' && Object.hasOwn(frameArtwork, frame);

export function caseFrameUrl(frame){
 if(!isCaseFrame(frame))return '';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="200" height="400" viewBox="0 0 200 400" preserveAspectRatio="none">'+frameArtwork[frame]+'</svg>';
 return 'data:image/svg+xml,'+encodeURIComponent(svg);
}
