export class MatchVisibility {
  private present = false;
  private confirmed = false;
  private misses = 0;
  private hidden = false;

  get inMatch() { return this.present; }
  private get visible() { return this.confirmed && !this.hidden; }

  observe(hud: boolean): boolean {
    if (hud) {
      this.present = true;
      this.confirmed = true;
      this.misses = 0;
    } else if (this.present && ++this.misses >= 2) {
      this.reset();
    }
    return this.visible;
  }

  toggle(visible: boolean): boolean {
    if (!this.confirmed) return false;
    this.hidden = visible && !this.hidden;
    return this.visible;
  }

  interrupt() { this.misses = 0; }

  loseFocus() {
    this.confirmed = false;
    this.interrupt();
  }

  reset() {
    this.present = false;
    this.hidden = false;
    this.loseFocus();
  }
}
