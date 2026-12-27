export {}; // 👈 is file ko alag "module" banata hai, taaki doosri files ke naam se clash na ho

// 🌉 Bridge Pattern: Remote (abstraction) × Device (implementation)
// extends se combinations ki class explosion hoti hai, isliye field se jodo

// 1️⃣ Implementation side: devices
interface Device {
  getName(): string;
  isOn(): boolean;
  turnOn(): void;
  turnOff(): void;
  getVolume(): number;
  setVolume(v: number): void;
}

class TV implements Device {
  private on: boolean;
  private volume: number;

  constructor() {
    this.on = false;
    this.volume = 10;
  }

  getName(): string {
    return "📺 TV";
  }
  isOn(): boolean {
    return this.on;
  }
  turnOn(): void {
    this.on = true;
  }
  turnOff(): void {
    this.on = false;
  }
  getVolume(): number {
    return this.volume;
  }
  setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(100, v)); // 0-100 ke beech
  }
}

class Speaker implements Device {
  private on: boolean;
  private volume: number;

  constructor() {
    this.on = false;
    this.volume = 30;
  }

  getName(): string {
    return "🔊 Speaker";
  }
  isOn(): boolean {
    return this.on;
  }
  turnOn(): void {
    this.on = true;
  }
  turnOff(): void {
    this.on = false;
  }
  getVolume(): number {
    return this.volume;
  }
  setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(100, v));
  }
}

// 2️⃣ Abstraction side: remotes
class Remote {
  protected device: Device; // 👈 YAHI BRIDGE HAI: extends nahi, field

  constructor(device: Device) {
    this.device = device;
  }

  togglePower(): void {
    if (this.device.isOn()) this.device.turnOff();
    else this.device.turnOn();
    console.log(`${this.device.getName()} power: ${this.device.isOn() ? "ON" : "OFF"}`);
  }

  volumeUp(): void {
    this.device.setVolume(this.device.getVolume() + 10);
    console.log(`${this.device.getName()} volume: ${this.device.getVolume()}`);
  }
}

class SmartRemote extends Remote {
  mute(): void {
    this.device.setVolume(0); // protected hai, isliye child use kar sakta hai
    console.log(`${this.device.getName()} 🔇 muted`);
  }
}

// 3️⃣ Koi bhi remote + koi bhi device = mix & match
const tvRemote = new Remote(new TV());
tvRemote.togglePower();
tvRemote.volumeUp();

console.log("---");
const speakerSmart = new SmartRemote(new Speaker());
speakerSmart.togglePower();
speakerSmart.volumeUp();
speakerSmart.mute();

// 🤔 AC add karna ho toh? Sirf ek nayi class `AC implements Device`.
//    Remote / SmartRemote mein ZERO change. Dono side alag-alag badhti hain.
