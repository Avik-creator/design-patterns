export {}; // 👈 is file ko alag "module" banata hai, taaki doosri files ke naam se clash na ho

// 1️⃣ Subsystems: har ek apna kaam jaanta hai, doosron ke baare mein kuch nahi
class RestaurantService {
  checkAvailability(item: string): boolean {
    console.log(`  🍳 Restaurant: "${item}" available hai?`);
    return item !== "Biryani"; // Biryani khatam ho gayi 😅
  }
  prepareFood(item: string): void {
    console.log(`  🍳 Restaurant: "${item}" ban raha hai`);
  }
}

class PaymentService {
  private txnCount: number;

  constructor() {
    this.txnCount = 0;
  }

  charge(amount: number): string {
    this.txnCount++;
    console.log(`  💳 Payment: ₹${amount} charged`);
    return `TXN${this.txnCount}`;
  }

  // Homework 1: naya subsystem method
  refund(txnId: string): void {
    console.log(`  💸 Payment: ${txnId} ka refund start hua`);
  }
}

class DeliveryService {
  assignPartner(): string {
    const partner = "Ramesh";
    console.log(`  🛵 Delivery: ${partner} assign hua`);
    return partner;
  }
}

class NotificationService {
  send(msg: string): void {
    console.log(`  🔔 Notification: ${msg}`);
  }
}

// 2️⃣ Facade: saare subsystems ko jaanta hai, sahi order mein chalata hai
class OrderFacade {
  private restaurant: RestaurantService;
  private payment: PaymentService;
  private delivery: DeliveryService;
  private notification: NotificationService;

  constructor() {
    this.restaurant = new RestaurantService();
    this.payment = new PaymentService();
    this.delivery = new DeliveryService();
    this.notification = new NotificationService();
  }

  placeOrder(item: string, amount: number): void {
    console.log(`🛒 Order: ${item}`);

    // Step 1: guard clause, item hai hi nahi toh paisa mat kaato
    if (!this.restaurant.checkAvailability(item)) {
      throw new Error(`"${item}" abhi available nahi hai`);
    }
    // Step 2 → 5: sahi order mein
    const txnId = this.payment.charge(amount);
    this.restaurant.prepareFood(item);
    const partner = this.delivery.assignPartner();
    this.notification.send(
      `Order confirmed (${txnId}), ${partner} aa raha hai 🚀`,
    );

    console.log("✅ Done\n");
  }

  // Homework 1: naya simple darwaza, client ko andar ka pata nahi
  cancelOrder(txnId: string): void {
    console.log(`🚫 Cancel: ${txnId}`);
    this.payment.refund(txnId);
    this.notification.send("Order cancel hua, refund 3-5 din mein 💰");
    console.log("✅ Cancelled\n");
  }
}

// 3️⃣ Client: sirf EK class, sirf EK method
const swiggy = new OrderFacade();
swiggy.placeOrder("Paneer Butter Masala", 250);

try {
  swiggy.placeOrder("Biryani", 300);
} catch (e) {
  console.log("❌", (e as Error).message);
}

swiggy.cancelOrder("TXN1");

// ================= Homework 2: Movie Night Facade 🎬 =================
console.log("===== Movie Night =====\n");

// 1️⃣ Subsystems
class Lights {
  dim(): void {
    console.log("  💡 Lights: dim kar di");
  }
  on(): void {
    console.log("  💡 Lights: on");
  }
}

class Projector {
  start(movie: string): void {
    console.log(`  📽️ Projector: "${movie}" shuru`);
  }
  stop(): void {
    console.log("  📽️ Projector: band");
  }
}

class SoundSystem {
  setVolume(level: number): void {
    console.log(`  🔊 Sound: volume ${level}`);
  }
  off(): void {
    console.log("  🔊 Sound: off");
  }
}

class PopcornMaker {
  pop(): void {
    console.log("  🍿 Popcorn: ban gaya");
  }
}

// 2️⃣ Facade: 4 remotes ki jagah ek button
class MovieNightFacade {
  private lights: Lights;
  private projector: Projector;
  private sound: SoundSystem;
  private popcorn: PopcornMaker;

  constructor() {
    this.lights = new Lights();
    this.projector = new Projector();
    this.sound = new SoundSystem();
    this.popcorn = new PopcornMaker();
  }

  startMovie(movie: string): void {
    console.log(`🎬 Movie night: ${movie}`);
    this.popcorn.pop();
    this.lights.dim();
    this.sound.setVolume(20);
    this.projector.start(movie);
    console.log("");
  }

  endMovie(): void {
    console.log("🏁 Movie khatam");
    this.projector.stop(); // ulta order: jo last mein shuru hua, wo pehle band
    this.sound.off();
    this.lights.on();
  }
}

// 3️⃣ Client
const night = new MovieNightFacade();
night.startMovie("3 Idiots");
night.endMovie();
