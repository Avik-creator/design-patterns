export {}; // 👈 is file ko alag "module" banata hai, taaki doosri files ke naam se clash na ho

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

    this.toppings = [...builder.toppings];
    this.extraSauce = builder.extraSauce;
  }
  describe(): void {
    console.log(
      `🍕 ${this.size} pizza | crust: ${this.crust} | cheese: ${this.cheese ? "haan" : "nahi"} | ` +
        `toppings: ${this.toppings.length ? this.toppings.join(", ") : "kuch nahi"} | extra sauce: ${this.extraSauce ? "haan" : "nahi"}`,
    );
  }
}

class PizzaBuilder {
  size: string;

  // Optional fields, default values ke saath
  crust: string = "normal";
  cheese: boolean = false;
  toppings: string[] = [];
  extraSauce: boolean = false;

  constructor(size: string) {
    this.size = size;
  }

  setCrust(crust: string): this {
    this.crust = crust;
    return this;
  }

  addCheese(): this {
    this.cheese = true;
    return this;
  }

  addTopping(topping: string): this {
    this.toppings.push(topping);
    return this;
  }

  addExtraSauce(): this {
    this.extraSauce = true;
    return this;
  }

  // Shortcut: flag nahi, seedha toppings daal do (addTopping ko reuse kiya)
  makeVeg(): this {
    return this.addTopping("paneer").addTopping("onion").addTopping("capsicum");
  }

  makeNonVeg(): this {
    return this.addTopping("chicken").addTopping("pepperoni");
  }

  // Last step: validation karo, phir final object do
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

// Simple pizza, sirf required cheez di
const simple = new PizzaBuilder("small").build();
simple.describe();

// Fully loaded pizza, padhne mein ekdum English jaisa lagta hai
const loaded = new PizzaBuilder("large")
  .setCrust("cheese burst")
  .addCheese()
  .addTopping("paneer")
  .addTopping("onion")
  .addTopping("capsicum")
  .addExtraSauce()
  .build();
loaded.describe();

// Shortcut methods test
new PizzaBuilder("medium").makeVeg().addCheese().build().describe();
new PizzaBuilder("large").makeNonVeg().addTopping("olives").build().describe();

// Thin crust + extra sauce rule test
try {
  new PizzaBuilder("small").setCrust("thin").addExtraSauce().build();
} catch (e) {
  console.log("❌", (e as Error).message);
}

// Validation test
try {
  new PizzaBuilder("medium")
    .addTopping("a")
    .addTopping("b")
    .addTopping("c")
    .addTopping("d")
    .addTopping("e")
    .addTopping("f")
    .build();
} catch (e) {
  console.log("❌", (e as Error).message);
}
