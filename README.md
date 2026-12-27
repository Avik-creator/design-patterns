# 🧩 Design Patterns (Hinglish mein)

GoF design patterns ko **TypeScript** mein, **Hinglish** explanations ke saath seekhne ka mera repo.
Har pattern ka code maine khud type kiya hai, homework kiya hai, aur jo galtiyan ki unse seekha hai.

📘 **Poori revision notes:** [`NOTES.md`](./NOTES.md)
Isme flow diagrams, real-life examples, "meri galtiyan" sections, interview one-liners aur self-test hain.

🌐 **Live website:** **https://patterns.avikmukherjee.com** (source: [`index.html`](./index.html))
Saare 23 GoF patterns (17 detail mein + 6 overview) ek notebook-style page pe. Isme search, flashcards, scenario quiz, "Kaunsa pattern?" helper, confusing jode, revision table aur "revised ✓" tracking hai.

---

## 🌐 Website kholo / GitHub Pages pe daalo

**Local:** `index.html` ko browser mein double-click karke kholo. Koi server ya install nahi chahiye.

**GitHub Pages (free link):**
1. Repo pe jao → **Settings** → **Pages**
2. **Source:** "Deploy from a branch"
3. **Branch:** `main`, folder `/ (root)` → **Save**
4. 1-2 minute baad link milega: `https://<username>.github.io/<repo-name>/`

> ⚠️ Private repo pe GitHub Pages ke liye paid plan (Pro) chahiye. Free mein chahiye toh repo public karo.

Keyboard: `/` search · `←` `→` pichla/agla pattern · flashcards mein `Space` se card palto.

---

## 🚀 Kaise chalayein

Kuch install nahi karna. **Node 22.18+** (ya 23.6+) `.ts` files seedha chala leta hai:

```bash
node 01-creational/singleton.ts
node 01-creational/builder.ts
```

> ⚠️ Node sirf types **hatata** hai, **check nahi karta**. Type errors VS Code ki laal lines mein dikhenge.
> Isliye `enum` aur `constructor(private x)` jaisa syntax use nahi kiya: union types aur explicit fields use kiye hain.

---

## 📂 Structure

```
DesignPatterns/
├── README.md
├── NOTES.md                      ← revision notes (diagrams + galtiyan + self-test + baaki 6 overview)
├── index.html                    ← interactive website (saare 23 patterns)
├── 01-creational/
│   ├── singleton.ts              ← DB connection, sirf ek object
│   ├── factory.ts                ← Notifications: Email / SMS / WhatsApp
│   ├── builder.ts                ← Domino's style pizza builder
│   ├── prototype.ts              ← Shaadi invitation card clone
│   └── abstract-factory.ts       ← Light / Dark theme UI family
├── 02-behavioral/
│   ├── strategy.ts               ← Checkout: payment + discount strategies
│   ├── observer.ts               ← YouTube subscribe + Flipkart "Notify Me"
│   ├── command.ts                ← Text editor undo/redo + UpperCase + Macro
│   ├── state.ts                  ← Swiggy order status + Music player
│   └── chain.ts                  ← Customer care chain + Express-style middleware
└── 03-structural/
    ├── adapter.ts                ← GlobalPay / QuickPay / FancyLogger adapters
    ├── decorator.ts              ← Coffee add-ons + Email/SMS/WhatsApp notifier
    ├── facade.ts                 ← Swiggy order/cancel + Movie night
    ├── proxy.ts                  ← Video cache / premium guard / lazy image
    ├── composite.ts              ← File/folder tree + Amazon gift box
    ├── bridge.ts                 ← Remote × Device (TV / Speaker)
    └── flyweight.ts              ← 1 lakh trees, 3 shared TreeTypes
```

---

## 📈 Progress

### Creational: "Object kaise banta hai?" ✅ Complete

| # | Pattern | Example | Status |
|---|---|---|---|
| 1 | Singleton | Database connection | ✅ |
| 2 | Factory (Simple + Factory Method) | Notifications, Courier logistics | ✅ |
| 3 | Builder | Pizza order | ✅ |
| 4 | Prototype | Invitation card template | ✅ |
| 5 | Abstract Factory | Light / Dark theme | ✅ |

### Behavioral: "Objects aapas mein kaise baat karte hain?"

| # | Pattern | Example | Status |
|---|---|---|---|
| 6 | Strategy | Checkout: payment (UPI / Card / COD / Wallet) + discount | ✅ |
| 7 | Observer | YouTube subscribe 🔔 + Flipkart "Notify Me" | ✅ |
| 8 | Command | Text editor undo/redo + MacroCommand | ✅ |
| 9 | State | Swiggy order status (+ Ready for pickup) + Music player | ✅ |
| 10 | Chain of Responsibility | Customer care (bot → agent → manager → legal) + middleware | ✅ |

### Structural: "Objects kaise jude hain?"

| # | Pattern | Status |
|---|---|---|
| 11 | Adapter | ✅ |
| 12 | Decorator | ✅ |
| 13 | Facade | ✅ |
| 14 | Proxy | ✅ |
| 15 | Composite | ✅ |
| 16 | Bridge (brief) | ✅ |
| 17 | Flyweight (brief) | ✅ |

### 👀 Baaki 6 GoF patterns (quick overview, NOTES.md + website mein)

| # | Pattern | Example |
|---|---|---|
| 18 | Template Method | Chai / Black coffee recipe (hook ke saath) |
| 19 | Iterator | Playlist + `for...of` (`Symbol.iterator`) |
| 20 | Mediator | Airport control tower ✈️🗼 |
| 21 | Memento | Game save / restore 💾 |
| 22 | Visitor | Cart: GST / Shipping visitors |
| 23 | Interpreter | `2 + 3 × 4` expression tree |

**Saare 23 GoF patterns cover ho gaye** 🎉

---

## 🧠 Creational: ek nazar mein

```
 Mujhe object chahiye...
        │
        ├── sirf EK, poore app mein?            → Singleton
        ├── KAUNSA banega, runtime pe decide?   → Factory
        ├── matching SET / family?              → Abstract Factory
        ├── bahut optional PARTS, step by step? → Builder
        └── existing ki COPY?                   → Prototype
```

## 🔑 Concepts jo raaste mein seekhe

- **`this`:** dot ke left wala object; `return this` se method chaining
- **Reference vs Copy:** array/object assign karne pe share hota hai, copy nahi
- **Shallow vs Deep clone:** andar ke array/object ki bhi copy banao (`[...arr]`, `{ ...obj }`)
- **Reassign vs Mutate:** copy test karni ho toh hamesha mutate karke test karo
- **Defensive copy:** constructor mein bahar se aaye array/object ki apni copy rakho
- **Open/Closed Principle:** naya feature = naya code add karo, purana mat chhedo
- **`throw` vs `console.log`:** fail hone pe `throw` karo, taaki caller ruk jaaye (warna "Order confirmed" bina payment ke 😅)
- **Guard clause:** galat case pehle check karke `throw`, phir `else` ki zaroorat nahi
- **Class ya function strategy:** state yaad rakhni ho toh class, warna simple function kaafi
- **Composition vs `extends`:** adapter mein `private adaptee` rakho, taaki bahar sirf Target ka interface dikhe
- **`protected`:** class + child class access kar sake, bahar se nahi (decorator ka `this.coffee`)
- **Wrapping order:** decorator mein sabse andar wali layer sabse pehle chalti hai
- **Start/stop ulta order:** jo last mein shuru hua, wo pehle band (Facade yaad rakhe, client nahi)
- **`Map`:** key → value cache (`get` / `set` / `has`)
- **Lazy field:** `Type | null`, pehli zaroorat pe banao
- **Proxy stack order = security:** permission wala proxy sabse bahar, warna shared cache se bypass 🚨
- **Recursion:** base case (leaf) + recursive case (composite children ko saunpe)
- **Intrinsic vs extrinsic state:** shared (immutable) vs har object ka apna
- **`filter` + `!==`:** list se hatana; objects reference se compare hote hain
- **`export {};`** har file ke upar: file ko module banao, warna files ke naam aapas mein clash
- **Stack (push/pop):** last in, first out; undo/redo do stacks se
- **Undo ke 2 tareeke:** ulta kaam karo, ya purani state save karo
- **State vs Strategy:** code same; state khud agli state set karti hai, strategy client chunta hai
- **`super.handle()`:** parent class ka method chalao (Chain mein = agle ko pass, Express ka `next()`)
- **`Symbol.iterator`:** apni class pe `for...of` chalane ka built-in tareeka (Iterator)
- **Hook method:** parent mein default wala method, child chahe toh override kare (Template Method)
- **`Object.freeze`:** snapshot ko badalne se rokna (Memento)
- **Double dispatch:** `item.accept(visitor)` → `visitor.visitBook(this)` (Visitor)
