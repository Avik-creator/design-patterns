export {}; // 👈 is file ko alag "module" banata hai, taaki doosri files ke naam se clash na ho

interface Coffee {
  cost(): number;
  description(): string;
}

class SimpleCoffee implements Coffee {
  cost(): number {
    return 100;
  }
  description(): string {
    return "Coffee";
  }
}

abstract class CoffeeDecorator implements Coffee {
  protected coffee: Coffee; // 👈 jise lapet rahe hain (wrap)

  constructor(coffee: Coffee) {
    this.coffee = coffee;
  }

  abstract cost(): number;
  abstract description(): string;
}

class Milk extends CoffeeDecorator {
  cost(): number {
    return this.coffee.cost() + 30; // andar wale ka daam + mera daam
  }
  description(): string {
    return this.coffee.description() + " + Milk";
  }
}

class Sugar extends CoffeeDecorator {
  cost(): number {
    return this.coffee.cost() + 10;
  }
  description(): string {
    return this.coffee.description() + " + Sugar";
  }
}

class Cream extends CoffeeDecorator {
  cost(): number {
    return this.coffee.cost() + 50;
  }
  description(): string {
    return this.coffee.description() + " + Cream";
  }
}

class Caramel extends CoffeeDecorator {
  cost(): number {
    return this.coffee.cost() + 40;
  }
  description(): string {
    return this.coffee.description() + " + Caramel";
  }
}

function printBill(coffee: Coffee): void {
  console.log(`☕ ${coffee.description()} = ₹${coffee.cost()}`);
}

printBill(new SimpleCoffee());
printBill(new Milk(new SimpleCoffee()));
printBill(new Sugar(new Milk(new SimpleCoffee())));
printBill(new Cream(new Sugar(new Milk(new SimpleCoffee()))));
printBill(new Milk(new Milk(new SimpleCoffee()))); // double milk, koi nayi class nahi!
printBill(new Caramel(new Milk(new Milk(new SimpleCoffee()))));

// ================= Homework 2: Notifier Decorator =================
console.log("\n===== Notifier Decorator =====\n");

// 1️⃣ Component
interface Notifier {
  send(msg: string): void;
}

// 2️⃣ Concrete Component: base notifier, email hamesha jaata hai
class EmailNotifier implements Notifier {
  send(msg: string): void {
    console.log(`📧 Email: ${msg}`);
  }
}

// 3️⃣ Base Decorator: Notifier BHI hai, andar ek Notifier RAKHTA bhi hai
abstract class NotifierDecorator implements Notifier {
  protected notifier: Notifier;

  constructor(notifier: Notifier) {
    this.notifier = notifier;
  }

  abstract send(msg: string): void;
}

// 4️⃣ Concrete Decorators: pehle andar wala bheje, phir main apna bhejun
class SmsDecorator extends NotifierDecorator {
  send(msg: string): void {
    this.notifier.send(msg); // 👈 andar wale ka kaam
    console.log(`📱 SMS: ${msg}`); // 👈 mera extra kaam
  }
}

class WhatsAppDecorator extends NotifierDecorator {
  send(msg: string): void {
    this.notifier.send(msg);
    console.log(`💬 WhatsApp: ${msg}`);
  }
}

// Client: isko sirf Notifier chahiye, kitni layers hain pata nahi
function notifyCustomer(notifier: Notifier, msg: string): void {
  notifier.send(msg);
  console.log("");
}

notifyCustomer(new EmailNotifier(), "Order placed"); // sirf email
notifyCustomer(new SmsDecorator(new EmailNotifier()), "Out for delivery"); // email + sms
notifyCustomer(
  new WhatsAppDecorator(new SmsDecorator(new EmailNotifier())),
  "Order shipped!",
); // email + sms + whatsapp

// User settings se runtime pe decide karo
const userPrefs = { sms: false, whatsapp: true };
let notifier: Notifier = new EmailNotifier();
if (userPrefs.sms) notifier = new SmsDecorator(notifier);
if (userPrefs.whatsapp) notifier = new WhatsAppDecorator(notifier);
notifyCustomer(notifier, "Delivered ✅"); // email + whatsapp
