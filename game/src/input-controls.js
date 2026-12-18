// Keyboard controls, mirroring the mouse: number keys pick the card with
// that number printed on it, B brews, E ends the turn, Enter starts/restarts.

export function bindKeyboardControls(handlers) {
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '9') handlers.pickCardAtIndex(Number(key) - 1);
    else if (key === 'b' || key === ' ') { event.preventDefault(); handlers.brew(); }
    else if (key === 'e') handlers.endTurn();
    else if (key === 'enter') handlers.confirm();
    else if (key === 'r') handlers.restart();
  });
}
