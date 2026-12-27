# 📘 Design Patterns: Revision Notes (Hinglish)

> Language: **TypeScript**. Chalane ke liye: `node file.ts` (Node 26, kuch install nahi karna)

---

## 📑 Index

0. Design Pattern kya hai?
1. Singleton
2. Factory (Simple Factory + Factory Method)
3. Builder
4. Prototype
5. Abstract Factory
6. 🏁 Creational summary
7. Strategy (Behavioral)
8. Adapter (Structural)
9. Decorator (Structural)
10. Facade (Structural)
11. Proxy (Structural)
12. Composite (Structural) + Recursion
13. Bridge (Structural, brief)
14. Flyweight (Structural, brief)
15. 🏁 Structural summary
16. Observer (Behavioral)
17. Command (Behavioral) + undo/redo
18. State (Behavioral)
19. Chain of Responsibility (Behavioral) + middleware
20. 🏁 Behavioral summary
21. 🧩 Baaki 6 GoF: Template Method, Iterator, Mediator, Memento, Visitor, Interpreter
22. 🗺️ Saare 23 patterns + "Kaunsa pattern?" decision guide + confuse hone wale jode
23. Concept: `this` kya hai?
24. Concept: Reference vs Copy (shallow/deep, reassign/mutate, defensive copy)
25. Concept: `throw` vs `console.log`
26. Node + TypeScript tips
27. Quick revision table
28. 🌐 Interactive website (`index.html`)

---

## 0️⃣ Design Pattern kya hai?

**Design pattern** = ek common problem ka **tested solution**, jo developers saalon se use karte aa rahe hain.
Ye ready-made code nahi hai, ek **soch ka tareeka (template)** hai.

> Ghar banate waqt har baar "door kaise banaun" naye sire se nahi sochte, standard design follow karte ho. Patterns bhi waise hi hain.

### 3 Families (GoF: "Gang of Four" book)

```
                         DESIGN PATTERNS
                               │
        ┌──────────────────────┼──────────────────────┐
        │                      │                      │
   CREATIONAL             STRUCTURAL             BEHAVIORAL
 "Object kaise          "Objects kaise         "Objects aapas mein
   banta hai?"           jude hain?"           kaise baat karte hain?"
        │                      │                      │
   • Singleton ✅         • Adapter ✅           • Strategy ✅
   • Factory ✅           • Decorator ✅         • Observer ✅
   • Builder ✅           • Facade ✅            • Command ✅
   • Prototype ✅         • Proxy ✅             • State ✅
   • Abstract Factory ✅  • Composite ✅         • Chain of Responsibility ✅
                          • Bridge ✅ (brief)
                          • Flyweight ✅ (brief)
```

**Learning order:** Singleton → Factory → Builder → Strategy → Observer → Adapter → Decorator → Facade → baaki

---

## 1️⃣ Singleton Pattern (Creational)

📁 File: `01-creational/singleton.ts`

### Ek line mein
Poore app mein is class ka **sirf EK hi object** banega, aur sab usi ko use karenge.

### Real life 🏛️
Desh ka ek hi Prime Minister hota hai. Har ministry apna alag PM bana le toh chaos ho jayega.

### Problem ❌
```
 file1.ts → new Database() → Connection #1
 file2.ts → new Database() → Connection #2     💸 50 connections, memory waste,
 file3.ts → new Database() → Connection #3        config bhi alag-alag ho sakti hai
```

### Solution ✅: 3 steps
1. `private static instance`: class ke andar ek jagah jahan ek hi object rahega
2. `private constructor`: bahar se koi `new` nahi kar payega
3. `static getInstance()`: object lene ka **ek hi darwaza**

### Flow diagram

```
   Database.getInstance() call hua
               │
               ▼
     ┌─────────────────────┐
     │ instance === null ? │
     └─────────────────────┘
          │            │
        HAAN          NAHI
   (pehli baar)    (pehle se bana hai)
          │            │
          ▼            │
   new Database()      │
   instance mein       │
   save karo           │
          │            │
          └─────┬──────┘
                ▼
       return instance   ← har baar SAME object
```

```
 file1.ts ──┐
 file2.ts ──┼──► Database.getInstance() ──► [ ek hi Database object ]
 file3.ts ──┘
```

### Code
```ts
class Database {
  private static instance: Database | null = null;   // Step 1
  connectionId: number;

  private constructor() {                             // Step 2
    this.connectionId = Math.floor(Math.random() * 10000);
    console.log(`Connection bana, id = ${this.connectionId}`);
  }

  static getInstance(): Database {                    // Step 3
    if (Database.instance === null) {
      Database.instance = new Database();             // lazy initialization
    }
    return Database.instance;
  }

  query(sql: string): void {
    console.log(`[DB #${this.connectionId}] ${sql}`);
  }
}

const db1 = Database.getInstance();
const db2 = Database.getInstance();
console.log("Same object?", db1 === db2); // true
```

### 📌 Yaad rakho
| ✅ Kab use karein | ⚠️ Dikkatein |
|---|---|
| DB connection pool, Logger, Config, Cache | Ye basically **global variable** hai fancy kapdon mein |
| Jab sach mein ek hi shared resource chahiye | Code tightly coupled ho jata hai |
| | Testing mein mock karna mushkil |

💡 **JS tip:** `export const db = new Database()` bhi singleton jaisa kaam karta hai, kyunki module ek hi baar load hota hai.

🎤 **Interview:** *"Singleton ensures a class has only one instance and provides a global access point to it."*

---

## 2️⃣ Factory Pattern (Creational)

📁 File: `01-creational/factory.ts`

### Ek line mein
Object banane ka kaam ek alag jagah (**factory**) ko de do. Tum bas bolo **KYA** chahiye, **KAISE** banega ye factory jaane.

### Real life 🍽️
Restaurant mein waiter ko bolte ho "ek Paneer Tikka". Khud kitchen mein jaake nahi banate. **Kitchen = Factory**.

### Problem ❌
```ts
// Ye if-else har us file mein copy hoga jahan notification bhejna hai
if (type === "email") new EmailNotification();
else if (type === "sms") new SMSNotification();
```
WhatsApp add karna hai? **10 files** mein if-else badlo. 😩

---

### (a) Simple Factory

#### Flow diagram
```
   orderPlaced("sms")
          │
          ▼
 NotificationFactory.create("sms")
          │
          ▼
   ┌─────────────┐
   │   switch    │
   └─────────────┘
     │     │     │
  "email" "sms" "whatsapp"
     │     │     │
     ▼     ▼     ▼
  Email   SMS   WhatsApp
          │
          ▼
  return Notification   ← client ko sirf INTERFACE dikhta hai,
          │                concrete class ka naam nahi pata
          ▼
  notification.send(...)
```

#### Structure
```
              «interface»
             Notification
            + send(to, msg)
                  ▲
       ┌──────────┼──────────────┐
       │          │              │
 EmailNotif.  SMSNotif.   WhatsAppNotif.


 NotificationFactory
 + create(channel) ──── banata hai ────► Notification
```

#### Code
```ts
interface Notification {
  send(to: string, message: string): void;
}

class EmailNotification implements Notification {
  send(to: string, message: string): void {
    console.log(`📧 Email to ${to}: ${message}`);
  }
}
// SMSNotification, WhatsAppNotification bhi same tarah

type Channel = "email" | "sms" | "whatsapp";

class NotificationFactory {
  static create(channel: Channel): Notification {
    switch (channel) {
      case "email":    return new EmailNotification();
      case "sms":      return new SMSNotification();
      case "whatsapp": return new WhatsAppNotification();
      default:
        throw new Error(`Unknown channel: ${channel}`);  // safety net
    }
  }
}

function orderPlaced(channel: Channel): void {
  const notification = NotificationFactory.create(channel);
  notification.send("rahul", "order placed");
}
```

💡 `default: throw` acchi habit hai: agar data bahar se (API) aaye aur galat ho, toh crash saaf message ke saath hoga.

---

### (b) Factory METHOD (GoF wala official version)

#### Kahani 🚚🚢
Courier company ka process **hamesha same** hai:
```
1. Parcel pack karo
2. Gaadi lo aur deliver karo     ← sirf YE step badalta hai (Truck / Ship / Plane)
3. Bill banao
```
Process **parent** mein ek baar likho, aur "kaunsi gaadi" wali jagah **khaali (abstract)** chhod do.
**Child classes wo blank bharti hain.** Wo blank wala method hi **Factory Method** hai.

> Form jaisa socho: poora form chhapa hua hai, sirf ek blank hai `Gaadi: ______`

#### Structure
```
          «abstract»
          Logistics
  ┌──────────────────────────────┐
  │ planDelivery(item)           │ ← common process (sab ke liye same)
  │ # createVehicle(): Vehicle   │ ← BLANK (abstract) = Factory Method
  └──────────────────────────────┘
                 ▲
       ┌─────────┼──────────┐
       │         │          │
 RoadLogistics SeaLogistics AirLogistics
 createVehicle createVehicle createVehicle
  → Truck       → Ship       → Plane
```

#### Flow diagram: `new RoadLogistics().planDelivery("iPhone")`
```
 new RoadLogistics().planDelivery("iPhone")
          │
          │  RoadLogistics mein planDelivery nahi hai
          ▼  → parent (Logistics) ka chalega
 ┌───────────────────────────────────┐
 │ Logistics.planDelivery()          │
 │                                   │
 │  1. "Parcel pack kiya 📦"         │
 │                                   │
 │  2. this.createVehicle() ─────────┼──► this = RoadLogistics object,
 │         │                         │    toh RoadLogistics wala chala
 │         │ ◄───── new Truck() ─────┼─── wahan se Truck wapas aaya
 │         │                         │
 │     truck.deliver("iPhone")       │
 │                                   │
 │  3. "Bill generate kiya 🧾"       │
 └───────────────────────────────────┘

 🎯 Parent ko pata hi nahi Truck hai ya Ship. Wo bas "koi Vehicle do" bolta hai.
```

#### Code
```ts
interface Vehicle {
  deliver(item: string): void;
}

class Truck implements Vehicle {
  deliver(item: string): void {
    console.log(`2. 🚚 Truck se road pe "${item}" deliver ho raha hai`);
  }
}

class Ship implements Vehicle {
  deliver(item: string): void {
    console.log(`2. 🚢 Ship se samundar ke raaste "${item}" ja raha hai`);
  }
}

abstract class Logistics {
  protected abstract createVehicle(): Vehicle;   // 👈 FACTORY METHOD (blank)

  planDelivery(item: string): void {             // common process
    console.log("1. Parcel pack kiya 📦");
    const vehicle = this.createVehicle();
    vehicle.deliver(item);
    console.log("3. Bill generate kiya 🧾\n");
  }
}

class RoadLogistics extends Logistics {
  protected createVehicle(): Vehicle { return new Truck(); }
}

class SeaLogistics extends Logistics {
  protected createVehicle(): Vehicle { return new Ship(); }
}

new RoadLogistics().planDelivery("iPhone");
new SeaLogistics().planDelivery("Car");
```

#### Faayda: Open/Closed Principle
Air delivery add karni hai? Sirf **naya code ADD** karo (`Plane` + `AirLogistics`). Purane code mein **ek line bhi touch nahi**.

> **Open/Closed Principle:** Code extension ke liye **open**, modification ke liye **closed**.

---

### Simple Factory vs Factory Method
| | Simple Factory | Factory Method |
|---|---|---|
| Kaise | Ek class mein `switch` | Parent mein blank, child bharti hai |
| Naya type add | `switch` **edit** karna padega | Nayi child class **add** karo |
| Kab | Simple cases (sabse common) | Common process ho, sirf object alag ho |

### 📌 Yaad rakho
- ✅ **Kab:** Runtime pe decide ho ki kaunsa object banega (Email/SMS, UPI/Card, JSON/CSV parser)
- ⚠️ **Kab nahi:** Ek hi class hai aur badalne wali nahi, toh seedha `new` karo

🎤 **Interview:** *"Factory Method defines an interface for creating an object but lets subclasses decide which class to instantiate."*

---

## 3️⃣ Builder Pattern (Creational)

📁 File: `01-creational/builder.ts`

### Ek line mein
Jab object mein **bahut saare optional parts** hon, toh use **step-by-step** banao, ek hi baar mein nahi.

### Real life 🍕
Domino's pe order: size → crust → cheese? → toppings → extra sauce? → **"Order karo"** (`build()`)

### Problem ❌: Telescoping Constructor
```ts
new Pizza("large", "thin", true, ["paneer"], false, true, null, "spicy");
//                          ^^^^              ^^^^^  ^^^^
//                     kaunsa true kis cheez ke liye?? 😵
```
- Padh ke samajh nahi aata kaunsa argument kya hai
- Optional cheezon ke liye bhi `false` / `null` bharna padta hai
- Order galti se badal diya toh bhi error nahi, bas galat pizza

### Flow diagram
```
 new PizzaBuilder("large")          → builder { size: large, baaki defaults }
        │
        ▼ .setCrust("cheese burst")  → builder (return this)
        │
        ▼ .addCheese()               → builder (return this)
        │
        ▼ .makeVeg()                 → builder (andar se 3x addTopping)
        │
        ▼ .build()
        │
        ▼
 ┌────────────────────────────┐
 │ VALIDATION                 │
 │ • toppings > 5 ?   → ❌     │
 │ • thin + extraSauce? → ❌   │
 └────────────────────────────┘
        │ sab theek
        ▼
   new Pizza(this)  → 🍕 final object
```

### Structure
```
  PizzaBuilder                              Pizza
 ┌──────────────────────────┐           ┌──────────────────┐
 │ size        (required)   │           │ size             │
 │ crust = "normal"         │  build()  │ crust            │
 │ cheese = false           │ ────────► │ cheese           │
 │ toppings = []            │           │ toppings (COPY!) │
 │ extraSauce = false       │           │ extraSauce       │
 ├──────────────────────────┤           ├──────────────────┤
 │ setCrust()      → this   │           │ describe()       │
 │ addCheese()     → this   │           └──────────────────┘
 │ addTopping()    → this   │
 │ addExtraSauce() → this   │
 │ makeVeg()       → this   │  ← shortcut (addTopping reuse)
 │ makeNonVeg()    → this   │  ← shortcut
 │ build()         → Pizza  │  ← validation yahan
 └──────────────────────────┘
```

### Code (final, fixed version)
```ts
class Pizza {
  size: string;
  crust: string;
  cheese: boolean;
  toppings: string[];
  extraSauce: boolean;

  constructor(builder: PizzaBuilder) {
    this.size = builder.size;
    this.crust = builder.crust;
    this.cheese = builder.cheese;
    this.toppings = [...builder.toppings];   // 👈 COPY, share nahi (bug fix)
    this.extraSauce = builder.extraSauce;
  }

  describe(): void { /* print karo */ }
}

class PizzaBuilder {
  size: string;                 // required
  crust: string = "normal";     // optional + defaults
  cheese: boolean = false;
  toppings: string[] = [];
  extraSauce: boolean = false;

  constructor(size: string) {   // ZAROORI cheez constructor mein
    this.size = size;
  }

  setCrust(crust: string): this { this.crust = crust; return this; }
  addCheese(): this             { this.cheese = true; return this; }
  addTopping(t: string): this   { this.toppings.push(t); return this; }
  addExtraSauce(): this         { this.extraSauce = true; return this; }

  // Shortcut: flag nahi, seedha toppings daalo (addTopping REUSE kiya)
  makeVeg(): this {
    return this.addTopping("paneer").addTopping("onion").addTopping("capsicum");
  }
  makeNonVeg(): this {
    return this.addTopping("chicken").addTopping("pepperoni");
  }

  build(): Pizza {
    if (this.toppings.length > 5) {
      throw new Error("Bhai 5 se zyada toppings nahi milenge 😅");
    }
    if (this.crust === "thin" && this.extraSauce) {
      throw new Error("Thin crust pe extra sauce nahi, pizza geela ho jayega 🫠");
    }
    return new Pizza(this);
  }
}

// Use
const pizza = new PizzaBuilder("large")
  .setCrust("cheese burst")
  .addCheese()
  .makeVeg()
  .build();
```

### 🔑 Method Chaining / Fluent Interface
Har method `return this` karta hai, isliye agla method usi object pe chain ho jata hai.

### Real duniya mein Builder
```ts
res.status(404).json({ error: "Not found" });               // Express
db.select("*").from("users").where("age", ">", 18);         // Knex / query builders
z.string().min(3).max(20).email();                          // Zod
```

### Factory vs Builder (interview favourite)
| Factory | Builder |
|---|---|
| **KAUNSA** object banana hai | **KAISE** banana hai (step by step) |
| Ek call mein object ready | Kai steps, phir `build()` |
| Email ya SMS? | Pizza mein kya-kya daalna hai? |

### 📌 Yaad rakho
- ✅ **Kab:** 4-5+ fields, zyada tar optional; banane se pehle validation chahiye
- ⚠️ **Kab nahi:** 2-3 simple fields, toh options object kaafi hai: `new Pizza({ size: "large", cheese: true })`

### 🐞 Meri galtiyan (homework se seekha)
1. **Shortcut methods mein flag mat rakho.** `makeVeg = true` set kiya par kahin use nahi hua, toh pizza mein kuch nahi badla. Shortcut ko **asli kaam** karna chahiye (toppings daalna), aur existing method (`addTopping`) **reuse** karna chahiye. Faayda: 5-toppings wala rule shortcut pe bhi apne aap lagta hai.
2. **Field aur method ka same naam nahi ho sakta.** Isliye `makeVeggie` naam rakhna pada tha. Flag hataya toh clash bhi khatam.
3. **Shortcut aur manual dono mat lagao.** Pehle se paneer/onion/capsicum add kiye aur phir `.makeVeg()` bhi lagaya toh har topping do baar aayegi.

🎤 **Interview:** *"Builder separates the construction of a complex object from its representation, letting you build it step by step."*

---

## 4️⃣ Prototype Pattern (Creational)

📁 File: `01-creational/prototype.ts`

### Ek line mein
Naya object **zero se mat banao**, ek existing object ki **copy (clone)** banao aur sirf jo badalna hai wo badlo.

### Real life 💌
Shaadi ke invitation cards. Design, colour, events sab **ek baar** banta hai. Phir har guest ke liye template ki **photocopy** lo aur sirf naam badlo.

### Problem ❌
```ts
new InvitationCard("Sharma Uncle", { color: "maroon-gold", ... }, ["Haldi", ...]);
new InvitationCard("Priya",        { color: "maroon-gold", ... }, ["Haldi", ...]);
// 200 guests... har baar sab kuch dobara 😩
```
- Saari details baar-baar likhni padti hain
- Object banana **mehnga** ho (DB / API / file), toh har baar wo cost
- Bahar se copy karoge toh **private fields** tak pahunch nahi milti

### Solution ✅
Object ke **andar** hi `clone()` method do. Object khud jaanta hai ki apni copy kaise banani hai.

### Flow diagram
```
            template (original)
       ┌──────────────────────────┐
       │ guestName: "Guest"       │
       │ theme:  {maroon-gold}    │
       │ events: [Haldi, Mehendi, │
       │          Shaadi]         │
       │ venue:  {Hotel, NY}      │
       └──────────────────────────┘
                 │ .clone()
       ┌─────────┴──────────┐
       ▼                    ▼
     card1                card2
  name: Sharma Uncle     name: Priya
  (sab apni copy)        events + Reception
                         venue.city = Kolkata

  ✅ card2 mein kuch bhi badlo → template aur card1 SAFE
```

### Code (final, fixed version)
```ts
interface Prototype<T> {
  clone(): T;
}

class InvitationCard implements Prototype<InvitationCard> {
  guestName: string;
  theme: { color: string; font: string };
  events: string[];
  venue: { name: string; city: string };

  constructor(
    guestName: string,
    theme: { color: string; font: string },
    events: string[],
    venue: { name: string; city: string },
  ) {
    this.guestName = guestName;
    this.theme = { ...theme };     // 👈 DEFENSIVE COPY: bahar se aaya, apni copy rakho
    this.events = [...events];
    this.venue = { ...venue };
  }

  clone(): InvitationCard {
    return new InvitationCard(
      this.guestName,
      { ...this.theme },   // 👈 har array/object field ki nayi copy
      [...this.events],
      { ...this.venue },
    );
  }

  show(): void { /* print karo */ }
}

const template = new InvitationCard(
  "Guest",
  { color: "maroon-gold", font: "Devanagari" },
  ["Haldi", "Mehendi", "Shaadi"],
  { name: "Hotel", city: "New York" },
);

const card2 = template.clone();
card2.guestName = "Priya";
card2.events.push("Reception");  // MUTATE
card2.venue.city = "Kolkata";    // MUTATE → template phir bhi New York ✅
```

### 🔥 Shallow vs Deep Clone (sabse important)
```
 SHALLOW clone ❌                        DEEP clone ✅
 (sirf upar ki copy)                     (andar ke array/object ki bhi copy)

 template.events ──┐                     template.events ──► [Haldi, Shaadi]
                   ├──► [Haldi,
 card2.events ─────┘     Shaadi,         card2.events ─────► [Haldi, Shaadi, Reception]
                         Reception] 😱
```
| | Shallow | Deep |
|---|---|---|
| `string`, `number`, `boolean` | copy ✅ | copy ✅ |
| Andar ke array / object | **share** ⚠️ | **nayi copy** ✅ |

⚠️ `{ ...obj }` aur `[...arr]` sirf **ek level** deep hain. Array ke andar objects ho (`[{...}, {...}]`), toh andar wale phir bhi share honge.

### 💡 `structuredClone()` ka trap
```ts
const sc = structuredClone(template);
sc instanceof InvitationCard;   // false 😱
sc.show();                      // ❌ crash: methods kho gaye
```
Poora deep copy karta hai, par class object **plain object** ban jaata hai. Class objects ke liye apna `clone()` likho. Plain data ke liye `structuredClone` theek hai.

### Bonus: Prototype Registry 🗂️
```ts
class CardRegistry {
  private templates: Map<string, InvitationCard> = new Map();

  register(key: string, card: InvitationCard): void {
    this.templates.set(key, card);
  }

  create(key: string): InvitationCard {
    const t = this.templates.get(key);
    if (!t) throw new Error(`Template "${key}" nahi mila`);
    return t.clone();   // original kabhi bahar nahi jaata, sirf copy
  }
}
```
```
 registry.create("birthday")
        │
        ▼
 ┌──────────────────────────┐
 │ Map                      │
 │  "shaadi"   → template1  │
 │  "birthday" → template2 ─┼──► .clone() ──► nayi copy 🎂
 └──────────────────────────┘
```
Canva / Google Docs ka **"Use this template"** button = yahi idea.

### 📌 Yaad rakho
- ✅ **Kab:** Object banana mehnga ho; bahut saare lagbhag same objects chahiye (templates, game enemies); class jaane bina copy chahiye
- ⚠️ **Dikkat:** Deep copy sahi se karni padti hai, nested objects mein galti aasan hai

### 🐞 Meri galtiyan (homework se seekha)
1. **Aadha defensive copy:** `events` ki copy constructor mein ki thi, par `theme` ki nahi. Bahar `myTheme.color = "neon-green"` kiya toh card ka colour bhi badal gaya. **Rule:** defensive copy **har** array/object field pe karo. Aadha safe sabse khatarnak hai, kyunki lagta hai sab safe hai.
2. **Galat test:** `card2.venue = {...}` (reassign) se deep copy test nahi hoti, kyunki reassign se shallow clone bhi pass ho jaata hai. Test hamesha **mutate** karke karo: `card2.venue.city = "Kolkata"`. (Detail neeche "Reference vs Copy" mein.)
3. **Same values se test:** Test mein wahi values daali jo pehle se thi ("Hotel", "New York"), toh kuch badla ya nahi, dikhta hi nahi. Test mein **alag value** daalo.
4. **Naming:** parameter `guestname`, field `guestName`. Dono ka naam same rakho.

🎤 **Interview:** *"Prototype creates new objects by cloning an existing instance instead of building from scratch."*

---

## 5️⃣ Abstract Factory Pattern (Creational)

📁 File: `01-creational/abstract-factory.ts`

### Ek line mein
**Ek poori family** ke related objects banane wali factory, taaki saare objects **aapas mein match** karein.

### Real life 🛋️
Furniture showroom ka "Modern set": sofa, chair, table **teeno modern**. Modern sofa ke saath royal wooden chair nahi milti.
Developer wala: 🌗 **Light / Dark theme.** Dark button ke saath white input dikh gaya toh UI toot jaata hai.

### Problem ❌
```ts
const button = theme === "dark" ? new DarkButton() : new LightButton();
const input  = theme === "dark" ? new DarkInput()  : new LightInput();
// har component, har screen pe ye check 😩
```
- Har jagah theme ka `if`
- Galti se `DarkButton` + `LightInput` → **mismatch UI**, aur koi error bhi nahi
- Nayi theme = har file badlo

### Solution ✅: 4 parts
1. **Product interfaces:** `Button`, `Input`
2. **Concrete products:** `LightButton`, `DarkButton`, `LightInput`, `DarkInput`
3. **Abstract factory interface:** `UIFactory` → `createButton()` + `createInput()`
4. **Concrete factories:** `LightThemeFactory`, `DarkThemeFactory`, har ek sirf **apni family** banati hai

### Structure
```
                     «interface» UIFactory
                    + createButton(): Button
                    + createInput():  Input
                              ▲
                ┌─────────────┴─────────────┐
                │                           │
        LightThemeFactory            DarkThemeFactory
                │                           │
        ┌───────┴───────┐           ┌───────┴───────┐
        ▼               ▼           ▼               ▼
   LightButton     LightInput   DarkButton      DarkInput
   └──── ☀️ Light family ───┘   └──── 🌙 Dark family ────┘
```

### Flow diagram
```
 user setting: "dark"
        │
        ▼
 getFactory("dark") ──► new DarkThemeFactory()    ← theme ka `if` SIRF yahan
        │
        ▼
 renderLoginForm(factory)          ← isko theme ka naam bhi nahi pata
        │
        ├── factory.createInput()  ──► DarkInput   ──► ⬛ |________|
        │
        └── factory.createButton() ──► DarkButton  ──► ⬛ [ Login ]

 ✅ Ek factory = ek family → mismatch IMPOSSIBLE
```

### Code
```ts
// 1️⃣ Product interfaces
interface Button { render(): void; }
interface Input  { render(): void; }

// 2️⃣ Concrete products
class LightButton implements Button {
  render(): void { console.log("  ⬜ [ Login ]  (white bg, black text)"); }
}
class LightInput implements Input {
  render(): void { console.log("  ⬜ |________| (white box, grey border)"); }
}
class DarkButton implements Button {
  render(): void { console.log("  ⬛ [ Login ]  (black bg, white text)"); }
}
class DarkInput implements Input {
  render(): void { console.log("  ⬛ |________| (dark box, white border)"); }
}

// 3️⃣ Abstract Factory
interface UIFactory {
  createButton(): Button;
  createInput(): Input;
}

// 4️⃣ Concrete factories
class LightThemeFactory implements UIFactory {
  createButton(): Button { return new LightButton(); }
  createInput(): Input   { return new LightInput(); }
}
class DarkThemeFactory implements UIFactory {
  createButton(): Button { return new DarkButton(); }
  createInput(): Input   { return new DarkInput(); }
}

// Client: koi `if` nahi
function renderLoginForm(factory: UIFactory): void {
  factory.createInput().render();
  factory.createButton().render();
}

// Factory + Abstract Factory saath mein
function getFactory(theme: "light" | "dark"): UIFactory {
  return theme === "dark" ? new DarkThemeFactory() : new LightThemeFactory();
}

renderLoginForm(getFactory("dark"));
```

### Naya cheez add karna
| Kya add karna hai | Kitna kaam |
|---|---|
| **Nayi family** (Blue theme) | Easy ✅: `BlueButton`, `BlueInput`, `BlueThemeFactory`. Client mein zero change |
| **Naya product** (Checkbox) | Mehnga ⚠️: `UIFactory` mein `createCheckbox()` → **har factory** badlo. TypeScript laal line dikha ke yaad dilayega |

### Factory Method vs Abstract Factory
| Factory Method | Abstract Factory |
|---|---|
| **Ek** product (`createVehicle()`) | **Poori family** (`createButton()` + `createInput()`) |
| Inheritance: child blank bharti hai | Composition: factory object pass karte ho |
| Truck **ya** Ship | Dark set **ya** Light set |

**Trick:** Abstract Factory = kai Factory Methods ka **ek set**, jo matching cheezein banate hain.

### Real duniya mein
- UI themes / design systems (Light / Dark / High-contrast)
- Cross-platform: `WindowsFactory` vs `MacFactory`
- Databases: `PostgresFactory` (Connection + QueryBuilder) vs `MySQLFactory`

### 📌 Yaad rakho
- ✅ **Kab:** Objects **families/sets** mein aate hon aur mix nahi hone chahiye
- ⚠️ **Dikkat:** Bahut classes; family mein naya product add karna mehnga
- ⚠️ **Kab nahi:** Ek hi type ka product, toh simple Factory kaafi

### ✅ Checkbox challenge (naya product add kiya)
Naya product add karne ke liye **4 jagah** kaam karna pada:
```
 1. interface Checkbox                 ← naya product interface
 2. LightCheckbox + DarkCheckbox       ← HAR family ke liye ek class
 3. UIFactory mein createCheckbox()    ← contract badla
 4. LightThemeFactory + DarkThemeFactory mein createCheckbox()
                                       ← HAR factory badli (TS laal line dikhata hai jab tak na karo)
```
```ts
interface UIFactory {
  createButton(): Button;
  createInput(): Input;
  createCheckbox(): Checkbox;   // 👈 naya product: ab HAR factory ko banana padega
}
```
Output:
```
☀️ Light theme:                          🌙 Dark theme:
  ⬜ |________|                             ⬛ |________|
  ☑️  Remember me                           ✅ Remember me
  ⬜ [ Login ]                              ⬛ [ Login ]
```
👉 Yahi Abstract Factory ki dikkat hai: **naya product = har factory badlo.** 2 themes mein theek hai, 10 themes ho toh 10 jagah.

🎤 **Interview:** *"Abstract Factory provides an interface for creating families of related objects without specifying their concrete classes."*

---

## 🏁 Creational Summary

| Pattern | Sawal | Real life | Key trick |
|---|---|---|---|
| **Singleton** | Sirf **ek** object | Prime Minister | `private constructor` + `getInstance()` |
| **Factory Method** | **Kaunsa** object? (child decide kare) | Courier: Truck/Ship | `abstract createX()` |
| **Abstract Factory** | Matching **set** chahiye | Furniture set / Dark theme | `createA()` + `createB()` ek factory mein |
| **Builder** | **Kaise** banaun, bahut parts | Domino's order | `return this` + `build()` |
| **Prototype** | **Copy** se banao | Invitation card photocopy | `clone()` with deep copy |

```
 Mujhe object chahiye...
        │
        ├── sirf EK, poore app mein?           → Singleton
        ├── KAUNSA banega, runtime pe decide?  → Factory
        ├── matching SET/family?               → Abstract Factory
        ├── bahut optional PARTS, step by step? → Builder
        └── existing ki COPY?                  → Prototype
```

### 🧠 Self-test (bina upar dekhe jawab do)

1. Logger class ka poore app mein ek hi object chahiye. **Kaunsa pattern?**
2. User "UPI" ya "Card" choose karta hai, uske hisaab se payment object banana hai. **Kaunsa pattern?**
3. HTTP request: URL zaroori, par headers, body, timeout, retries sab optional. **Kaunsa pattern?**
4. Game mein 100 same zombies, aur har zombie banane mein 3D model file load hoti hai (mehnga). **Kaunsa pattern?**
5. App Windows aur Mac dono pe: Windows pe Windows wale button + menu + scrollbar, Mac pe Mac wale. **Kaunsa pattern?**
6. **Bonus:** Clone ke baad test ke liye `card.venue = {...}` kyun galat hai?

<details>
<summary>👀 Jawab dekhne ke liye click karo</summary>

1. **Singleton:** ek hi shared object
2. **Factory:** runtime pe decide hota hai kaunsa object banega
3. **Builder:** bahut saare optional parts, step by step
4. **Prototype:** ek zombie mehnge tareeke se banao, baaki 99 uske clone
5. **Abstract Factory:** matching family (button + menu + scrollbar) chahiye, mix nahi honi chahiye
6. Ye **reassign** hai, naya object de diya. Isse shallow clone bhi pass ho jaata hai. Test **mutate** karke karo: `card.venue.city = "Kolkata"`

</details>

---

# 🎭 BEHAVIORAL PATTERNS
> Sawal: **"Objects apna kaam kaise karein, aur aapas mein kaise baat karein?"**

---

## 6️⃣ Strategy Pattern (Behavioral)

📁 File: `02-behavioral/strategy.ts`

### Ek line mein
Ek kaam karne ke **kai tareeke (algorithms)** hain. Har tareeka **alag class/function** mein rakho, aur **runtime pe swap** kar lo.

### Real life 🗺️
Google Maps: destination same, par route ka tareeka aap chunte ho: 🚗 Car / 🏍️ Bike / 🚶 Walk. Button dabate hi algorithm badalta hai, app wahi rehti hai.

### Problem ❌
```ts
class BadCheckout {
  pay(amount: number, method: string): void {
    if (method === "upi") { ... }
    else if (method === "card") { ... }
    else if (method === "cod") { ... }
    else throw new Error("Unknown method");
  }
}
```
- Naya method (Wallet, EMI) = **ye class edit karo**, Open/Closed toot gaya
- Har branch badhti jaayegi, ek function 500 lines ka
- Card ka logic alag se test karna mushkil

### Solution ✅: 3 parts
```
1. Strategy interface    → sab tareekon ka contract: pay()
2. Concrete strategies   → UpiPayment, CardPayment, CodPayment, WalletPayment
3. Context               → Checkout: kaam karwata hai, TAREEKA strategy pe chhod deta hai
```

### Structure
```
              Checkout (context)
           ┌───────────────────────────┐
           │ strategy ─────────────────┼───► [ abhi jo laga hai ]
           │ discount ─────────────────┼───► [ discount function ]
           │ placeOrder(amount)        │
           │ setStrategy() / setDiscount()
           └───────────────────────────┘
                                               «interface» PaymentStrategy
                                                    + pay(amount)
                                                         ▲
                        ┌──────────────┬─────────────────┼──────────────┐
                    UpiPayment    CardPayment       CodPayment    WalletPayment
                                                                  (balance yaad)

  setStrategy(new CardPayment(...))  →  arrow Card pe shift 🔄
  checkout object WAHI hai, sirf uska "tareeka" badla
```

### Flow diagram: `placeOrder(1000)` (festive discount + UPI)
```
 sale.placeOrder(1000)
        │
        ▼
 "🛒 Order total: ₹1000"
        │
        ▼
 Step 1: this.discount(1000) ──► festiveDiscount ──► 800
        │                         "🏷️ Discount ke baad: ₹800"
        ▼
 Step 2: this.strategy.pay(800) ──► UpiPayment.pay(800)
        │
        │   ❌ throw hua? ──► placeOrder wahin ruk jaata hai,
        │                     "Order confirmed" NAHI chalega
        ▼
 "✅ Order confirmed"

 🎯 Checkout mein EK BHI if-else nahi
```

### Code (final version)
```ts
// 1️⃣ Strategy interface
interface PaymentStrategy {
  pay(amount: number): void;
}

// 2️⃣ Concrete strategies
class UpiPayment implements PaymentStrategy {
  upiId: string;
  constructor(upiId: string) { this.upiId = upiId; }
  pay(amount: number): void {
    console.log(`📲 UPI (${this.upiId}) se ₹${amount} pay kiya`);
  }
}

class CardPayment implements PaymentStrategy {
  cardNumber: string;
  constructor(cardNumber: string) { this.cardNumber = cardNumber; }
  pay(amount: number): void {
    const fee = amount * 0.02;
    const last4 = this.cardNumber.slice(-4);
    console.log(`💳 Card ****${last4} se ₹${amount + fee} pay kiya (2% fee: ₹${fee})`);
  }
}

class CodPayment implements PaymentStrategy {
  pay(amount: number): void {
    console.log(`💵 COD: delivery pe ₹${amount + 30} dena (₹30 COD charge)`);
  }
}

class WalletPayment implements PaymentStrategy {
  balance: number;                       // 👈 state yaad rakhni hai → CLASS
  constructor(balance: number) { this.balance = balance; }

  pay(amount: number): void {
    if (amount > this.balance) {         // guard clause
      throw new Error(`Wallet mein paisa kam hai (balance: ₹${this.balance})`);
    }
    this.balance -= amount;
    console.log(`👛 Wallet se ₹${amount} pay kiya, bacha balance: ₹${this.balance}`);
  }
}

// 🏷️ Discount strategies: koi state nahi → sirf FUNCTION
type DiscountFn = (amount: number) => number;
const noDiscount: DiscountFn = (amt) => amt;
const festiveDiscount: DiscountFn = (amt) => amt * 0.8;                     // 20% off
const flat100Discount: DiscountFn = (amt) => (amt > 500 ? amt - 100 : amt);

// 3️⃣ Context: DO strategies ek saath
class Checkout {
  private strategy: PaymentStrategy;
  private discount: DiscountFn;

  constructor(strategy: PaymentStrategy, discount: DiscountFn = noDiscount) {
    this.strategy = strategy;
    this.discount = discount;            // default param → purane calls waise hi chalenge
  }

  setStrategy(strategy: PaymentStrategy): void { this.strategy = strategy; }
  setDiscount(discount: DiscountFn): void { this.discount = discount; }

  placeOrder(amount: number): void {
    console.log(`🛒 Order total: ₹${amount}`);
    const finalAmount = this.discount(amount);
    if (finalAmount !== amount) console.log(`🏷️ Discount ke baad: ₹${finalAmount}`);
    this.strategy.pay(finalAmount);
    console.log("✅ Order confirmed\n");
  }
}

// Use
const sale = new Checkout(new UpiPayment("rahul@okaxis"), festiveDiscount);
sale.placeOrder(1000);                    // ₹800 UPI se

sale.setDiscount(flat100Discount);
sale.setStrategy(new CardPayment("4111222233334444"));
sale.placeOrder(1000);                    // ₹900 + 2% fee = ₹918 Card se

const w = new Checkout(new WalletPayment(1000));
w.placeOrder(500);                        // bacha ₹500
try {
  w.placeOrder(800);                      // ❌ Wallet mein paisa kam hai
} catch (e) {
  console.log("❌", (e as Error).message);
}
```

### Class ya Function?
| Strategy mein... | Use karo | Example |
|---|---|---|
| **Data/state** yaad rakhna hai | **Class** | `WalletPayment` (balance), `UpiPayment` (upiId) |
| Bas ek chhota calculation | **Function** | `festiveDiscount`, `arr.sort((a, b) => a - b)` |

### Ek context, kai strategies
`Checkout` ke paas **do alag** strategies hain (payment + discount), aur dono **independently** swap hoti hain. 3 payments × 3 discounts = 9 combinations, bina ek bhi `if` ke.

### Factory vs Strategy
| Factory | Strategy |
|---|---|
| Creational: object **banata** hai | Behavioral: kaam ka **tareeka** badalta hai |
| "**Kaunsa** object banau?" | "Ye kaam **kaise** karu?" |
| Object bana, kaam khatam | Context strategy ko **pakad ke rakhta** hai, runtime pe swap |

Saath mein: `checkout.setStrategy(PaymentFactory.create("upi"))`

### 📌 Yaad rakho
- ✅ **Kab:** Ek kaam ke kai tareeke (payment, discount, sorting, route, compression); behaviour badalne wali lambi `if-else`; runtime swap
- ⚠️ **Kab nahi:** Sirf 2 simple tareeke jo kabhi nahi badlenge, toh ek `if` kaafi hai

### 🐞 Meri galtiyan (homework se seekha)
1. **Fail hone pe `console.log` kiya, `throw` nahi.** Wallet mein paisa kam tha, `"Insufficient balance"` print hua, **phir bhi "✅ Order confirmed"** aa gaya. `Checkout` ko pata hi nahi chala ki payment fail hua. Real app mein customer ko free saamaan mil jaata! 😅 Fix: `throw new Error(...)`, aur bahar `try/catch`. (Detail neeche "`throw` vs `console.log`" mein.)
2. **`if/else` ki jagah guard clause:** galat case pehle check karo aur `throw` karo. Phir `else` ki zaroorat nahi, code seedha rehta hai.

🎤 **Interview:** *"Strategy defines a family of algorithms, encapsulates each one, and makes them interchangeable at runtime."*

---

# 🔌 STRUCTURAL PATTERNS
> "Objects kaise **jude** hain?" Classes/objects ko jod ke badi structure kaise banayein, bina purana code tode.

---

## 7️⃣ Adapter Pattern (Structural)

📁 `03-structural/adapter.ts`

### Ek line mein
Do cheezein jinka **shape match nahi karta**, unke beech ek **translator** class, taaki client ka code bina badle kaam kare.

### Real life 🔌
US ka laptop charger India ke socket mein nahi lagta. Charger nahi badalte, socket nahi todte, beech mein **travel adapter** laga dete hain.

### Problem ❌
Hamara app `PaymentProcessor.pay(₹)` samajhta hai. Naya vendor GlobalPay aaya, jiski SDK **alag bolti** hai:
```
 Hamara app chahta hai:    pay(1200)                    → void, fail pe throw
 GlobalPay SDK deti hai:   makeTransaction({ amountInPaise: 120000, currency: "INR" }) → boolean
```
SDK hum change nahi kar sakte (third-party), aur `placeOrder` mein `if (vendor === "globalpay")` daalna Open/Closed tod dega.

### Solution ✅: 4 roles
```
1. Target   → jo interface client samajhta hai          (PaymentProcessor)
2. Adaptee  → jiska shape alag hai, change nahi kar sakte (GlobalPaySDK)
3. Adapter  → implements Target, andar Adaptee rakhta hai (GlobalPayAdapter)
4. Client   → sirf Target se baat karta hai              (placeOrder)
```

### Structure
```
  placeOrder(processor)                 «interface» PaymentProcessor
        │                                      pay(₹)
        │ sirf Target jaanta hai                 ▲
        └──────────────────────────────────────┤ implements
                                   ┌───────────┴─────────────┐
                              UpiProcessor           GlobalPayAdapter
                           (already fit hai)     - private sdk ──────────► GlobalPaySDK
                                                   pay(₹) { translate }      makeTransaction({paise})
```

### Flow diagram: `placeOrder(new GlobalPayAdapter(sdk), 1200)`
```
 placeOrder
    │  processor.pay(1200)
    ▼
 GlobalPayAdapter.pay(1200)
    │  Translation 1: ₹1200 → { amountInPaise: 120000, currency: "INR" }
    ▼
 GlobalPaySDK.makeTransaction(...)
    │  return true / false
    ▼
 Adapter: Translation 2: false → throw Error
    │
    ▼
 placeOrder: "✅ Order confirmed"  (ya try/catch mein "❌ ... decline kar diya")
```

### Code
```ts
interface PaymentProcessor {                    // 1️⃣ Target
  pay(amountInRupees: number): void;
}

class GlobalPaySDK {                            // 2️⃣ Adaptee (change nahi kar sakte)
  makeTransaction(details: { amountInPaise: number; currency: string }): boolean {
    if (details.amountInPaise > 10000000) return false;
    console.log(`🌍 GlobalPay: ${details.amountInPaise} paise processed`);
    return true;
  }
}

class GlobalPayAdapter implements PaymentProcessor {   // 3️⃣ Adapter
  private sdk: GlobalPaySDK;                    // 👈 composition, extends nahi
  constructor(sdk: GlobalPaySDK) { this.sdk = sdk; }

  pay(amountInRupees: number): void {
    const ok = this.sdk.makeTransaction({ amountInPaise: amountInRupees * 100, currency: "INR" });
    if (!ok) throw new Error(`GlobalPay ne ₹${amountInRupees} decline kar diya`);
  }
}

function placeOrder(processor: PaymentProcessor, amount: number): void {   // 4️⃣ Client
  console.log(`🛒 Order: ₹${amount}`);
  processor.pay(amount);
  console.log("✅ Order confirmed\n");
}

placeOrder(new GlobalPayAdapter(new GlobalPaySDK()), 1200);
```

### 🧮 Adapter kya-kya translate karta hai
| Cheez | Example |
|---|---|
| **Units** | ₹ → paise (`× 100`) |
| **Argument ka shape** | `pay(1200)` → `makeTransaction({ amountInPaise, currency })` |
| **Type** | `number` → `string` (`toFixed(2)`) |
| **Method ka naam / count** | `info()` + `error()` → ek hi `write({ level })` |
| **Error style** | `false` / `{ status: "FAILED" }` → `throw` |

### Homework: teen adapters, ek client
```
                         ┌── GlobalPayAdapter ──► GlobalPaySDK   (paise, boolean)
 placeOrder ── pay(₹) ───┤
                         └── QuickPayAdapter  ──► QuickPay       ("1499.50", {status})

 processOrder ── info()/error() ──► FancyLoggerAdapter ──► FancyLogger.write({level, msg, time})
```
```ts
class FancyLoggerAdapter implements Logger {    // Target = Logger
  private fancy: FancyLogger;                   // Adaptee = FancyLogger
  constructor(fancy: FancyLogger) { this.fancy = fancy; }

  info(msg: string): void {
    this.fancy.write({ level: "INFO", msg, time: new Date().toLocaleTimeString() });
  }
  error(msg: string): void {
    this.fancy.write({ level: "ERROR", msg, time: new Date().toLocaleTimeString() });
  }
}

class QuickPayAdapter implements PaymentProcessor {
  private quickPay: QuickPay;
  constructor(quickPay: QuickPay) { this.quickPay = quickPay; }

  pay(amountInRupees: number): void {
    const result = this.quickPay.send(amountInRupees.toFixed(2));   // 1499.5 → "1499.50"
    if (result.status === "FAILED") {
      throw new Error(`QuickPay ne ₹${amountInRupees} reject kar diya`);
    }
  }
}
```
👉 Teen naye vendors jude, **`placeOrder` / `processOrder` mein ek line nahi badli.** Yahi Adapter ka poora fayda hai.

### Composition, `extends` nahi (kyun?)
- `extends GlobalPaySDK` karte toh SDK ke **saare** methods bahar leak ho jaate, aur ek hi parent ho sakta hai.
- `private sdk` rakhne se bahar sirf **Target ka interface** dikhta hai, aur SDK badle toh sirf adapter badlega.

### Adapter vs Strategy (code same dikhta hai!)
| Adapter | Strategy |
|---|---|
| Structural: **shape match** karana | Behavioral: **kaam ka tareeka** swap karna |
| "Ye cheez **fit nahi** ho rahi" | "Ye kaam **kai tareeke** se ho sakta hai" |
| Baad mein lagta hai (third-party/legacy aane pe) | Shuru se design hota hai |

> Dono mein interface + implements hai. Farak **intent** ka hai, code ka nahi.

### Real duniya mein
- Payment gateways (Razorpay / Stripe / PayPal) ko ek interface ke peeche rakhna
- Logging libraries (winston / pino) ko apne `Logger` interface pe fit karna
- Purana XML API → naya JSON app
- Node mein `util.promisify()`: callback-style function ko Promise-style banata hai (ek adapter hi hai!)

### 📌 Yaad rakho
- ✅ **Kab:** Third-party / legacy code ka shape tumhare interface se match nahi karta, aur use change nahi kar sakte
- ⚠️ **Kab nahi:** Code tumhara apna hai aur change kar sakte ho, toh seedha interface follow karwa do. Adapter extra layer hai.
- **Formula:** `class XAdapter implements Target { private adaptee: Adaptee }`

### 🐞 Meri galtiyan (homework se seekha)
1. **Adapter ne Target ko hi wrap kar liya.** `class LoggerAdapter implements Logger { private logger: Logger }` likha. Ye US plug ko US plug mein lagana hai: koi translation nahi hua. **Rule:** `implements` mein **Target**, `private` field mein **Adaptee**. Dono same type ke hain toh wo adapter nahi hai.
2. **Adaptee class hi nahi banayi.** `FancyLogger` (jise adapt karna tha) file mein tha hi nahi.
3. **Function banaya par call nahi kiya.** `processOrder` likha par kabhi chalaya nahi, isliye output mein ek bhi log line nahi aayi. Likhne ke baad **chala ke output dekho**.

🎤 **Interview:** *"Adapter converts the interface of a class into another interface that clients expect, letting classes with incompatible interfaces work together."*

---

## 8️⃣ Decorator Pattern (Structural)

📁 `03-structural/decorator.ts`

### Ek line mein
Ek object ke upar **layer pe layer** naye features lapet-te jao, original class ko chhede bina. Interface **wahi** rehta hai.

### Real life ☕
CCD pe "Coffee" bolo, phir "milk daal do", phir "sugar bhi", phir "cream bhi". Har add-on coffee ke **upar ek layer** hai jo apna daam jodti hai. Pyaaz 🧅 ki layers jaisa.

### Problem ❌: Class explosion
```ts
class CoffeeWithMilk {}
class CoffeeWithMilkAndSugar {}
class CoffeeWithMilkAndSugarAndCream {}
// 3 add-ons = 8 classes, 5 add-ons = 32 😱, double milk = ek aur class 🤦
```
Inheritance se combinations **compile time** pe fix ho jaate hain. Hume **runtime** pe mix-and-match chahiye.

### Solution ✅: 3 parts
```
1. Component           → common interface              (Coffee: cost(), description())
2. Concrete Component  → asli base object              (SimpleCoffee)
3. Decorator           → SAME interface implement kare, (Milk, Sugar, Cream, Caramel)
                         andar ek Component rakhe,
                         uska kaam karwaye + apna jode
```

### Structure
```
              «interface» Coffee
              cost() / description()
                 ▲              ▲
      implements │              │ implements
         SimpleCoffee     «abstract» CoffeeDecorator
          (₹100)           # coffee: Coffee  ◄─── 👈 andar bhi ek Coffee!
                                   ▲
                    ┌──────────┬───┴──────┬──────────┐
                  Milk       Sugar      Cream     Caramel
                  (+30)      (+10)      (+50)      (+40)
```
Decorator **khud Coffee hai** + **andar Coffee rakhta hai**, isliye decorator ke andar decorator jaa sakta hai.

### Flow: `new Sugar(new Milk(new SimpleCoffee())).cost()`
```
 ┌─────────── Sugar ───────────┐
 │  ┌──────── Milk ─────────┐  │
 │  │  ┌─ SimpleCoffee ─┐   │  │        Sugar.cost()
 │  │  │      100       │   │  │          └─► Milk.cost()
 │  │  └────────────────┘   │  │                └─► SimpleCoffee.cost() = 100
 │  │        +30            │  │                ◄── 100 + 30 = 130
 │  └───────────────────────┘  │          ◄── 130 + 10 = 140 ✅
 │           +10               │
 └─────────────────────────────┘
```
Call **andar tak jaati hai**, jawab **bahar aate-aate** badhta hai.

### Code
```ts
interface Coffee {                               // 1️⃣ Component
  cost(): number;
  description(): string;
}

class SimpleCoffee implements Coffee {           // 2️⃣ Concrete Component
  cost(): number { return 100; }
  description(): string { return "Coffee"; }
}

abstract class CoffeeDecorator implements Coffee {   // 3️⃣ Base Decorator
  protected coffee: Coffee;                      // 👈 jise wrap kar rahe hain
  constructor(coffee: Coffee) { this.coffee = coffee; }
  abstract cost(): number;
  abstract description(): string;
}

class Milk extends CoffeeDecorator {             // 4️⃣ Concrete Decorator
  cost(): number { return this.coffee.cost() + 30; }              // andar ka + mera
  description(): string { return this.coffee.description() + " + Milk"; }
}
// Sugar (+10), Cream (+50), Caramel (+40) bilkul same tareeke se

printBill(new Cream(new Sugar(new Milk(new SimpleCoffee()))));  // Coffee + Milk + Sugar + Cream = ₹190
printBill(new Milk(new Milk(new SimpleCoffee())));              // double milk, koi nayi class nahi!

let order: Coffee = new SimpleCoffee();          // runtime pe step by step
order = new Milk(order);
order = new Cream(order);                        // Coffee + Milk + Cream = ₹180
```

### Homework: Notifier (GoF classic)
```ts
abstract class NotifierDecorator implements Notifier {
  protected notifier: Notifier;
  constructor(notifier: Notifier) { this.notifier = notifier; }
  abstract send(msg: string): void;
}

class SmsDecorator extends NotifierDecorator {
  send(msg: string): void {
    this.notifier.send(msg);           // 1. pehle andar wala
    console.log(`📱 SMS: ${msg}`);     // 2. phir mera extra
  }
}

// User settings se runtime pe layers lagao
let notifier: Notifier = new EmailNotifier();
if (userPrefs.sms) notifier = new SmsDecorator(notifier);
if (userPrefs.whatsapp) notifier = new WhatsAppDecorator(notifier);
notifier.send("Delivered ✅");         // 📧 Email + 💬 WhatsApp
```
```
WhatsApp.send()
  └─► Sms.send()
        └─► Email.send()  → 📧
        ◄── 📱
  ◄── 💬
```
> Coffee mein value **return** hoke badhti hai. Notifier mein kuch return nahi, bas **kaam ki chain** chalti hai. Dono Decorator hain.

### 🔑 `protected` keyword
| | Class ke andar | Child class (`extends`) | Bahar se |
|---|---|---|---|
| `private` | ✅ | ❌ | ❌ |
| `protected` | ✅ | ✅ | ❌ |
| `public` (default) | ✅ | ✅ | ✅ |

`Milk` ko parent ka `this.coffee` chahiye, isliye `protected`.

### Adapter vs Decorator (dono wrap karte hain!)
| Adapter | Decorator |
|---|---|
| Interface **badalta** hai (`pay` → `makeTransaction`) | Interface **wahi** rehta hai (`Coffee` → `Coffee`) |
| Kaam: **fit** karana | Kaam: **feature jodna** |
| Ek layer | Layer pe layer stack |

> Adapter mein `Logger` ne `Logger` wrap kiya tha, wo galti thi. **Decorator mein yahi sahi hai**, bas wrap karke kuch **extra** jodna hota hai.

### Real duniya mein
- Express/Koa **middleware**: logging → auth → compression, request pe layers
- Node streams: `fs.createReadStream()` ko `zlib.createGzip()` mein pipe karna
- `fetch` ke upar retry / caching / logging wrapper
- TypeScript/NestJS ke `@Decorator` (naam same, idea similar: function ke upar extra behaviour)

### 📌 Yaad rakho
- ✅ **Kab:** Optional features jo mix-and-match hon (add-ons, logging, caching, retry, notification channels), runtime pe decide karna ho, ya original class change nahi kar sakte
- ⚠️ **Kab nahi:** Sirf 1-2 fixed features, toh class mein hi daal do. Bahut layers = debugging mushkil.
- **Formula:** `class X extends BaseDecorator { method() { this.inner.method(); + apna kaam } }`
- **Order matter karta hai:** sabse **andar** wali layer sabse **pehle** chalti hai.

### 🐞 Meri galtiyan (homework se seekha)
1. **Wrapping ka order ulta.** Chahiye tha `Coffee + Caramel + Milk + Milk`, likha `new Caramel(new Milk(new Milk(...)))`, toh aaya `Coffee + Milk + Milk + Caramel`. Daam same tha, par Notifier jaisi cheez mein yahi decide karta hai pehle SMS jayega ya WhatsApp. **Rule:** jo pehle chahiye, wo **sabse andar** (coffee ke paas) likho: `new Milk(new Milk(new Caramel(new SimpleCoffee())))`.

🎤 **Interview:** *"Decorator attaches additional responsibilities to an object dynamically, providing a flexible alternative to subclassing for extending functionality."*

---

## 9️⃣ Facade Pattern (Structural)

📁 `03-structural/facade.ts`

### Ek line mein
Complex system ke aage **ek simple darwaza**: client ek method call kare, andar ki 4-5 classes ko sahi order mein Facade chalaye.

### Real life 🍔
Swiggy ka **"Place Order"** button: peeche restaurant check, payment, khana, delivery partner, notification... tumhe bas ek button dikhta hai.
Hotel ka **receptionist**: housekeeping / kitchen / laundry ko alag phone nahi karte, ek jagah bolte ho.

### Problem ❌
```ts
// App mein, Website mein, Alexa mein... har jagah yahi 10 lines copy 😩
if (!restaurant.checkAvailability(item)) throw ...;
const txn = payment.charge(amount);
restaurant.prepareFood(item);
const partner = delivery.assignPartner();
notification.send(`...`);
```
- Client ko **4 classes** + unka **sahi order** pata hona chahiye
- Copy-paste; naya step aaya toh 3 jagah change

### Solution ✅
```
1. Subsystems → asli kaam karne wali classes   (Restaurant, Payment, Delivery, Notification)
2. Facade     → sabko jaanta hai, sahi order mein call karta hai   (OrderFacade)
3. Client     → sirf Facade se baat karta hai
```

### Structure
```
   Client (App / Website / Alexa)
           │  placeOrder("Paneer", 250)    ← bas ek call
           ▼
   ┌──────────────── OrderFacade ────────────────┐
   ▼              ▼              ▼               ▼
 Restaurant    Payment       Delivery      Notification
 (check,       (charge,      (assign)      (send)
  prepare)      refund)
```

### Flow: `placeOrder("Biryani", 300)` vs `placeOrder("Paneer", 250)`
```
 placeOrder
    │
    ├─► restaurant.checkAvailability()
    │      ├── false (Biryani) → throw ❌  payment kabhi hua hi nahi ✅
    │      └── true  (Paneer)
    ├─► payment.charge()          → "TXN1"
    ├─► restaurant.prepareFood()
    ├─► delivery.assignPartner()  → "Ramesh"
    └─► notification.send("Order confirmed (TXN1), Ramesh aa raha hai")
```

### Code
```ts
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
    if (!this.restaurant.checkAvailability(item)) {     // guard: paisa mat kaato
      throw new Error(`"${item}" abhi available nahi hai`);
    }
    const txnId = this.payment.charge(amount);
    this.restaurant.prepareFood(item);
    const partner = this.delivery.assignPartner();
    this.notification.send(`Order confirmed (${txnId}), ${partner} aa raha hai 🚀`);
  }

  cancelOrder(txnId: string): void {                    // homework: sirf 2 subsystems chahiye
    this.payment.refund(txnId);
    this.notification.send("Order cancel hua, refund 3-5 din mein 💰");
  }
}

const swiggy = new OrderFacade();      // client: ek class, ek method
swiggy.placeOrder("Paneer Butter Masala", 250);
swiggy.cancelOrder("TXN1");
```

### Homework: Movie Night 🎬
```ts
class MovieNightFacade {
  // private lights, projector, sound, popcorn ... constructor mein new
  startMovie(movie: string): void {
    this.popcorn.pop();
    this.lights.dim();
    this.sound.setVolume(20);
    this.projector.start(movie);
  }
  endMovie(): void {
    this.projector.stop();   // ULTA order: jo last mein shuru, wo pehle band
    this.sound.off();
    this.lights.on();
  }
}
```
> Order yaad rakhna **client ka kaam nahi, Facade ka hai.** Lights pehle on kar di toh movie ka end dikhega hi nahi 😄

### Adapter vs Decorator vs Facade
| Pattern | Kitni classes wrap | Interface | Kaam |
|---|---|---|---|
| **Adapter** | 1 | **badalta** hai | Fit karana |
| **Decorator** | 1 | **wahi** rehta hai | Feature jodna |
| **Facade** | **bahut saari** | **naya, simple** | Complexity **chhupana** |

> Facade mein `interface` / `implements` zaroori nahi. Bas **ek class jo baaki classes ko sahi order mein call kare.** Sabse simple pattern.

### ⚠️ Darwaza, taala nahi
Facade aam case easy banata hai, subsystems ko **block nahi** karta. Advanced client ko sirf `PaymentService` chahiye toh seedha use kar sakta hai.

### Real duniya mein
- `jQuery`: `$("#id").hide()` ke peeche browser ke alag-alag DOM APIs
- `axios` / `fetch` wrappers: headers + token + retry + JSON parse ek `api.get()` mein
- Video converter libraries: codec, audio, bitrate sab ek `convert(file, "mp4")` mein
- Tumhara apna `services/orderService.ts`, jo controllers ke liye 5 repositories ko jodta hai

### 📌 Yaad rakho
- ✅ **Kab:** Ek kaam ke liye 3+ classes fixed order mein; wahi sequence kai jagah copy; complex library ke upar simple API
- ⚠️ **Kab nahi:** Sirf 1-2 calls. Aur Facade ko **God class** mat banne do (50 kaam wala). Bada ho jaaye toh chhote facades mein todo.

### 🐞 Meri galtiyan (homework se seekha)
1. **Homework file mein tha hi nahi.** "Done" bola, par `facade.ts` line 80 pe khatam tha: na `cancelOrder`, na `MovieNightFacade`. **Rule:** "done" bolne se pehle file **save** karo (VS Code tab pe ⚪ dot) aur khud ek baar `node file.ts` chala ke output dekho.

🎤 **Interview:** *"Facade provides a simplified, unified interface to a set of interfaces in a subsystem, making the subsystem easier to use."*

---

## 🔟 Proxy Pattern (Structural)

📁 `03-structural/proxy.ts`

### Ek line mein
Asli object ke aage ek **chowkidaar (stand-in)**: interface **bilkul same**, par wo **control karta hai** ki call asli tak kab, kaise, aur jaaye bhi ya nahi.

### Real life 💳
**Debit card** = bank account ka proxy. Dukaan ke liye dono paisa dete hain, par card beech mein PIN + limit check karta hai, phir bank tak jaata hai.
**Security guard**: CEO se milna hai? Pehle guard appointment check karega.

### 3 types
| Type | Chowkidaar kya karta hai | Example (file mein) |
|---|---|---|
| **Caching** ⚡ | "Pehle mangaya tha? Server mat jao" | `CachedVideoProxy` |
| **Protection** 🔒 | "Permission nahi? Andar nahi jaane dunga" | `PremiumProxy` |
| **Virtual** 💤 | "Abhi zaroorat nahi, jab chahiye tab banaunga" | `LazyImageProxy` |

### Problem ❌
`YouTubeService.getVideo()` slow hai (har baar download 🐢), third-party hai (change nahi kar sakte), aur free user premium video na dekhe. Har client mein `if (cache)` / `if (premium)` likhna = copy-paste 😩

### Solution ✅
```
1. Subject      → common interface                    (VideoService: getVideo())
2. Real Subject → asli, slow/mehenga object            (YouTubeService)
3. Proxy        → SAME interface, andar Real rakhta,   (CachedVideoProxy, PremiumProxy)
                  DECIDE karta hai aage bhejun ya nahi
4. Client       → sirf interface jaanta hai, proxy ka pata bhi nahi  (watch)
```

### Structure
```
   watch(service)                «interface» VideoService
         │                            getVideo(id)
         └──────────────────────────────┤ implements
                         ┌──────────────┴──────────────┐
                  YouTubeService              CachedVideoProxy
                  (asli, slow 🐢)  ◄────────── - real: VideoService
                                               - cache: Map
```

### Flow: caching proxy
```
 CachedVideoProxy.getVideo("cat-video")
    │
    ├── cache mein hai? ── ✅ → wahi return ⚡   (YouTubeService ko pata bhi nahi chala)
    └── ❌ → real.getVideo() 🐢 → cache.set() → return
```
Result: 4 baar dekha, server call sirf **2** 🎯

### Code
```ts
class CachedVideoProxy implements VideoService {
  private real: VideoService;
  private cache: Map<string, string>;
  constructor(real: VideoService) { this.real = real; this.cache = new Map(); }

  getVideo(id: string): string {
    const cached = this.cache.get(id);
    if (cached !== undefined) return cached;      // 👈 asli tak call GAYI HI NAHI
    const video = this.real.getVideo(id);
    this.cache.set(id, video);
    return video;
  }
}

class PremiumProxy implements VideoService {
  // private real, private user ...
  getVideo(id: string): string {
    if (id.startsWith("premium-") && !this.user.isPremium) {    // guard clause
      throw new Error(`${this.user.name}, "${id}" ke liye Premium chahiye 🔒`);
    }
    return this.real.getVideo(id);
  }
}

class LazyImageProxy implements Image {             // homework: virtual proxy
  private file: string;
  private real: HighResImage | null;               // shuru mein null
  constructor(file: string) { this.file = file; this.real = null; }   // load NAHI

  display(): void {
    if (this.real === null) this.real = new HighResImage(this.file); // pehli baar load
    this.real.display();                                              // baad mein reuse
  }
}
```
> Gallery mein 3 photos, load sirf 1 hui (jo dekhi). Instagram feed bhi aise hi.

### 🧅 Proxy stack + order = SECURITY
```ts
new PremiumProxy(new CachedVideoProxy(new YouTubeService()), user)
```
```
 Priya: Premium ✅ → Cache (miss → server #1, phir hit ⚡) → YouTube
 Rahul: Premium ❌ throw → STOP  (cache aur server tak pahuncha hi nahi)
```
⚠️ **Ulta lagaya** (Cache bahar, Premium andar) + cache shared:
```
 Priya dekhti hai → cache mein aa gaya
 Rahul maangta hai → cache seedha de deta hai → Premium check tak call hi nahi 🚨
```
**Rule:** permission wala proxy hamesha **sabse bahar**.

### 🔑 `Map`
```ts
const cache = new Map<string, string>();
cache.set("k", "v");  cache.get("k");  // "v"
cache.get("x");       // undefined
cache.has("k");  cache.size;  cache.delete("k");
```

### 🔑 `Type | null` (lazy field)
`private real: HighResImage | null`: "abhi nahi hai, baad mein aayega". Use se pehle hamesha `if (this.real === null)` check.

### Proxy vs Decorator (code SAME, intent alag)
| Decorator | Proxy |
|---|---|
| **Kaam jodta** hai (milk + sugar) | **Access control** karta hai |
| Andar wale ko **hamesha** call karta hai | Andar wale ko **shayad call hi na kare** (cache / denied / lazy) |
| Client khud lapet-ta hai: `new Milk(coffee)` | Client ko aksar pata bhi nahi |

### Teeno wrappers
```
 Adapter    →  interface BADLO                ("plug fit karao")
 Decorator  →  interface SAME + kaam JODO     ("milk daalo")
 Proxy      →  interface SAME + access CONTROL ("guard check karo")
```

### Real duniya mein
- **CDN / browser cache** (Cloudflare = caching proxy), **Nginx reverse proxy**
- `<img loading="lazy">`, ORM lazy loading (`user.posts` tabhi DB se)
- JavaScript ka built-in `new Proxy(obj, handler)`: Vue 3 reactivity isi pe chalti hai

### 📌 Yaad rakho
- ✅ **Kab:** Asli object slow/mehenga (cache), access control (permission), heavy object late banana (lazy), logging/rate limit, aur asli class change nahi kar sakte
- ⚠️ **Kab nahi:** Asli object sasta aur fast hai. Aur cache **stale** ho sakta hai: real apps mein expiry (TTL) rakho.
- **Stack karo toh guard sabse bahar.**

🎤 **Interview:** *"Proxy provides a surrogate or placeholder for another object to control access to it: for caching, access control, or lazy initialization."*

---

## 1️⃣1️⃣ Composite Pattern (Structural)

### Ek line mein
Objects ko **tree** mein jodo, aur **akele object** aur **group** ko **ek hi tareeke se** treat karo.

### Real life 📁
Laptop ka **Desktop folder**: andar files bhi, folders bhi, folders ke andar phir files/folders...
Kisi pe bhi right-click → **"Get Info"**: file apna size batati hai, folder **andar ka total**. Button **same**, farak nahi padta file hai ya folder.
Doosra: **org chart**. "Team ki total salary?" Employee apni batayega, manager apni + poori team ki.

### Problem ❌
```ts
if (item.type === "file") return item.size;
else if (item.type === "folder") {
  for (const child of item.children) {
    if (child.type === "file") ... else { /* phir wahi loop... kitna gehra? 😵 */ }
  }
}
// print(), search(), delete()... har jagah yahi if-else 😩
```

### Solution ✅: 3 parts
```
1. Component  → common interface, leaf aur group dono follow karein  (FileSystemItem)
2. Leaf       → akela, andar kuch nahi                               (FileItem)
3. Composite  → group: andar Component[] rakhta hai,                 (Folder)
                aur kaam children ko SAUNP deta hai
```

### Structure
```
              «interface» FileSystemItem
       getName() / getSize() / print() / countFiles()
                 ▲                      ▲
      implements │                      │ implements
            FileItem                  Folder
             (Leaf)                 (Composite)
          - size: number        - children: FileSystemItem[]  ◄── 👈 files BHI, folders BHI
                                  add(item): return this
                                  getSize() = children ka total
```
**Trick:** `children` ka type `FileSystemItem[]` hai, `FileItem[]` nahi. Isliye folder ke andar folder ke andar folder... jitna marzi gehra.

### Code (core)
```ts
interface FileSystemItem {
  getName(): string;
  getSize(): number;
  print(indent: string): void;
  countFiles(): number;
}

class FileItem implements FileSystemItem {           // Leaf
  getSize(): number { return this.size; }             // base case
  countFiles(): number { return 1; }
  // ...
}

class Folder implements FileSystemItem {             // Composite
  private children: FileSystemItem[] = [];

  add(item: FileSystemItem): Folder {
    this.children.push(item);
    return this;                                      // chaining
  }

  getSize(): number {
    let total = 0;
    for (const child of this.children) total += child.getSize();  // 👈 file ho ya folder, bas "size batao"
    return total;
  }

  print(indent: string): void {
    console.log(`${indent}📁 ${this.name}/ (${this.getSize()} KB)`);
    for (const child of this.children) child.print(indent + "   ");
  }
}

function showSize(item: FileSystemItem) { ... }   // Client: file ho ya 10 level gehra folder, same call
```
> ⚠️ Class ka naam `FileItem`, `File` nahi: Node/browser mein `File` built-in class pehle se hai ("Duplicate identifier").

Output:
```
📁 Desktop/ (5322 KB)
   📄 resume.pdf (300 KB)
   📁 Photos/ (5000 KB)
      📄 goa.jpg (2000 KB)
      📄 manali.jpg (3000 KB)
   📁 Code/ (22 KB)
      📄 app.ts (12 KB)
      📁 utils/ (10 KB)
         📄 helper.ts (4 KB)
         📄 math.ts (6 KB)
🔢 Desktop mein total files: 6
```

### Flow: `code.getSize()` 🔁
```
 Code.getSize()
   ├─► app.ts.getSize()          = 12
   └─► utils.getSize()
         ├─► helper.ts.getSize() = 4
         └─► math.ts.getSize()   = 6
         ◄── 4 + 6 = 10
   ◄── 12 + 10 = 22 ✅
```

### 🔑 Recursion (naya concept)
Function **khud ko hi** call kare (`Folder.getSize()` → andar wale `Folder.getSize()`). Do cheezein zaroori:
1. **Base case:** kahan rukna hai → `FileItem` seedha number deta hai
2. **Recursive case:** kaam chhote hisson ko saunpo → `Folder` children ko saunpta hai

Matryoshka dolls 🪆: doll kholo, andar doll... sabse chhoti pe ruk jaate ho = base case.

### 🔑 `this` Composite mein: har level pe badalta hai
Ek hi `print()` method 4 baar chala (Desktop, Photos, Code, utils), har baar `this` alag:
```
 desktop.print("")            this = desktop
   ├─ photos.print("   ")     this = photos
   └─ code.print("   ")       this = code
        └─ utils.print(...)   this = utils
```
- `this.children` = **is** folder ke children
- `return this` = **yahi** folder wapas → `.add().add()` chale
- `this.getSize()` = **isi** object ka doosra method (sirf `getSize()` likhoge toh error)

### Homework: naya kaam = `getSize()` ki copy 📋
`countFiles()`: interface mein ek line → **dono** classes mein likhna pada (contract). Leaf `return 1`, Folder children ka total. Composite mein har naya kaam isi shape mein likha jaata hai.

### Challenge: Amazon Gift Box 🎁 (Composite ka **khud ka** bhi kuch)
```ts
class Box implements OrderItem {
  getPrice(): number {
    let total = this.packingCharge;               // 👈 0 se nahi, ₹20 se shuru
    for (const child of this.children) total += child.getPrice();
    return total;
  }
}
```
```
 Box                    ₹20
 ├── Phone              ₹15000
 └── Box                ₹20
      ├── Earphones     ₹1500
      └── Charger       ₹800
                        ──────
                        ₹17340
```
Folder ka khud ka size nahi tha (`total = 0`), Box ka khud ka daam hai (packing). Composite **sirf total nahi**, apna bhi jod sakta hai.

### Composite vs Decorator (dono mein "andar Component")
| Decorator | Composite |
|---|---|
| Andar **EK** component | Andar **BAHUT SAARE** (`children[]`) |
| Shape: **chain** 🧅 | Shape: **tree** 🌳 |
| Kaam: feature **jodna** | Kaam: group ko akele jaisa **treat** karna |

### Real duniya mein
- **HTML DOM**: `<div>` ke andar `<div>`, `element.remove()` sab pe same
- **React component tree**: `<App>` → `<Header>` → `<Button>`
- Menu → sub-menu, comments → replies, org chart, product bundles/combos

### 📌 Yaad rakho
- ✅ **Kab:** data naturally **tree** hai (part-whole), aur client ko akele vs group ka farak nahi karna
- ⚠️ **Kab nahi:** flat list hai (koi nesting nahi), ya leaf aur group ke kaam itne alag hain ki ek interface mein zabardasti thoonsna padega

### 🐞 Meri galtiyan
1. **Homework phir se file mein nahi tha** (Facade ke baad doosri baar 😅). Main code sahi tha, par `countFiles()` aur Gift Box file mein the hi nahi. **Rule:** "done" bolne se pehle file **save** karo aur `node file.ts` chala ke output mein homework ki lines dekho.

🎤 **Interview:** *"Composite composes objects into tree structures to represent part-whole hierarchies, letting clients treat individual objects and compositions uniformly."*

---

## 1️⃣2️⃣ Bridge Pattern (Structural, brief)

### Ek line mein
Class **do directions** mein badal rahi hai? **Do hisson mein todo**, aur `extends` ki jagah **field (pul 🌉)** se jodo.

### Real life 📺
**Remote** (Basic, Smart) × **Device** (TV, Speaker, AC).

### Problem ❌: class explosion
```
BasicTVRemote   BasicSpeakerRemote   BasicACRemote
SmartTVRemote   SmartSpeakerRemote   SmartACRemote     → 2 × 3 = 6 classes 💥
```
Bridge se: 2 + 3 = **5**. Naya device = **+1 class**, bas.

### Structure
```
   ABSTRACTION (kya karna)               IMPLEMENTATION (kaise hota)
   Remote ──── protected device ───────► «interface» Device
     ▲              🌉 BRIDGE                ▲          ▲
   SmartRemote (mute)                       TV       Speaker
```

### Code (core): `03-structural/bridge.ts`
```ts
class Remote {
  protected device: Device;                  // 👈 YAHI BRIDGE: extends nahi, field
  constructor(device: Device) { this.device = device; }
  volumeUp() { this.device.setVolume(this.device.getVolume() + 10); }
}
class SmartRemote extends Remote {
  mute() { this.device.setVolume(0); }       // protected → child use kar sakta
}

new Remote(new TV());  new SmartRemote(new Speaker());   // mix & match
```

### Adapter / Bridge / Strategy: shape same, intent alag
| | Kab | Kyun |
|---|---|---|
| **Adapter** | **Baad mein**, cheezein bani hui, fit nahi ho rahi | Mismatch theek karna |
| **Bridge** | **Pehle se**, design time pe | Do dimensions alag badhein |
| **Strategy** | Runtime pe **tareeka** badalna | Algorithm swap |

Real world: JDBC / DB drivers (app same, MySQL ↔ Postgres driver), cross-platform UI.

🎤 *"Bridge decouples an abstraction from its implementation so that the two can vary independently."*

---

## 1️⃣3️⃣ Flyweight Pattern (Structural, brief)

### Ek line mein
Lakhon objects mein jo data **same** hai, use **ek baar** banao aur **share** karo. **Memory bachao.**

### Real life 🌳
Game mein 1 lakh ped:
- **Intrinsic (same, shared):** naam, rang, 5 MB texture → `TreeType`
- **Extrinsic (har ek ka alag):** `(x, y)` → `Tree`
```
❌ Bina Flyweight: 1,00,000 × 5 MB = 500 GB 💀
✅ Flyweight:      3 × 5 MB = 15 MB  +  1 lakh × (x, y)
```
WhatsApp mein 😂 500 baar, image memory mein ek hi baar.

### Structure
```
 Tree (1 lakh)  ── type ──►  TreeType (sirf 3)   ← flyweight, shared
 x, y                         Mango / Neem / Gulmohar
                 TreeFactory: Map → "bana hai? wahi do. Nahi? tabhi banao"
```

### Code (core): `03-structural/flyweight.ts`
```ts
class TreeFactory {
  private static types: Map<string, TreeType> = new Map();
  static getType(name: string, color: string, texture: string): TreeType {
    const key = `${name}-${color}-${texture}`;
    let type = TreeFactory.types.get(key);
    if (type === undefined) {
      type = new TreeType(name, color, texture);
      TreeFactory.types.set(key, type);
    }
    return type;
  }
}
class Tree {
  private x: number; private y: number;
  private type: TreeType;                       // 👈 reference, copy nahi
  draw() { return this.type.draw(this.x, this.y); }   // extrinsic bahar se do
}
```
Output: `🌳 Trees: 100000` | `🎨 TreeType objects: 3` ("Naya TreeType bana" sirf 3 baar print hua)

### ⚠️ Rule: flyweight **immutable** rakho
Sab ek hi object point karte hain (Reference vs Copy). Ek Mango ka rang badla = **saare 33,334 Mango** badal gaye 😱

### Prototype vs Flyweight
| Prototype | Flyweight |
|---|---|
| Mehenga object **copy** karo | Mehenga object **share** karo |
| Har copy alag, change kar sakte | Sab same object, **change mat karo** |

Real world: game particles/goliyan/ped, text editor ke characters (font data), string interning, icon cache.

🎤 *"Flyweight minimizes memory by sharing the common (intrinsic) state among many objects, while the unique (extrinsic) state is passed in from outside."*

---

## 🏁 Structural Summary

| Pattern | Sawal | Real life | Key trick |
|---|---|---|---|
| **Adapter** | Interface **match nahi** karta | Travel plug | `implements Target` + `private adaptee` |
| **Decorator** | Runtime pe **feature jodna** | Coffee + Milk | Same interface + andar EK inner |
| **Facade** | System **bahut complex** hai | Swiggy "Place Order" | Ek class, subsystems sahi order mein |
| **Proxy** | **Access control** chahiye | Security guard | Same interface + forward karun ya nahi |
| **Composite** | Data **tree** hai | Folders | `children: Component[]` + recursion |
| **Bridge** | **Do dimensions** alag badh rahe | Remote × Device | `extends` ki jagah field |
| **Flyweight** | **Lakhon objects**, memory kam | Game ke ped | Shared intrinsic + Map factory |

```
 Objects jodne hain...
        │
        ├── shape match nahi karta?                  → Adapter
        ├── same cheez pe extra kaam layer mein?     → Decorator
        ├── bahut saari classes, ek simple button?   → Facade
        ├── beech mein guard / cache / lazy?         → Proxy
        ├── andar ke andar ke andar (tree)?          → Composite
        ├── 2 cheezein alag-alag badhti (A × B)?     → Bridge
        └── lakhon same-jaise objects, memory?       → Flyweight
```

### 🧠 Self-test (bina upar dekhe)
1. Purani payment library ka method `makePayment(paise)` hai, tumhara app `pay(rupees)` bolta hai. **Kaunsa?**
2. Pizza pe cheese, olives, jalapeño: har topping daam badhaye, koi bhi combination. **Kaunsa?**
3. Ek API har second sirf 10 calls allow kare, uske aage ek layer chahiye. **Kaunsa?**
4. Navbar menu: "Products" ke andar "Phones", uske andar "Android" / "iPhone". **Kaunsa?**
5. "Book Trip" button: flight + hotel + cab + insurance sab ek click mein. **Kaunsa?**
6. **Bonus:** Decorator aur Proxy ka code same dikhta hai. Farak kya hai?

<details>
<summary>👀 Jawab</summary>

1. **Adapter:** shape badalna (paise ↔ rupees, naam)
2. **Decorator:** layer pe layer, same interface
3. **Proxy** (protection/rate limit): andar wale ko shayad call hi na kare
4. **Composite:** menu ke andar menu (tree)
5. **Facade:** ek darwaza, andar saare subsystems
6. **Intent:** Decorator kaam **jodta** hai aur andar wale ko hamesha call karta hai. Proxy **access control** karta hai, aur andar wale ko call kare ya na kare, khud decide karta hai.

</details>

---

# 🎭 BEHAVIORAL PATTERNS (continued)

---

## 1️⃣4️⃣ Observer Pattern (Behavioral)

### Ek line mein
Ek object (**Subject**) badle, toh uspe nazar rakhne wale **saare Observers** ko **apne aap khabar** mil jaaye.

### Real life 🔔
**YouTube Subscribe:** subscribe kiya → list mein jude. Naya video → list mein **sabko** notification. Unsubscribe → list se bahar.
Channel ko farak nahi padta tum phone pe ho, email pe ya TV pe. Bas "**sabko batao**". Aur tumhe baar-baar check nahi karna padta.

### Problem ❌
```ts
setInterval(() => { if (channel.hasNewVideo()) ... }, 1000);   // polling: 1000 log × har second 😩
uploadVideo(t) { sendEmailToAmit(t); pushToPriya(t); ... }     // hardcode: naya subscriber = class badlo 🤦
```

### Solution ✅: 2 parts
```
1. Subject   → list rakhta hai: subscribe() / unsubscribe() / notify()   (YouTubeChannel)
2. Observer  → ek common method: update()                              (MobileApp, Email, SmartTV)
```

### Structure
```
   «interface» Subject                  «interface» Subscriber
   subscribe / unsubscribe / notify     update(channel, title)
          ▲                                 ▲      ▲       ▲
   YouTubeChannel                      MobileApp  Email  SmartTV
   - subscribers: Subscriber[] ──────► (list mein jo bhi hai)
   uploadVideo() → notify → har ek ka update()
```

### Code (core): `02-behavioral/observer.ts`
```ts
interface Subscriber {
  update(channelName: string, videoTitle: string): void;
}

class YouTubeChannel implements Subject {
  private subscribers: Subscriber[] = [];

  subscribe(s: Subscriber) { this.subscribers.push(s); }
  unsubscribe(s: Subscriber) {
    this.subscribers = this.subscribers.filter((sub) => sub !== s);
  }
  notifySubscribers(title: string) {
    for (const sub of this.subscribers) sub.update(this.name, title);  // 👈 sabko ek hi baat
  }
  uploadVideo(title: string) { this.notifySubscribers(title); }       // badlaav → batao
}

class MobileApp implements Subscriber {
  update(ch: string, title: string) { console.log(`📱 🔔 ${ch}: ${title}`); }
}
```
Output: pehle upload pe 3 ko khabar, `unsubscribe(amitEmail)` ke baad sirf 2 ko.

### Flow
```
 channel.uploadVideo("Observer...")
   └─► notifySubscribers()
         ├─► priyaPhone.update()    → 📱
         ├─► livingRoomTV.update()  → 📺
         └─  amitEmail list mein nahi → kuch nahi
```

### 🔑 `filter` + `!==`
```ts
this.subscribers = this.subscribers.filter((sub) => sub !== s);   // "jo s NAHI hai, rakho"
```
- `filter` → **naya array**, sirf woh items jinke liye `true`
- `!==` objects pe **reference** compare karta hai (Reference vs Copy). Unsubscribe ko **wahi object** do. `new EmailSubscriber("amit@gmail.com")` dobara banaoge toh nahi hatega, data same ho tab bhi!

### Homework 1: ek observer, do channels
```ts
channel.subscribe(priyaPhone);
cookChannel.subscribe(priyaPhone);   // WAHI object, do lists mein
```
Priya ko kaise pata kaunsa channel? `update(channelName, ...)`: har channel apna `this.name` bhejta hai.
**Sabak:** observer ko utni info bhejo jitni use kaam ke liye chahiye.

### Homework 2: Flipkart "Notify Me" 🛒
```ts
setStock(n: number): void {
  const wasOutOfStock = this.stock === 0;   // 👈 PEHLE purani value yaad rakho
  this.stock = n;                           // PHIR update
  if (wasOutOfStock && n > 0) {             // sirf 0 → kuch
    for (const o of this.observers) o.onBackInStock(this.name);
    this.observers = [];                    // one-time alert
  }
}
```
```
 setStock(0)  → kuch nahi
 setStock(5)  → 🛒 Rahul, 🛒 Sneha   (Amit ne cancel kiya tha)
 setStock(10) → kuch nahi (pehle se stock tha)
 setStock(0) → setStock(3) → kuch nahi (list khaali)
```
**Sabak:** sirf "badla" kaafi nahi, aksar "**kaise** badla" (pehle kya tha → ab kya) dekhna padta hai. Line order: purani value pehle save karo.

### Strategy vs Observer
| Strategy | Observer |
|---|---|
| Andar **EK** strategy | Andar **LIST** of observers |
| "Kaam **kaise** karun?" | "Badla, **kis-kis ko** batana hai?" |

### Real duniya mein
- `button.addEventListener("click", fn)`: button = Subject, `fn` = Observer
- Node `EventEmitter`: `.on("data", fn)` / `.emit("data")`
- Redux `store.subscribe()`, RxJS, React state updates
- Stock price, live cricket score, "Notify me when back in stock"

### 📌 Yaad rakho
- ✅ **Kab:** ek cheez badle toh **kai** cheezon ko khabar chahiye, aur kaun/kitne runtime pe badle
- ⚠️ **Kab nahi:** sirf ek fixed listener (seedha function call karo)
- ⚠️ **Memory leak:** unsubscribe bhoole toh purane observers list mein pade rehte hain. React `useEffect` cleanup isi liye hota hai!

### 🐞 Meri galtiyan
1. **VS Code mein "Duplicate identifier 'Product'" / "Cannot redeclare 'rahul'".** Code sahi tha, par bina `import`/`export` wali files TypeScript ke liye **global scripts** hoti hain, toh `composite.ts` ka `Product` aur `observer.ts` ka `Product` takra gaye. **Fix:** har file ke upar `export {};` (neeche Node + TS tips mein).

🎤 **Interview:** *"Observer defines a one-to-many dependency so that when one object changes state, all its dependents are notified and updated automatically."*

---

## 1️⃣5️⃣ Command Pattern (Behavioral)

### Ek line mein
Kisi **kaam** ko **object** bana do. Phir store, queue, baad mein chalao, aur **undo** karo.

### Real life 🧾
**Restaurant:** waiter order **slip** pe likhta hai → slip kitchen ki queue mein → chef banata hai. Waiter ko cooking nahi aati, chef ko pata nahi order kisne liya. Cancel = slip cancel.
**Ctrl+Z:** har action ek object, stack mein. Undo = upar wala uthao, ulta karo.

### Problem ❌
```ts
typeButton.onClick = () => editor.text += "Hello";   // seedha kaam, koi record nahi
undoButton.onClick = () => { /* pichla kaam kya tha? kya delete hua? 😵 */ };
```

### Solution ✅: 4 parts
```
1. Receiver  → asli kaam karne wala                      (Editor)          👨‍🍳 chef
2. Command   → execute() + undo(), poori info andar        (Type/Delete)     🧾 slip
3. Invoker   → chalata hai + history (undo/redo stack)     (CommandManager)  🧑‍💼 waiter
4. Client    → command banata hai, invoker ko deta hai
```

### Structure
```
  CommandManager (Invoker)            «interface» Command
  - undoStack / redoStack  ─────────► execute() / undo() / describe()
  run / undo / redo                       ▲              ▲
                                     TypeCommand    DeleteCommand
                                     - words        - removed 👈 undo ke liye yaad
                                          └──────┬───────┘
                                                 ▼
                                         Editor (Receiver)
```

### Code (core): `02-behavioral/command.ts`
```ts
interface Command { execute(): void; undo(): void; describe(): string; }

class DeleteCommand implements Command {
  private removed: string = "";
  execute() { this.removed = this.editor.deleteLast(this.count); }   // 👈 kya hataya, save
  undo()    { this.editor.insert(this.removed); }                    // wapas lagao
}

class CommandManager {
  private undoStack: Command[] = [];
  private redoStack: Command[] = [];

  run(cmd: Command) { cmd.execute(); this.undoStack.push(cmd); this.redoStack = []; }
  undo() {
    const cmd = this.undoStack.pop();
    if (cmd === undefined) return;          // khaali stack guard
    cmd.undo(); this.redoStack.push(cmd);
  }
  redo() {
    const cmd = this.redoStack.pop();
    if (cmd === undefined) return;
    cmd.execute(); this.undoStack.push(cmd);
  }
}
```
```
▶️  Type "Hello"             → "Hello"
▶️  Type " World"            → "Hello World"
▶️  Delete 3 chars           → "Hello Wo"
↩️  Undo: Delete 3 chars     → "Hello World"
↩️  Undo: Type " World"      → "Hello"
↪️  Redo: Type " World"      → "Hello World"
▶️  Type "!!!"               → "Hello World!!!"
⚠️  Redo karne ko kuch nahi
```

### Flow: do stacks 📚
```
                 undoStack              redoStack
 run Hello       [Hello]                []
 run World       [Hello, World]         []
 run Del3        [Hello, World, Del3]   []
 undo            [Hello, World]         [Del3]
 undo            [Hello]                [Del3, World]
 redo            [Hello, World]         [Del3]
 run !!!         [Hello, World, !!!]    []   👈 naya kaam = redo saaf
```
**Stack** = plates ka dher 🍽️: last in, first out (`push` / `pop`).

### 🔑 Undo ka raaz: "yaad rakho"
Har command undo ki info **khud** rakhta hai (`removed`, `before`). Isiliye Command **object** hai, function nahi: object data yaad rakh sakta hai.

| Undo tareeka | Example | Kab |
|---|---|---|
| **Ulta kaam** | Type ↔ `deleteLast` | Ulta kaam exact ho |
| **Purani state save** | UpperCase → `before` | Info kho jaati ho ("HELLO" → lowercase = "hello" ❌, "Hello" nahi) |

### 🔑 Syntax
- `str.slice(-3)` aakhri 3 | `str.slice(0, -3)` aakhri 3 chhod ke
- `arr.pop()` last nikalo, khaali pe `undefined` → guard
- `str.padEnd(28)` spaces se bharo (seedhi line output)
- `JSON.stringify(text)` → `\n` ko ek line mein dikhata hai

### Homework 2: MacroCommand 🎬 = Command + Composite 🌳
```ts
class MacroCommand implements Command {
  private commands: Command[];                                        // 👈 andar Commands
  execute() { for (const c of this.commands) c.execute(); }           // 1, 2, 3
  undo() {
    for (let i = this.commands.length - 1; i >= 0; i--) this.commands[i].undo();   // 3, 2, 1
  }
}
```
Ek Ctrl+Z = poora signature gayab. **Ulta order** kyun? Jo last likha woh end mein hai; seedha undo karte toh `deleteLast(4)` galat text hata deta 💥 (Facade ka start/stop reverse rule.)

### Strategy vs Command
| Strategy | Command |
|---|---|
| "Kaam **kaise** karun?" | "**Kya** kaam karna hai?" |
| Ek set, wahi chalti rahe | Har kaam naya object, history mein |
| Undo nahi | Undo / redo / queue / log |

### Real duniya mein
- Ctrl+Z / Ctrl+Y (VS Code, Photoshop, Figma)
- **Redux actions** `{ type: "ADD_TODO" }` + DevTools time travel
- Job queues (BullMQ, SQS): "email bhejo" baad mein
- Smart home remote, game replay, DB transaction rollback

### 📌 Yaad rakho
- ✅ **Kab:** undo/redo, queue/schedule, action log/history, button ko asli kaam se alag rakhna
- ⚠️ **Kab nahi:** simple kaam, koi undo/queue/history nahi: seedha function call

🎤 **Interview:** *"Command encapsulates a request as an object, letting you parameterize, queue, log, and undo operations."*

---

## 1️⃣6️⃣ State Pattern (Behavioral)

### Ek line mein
Object ka **behaviour uski current state ke hisaab se badle**. Har state ek **class**; state badli toh lagta hai object ki class hi badal gayi.

### Real life 🛵
**Swiggy order:** Placed → Preparing → Ready for pickup → Out for delivery → Delivered. "Cancel" button **ek**, jawab state pe:
| State | Cancel |
|---|---|
| 📝 Placed | ✅ poora refund |
| 👨‍🍳 Preparing | ⚠️ 50% refund |
| 🥡 Ready / 🛵 Out | ❌ nahi ho sakta |
| ✅ Delivered | ❌ "Help section try karo" |

Traffic light 🚦: har rang ka "next" alag.

### Problem ❌: if-else ka jungle 🌴
```ts
cancel() {
  if (this.status === "placed") ...
  else if (this.status === "preparing") ...
  else if (this.status === "out") ...
  // next(), track(), refund()... har method mein yahi 5 if 😩
}
```
Naya state = **har method** mein if dhundh ke jodo. Ek bhoole = bug 🐞

### Solution ✅: 3 parts
```
1. State interface  → har state kya kar sakti hai           (OrderState: next, cancel)
2. Concrete states  → har state ek class, apna behaviour,   (PlacedState, PreparingState...)
                      agli state KHUD decide kare
3. Context          → current state rakhta hai, kaam saunpta hai   (Order)
```

### State machine 🗺️
```
            next            next              next               next
 📝 Placed ────► 👨‍🍳 Preparing ────► 🥡 Ready ────► 🛵 Out for delivery ────► ✅ Delivered
     │               │               ✗ cancel          ✗ cancel
     │ cancel 100%   │ cancel 50%
     ▼               ▼
 🚫 Cancelled ◄──────┘
```

### Code (core): `02-behavioral/state.ts`
```ts
interface OrderState {
  getStatus(): string;
  next(order: Order): void;
  cancel(order: Order): void;
}

class Order {                                   // Context
  private state: OrderState = new PlacedState();
  setState(s: OrderState) { this.state = s; }
  next()   { this.state.next(this); }           // 👈 koi if nahi! state ko saunpa
  cancel() { this.state.cancel(this); }
}

class PreparingState implements OrderState {
  next(order: Order)   { order.setState(new ReadyForPickupState()); }   // agli state KHUD
  cancel(order: Order) { console.log("50% refund"); order.setState(new CancelledState()); }
}

class ReadyForPickupState implements OrderState {        // homework: naya state
  next(order: Order)   { order.setState(new OutForDeliveryState()); }
  cancel(order: Order) { console.log("❌ Khaana pack ho gaya, cancel nahi"); }
}
```

### Flow: `o3.cancel()` (Preparing mein)
```
 o3.cancel() → this.state.cancel(this)      [state = PreparingState]
                 ├─► "50% refund"
                 └─► order.setState(new CancelledState())
 o3.next()   → CancelledState.next() → "aage nahi badh sakta"
```
`next(order)` mein order kyun? State ko `order.setState()` karna hai. `this.state.next(this)`: `this` = jis order pe call hua.

> 💡 `Order` constructor mein `new PlacedState()` jabki class neeche hai: chalta hai, kyunki constructor `new Order()` ke waqt chalta hai, tab tak poori file padh li gayi hoti hai.

### Homework 1: naya state = Open/Closed ✅
```
1 nayi class (ReadyForPickupState) + 1 line (PreparingState.next) + Order: ZERO change
```
If-else version: har method mein naya `else if`.

### Homework 2: Music Player 🎵
| State | play() | pause() | stop() |
|---|---|---|---|
| ⏹️ Stopped | "shuru se" → Playing | "kuch chal hi nahi raha" | "already stopped" |
| ▶️ Playing | "already playing" | → Paused | → Stopped |
| ⏸️ Paused | "wahin se **resume**" → Playing | "already paused" | → Stopped |

Stopped aur Paused dono → Playing, par **message alag**. Ek `if (status !== "playing")` mein yeh farak miss ho jaata.

### State vs Strategy: code SAME, intent alag 🤯
| Strategy | State |
|---|---|
| **Client** chunta hai: `setStrategy(new Upi())` | State **khud** agli set kare: `order.setState(...)` |
| Strategies ek doosre ko **nahi jaanti** | States ek doosre ko **jaanti** hain |
| "**Kaise** karun?" | "**Abhi kis haal** mein hoon?" |

### Real duniya mein
Order/payment/shipment status, traffic light, vending machine, ATM, lift, music player, game character (Idle/Run/Jump), document workflow (Draft → Review → Published), XState library.

### 📌 Yaad rakho
- ✅ **Kab:** kai states + kai methods ka behaviour state pe depend = if-else jungle
- ⚠️ **Kab nahi:** sirf 2 states, 1-2 if: `boolean` kaafi hai

🎤 **Interview:** *"State allows an object to alter its behavior when its internal state changes; the object will appear to change its class."*

---

## 1️⃣7️⃣ Chain of Responsibility (Behavioral)

### Ek line mein
Request ko **handlers ki chain** se guzaaro. Har handler ya toh **khud handle** kare, ya **agle ko pass** kare. Sender ko pata hi nahi ki aakhir mein kisne handle kiya.

### Real life 📞
**Customer care:** 🤖 Bot → 🧑‍💼 Agent → 👔 Manager → ⚖️ Legal
- Password reset → Bot ✅
- ₹500 refund → Bot ❌ → Agent ✅
- ₹20,000 refund → Bot ❌ → Agent ❌ (limit ₹5000) → Manager ✅
- ₹2 lakh refund → sab ❌ → "koi handle nahi kar paya"

Customer sirf **ek number** milata hai (bot). Andar kaun hai, nahi pata. Doosra example: office leave approval (Team lead → Manager → HR).

### Problem ❌
```ts
if (req.type === "password") botHandle(req);
else if (req.type === "refund" && req.amount <= 5000) agentHandle(req);
else if (req.type === "refund" && req.amount <= 50000) managerHandle(req);
```
- Sender ko **saare handlers + rules** pata hone chahiye
- Naya level / order badalna = yeh function badlo 😩

### Solution ✅: 2 parts + client
```
1. Handler (abstract)   → nextHandler field + setNext() + default handle() = "agle ko do"
2. Concrete handlers    → "Mere bas ka hai? karo + return. Nahi? super.handle()"
3. Client               → setNext() se chain banata hai, sirf PEHLE handler ko call karta hai
```

### Structure
```
   «abstract» SupportHandler
   - nextHandler: SupportHandler | null   ──┐  (apne hi type ka agla)
   setNext(h): return h                     │
   handle(req) → next ho toh next.handle()  ◄┘   warna "koi handle nahi"
        ▲           ▲            ▲             ▲
   BotHandler  AgentHandler  ManagerHandler  LegalTeamHandler

   Chain:  bot ──► agent ──► manager ──► legal ──► null
```

### Code (core): `02-behavioral/chain.ts`
```ts
abstract class SupportHandler {
  protected nextHandler: SupportHandler | null = null;

  setNext(handler: SupportHandler): SupportHandler {
    this.nextHandler = handler;
    return handler;                       // 👈 AGLA return → .setNext().setNext()
  }

  handle(req: SupportRequest): void {
    if (this.nextHandler !== null) this.nextHandler.handle(req);
    else console.log(`😞 ${req.customer}: koi handle nahi kar paya`);  // fallback
  }
}

class AgentHandler extends SupportHandler {
  handle(req: SupportRequest): void {
    if (req.type === "refund" && req.amount <= 5000) {
      console.log(`Agent: ₹${req.amount} refund approve ✅`);
      return;                             // 🛑 chain yahin ruki
    }
    super.handle(req);                    // 👈 parent ka handle = agle ko pass
  }
}

bot.setNext(agent).setNext(manager).setNext(legal);
bot.handle(req);                          // client sirf pehle ko jaanta hai
```

### Flow: Sneha ka ₹20,000
```
 bot.handle(req)
   ├─ password? ❌ → super.handle() → nextHandler = agent
   └─► agent.handle(req)
         ├─ ≤ 5000? ❌ → super.handle() → nextHandler = manager
         └─► manager.handle(req)
               └─ ≤ 50000? ✅ → approve → return 🛑
```

### 🔑 `return handler` vs Builder ka `return this`
```ts
bot.setNext(agent).setNext(manager);
//  └─ returns agent ─┘ → agent.setNext(manager) ✅
```
`return this` likhte toh doosra setNext bhi **bot** pe lagta → bot.next = manager (overwrite), agent chain se gayab 💥

### 🔑 `super.handle(req)`
`super` = parent class. "next hai ya null" wala check parent mein ek baar likha, har child `super.handle()` se use karta hai.

### Homework 1: LegalTeamHandler ⚖️
```
1 nayi class + client mein .setNext(legal) + Bot/Agent/Manager: ZERO change ✅
```
Neha (legal) ab Legal team tak pahunchti hai. Amit (₹2 lakh) abhi bhi fallback pe, kyunki Legal sirf legal cases leta hai.

### Homework 2: Express-style middleware 🌐
```
Logger → Auth → Admin → Controller
```
| Handler | Kaisa |
|---|---|
| 📝 Logger | Kaam **bhi** + **hamesha** aage (Decorator jaisa) |
| 🔐 Auth (`user === null` → 401) / 👑 Admin (`/admin` + role user → 403) | Gatekeeper: rok do ya aage do |
| 🎯 Controller | Chain ka end, `super.handle()` nahi |

`super.handle(req)` = Express ka `next()`. Alag base class `Middleware` banayi kyunki request type alag hai (`HttpRequest`).

### Decorator vs Chain of Responsibility
| Decorator | Chain of Responsibility |
|---|---|
| Har layer **hamesha** andar wale ko call kare | Handler **ruk** sakta hai (`return`) |
| Sab layers kaam karti hain | Aksar **ek** handler kaam karta hai |
| "Feature jodo" | "**Kaun** handle karega?" |

### Real duniya mein
Express/Koa middleware (`next()`), DOM event bubbling (`stopPropagation()`), `try/catch` error bubbling, leave/expense approval, logging levels, spam filters.

### 📌 Yaad rakho
- ✅ **Kab:** kai handlers, pehle se nahi pata kaun handle karega, order badal sakta hai, pluggable steps (middleware)
- ⚠️ **Kab nahi:** 1-2 fixed handler. **Dhyan:** koi handle na kare toh request chupchaap gum ho sakti hai, isliye end mein **fallback** rakho

🎤 **Interview:** *"Chain of Responsibility passes a request along a chain of handlers; each handler decides either to process it or to pass it to the next, decoupling the sender from the receiver."*

---

## 🏁 Behavioral Summary

| Pattern | Sawaal | Ek line |
|---|---|---|
| Strategy | "**Kaise** karun?" | Algorithm badlo, client chunta hai |
| Observer | "**Kisko** batana hai?" | Ek badle, sab subscribers ko khabar |
| Command | "Kaam ko **object** bana doon?" | execute + undo, queue, history |
| State | "**Abhi kis haal** mein hoon?" | State khud behaviour + agli state decide kare |
| Chain of Responsibility | "**Kaun** handle karega?" | Chain mein aage pass karo jab tak koi le na le |

### 🧠 Self-test
1. State aur Strategy ka code same lagta hai, farak kya hai? *(agli state kaun chunta hai)*
2. Command mein undo ke 2 tareeke? *(ulta kaam / purani state save)*
3. `setNext()` `this` kyun nahi return karta? *(agla handler chahiye chain ke liye)*
4. Observer mein unsubscribe kaise? *(`filter` + `!==` reference compare)*
5. Express middleware kaunsa pattern hai? *(Chain of Responsibility)*

---

# 🧩 BAAKI 6 GoF PATTERNS (quick overview)
> GoF mein total **23** patterns hain. 17 humne detail mein kiye. Yeh 6 kam use hote hain, par naam aur idea pata hona chahiye (interview mein pooch lete hain). Har ek ka: analogy, problem, chhota code, kab use karein.

| Pattern | Family | Sawaal |
|---|---|---|
| Template Method | Behavioral | "Steps ka **order fix** hai, kuch steps alag hain?" |
| Iterator | Behavioral | "Collection pe **loop** kaise, andar dikhaye bina?" |
| Mediator | Behavioral | "Sab ek doosre se baat karein, ya **beech wale** se?" |
| Memento | Behavioral | "State ka **snapshot** save/restore?" |
| Visitor | Behavioral | "Class badle bina **naya operation**?" |
| Interpreter | Behavioral | "Chhoti **language/expression** evaluate karni hai?" |

---

## 1️⃣8️⃣ Template Method (Behavioral)

**Analogy ☕:** Chai aur coffee dono mein steps same hain: paani ubaalo → brew karo → cup mein daalo → extras daalo. Sirf "brew" aur "extras" alag hain.

**Problem:** `Chai` aur `Coffee` dono mein poora recipe copy-paste. Order galti se badla (pehle daala, phir ubaala) toh bug.

**Solution:** Parent class mein **ek method** (`make()`) steps ka **order fix** karta hai. Jo steps alag hain, woh `abstract`; child bharta hai.

```ts
abstract class Beverage {
  make(): void {                      // 👈 template method: order yahin fix
    this.boilWater();
    this.brew();
    this.pour();
    if (this.wantsExtras()) this.addExtras();
  }
  private boilWater(): void { console.log("💧 Paani ubaala"); }
  private pour(): void { console.log("☕ Cup mein daala"); }
  protected abstract brew(): void;     // child bharega
  protected abstract addExtras(): void;
  protected wantsExtras(): boolean { return true; }   // 🪝 hook: chahe toh override
}

class Chai extends Beverage {
  protected brew(): void { console.log("🍃 Chai patti + adrak"); }
  protected addExtras(): void { console.log("🥛 Doodh + elaichi"); }
}

class BlackCoffee extends Beverage {
  protected brew(): void { console.log("🫘 Coffee powder"); }
  protected addExtras(): void {}
  protected wantsExtras(): boolean { return false; }  // extras nahi chahiye
}

new Chai().make();   // 💧 → 🍃 → ☕ → 🥛
```

**Hook** = parent mein default wala method (`wantsExtras`), child chahe toh badle.

**Strategy se farak:**
| Template Method | Strategy |
|---|---|
| **Inheritance** (`extends`) | **Composition** (field mein strategy) |
| Algorithm ke **kuch steps** badlo | **Poora** algorithm badlo |
| Compile time pe fix | Runtime pe swap |

Factory Method bhi asal mein Template Method ka hi ek case hai (ek step = "object banao").

**Real world:** React class components ka lifecycle (`componentDidMount`), testing frameworks (`beforeEach` → test → `afterEach`), Express ke abstract controllers.

🎤 *"Template Method defines the skeleton of an algorithm in a base class and lets subclasses override specific steps without changing its structure."*

---

## 1️⃣9️⃣ Iterator (Behavioral)

**Analogy 📺:** TV remote ka "next channel" button. Channels andar array mein hain ya linked list mein, tumhe farak nahi padta.

**Problem:** Client ko `playlist.songs[i]` likhna pade toh andar ka structure (array) bahar leak ho gaya. Kal Set ya tree mein badla toh har loop toota.

**Solution:** Collection ek **iterator** de, jo `next()` batata hai. JS/TS mein yeh **built-in** hai: `Symbol.iterator` lagao, `for...of` apne aap chalega.

```ts
class Playlist implements Iterable<string> {
  private songs: string[] = [];            // 👈 andar chhupa hai
  add(song: string): void { this.songs.push(song); }

  [Symbol.iterator](): Iterator<string> {
    let i = 0;
    const songs = this.songs;
    return {
      next(): IteratorResult<string> {
        if (i < songs.length) return { value: songs[i++], done: false };
        return { value: undefined, done: true };   // loop khatam
      },
    };
  }
}

const pl = new Playlist();
pl.add("Kesariya"); pl.add("Tum Hi Ho");
for (const s of pl) console.log("🎵", s);   // 👈 for...of chal gaya!
```

Shortcut: generator `*[Symbol.iterator]() { yield* this.songs; }`.

**Real world:** `for...of` (Array, Map, Set, string), generators (`function*`), database cursors, pagination ("Load more").

🎤 *"Iterator provides a way to access the elements of a collection sequentially without exposing its underlying representation."*

---

## 2️⃣0️⃣ Mediator (Behavioral)

**Analogy ✈️:** Airport pe planes **aapas mein** baat nahi karte. Sab **control tower** se poochte hain: "land kar sakta hoon?"

**Problem:** 10 planes, har ek doosre 9 ko jaane = 90 connections 🕸️. Naya plane = sabko badlo.

**Solution:** Ek **mediator** (tower). Har object sirf mediator ko jaanta hai. N×N ki jagah N connections.

```ts
class ControlTower {
  private runwayFree = true;
  requestLanding(plane: Plane): void {
    if (this.runwayFree) {
      this.runwayFree = false;
      console.log(`🗼 ${plane.name}: land karo`);
    } else {
      console.log(`🗼 ${plane.name}: ruko, runway busy hai`);
    }
  }
  landed(plane: Plane): void {
    this.runwayFree = true;
    console.log(`🗼 ${plane.name} utar gaya, runway free`);
  }
}

class Plane {
  name: string;
  private tower: ControlTower;          // 👈 sirf tower ko jaanta hai, doosre planes ko nahi
  constructor(name: string, tower: ControlTower) { this.name = name; this.tower = tower; }
  land(): void { this.tower.requestLanding(this); }
  done(): void { this.tower.landed(this); }
}

const tower = new ControlTower();
const ai = new Plane("AI-101", tower);
const indigo = new Plane("6E-202", tower);
ai.land();      // land karo
indigo.land();  // ruko, busy
ai.done();
indigo.land();  // ab land karo
```

**Observer / Facade se farak:**
| Mediator | Observer | Facade |
|---|---|---|
| Objects **do-taraf** mediator se baat karte hain | Subject **ek-taraf** broadcast karta hai | Subsystems ko facade ka **pata bhi nahi** |
| Rules mediator mein | Subscribers khud decide | Bas simple darwaza |

⚠️ Dhyan: mediator mein saara logic bhar diya toh woh **God object** ban jaata hai.

**Real world:** WhatsApp group (sab group ko bhejte hain, ek doosre ko nahi), chat room server, form jahan ek field doosre ko enable/disable kare, Redux store.

🎤 *"Mediator defines an object that encapsulates how a set of objects interact, promoting loose coupling by keeping objects from referring to each other directly."*

---

## 2️⃣1️⃣ Memento (Behavioral)

**Analogy 🎮:** Game ka **save point**. Boss se haar gaye? Last save pe wapas.

**Problem:** Undo ke liye object ki state bahar save karni hai, par `private` fields bahar dikhane se encapsulation toot jaata hai.

**Solution:** Object **khud** apna snapshot (memento) banaye aur khud hi restore kare. Bahar wala (caretaker) sirf snapshot **sambhalta** hai, andar jhaankta nahi.

```
Originator (Game)   → save() / restore()   snapshot banata/padhta hai
Memento (Snapshot)  → readonly, frozen      sirf data
Caretaker (saves[]) → push/pop              sirf rakhta hai, chhedta nahi
```

```ts
interface GameSnapshot { readonly level: number; readonly health: number; }

class Game {
  private level = 1;
  private health = 100;
  play(): void { this.level++; this.health -= 40; }
  save(): GameSnapshot {
    return Object.freeze({ level: this.level, health: this.health });  // 👈 copy + freeze
  }
  restore(s: GameSnapshot): void { this.level = s.level; this.health = s.health; }
}

const game = new Game();
const saves: GameSnapshot[] = [];   // caretaker
game.play();                         // Level 2, health 60
saves.push(game.save());             // 💾
game.play(); game.play();            // Level 4, health -20 💀
game.restore(saves.pop()!);          // ⏪ Level 2, health 60
```

**Command se rishta:** Command ka undo ka "doosra tareeka" (purani state save karo) yahi hai. `UpperCaseCommand` ka `before` ek chhota memento tha!

⚠️ Bade objects ka baar-baar snapshot = memory zyada. Tab sirf **badlav** (diff) save karo.

**Real world:** Ctrl+Z, game save, browser back/forward state, Redux DevTools time travel, Git commits (repo ka snapshot), form drafts.

🎤 *"Memento captures and externalizes an object's internal state without violating encapsulation, so the object can be restored to that state later."*

---

## 2️⃣2️⃣ Visitor (Behavioral)

**Analogy 🧾:** Tax inspector ghar-ghar jaata hai. Har ghar (dukaan, factory) ka tax alag tareeke se calculate karta hai. Ghar wale ko apni class badalni nahi padti, bas inspector ko andar aane do (`accept`).

**Problem:** Cart mein `Book`, `Phone`. Aaj GST chahiye, kal shipping, parso discount. Har baar har class mein naya method = classes phool jaati hain.

**Solution:** Har naya operation ek **Visitor** class. Items mein sirf ek method: `accept(visitor)`, jo `visitor.visitBook(this)` call karta hai (**double dispatch**: item ka type + visitor ka type, dono milke decide).

```ts
interface CartVisitor {
  visitBook(b: Book): number;
  visitPhone(p: Phone): number;
}
interface CartItem { accept(v: CartVisitor): number; }

class Book implements CartItem {
  price: number;
  constructor(price: number) { this.price = price; }
  accept(v: CartVisitor): number { return v.visitBook(this); }   // 👈 "main Book hoon"
}
class Phone implements CartItem {
  price: number;
  constructor(price: number) { this.price = price; }
  accept(v: CartVisitor): number { return v.visitPhone(this); }
}

// Naya operation = nayi visitor class, items ZERO change ✅
class GstVisitor implements CartVisitor {
  visitBook(b: Book): number { return 0; }                // books pe GST nahi
  visitPhone(p: Phone): number { return p.price * 0.18; }
}
class ShippingVisitor implements CartVisitor {
  visitBook(b: Book): number { return 40; }
  visitPhone(p: Phone): number { return 0; }              // phone free delivery
}

const cart: CartItem[] = [new Book(500), new Phone(20000)];
let gst = 0;
for (const item of cart) gst += item.accept(new GstVisitor());   // ₹3600
```

**Trade-off** (Abstract Factory jaisa ulta-seedha):
| Naya **operation** (Discount) | Naya **item type** (Laptop) |
|---|---|
| Easy ✅ nayi visitor class | Mehnga ⚠️ **har** visitor mein `visitLaptop()` |

Isliye Visitor tab lo jab item types **fix** hon aur operations badhte rahein.

**Real world:** Compilers / TypeScript AST (type-check, minify, format = alag visitors), Babel plugins, ESLint rules, document export (PDF/HTML).

🎤 *"Visitor lets you add new operations to a class hierarchy without changing the classes, by moving the operation into a separate visitor object."*

---

## 2️⃣3️⃣ Interpreter (Behavioral)

**Analogy 🧮:** Calculator `2 + 3 × 4` ko ek **tree** banata hai, phir neeche se upar solve karta hai.

**Problem:** Ek chhoti language / rules evaluate karne hain (math expression, search filter, discount rules).

**Solution:** Grammar ka har rule ek class. Har class mein `interpret()`. Expression = in classes ka **tree** (yeh Composite jaisa hi hai!).

```
        Add
       /    \
    Num(2)  Multiply
            /      \
         Num(3)   Num(4)       → 2 + (3 × 4) = 14
```

```ts
interface Expression { interpret(): number; }

class Num implements Expression {          // leaf (Composite ka Leaf)
  private value: number;
  constructor(value: number) { this.value = value; }
  interpret(): number { return this.value; }
}

class Add implements Expression {          // rule (Composite ka Composite)
  private left: Expression;
  private right: Expression;
  constructor(left: Expression, right: Expression) { this.left = left; this.right = right; }
  interpret(): number { return this.left.interpret() + this.right.interpret(); }   // recursion
}

class Multiply implements Expression {
  private left: Expression;
  private right: Expression;
  constructor(left: Expression, right: Expression) { this.left = left; this.right = right; }
  interpret(): number { return this.left.interpret() * this.right.interpret(); }
}

const expr = new Add(new Num(2), new Multiply(new Num(3), new Num(4)));
console.log(expr.interpret());   // 14
```

⚠️ Bahut rare. Badi grammar ke liye parser libraries / tools use karo, haath se classes nahi.

**Real world:** Regex engine, SQL parser, spreadsheet formulas (`=SUM(A1:A5)`), template engines (`{{name}}`), feature-flag rules.

🎤 *"Interpreter defines a grammar as a class hierarchy and interprets sentences of that language by evaluating a tree of those classes."*

---

## 🗺️ Saare 23 GoF patterns: ek nazar

```
🏗️ CREATIONAL (5)        🔌 STRUCTURAL (7)        🎭 BEHAVIORAL (11)
   Singleton ✅            Adapter ✅               Strategy ✅        Template Method 👀
   Factory Method ✅       Decorator ✅             Observer ✅        Iterator 👀
   Abstract Factory ✅     Facade ✅                Command ✅         Mediator 👀
   Builder ✅              Proxy ✅                 State ✅           Memento 👀
   Prototype ✅            Composite ✅             Chain of Resp. ✅  Visitor 👀
                           Bridge ✅                                   Interpreter 👀
                           Flyweight ✅
✅ = detail + code + homework     👀 = overview
```

### 🤔 Kaunsa pattern? (decision guide)
```
Object BANANA hai?
  ├─ Sirf ek hi chahiye ............................ Singleton
  ├─ Kaunsa banana hai, runtime pe decide ......... Factory Method
  ├─ Matching family/set chahiye .................. Abstract Factory
  ├─ Bahut saare optional parts, step by step ..... Builder
  └─ Existing ki copy se ........................... Prototype

Objects ko JODNA hai?
  ├─ Interface match nahi karta ................... Adapter
  ├─ Runtime pe feature layer jodni hai ........... Decorator
  ├─ Complex system ke aage simple darwaza ........ Facade
  ├─ Access control / cache / lazy ................ Proxy
  ├─ Tree (part-whole) ............................ Composite
  ├─ Do dimensions alag-alag badhein .............. Bridge
  └─ Lakhon similar objects, memory bachani ....... Flyweight

Objects ka BEHAVIOUR / baat-cheet?
  ├─ Algorithm runtime pe swap .................... Strategy
  ├─ Steps ka order fix, kuch steps alag .......... Template Method
  ├─ Ek badle, sabko khabar ....................... Observer
  ├─ Kaam ko object banao (undo/queue) ............ Command
  ├─ State ke hisaab se behaviour ................. State
  ├─ Kaun handle karega, pata nahi ................ Chain of Responsibility
  ├─ Collection pe loop ........................... Iterator
  ├─ Sab ek beech wale se baat karein ............. Mediator
  ├─ Snapshot save/restore ........................ Memento
  ├─ Class badle bina naya operation .............. Visitor
  └─ Chhoti language evaluate ..................... Interpreter
```

### 🔗 Pattern ke rishte (confuse hone wale jode)
| Jodi | Farak |
|---|---|
| State vs Strategy | Agli state **state khud** chune / strategy **client** chune |
| Strategy vs Template Method | Composition, poora algo / Inheritance, kuch steps |
| Decorator vs Proxy | Feature **jodna** / access **control** |
| Decorator vs Chain | Hamesha aage / **ruk** sakta hai |
| Adapter vs Facade | 1 class, interface **badla** / bahut classes, **naya simple** interface |
| Composite vs Interpreter | Interpreter = Composite tree + `interpret()` |
| Command vs Memento | Memento = Command undo ka "state save" wala tareeka |
| Observer vs Mediator | Ek-taraf broadcast / do-taraf beech wala |

---

## 🔹 Concept: `this` kya hai?

### `this` = "main khud" 🙋
Teacher bole "apna naam likho": Rahul likhega **Rahul**, Priya likhegi **Priya**.
Instruction ek hi hai, par "apna" ka matlab badalta hai. **`this` = "apna"**

### Rule: dot ke LEFT wala object = `this`
```
   rahul.introduce()
     ↑
    this  →  this.name = "Rahul"

   priya.introduce()
     ↑
    this  →  this.name = "Priya"
```

### `this.name = name` ka matlab
```
   this.name    =    name
      ↑               ↑
  object ka       bahar se aaya
  apna field      parameter
```
"**Mere (object ke)** `name` mein wo value daalo jo bahar se aayi."
`this.` hata do toh parameter khud ko assign ho jayega, object ka field khaali rahega.

### `return this` = chaining
```
 rahul.addMarks(5)        → marks = 15, return rahul
      .addMarks(20)       → marks = 35, return rahul
```
Bina `return this` ke method `undefined` return karega, toh `undefined.addMarks()` ❌ **crash**.

### Summary
| Jahan dikhe | Matlab |
|---|---|
| `this.name` | **Is object ka** `name` field |
| `this.name = name` | Bahar ki value object ke field mein save karo |
| `return this` | Wahi object wapas do, taaki chaining ho |
| `): this` (type) | "Ye method khud ko hi return karega" |

---

## 🔹 Concept: Reference vs Copy

### Bug 🐛
```ts
const b = new PizzaBuilder("medium").addTopping("paneer");
const p1 = b.build();           // p1: sirf paneer
b.addTopping("mushroom");
const p2 = b.build();
p1.describe();                  // 😱 paneer, mushroom  ← p1 kaise badla?!
```

### Kyun hua?
`this.toppings = builder.toppings` ne array **copy nahi kiya**, sirf **address (reference)** copy kiya:
```
 ❌ SHARE (reference)                   ✅ COPY ([...arr])

 builder.toppings ──┐                   builder.toppings ──► ["paneer","mushroom"]
                    ├──► ["paneer",
 p1.toppings ───────┘     "mushroom"]   p1.toppings ───────► ["paneer"]
                                                             (apni alag copy)
```
> Google Doc ka **link share** karne jaisa: koi bhi edit kare, sabko dikhega.

### Fix
```ts
this.toppings = [...builder.toppings];   // spread → naya array
```

### Rule 📌
| Type | Assign karne pe |
|---|---|
| `string`, `number`, `boolean` | **Copy** hota hai ✅ |
| `array`, `object` | Sirf **reference share** hota hai ⚠️ |

Jab bhi object mein array/object store karo, socho: **"Copy chahiye ya share?"**

### Reassign vs Mutate 🔑
```ts
card.venue = { ... };          // REASSIGN: naya object de diya
card.venue.city = "Kolkata";   // MUTATE:   usi object ke andar badla
```
```
 REASSIGN                               MUTATE
 card2.venue ──► {naya object}          template.venue ──┐
 template.venue ──► {purana} (safe)                      ├──► {city: "Kolkata"} 😱
                                        card2.venue ─────┘   (agar shallow copy thi)
```
> Google Doc: **reassign** = apna link hata ke naya doc khola (purane pe asar nahi). **Mutate** = usi doc mein edit kiya (sabko dikhega).

Shallow clone ke saath test karke dekha:
```
SHALLOW + reassign → template city: New York   (koi leak nahi, test FAKE pass)
SHALLOW + mutate   → template city: Kolkata    (leak pakda gaya ✅)
```
**Rule:** Copy/clone test karna ho toh hamesha **mutate** karo (`.push()`, `.city = ...`), aur **alag value** daalo.

### Defensive Copy 🛡️
Constructor mein jo array/object **bahar se** aaye, uski apni copy rakho:
```ts
constructor(theme: Theme, events: string[]) {
  this.theme = { ...theme };    // bahar wala badle toh mujhe fark nahi
  this.events = [...events];
}
```
Bina iske: `myTheme.color = "neon-green"` bahar kiya → card ka colour bhi badal gaya 😱

---

## 🔹 Concept: `throw` vs `console.log`

### Bug 🐛
```ts
pay(amount: number): void {
  if (this.balance >= amount) { ... }
  else {
    console.log("Insufficient balance");   // sirf print
  }
}
```
```
 🛒 Order total: ₹800
 Insufficient balance: ₹500
 ✅ Order confirmed        😱 paisa nahi mila, phir bhi confirm!
```

### Kyun?
```
 console.log                              throw
 ───────────                              ─────
 Checkout.placeOrder(800)                 Checkout.placeOrder(800)
    │                                        │
    ├── pay(800)                             ├── pay(800)
    │     └── print "Insufficient"           │     └── throw Error 💥
    │         return normal 🤷               │            │
    │                                        │   ❌ placeOrder YAHIN ruk gaya
    └── "✅ Order confirmed"  ← galat!       │            │
                                             ▼            ▼
                                          try/catch pakadta hai:
                                          "❌ Wallet mein paisa kam hai"
```

### Fix
```ts
pay(amount: number): void {
  if (amount > this.balance) {
    throw new Error(`Wallet mein paisa kam hai (balance: ₹${this.balance})`);
  }
  this.balance -= amount;
  // ...
}

try {
  checkout.placeOrder(800);
} catch (e) {
  console.log("❌", (e as Error).message);
}
```

### Rule 📌
| | `console.log` | `throw` |
|---|---|---|
| Kya karta hai | Sirf screen pe likhta hai | Kaam **rok deta hai**, caller ko batata hai |
| Caller ko pata chalta hai? | ❌ | ✅ |
| Kab | Info dikhani ho | Kuch **fail** hua, aage nahi badhna |

> **Fail hua aur aage ka kaam nahi hona chahiye → `throw`.** Aur jo call kare, wo `try/catch` lagaye, warna program crash.

---

## 🔹 Node + TypeScript tips

- `node file.ts` sirf types **hatata** hai, types **check nahi karta**.
  Matlab `new Database()` (private constructor) Node chupchaap chala dega. Error sirf **VS Code ki laal line** mein dikhega, toh laal lines ignore mat karo.
- Node direct mein ye **nahi chalta**:
  - `enum` ❌ → union type use karo: `type Channel = "email" | "sms"`
  - `constructor(private x: number)` ❌ → field alag se declare karo, phir `this.x = x`
- **Har file ke upar `export {};`** 👈 Bina `import`/`export` wali file TypeScript ke liye **global script** hai: saari files ek hi jagah share karti hain, toh do files mein `class Product` ya `const rahul` = **"Duplicate identifier"** laal line. `export {}` file ko **module** banata hai, naam sirf usi file mein rehte hain. (Browser ke built-in naam jaise `File`, `Notification` se bhi bachata hai.) Laal line phir bhi rahe toh `Cmd+Shift+P` → "TypeScript: Restart TS Server".

---

## 📋 Quick Revision Table

| Pattern | Family | Ek line | Real life | Key trick |
|---|---|---|---|---|
| **Singleton** | Creational | Sirf ek object | Prime Minister | `private constructor` + `static getInstance()` |
| **Simple Factory** | Creational | Object banana factory ko do | Restaurant kitchen | `switch` ek hi jagah |
| **Factory Method** | Creational | Child decide kare kaunsa object | Courier: Truck/Ship | `abstract createX()` parent mein |
| **Builder** | Creational | Step-by-step complex object | Domino's order | `return this` + `build()` mein validation |
| **Prototype** | Creational | Copy se naya object | Invitation card photocopy | `clone()` + deep copy (spread) |
| **Abstract Factory** | Creational | Matching family of objects | Furniture set / Dark theme | Interface with `createA()` + `createB()` |
| **Strategy** | Behavioral | Kaam ke tareeke runtime pe swap | Google Maps: Car/Bike/Walk | Context + interface + `setStrategy()` |
| **Adapter** | Structural | Mismatched interface ko fit karana | Travel plug adapter | `implements Target` + `private adaptee` + translate |
| **Decorator** | Structural | Layer pe layer feature jodo, interface same | Coffee + Milk + Sugar | Same interface + `protected inner` + `inner.method()` + extra |
| **Facade** | Structural | Complex system ke aage ek simple darwaza | Swiggy "Place Order" / receptionist | Ek class, andar saare subsystems, sahi order mein call |
| **Proxy** | Structural | Asli object ke aage chowkidaar: cache / permission / lazy | Debit card / security guard | Same interface + `private real` + decide: forward karun ya nahi |
| **Composite** | Structural | Tree banao, akela aur group same tareeke se | Laptop folders / org chart | `children: Component[]` + har method children pe recursion |
| **Bridge** | Structural | Do dimensions ko tod ke field se jodo | Remote × TV/Speaker | `protected impl: Interface` field, `extends` nahi |
| **Flyweight** | Structural | Same data share karo, memory bachao | Game ke 1 lakh ped | Intrinsic shared (Map factory) + extrinsic bahar se |
| **Observer** | Behavioral | Ek badle, sab subscribers ko khabar | YouTube Subscribe 🔔 | `subscribers[]` + `subscribe/unsubscribe` + loop mein `update()` |
| **Command** | Behavioral | Kaam ko object banao: undo / redo / queue | Order slip 🧾 / Ctrl+Z | `execute()` + `undo()` + undo/redo stacks, undo info command mein |
| **State** | Behavioral | State ke hisaab se behaviour badle, if-else jungle khatam | Swiggy order status / traffic light | Har state ek class + `context.setState()` state khud kare |
| **Chain of Responsibility** | Behavioral | Request chain mein aage pass, jo le sake woh handle kare | Customer care bot → agent → manager / Express middleware | `nextHandler` + `setNext()` return agla + `super.handle()` ya `return` |
| **Template Method** 👀 | Behavioral | Steps ka order parent mein fix, kuch steps child bhare | Chai / coffee recipe | `abstract` steps + ek `make()` jo order chalaye + hook |
| **Iterator** 👀 | Behavioral | Collection pe loop, andar chhupa ke | TV remote "next channel" | `[Symbol.iterator]()` + `next()` → `for...of` |
| **Mediator** 👀 | Behavioral | Sab beech wale se baat karein, ek doosre se nahi | Airport control tower | Objects sirf mediator ko jaanein |
| **Memento** 👀 | Behavioral | State ka snapshot save/restore | Game save point | `save()` frozen copy + `restore()` + caretaker stack |
| **Visitor** 👀 | Behavioral | Class badle bina naya operation | Tax inspector | `accept(v)` → `v.visitX(this)` (double dispatch) |
| **Interpreter** 👀 | Behavioral | Chhoti language ko tree bana ke evaluate | Calculator `2 + 3 × 4` | Har rule ek class + `interpret()` recursion |

---

## 🌐 Interactive website

Repo ke root mein **`index.html`**: saare 23 patterns, search, flashcards, quiz, "Kaunsa pattern?" helper, aur revised ✅ tracking. Browser mein seedha kholo, ya GitHub Pages pe chalao (README mein steps).

---

## 🎉 Course complete!

Creational: Singleton ✅ → Factory ✅ → Builder ✅ → Prototype ✅ → Abstract Factory ✅
Structural: Adapter ✅ → Decorator ✅ → Facade ✅ → Proxy ✅ → Composite ✅ → Bridge ✅ → Flyweight ✅
Behavioral: Strategy ✅ → Observer ✅ → Command ✅ → State ✅ → Chain of Responsibility ✅
Overview: Template Method 👀 · Iterator 👀 · Mediator 👀 · Memento 👀 · Visitor 👀 · Interpreter 👀

**Saare 23 GoF patterns cover ho gaye** 🎉
