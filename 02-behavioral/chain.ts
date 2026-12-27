export {}; // 👈 is file ko alag "module" banata hai, taaki doosri files ke naam se clash na ho

type IssueType = "password" | "refund" | "legal";

interface SupportRequest {
  customer: string;
  type: IssueType;
  amount: number;
}

// 1️⃣ Base handler: chain jodne ka kaam + default "agle ko do"
abstract class SupportHandler {
  protected nextHandler: SupportHandler | null;

  constructor() {
    this.nextHandler = null;
  }

  setNext(handler: SupportHandler): SupportHandler {
    this.nextHandler = handler;
    return handler; // 👈 AGLA handler return, taaki .setNext().setNext() chain bane
  }

  handle(req: SupportRequest): void {
    if (this.nextHandler !== null) {
      this.nextHandler.handle(req); // agle ko pass
    } else {
      console.log(`   😞 ${req.customer}: koi handle nahi kar paya`); // chain khatam
    }
  }
}

// 2️⃣ Concrete handlers: "mere bas ka hai? karo. nahi? aage do"
class BotHandler extends SupportHandler {
  handle(req: SupportRequest): void {
    if (req.type === "password") {
      console.log(`   🤖 Bot: ${req.customer}, password reset link bhej diya ✅`);
      return; // 👈 handle ho gaya, chain yahin RUK gayi
    }
    console.log("   🤖 Bot: Yeh mere bas ka nahi, agent ko de raha hoon...");
    super.handle(req); // 👈 parent ka handle() = agle ko pass
  }
}

class AgentHandler extends SupportHandler {
  handle(req: SupportRequest): void {
    if (req.type === "refund" && req.amount <= 5000) {
      console.log(`   🧑‍💼 Agent: ₹${req.amount} refund approve ✅`);
      return;
    }
    console.log("   🧑‍💼 Agent: Mere bas ka nahi, manager ko de raha hoon...");
    super.handle(req);
  }
}

class ManagerHandler extends SupportHandler {
  handle(req: SupportRequest): void {
    if (req.type === "refund" && req.amount <= 50000) {
      console.log(`   👔 Manager: ₹${req.amount} refund approve ✅`);
      return;
    }
    console.log("   👔 Manager: Yeh mere level se upar hai...");
    super.handle(req);
  }
}

// ⚖️ Homework 1: naya handler, chain ke end mein
class LegalTeamHandler extends SupportHandler {
  handle(req: SupportRequest): void {
    if (req.type === "legal") {
      console.log(`   ⚖️  Legal team: ${req.customer} ka case file kar liya ✅`);
      return;
    }
    console.log("   ⚖️  Legal team: Yeh legal matter nahi hai...");
    super.handle(req);
  }
}

// 3️⃣ Client: chain banao
const bot = new BotHandler();
const agent = new AgentHandler();
const manager = new ManagerHandler();
const legal = new LegalTeamHandler();

bot.setNext(agent).setNext(manager).setNext(legal); // bot → agent → manager → legal

const requests: SupportRequest[] = [
  { customer: "Priya", type: "password", amount: 0 },
  { customer: "Rahul", type: "refund", amount: 500 },
  { customer: "Sneha", type: "refund", amount: 20000 },
  { customer: "Amit", type: "refund", amount: 200000 },
  { customer: "Neha", type: "legal", amount: 0 },
];

console.log("===== Customer care chain =====");
for (const req of requests) {
  console.log(`\n📞 ${req.customer}: ${req.type}${req.amount ? " ₹" + req.amount : ""}`);
  bot.handle(req); // 👈 client sirf PEHLE handler ko jaanta hai
}

// 🤔 Homework 1 ka jawab:
//    - 1 nayi class: LegalTeamHandler
//    - Client mein 1 jagah: .setNext(legal)
//    - Bot/Agent/Manager: ZERO change ✅
//    - Neha ab "koi handle nahi" ki jagah Legal team tak pahunchti hai
//    - Amit (₹2 lakh) abhi bhi end tak jaata hai, kyunki Legal sirf legal cases leta hai

// ================= Homework 2: Express-style middleware 🌐 =================
console.log("\n===== Homework 2: Middleware chain =====");

interface HttpRequest {
  user: string | null; // null = login nahi kiya
  role: "admin" | "user";
  path: string;
}

// 1️⃣ Base middleware (alag naam, upar wale SupportHandler se mix na ho)
abstract class Middleware {
  protected nextMiddleware: Middleware | null;

  constructor() {
    this.nextMiddleware = null;
  }

  setNext(m: Middleware): Middleware {
    this.nextMiddleware = m;
    return m;
  }

  handle(req: HttpRequest): void {
    if (this.nextMiddleware !== null) {
      this.nextMiddleware.handle(req); // Express ka next() 😉
    }
  }
}

// 2️⃣ Concrete middlewares
class LoggerMiddleware extends Middleware {
  handle(req: HttpRequest): void {
    console.log(`   📝 GET ${req.path}`);
    super.handle(req); // 👈 kaam bhi kiya + HAMESHA aage bhi diya (Decorator jaisa)
  }
}

class AuthMiddleware extends Middleware {
  handle(req: HttpRequest): void {
    if (req.user === null) {
      console.log("   🔐 401 Login karo");
      return; // 🛑 ruk gaye
    }
    super.handle(req);
  }
}

class AdminMiddleware extends Middleware {
  handle(req: HttpRequest): void {
    if (req.path.startsWith("/admin") && req.role === "user") {
      console.log("   👑 403 Admin only");
      return; // 🛑 ruk gaye
    }
    super.handle(req);
  }
}

class Controller extends Middleware {
  handle(req: HttpRequest): void {
    console.log(`   🎯 200 OK: Welcome ${req.user}`); // chain ka end, aage kuch nahi
  }
}

// 3️⃣ Chain: Logger → Auth → Admin → Controller
const app = new LoggerMiddleware();
app.setNext(new AuthMiddleware()).setNext(new AdminMiddleware()).setNext(new Controller());

const httpRequests: HttpRequest[] = [
  { user: null, role: "user", path: "/profile" }, // 401
  { user: "Rahul", role: "user", path: "/admin/users" }, // 403
  { user: "Priya", role: "admin", path: "/admin/users" }, // 200
  { user: "Rahul", role: "user", path: "/profile" }, // 200
];

for (const req of httpRequests) {
  console.log(`\n🌐 Request: user=${req.user}, role=${req.role}`);
  app.handle(req);
}
