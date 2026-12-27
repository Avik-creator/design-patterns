export {}; // 👈 is file ko alag "module" banata hai, taaki doosri files ke naam se clash na ho

// 1️⃣ Strategy interface
interface PaymentStrategy {
  pay(amount: number): void;
}

// 2️⃣ Concrete strategies
class UpiPayment implements PaymentStrategy {
  upiId: string;

  constructor(upiId: string) {
    this.upiId = upiId;
  }

  pay(amount: number): void {
    console.log(`📲 UPI (${this.upiId}) se ₹${amount} pay kiya`);
  }
}

class CardPayment implements PaymentStrategy {
  cardNumber: string;

  constructor(cardNumber: string) {
    this.cardNumber = cardNumber;
  }

  pay(amount: number): void {
    const fee = amount * 0.02;
    const last4 = this.cardNumber.slice(-4);
    console.log(
      `💳 Card ****${last4} se ₹${amount + fee} pay kiya (2% fee: ₹${fee})`,
    );
  }
}

class CodPayment implements PaymentStrategy {
  pay(amount: number): void {
    console.log(`💵 COD: delivery pe ₹${amount + 30} dena (₹30 COD charge)`);
  }
}

class WalletPayment implements PaymentStrategy {
  balance: number;

  constructor(balance: number) {
    this.balance = balance;
  }

  pay(amount: number): void {
    // Guard clause: galat case shuru mein hi rok do
    if (amount > this.balance) {
      // throw = kaam yahin ruk jaata hai, Checkout "Order confirmed" nahi bolega
      throw new Error(`Wallet mein paisa kam hai (balance: ₹${this.balance})`);
    }
    this.balance -= amount;
    console.log(
      `👛 Wallet se ₹${amount} pay kiya, bacha balance: ₹${this.balance}`,
    );
  }
}

// 🏷️ Discount strategies: chhoti hain aur koi data yaad nahi rakhti, isliye class nahi, sirf function
type DiscountFn = (amount: number) => number;

const noDiscount: DiscountFn = (amt) => amt;
const festiveDiscount: DiscountFn = (amt) => amt * 0.8; // 20% off
const flat100Discount: DiscountFn = (amt) => (amt > 500 ? amt - 100 : amt); // ₹500 se upar ₹100 off

class Checkout {
  private strategy: PaymentStrategy;
  private discount: DiscountFn; // 👈 doosri strategy

  // discount optional hai: na do toh noDiscount lagega, purane calls waise hi chalenge
  constructor(strategy: PaymentStrategy, discount: DiscountFn = noDiscount) {
    this.strategy = strategy;
    this.discount = discount;
  }

  setStrategy(strategy: PaymentStrategy): void {
    this.strategy = strategy;
  }

  setDiscount(discount: DiscountFn): void {
    this.discount = discount;
  }

  placeOrder(amount: number): void {
    console.log(`🛒 Order total: ₹${amount}`);

    // Step 1: pehle discount strategy
    const finalAmount = this.discount(amount);
    if (finalAmount !== amount) {
      console.log(`🏷️ Discount ke baad: ₹${finalAmount}`);
    }

    // Step 2: phir payment strategy
    this.strategy.pay(finalAmount); // 👈 koi if-else nahi! "jo bhi strategy hai, tum pay karo"
    console.log("✅ Order confirmed\n");
  }
}
// ---------- Use karo ----------
const checkout = new Checkout(new UpiPayment("rahul@okaxis"));
checkout.placeOrder(500);

checkout.setStrategy(new CardPayment("4111222233334444"));
checkout.placeOrder(500);

checkout.setStrategy(new CodPayment());
checkout.placeOrder(500);

checkout.setStrategy(new WalletPayment(1000));
checkout.placeOrder(500);

try {
  checkout.placeOrder(800); // balance sirf ₹500 bacha hai → error aana chahiye
} catch (e) {
  console.log("❌", (e as Error).message);
}

// ---------- Challenge: do strategies ek saath (payment + discount) ----------
console.log("\n===== Discount + Payment =====\n");

const sale = new Checkout(new UpiPayment("rahul@okaxis"), festiveDiscount);
sale.placeOrder(1000); // 20% off → ₹800, UPI se

sale.setDiscount(flat100Discount);
sale.setStrategy(new CardPayment("4111222233334444"));
sale.placeOrder(1000); // ₹100 off → ₹900, Card se (2% fee bhi)

sale.setDiscount(noDiscount);
sale.placeOrder(1000); // koi discount nahi
