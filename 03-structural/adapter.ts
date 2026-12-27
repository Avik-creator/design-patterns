export {}; // 👈 is file ko alag "module" banata hai, taaki doosri files ke naam se clash na ho

interface PaymentProcessor {
  pay(amountInRupees: number): void;
}

class UpiProcessor implements PaymentProcessor {
  pay(amountInRupees: number): void {
    console.log(`📲 UPI se ₹${amountInRupees} pay kiya`);
  }
}

class GlobalPaySDK {
  makeTransaction(details: {
    amountInPaise: number;
    currency: string;
  }): boolean {
    if (details.amountInPaise > 10000000) {
      console.log(`🌍 GlobalPay: ${details.amountInPaise} paise DECLINED`);
      return false;
    }
    console.log(
      `🌍 GlobalPay: ${details.amountInPaise} paise (${details.currency}) processed`,
    );
    return true;
  }
}

class GlobalPayAdapter implements PaymentProcessor {
  private sdk: GlobalPaySDK; // 👈 composition, extends nahi

  constructor(sdk: GlobalPaySDK) {
    this.sdk = sdk;
  }

  pay(amountInRupees: number): void {
    // Translation 1: rupees → paise, aur argument ka shape
    const ok = this.sdk.makeTransaction({
      amountInPaise: amountInRupees * 100,
      currency: "INR",
    });
    // Translation 2: false → throw (hamare app ka error style)
    if (!ok) {
      throw new Error(`GlobalPay ne ₹${amountInRupees} decline kar diya`);
    }
  }
}

function placeOrder(processor: PaymentProcessor, amount: number): void {
  console.log(`🛒 Order: ₹${amount}`);
  processor.pay(amount);
  console.log("✅ Order confirmed\n");
}

placeOrder(new UpiProcessor(), 500);
placeOrder(new GlobalPayAdapter(new GlobalPaySDK()), 1200);

try {
  placeOrder(new GlobalPayAdapter(new GlobalPaySDK()), 200000); // limit se upar
} catch (e) {
  console.log("❌", (e as Error).message);
}

// ================= Homework 1: Logger Adapter =================
console.log("\n===== Logger Adapter =====\n");

// 1️⃣ Target: hamara app yahi interface samajhta hai
interface Logger {
  info(msg: string): void;
  error(msg: string): void;
}

// 2️⃣ Adaptee: third-party library, isko change nahi kar sakte
// Iska shape alag hai: info/error nahi, ek hi write({ level, msg, time })
class FancyLogger {
  write(entry: { level: "INFO" | "ERROR"; msg: string; time: string }): void {
    console.log(`[${entry.time}] ${entry.level}: ${entry.msg}`);
  }
}

// 3️⃣ Adapter: bahar se Logger dikhta hai, andar FancyLogger use karta hai
class FancyLoggerAdapter implements Logger {
  private fancy: FancyLogger; // 👈 Adaptee ko wrap karo, Logger ko nahi

  constructor(fancy: FancyLogger) {
    this.fancy = fancy;
  }

  info(msg: string): void {
    // Translation: info(msg) → write({ level: "INFO", msg, time })
    this.fancy.write({
      level: "INFO",
      msg,
      time: new Date().toLocaleTimeString(),
    });
  }

  error(msg: string): void {
    this.fancy.write({
      level: "ERROR",
      msg,
      time: new Date().toLocaleTimeString(),
    });
  }
}

// 4️⃣ Client: isko sirf Logger chahiye, FancyLogger ka naam bhi nahi pata
function processOrder(
  logger: Logger,
  processor: PaymentProcessor,
  amount: number,
): void {
  logger.info(`Processing order: ₹${amount}`);
  try {
    placeOrder(processor, amount);
    logger.info(`Order of ₹${amount} done`);
  } catch (e) {
    logger.error((e as Error).message); // 👈 error() bhi use hua
  }
}

const logger = new FancyLoggerAdapter(new FancyLogger());
processOrder(logger, new UpiProcessor(), 300);
processOrder(logger, new GlobalPayAdapter(new GlobalPaySDK()), 200000); // fail → error log

// ================= Homework 2: QuickPay Adapter =================
console.log("\n===== QuickPay Adapter =====\n");

// Adaptee: amount STRING mein leta hai, aur { status } object return karta hai
class QuickPay {
  send(amount: string): { status: "OK" | "FAILED" } {
    const n = Number(amount);
    if (n > 50000) return { status: "FAILED" };
    console.log(`⚡ QuickPay: ₹${amount} sent`);
    return { status: "OK" };
  }
}

// Adapter: bahar se PaymentProcessor, andar QuickPay
class QuickPayAdapter implements PaymentProcessor {
  private quickPay: QuickPay;

  constructor(quickPay: QuickPay) {
    this.quickPay = quickPay;
  }

  pay(amountInRupees: number): void {
    // Translation 1: number → string ("1499.5" nahi, "1499.50")
    const result = this.quickPay.send(amountInRupees.toFixed(2));

    // Translation 2: { status: "FAILED" } → throw
    if (result.status === "FAILED") {
      throw new Error(`QuickPay ne ₹${amountInRupees} reject kar diya`);
    }
  }
}

const quick = new QuickPayAdapter(new QuickPay());
processOrder(logger, quick, 1499.5); // OK → "1499.50"
processOrder(logger, quick, 75000); // FAILED → error log
