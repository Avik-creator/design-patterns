export {}; // 👈 is file ko alag "module" banata hai, taaki doosri files ke naam se clash na ho

interface Button {
  render(): void;
}

interface Input {
  render(): void;
}

interface Checkbox {
  render(): void;
}

// 2️⃣ Concrete products: Light family
class LightButton implements Button {
  render(): void {
    console.log("  ⬜ [ Login ]  (white bg, black text)");
  }
}

class LightInput implements Input {
  render(): void {
    console.log("  ⬜ |________| (white box, grey border)");
  }
}

class LightCheckbox implements Checkbox {
  render(): void {
    console.log("  ☑️  Remember me (white box, black tick)");
  }
}

// 2️⃣ Concrete products: Dark family
class DarkButton implements Button {
  render(): void {
    console.log("  ⬛ [ Login ]  (black bg, white text)");
  }
}

class DarkInput implements Input {
  render(): void {
    console.log("  ⬛ |________| (dark box, white border)");
  }
}

class DarkCheckbox implements Checkbox {
  render(): void {
    console.log("  ✅ Remember me (dark box, white tick)");
  }
}

// 3️⃣ Abstract Factory: poori family banane ka contract
interface UIFactory {
  createButton(): Button;
  createInput(): Input;
  createCheckbox(): Checkbox; // 👈 naya product: ab HAR factory ko ye banana padega
}

// 4️⃣ Concrete factories: har ek sirf APNI family banati hai
class LightThemeFactory implements UIFactory {
  createButton(): Button {
    return new LightButton();
  }
  createInput(): Input {
    return new LightInput();
  }
  createCheckbox(): Checkbox {
    return new LightCheckbox();
  }
}

class DarkThemeFactory implements UIFactory {
  createButton(): Button {
    return new DarkButton();
  }
  createInput(): Input {
    return new DarkInput();
  }
  createCheckbox(): Checkbox {
    return new DarkCheckbox();
  }
}

// Client: isko theme ka naam bhi nahi pata, bas "ek factory" chahiye
function renderLoginForm(factory: UIFactory): void {
  const input = factory.createInput();
  const checkbox = factory.createCheckbox();
  const button = factory.createButton();
  input.render();
  checkbox.render();
  button.render();
}

console.log("☀️ Light theme:");
renderLoginForm(new LightThemeFactory());

console.log("🌙 Dark theme:");
renderLoginForm(new DarkThemeFactory());
