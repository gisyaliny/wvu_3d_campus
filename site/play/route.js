// Elapsed time counts active real time, independent of the physics catch-up cap.
export function createRoute(stops, storage) {
  const key = 'wvu-ride.woodburn.v1';
  const record = () => {
    try { return Number(storage()?.getItem(key)) || Infinity; }
    catch { return Infinity; }
  };
  return {
    index:0, active:true, elapsed:0, running:false, best:record(),
    get target() { return this.active ? stops[this.index] ?? null : null; },
    restart() {
      this.index=0;
      this.elapsed=0;
      this.running=false;
      this.active=true;
    },
    tick(p, dt) {
      const target=this.target;
      if (!target) return;
      if (Math.abs(p.speed)>.01) this.running=true;
      if (this.running) this.elapsed+=dt;
      if (Math.hypot(p.x-target.x,p.z-target.z)>target.radius) return;
      this.index++;
      if (this.target) return target.name+' reached';
      this.running=false;
      if (this.elapsed<this.best) {
        this.best=this.elapsed;
        try { storage()?.setItem(key,String(this.best)); } catch { /* storage optional */ }
      }
      return 'Loop complete · '+this.elapsed.toFixed(1)+' s';
    },
  };
}
