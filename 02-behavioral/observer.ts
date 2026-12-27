export {}; // 👈 is file ko alag "module" banata hai, taaki doosri files ke naam se clash na ho

// 1️⃣ Observer: jo bhi khabar chahta hai, yeh method rakhe
interface Subscriber {
  update(channelName: string, videoTitle: string): void;
}

// 2️⃣ Subject: jiske paas list hai
interface Subject {
  subscribe(s: Subscriber): void;
  unsubscribe(s: Subscriber): void;
  notifySubscribers(videoTitle: string): void;
}

class YouTubeChannel implements Subject {
  private name: string;
  private subscribers: Subscriber[]; // 👈 sirf interface jaanta hai, kaun hai pata nahi

  constructor(name: string) {
    this.name = name;
    this.subscribers = [];
  }

  subscribe(s: Subscriber): void {
    this.subscribers.push(s);
  }

  unsubscribe(s: Subscriber): void {
    this.subscribers = this.subscribers.filter((sub) => sub !== s);
  }

  notifySubscribers(videoTitle: string): void {
    for (const sub of this.subscribers) {
      sub.update(this.name, videoTitle); // 👈 sabko ek hi baat: "update ho jao"
    }
  }

  uploadVideo(title: string): void {
    console.log(
      `\n🎬 ${this.name} ne upload kiya: "${title}" (${this.subscribers.length} subscribers)`,
    );
    this.notifySubscribers(title); // badlaav hua → sabko batao
  }
}

// 3️⃣ Concrete observers: har ek khabar ke saath alag kaam karta hai
class MobileApp implements Subscriber {
  private user: string;

  constructor(user: string) {
    this.user = user;
  }

  update(channelName: string, videoTitle: string): void {
    console.log(
      `   📱 [${this.user} ka phone] 🔔 ${channelName}: ${videoTitle}`,
    );
  }
}

class EmailSubscriber implements Subscriber {
  private email: string;

  constructor(email: string) {
    this.email = email;
  }

  update(channelName: string, videoTitle: string): void {
    console.log(
      `   📧 [${this.email}] Naya video from ${channelName}: ${videoTitle}`,
    );
  }
}

class SmartTV implements Subscriber {
  update(channelName: string, videoTitle: string): void {
    console.log(`   📺 [Smart TV] Home screen pe add: ${videoTitle}`);
  }
}

// ---------- Use karo ----------
const channel = new YouTubeChannel("CodeWithRahul");

const priyaPhone = new MobileApp("Priya");
const amitEmail = new EmailSubscriber("amit@gmail.com");
const livingRoomTV = new SmartTV();

channel.subscribe(priyaPhone);
channel.subscribe(amitEmail);
channel.subscribe(livingRoomTV);

channel.uploadVideo("Design Patterns in 10 min");

channel.unsubscribe(amitEmail); // Amit bore ho gaya 😅
channel.uploadVideo("Observer Pattern explained");

// ================= Homework 1: Ek observer, do channels =================
console.log("\n===== Homework 1: Priya, do channels =====");

const cookChannel = new YouTubeChannel("CookWithMaa");
cookChannel.subscribe(priyaPhone); // 👈 wahi priyaPhone object, ab do lists mein

channel.uploadVideo("Composite Pattern 🌳");
cookChannel.uploadVideo("Rajma Chawal 🍛");

// Jawab: update(channelName, videoTitle). Har channel apna this.name bhejta hai,
// isliye Priya ke phone ko pata chalta hai khabar kahan se aayi.

// ================= Homework 2: Flipkart "Notify Me" 🛒 =================
console.log("\n===== Homework 2: Flipkart Notify Me =====\n");

// 1️⃣ Observer
interface StockObserver {
  onBackInStock(productName: string): void;
}

// 2️⃣ Subject
class Product {
  private name: string;
  private stock: number;
  private observers: StockObserver[];

  constructor(name: string, stock: number) {
    this.name = name;
    this.stock = stock;
    this.observers = [];
  }

  notifyMe(o: StockObserver): void {
    this.observers.push(o);
  }

  cancel(o: StockObserver): void {
    this.observers = this.observers.filter((obs) => obs !== o);
  }

  setStock(n: number): void {
    const wasOutOfStock = this.stock === 0; // 👈 PEHLE purani value yaad rakho
    this.stock = n;
    console.log(`📦 ${this.name} stock: ${n}`);

    if (wasOutOfStock && n > 0) {
      for (const o of this.observers) {
        o.onBackInStock(this.name);
      }
      this.observers = []; // one-time alert: sabko bata diya, list khaali
    }
  }
}

// 3️⃣ Concrete observer
class CustomerApp implements StockObserver {
  private name: string;

  constructor(name: string) {
    this.name = name;
  }

  onBackInStock(productName: string): void {
    console.log(`   🛒 ${this.name}, ${productName} wapas aa gaya! Jaldi order karo`);
  }
}

const iphone = new Product("iPhone 16", 0);
const rahul = new CustomerApp("Rahul");
const sneha = new CustomerApp("Sneha");
const amit = new CustomerApp("Amit");

iphone.notifyMe(rahul);
iphone.notifyMe(sneha);
iphone.notifyMe(amit);
iphone.cancel(amit); // Amit ne kahin aur se le liya 😅

iphone.setStock(0); // kuch nahi (abhi bhi 0)
iphone.setStock(5); // 🛒 Rahul, 🛒 Sneha (Amit nahi)
iphone.setStock(10); // kuch nahi: pehle se stock tha + list khaali
iphone.setStock(0); // sold out
iphone.setStock(3); // 0 → 3, par list khaali, toh kisi ko nahi
