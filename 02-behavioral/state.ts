export {}; // 👈 is file ko alag "module" banata hai, taaki doosri files ke naam se clash na ho

// 1️⃣ State interface
interface OrderState {
  getStatus(): string;
  next(order: Order): void;
  cancel(order: Order): void;
}

// 2️⃣ Context: current state rakhta hai, kaam usko saunpta hai
class Order {
  private state: OrderState;
  private id: string;

  constructor(id: string) {
    this.id = id;
    this.state = new PlacedState(); // shuruaat hamesha "Placed" se
    console.log(`🧾 Order ${this.id}: ${this.state.getStatus()}`);
  }

  setState(state: OrderState): void {
    this.state = state;
    console.log(`   ➡️  Order ${this.id}: ${state.getStatus()}`);
  }

  next(): void {
    this.state.next(this); // 👈 koi if nahi! state ko saunp diya
  }

  cancel(): void {
    this.state.cancel(this);
  }
}

// 3️⃣ Concrete states: har ek apna behaviour + agli state khud decide kare
class PlacedState implements OrderState {
  getStatus(): string {
    return "📝 Placed";
  }

  next(order: Order): void {
    order.setState(new PreparingState());
  }

  cancel(order: Order): void {
    console.log("   ✅ Cancel ho gaya, poora refund 💰");
    order.setState(new CancelledState());
  }
}

class PreparingState implements OrderState {
  getStatus(): string {
    return "👨‍🍳 Preparing";
  }

  next(order: Order): void {
    order.setState(new ReadyForPickupState()); // 👈 Homework 1: ab Out for delivery nahi, Ready for pickup
  }

  cancel(order: Order): void {
    console.log("   ⚠️  Khaana ban raha tha, sirf 50% refund");
    order.setState(new CancelledState());
  }
}

// 🥡 Homework 1: naya state, Preparing aur Out for delivery ke beech
class ReadyForPickupState implements OrderState {
  getStatus(): string {
    return "🥡 Ready for pickup";
  }

  next(order: Order): void {
    order.setState(new OutForDeliveryState());
  }

  cancel(order: Order): void {
    console.log("   ❌ Khaana pack ho gaya, cancel nahi ho sakta");
  }
}

class OutForDeliveryState implements OrderState {
  getStatus(): string {
    return "🛵 Out for delivery";
  }

  next(order: Order): void {
    order.setState(new DeliveredState());
  }

  cancel(order: Order): void {
    console.log("   ❌ Rider raaste mein hai, ab cancel nahi ho sakta");
  }
}

class DeliveredState implements OrderState {
  getStatus(): string {
    return "✅ Delivered";
  }

  next(order: Order): void {
    console.log("   ℹ️  Order already deliver ho chuka hai");
  }

  cancel(order: Order): void {
    console.log(
      "   ❌ Delivered order cancel nahi hota. Help section try karo",
    );
  }
}

class CancelledState implements OrderState {
  getStatus(): string {
    return "🚫 Cancelled";
  }

  next(order: Order): void {
    console.log("   ❌ Cancelled order aage nahi badh sakta");
  }

  cancel(order: Order): void {
    console.log("   ℹ️  Pehle hi cancel ho chuka hai");
  }
}

// ---------- Use karo ----------
console.log("===== Order 1: happy path =====");
const o1 = new Order("#101");
o1.next();
o1.next();
o1.next(); // 🥡 Ready for pickup (naya step)
o1.next();
o1.next(); // delivered ke baad?
o1.cancel();

console.log("\n===== Order 2: jaldi cancel =====");
const o2 = new Order("#102");
o2.cancel();
o2.next();

console.log("\n===== Order 3: preparing mein cancel =====");
const o3 = new Order("#103");
o3.next();
o3.cancel();

console.log("\n===== Order 4: pack hone ke baad + rider ke paas cancel =====");
const o4 = new Order("#104");
o4.next();
o4.next(); // 🥡 Ready for pickup
o4.cancel(); // nahi hoga: pack ho gaya
o4.next();
o4.cancel(); // nahi hoga: rider raaste mein
o4.next();

// 🤔 Homework 1 ka jawab: kitni classes chhui?
//    - 1 nayi class: ReadyForPickupState
//    - 1 line badli: PreparingState.next()
//    - Order class: ZERO change ✅
//    If-else version mein: next() + cancel() + har doosre method mein naya "else if" jodna padta.

// ================= Homework 2: Music Player 🎵 =================
console.log("\n===== Homework 2: Music Player =====\n");

// 1️⃣ State interface
interface PlayerState {
  play(player: MusicPlayer): void;
  pause(player: MusicPlayer): void;
  stop(player: MusicPlayer): void;
}

// 2️⃣ Context
class MusicPlayer {
  private state: PlayerState;
  private song: string;

  constructor(song: string) {
    this.song = song;
    this.state = new StoppedState();
  }

  getSong(): string {
    return this.song;
  }

  setState(state: PlayerState): void {
    this.state = state;
  }

  play(): void {
    this.state.play(this);
  }

  pause(): void {
    this.state.pause(this);
  }

  stop(): void {
    this.state.stop(this);
  }
}

// 3️⃣ Concrete states
class StoppedState implements PlayerState {
  play(player: MusicPlayer): void {
    console.log(`▶️  ${player.getSong()} shuru se play`);
    player.setState(new PlayingState());
  }

  pause(player: MusicPlayer): void {
    console.log("🤷 Kuch chal hi nahi raha");
  }

  stop(player: MusicPlayer): void {
    console.log("⏹️  Already stopped");
  }
}

class PlayingState implements PlayerState {
  play(player: MusicPlayer): void {
    console.log("🎶 Already playing");
  }

  pause(player: MusicPlayer): void {
    console.log("⏸️  Paused");
    player.setState(new PausedState());
  }

  stop(player: MusicPlayer): void {
    console.log("⏹️  Stopped");
    player.setState(new StoppedState());
  }
}

class PausedState implements PlayerState {
  play(player: MusicPlayer): void {
    console.log(`▶️  ${player.getSong()} wahin se resume`); // 👈 Stopped se alag message
    player.setState(new PlayingState());
  }

  pause(player: MusicPlayer): void {
    console.log("⏸️  Already paused");
  }

  stop(player: MusicPlayer): void {
    console.log("⏹️  Stopped");
    player.setState(new StoppedState());
  }
}

const player = new MusicPlayer("Kesariya 🎶");
player.pause(); // kuch chal hi nahi raha
player.play(); // shuru se
player.pause();
player.play(); // resume (shuru se nahi!)
player.stop();
player.stop(); // already stopped
