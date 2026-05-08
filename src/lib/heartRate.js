export const HR_ZONES = [
  { id:'rest',      label:'Riposo',     min:0,  max:50,  color:'#00B4D8', emoji:'😴' },
  { id:'warmup',    label:'Riscald.',   min:50, max:60,  color:'#00C853', emoji:'🟢' },
  { id:'aerobic',   label:'Aerobica',   min:60, max:70,  color:'#8BC34A', emoji:'💚' },
  { id:'cardio',    label:'Cardio',     min:70, max:80,  color:'#FFC107', emoji:'🟡' },
  { id:'anaerobic', label:'Anaerobica', min:80, max:90,  color:'#FF6B00', emoji:'🟠' },
  { id:'max',       label:'Massimale',  min:90, max:100, color:'#FF3B3B', emoji:'🔴' },
]

export function getZone(bpm, fcmax = 190) {
  const pct = (bpm / fcmax) * 100
  return HR_ZONES.find(z => pct >= z.min && pct < z.max) || HR_ZONES[HR_ZONES.length - 1]
}

export class HeartRateMonitor {
  constructor() {
    this.device   = null
    this.char     = null
    this.onBpm    = null
    this.onStatus = null
    this._samples = []
  }

  static isSupported() { return !!navigator.bluetooth }

  async connect() {
    if (!HeartRateMonitor.isSupported()) throw new Error('Web Bluetooth non supportato. Usa Chrome su Android.')
    this.onStatus?.('Ricerca dispositivi…')
    this.device = await navigator.bluetooth.requestDevice({
      filters: [{ services: ['heart_rate'] }],
      optionalServices: ['heart_rate']
    })
    this.device.addEventListener('gattserverdisconnected', () => {
      this.onStatus?.('Disconnesso'); this._cleanup()
    })
    this.onStatus?.(`Connessione a ${this.device.name || 'dispositivo'}…`)
    const server  = await this.device.gatt.connect()
    const service = await server.getPrimaryService('heart_rate')
    this.char     = await service.getCharacteristic('heart_rate_measurement')
    this.char.addEventListener('characteristicvaluechanged', this._handle.bind(this))
    await this.char.startNotifications()
    this._samples = []
    this.onStatus?.(`✅ ${this.device.name || 'Fascia HR'}`)
  }

  async disconnect() {
    try { if (this.char) await this.char.stopNotifications().catch(()=>{}) } catch {}
    try { if (this.device?.gatt?.connected) this.device.gatt.disconnect() } catch {}
    this._cleanup(); this.onStatus?.('Disconnesso')
  }

  getSamples() { return [...this._samples] }
  resetSamples() { this._samples = [] }

  _handle(e) {
    const v = e.target.value
    const bpm = (v.getUint8(0) & 0x01) ? v.getUint16(1, true) : v.getUint8(1)
    if (bpm > 20 && bpm < 250) {
      this.onBpm?.(bpm)
      this._samples.push({ t: Math.round(Date.now()/1000), bpm })
    }
  }

  _cleanup() { this.char = null }
}

export const hrMonitor = new HeartRateMonitor()
