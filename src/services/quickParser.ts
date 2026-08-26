import { Category, PaymentAccount, TransactionType } from '../types/finance';

export interface ParsedQuickEntry {
  rawText: string;
  amount: number | null;
  type: TransactionType;
  categoryId: string;
  subcategoryId?: string;
  paymentAccountId: string;
  note: string;
  installmentsCount?: number;
  confidence: number;
}

export const parseQuickExpenseInput = (
  input: string,
  categories: Category[],
  accounts: PaymentAccount[],
  defaultAccountId: string
): ParsedQuickEntry | null => {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();

  // 1. Detect Installments (e.g., "6x", "12 installments", "split 4", "3 taksit")
  let installmentsCount: number | undefined;
  const installmentMatch = lower.match(/(\d+)\s*(x|installments?|months?|taksit)/i);
  if (installmentMatch) {
    installmentsCount = parseInt(installmentMatch[1], 10);
  }

  // 2. Detect Amount (number like 200, 200.50, 200tl, $200, 200₺)
  // Remove installment string before searching for main amount if needed
  let cleanedForAmount = lower;
  if (installmentMatch) {
    cleanedForAmount = cleanedForAmount.replace(installmentMatch[0], '');
  }

  const amountMatch = cleanedForAmount.match(/(?:[$€₺£\s]|^)(\d+(?:[.,]\d{1,2})?)(?:\s*(?:tl|try|usd|eur|gbp|bucks|lira|₺|\$|€|£))?/i);
  let amount: number | null = null;
  if (amountMatch) {
    amount = parseFloat(amountMatch[1].replace(',', '.'));
  }

  // 3. Detect Payment Method
  let paymentAccountId = defaultAccountId;
  if (lower.includes('cash') || lower.includes('nakit')) {
    const cashAcc = accounts.find((a) => a.type === 'cash');
    if (cashAcc) paymentAccountId = cashAcc.id;
  } else if (lower.includes('credit') || lower.includes('card') || lower.includes('kart')) {
    const creditAcc = accounts.find((a) => a.type === 'credit');
    if (creditAcc) paymentAccountId = creditAcc.id;
  } else if (lower.includes('bank') || lower.includes('debit') || lower.includes('havale') || lower.includes('eft')) {
    const bankAcc = accounts.find((a) => a.type === 'bank');
    if (bankAcc) paymentAccountId = bankAcc.id;
  }

  // 4. Match Category / Subcategory
  let matchedCategory: Category | undefined;
  let matchedSubcategoryId: string | undefined;
  let detectedType: TransactionType = 'expense';

  // Keyword lookup table
  const keywordMap: Record<string, { catId: string; subId?: string; type: TransactionType }> = {
    // Incomes
    salary: { catId: 'inc-salary', subId: 'sub-inc-salary-main', type: 'income' },
    maas: { catId: 'inc-salary', subId: 'sub-inc-salary-main', type: 'income' },
    maaş: { catId: 'inc-salary', subId: 'sub-inc-salary-main', type: 'income' },
    allowance: { catId: 'inc-allowance', subId: 'sub-inc-allow-pocket', type: 'income' },
    harclik: { catId: 'inc-allowance', subId: 'sub-inc-allow-pocket', type: 'income' },
    harçlık: { catId: 'inc-allowance', subId: 'sub-inc-allow-pocket', type: 'income' },
    bonus: { catId: 'inc-bonus', subId: 'sub-inc-bonus-perf', type: 'income' },
    prim: { catId: 'inc-bonus', subId: 'sub-inc-bonus-perf', type: 'income' },
    advance: { catId: 'inc-advance', subId: 'sub-inc-adv-salary', type: 'income' },
    avans: { catId: 'inc-advance', subId: 'sub-inc-adv-salary', type: 'income' },
    freelance: { catId: 'inc-other', subId: 'sub-inc-oth-freelance', type: 'income' },
    gift: { catId: 'inc-other', subId: 'sub-inc-oth-gift', type: 'income' },
    hediye: { catId: 'inc-other', subId: 'sub-inc-oth-gift', type: 'income' },
    cashback: { catId: 'inc-other', subId: 'sub-inc-oth-cashback', type: 'income' },

    // Food & Dining
    coffee: { catId: 'exp-food', subId: 'sub-exp-food-coffee', type: 'expense' },
    kahve: { catId: 'exp-food', subId: 'sub-exp-food-coffee', type: 'expense' },
    cafe: { catId: 'exp-food', subId: 'sub-exp-food-coffee', type: 'expense' },
    latte: { catId: 'exp-food', subId: 'sub-exp-food-coffee', type: 'expense' },
    starbucks: { catId: 'exp-food', subId: 'sub-exp-food-coffee', type: 'expense' },
    espresso: { catId: 'exp-food', subId: 'sub-exp-food-coffee', type: 'expense' },
    dessert: { catId: 'exp-food', subId: 'sub-exp-food-dessert', type: 'expense' },
    tatli: { catId: 'exp-food', subId: 'sub-exp-food-dessert', type: 'expense' },
    tatlı: { catId: 'exp-food', subId: 'sub-exp-food-dessert', type: 'expense' },
    cake: { catId: 'exp-food', subId: 'sub-exp-food-dessert', type: 'expense' },
    bakery: { catId: 'exp-food', subId: 'sub-exp-food-dessert', type: 'expense' },
    groceries: { catId: 'exp-food', subId: 'sub-exp-food-groceries', type: 'expense' },
    market: { catId: 'exp-food', subId: 'sub-exp-food-groceries', type: 'expense' },
    supermarket: { catId: 'exp-food', subId: 'sub-exp-food-groceries', type: 'expense' },
    food: { catId: 'exp-food', subId: 'sub-exp-food-dining', type: 'expense' },
    dinner: { catId: 'exp-food', subId: 'sub-exp-food-dining', type: 'expense' },
    lunch: { catId: 'exp-food', subId: 'sub-exp-food-dining', type: 'expense' },
    restaurant: { catId: 'exp-food', subId: 'sub-exp-food-dining', type: 'expense' },
    yemek: { catId: 'exp-food', subId: 'sub-exp-food-dining', type: 'expense' },
    pizza: { catId: 'exp-food', subId: 'sub-exp-food-fastfood', type: 'expense' },
    burger: { catId: 'exp-food', subId: 'sub-exp-food-fastfood', type: 'expense' },

    // Electronics
    phone: { catId: 'exp-electronics', subId: 'sub-exp-elec-phone', type: 'expense' },
    telefon: { catId: 'exp-electronics', subId: 'sub-exp-elec-phone', type: 'expense' },
    iphone: { catId: 'exp-electronics', subId: 'sub-exp-elec-phone', type: 'expense' },
    laptop: { catId: 'exp-electronics', subId: 'sub-exp-elec-pc', type: 'expense' },
    macbook: { catId: 'exp-electronics', subId: 'sub-exp-elec-pc', type: 'expense' },
    pc: { catId: 'exp-electronics', subId: 'sub-exp-elec-pc', type: 'expense' },
    bilgisayar: { catId: 'exp-electronics', subId: 'sub-exp-elec-pc', type: 'expense' },
    electronics: { catId: 'exp-electronics', subId: 'sub-exp-elec-pc', type: 'expense' },
    subscription: { catId: 'exp-electronics', subId: 'sub-exp-elec-sub', type: 'expense' },
    netflix: { catId: 'exp-electronics', subId: 'sub-exp-elec-sub', type: 'expense' },
    spotify: { catId: 'exp-electronics', subId: 'sub-exp-elec-sub', type: 'expense' },

    // Transportation
    gas: { catId: 'exp-transport', subId: 'sub-exp-tran-gas', type: 'expense' },
    fuel: { catId: 'exp-transport', subId: 'sub-exp-tran-gas', type: 'expense' },
    benzin: { catId: 'exp-transport', subId: 'sub-exp-tran-gas', type: 'expense' },
    mazot: { catId: 'exp-transport', subId: 'sub-exp-tran-gas', type: 'expense' },
    petrol: { catId: 'exp-transport', subId: 'sub-exp-tran-gas', type: 'expense' },
    uber: { catId: 'exp-transport', subId: 'sub-exp-tran-taxi', type: 'expense' },
    taxi: { catId: 'exp-transport', subId: 'sub-exp-tran-taxi', type: 'expense' },
    taksi: { catId: 'exp-transport', subId: 'sub-exp-tran-taxi', type: 'expense' },
    bus: { catId: 'exp-transport', subId: 'sub-exp-tran-transit', type: 'expense' },
    metro: { catId: 'exp-transport', subId: 'sub-exp-tran-transit', type: 'expense' },
    otobus: { catId: 'exp-transport', subId: 'sub-exp-tran-transit', type: 'expense' },
    parking: { catId: 'exp-transport', subId: 'sub-exp-tran-parking', type: 'expense' },
    otopark: { catId: 'exp-transport', subId: 'sub-exp-tran-parking', type: 'expense' },

    // Housing & Utilities
    rent: { catId: 'exp-housing', subId: 'sub-exp-house-rent', type: 'expense' },
    kira: { catId: 'exp-housing', subId: 'sub-exp-house-rent', type: 'expense' },
    aidat: { catId: 'exp-housing', subId: 'sub-exp-house-dues', type: 'expense' },
    electric: { catId: 'exp-utilities', subId: 'sub-exp-util-electric', type: 'expense' },
    elektrik: { catId: 'exp-utilities', subId: 'sub-exp-util-electric', type: 'expense' },
    water: { catId: 'exp-utilities', subId: 'sub-exp-util-water', type: 'expense' },
    su: { catId: 'exp-utilities', subId: 'sub-exp-util-water', type: 'expense' },
    naturalgas: { catId: 'exp-utilities', subId: 'sub-exp-util-gas', type: 'expense' },
    dogalgaz: { catId: 'exp-utilities', subId: 'sub-exp-util-gas', type: 'expense' },
    internet: { catId: 'exp-utilities', subId: 'sub-exp-util-internet', type: 'expense' },
    fatura: { catId: 'exp-utilities', subId: 'sub-exp-util-electric', type: 'expense' },
    bill: { catId: 'exp-utilities', subId: 'sub-exp-util-electric', type: 'expense' },

    // Shopping
    clothing: { catId: 'exp-shopping', subId: 'sub-exp-shop-clothes', type: 'expense' },
    clothes: { catId: 'exp-shopping', subId: 'sub-exp-shop-clothes', type: 'expense' },
    giyim: { catId: 'exp-shopping', subId: 'sub-exp-shop-clothes', type: 'expense' },
    pharmacy: { catId: 'exp-shopping', subId: 'sub-exp-shop-health', type: 'expense' },
    eczane: { catId: 'exp-shopping', subId: 'sub-exp-shop-health', type: 'expense' },
    gym: { catId: 'exp-shopping', subId: 'sub-exp-shop-fitness', type: 'expense' },
    spor: { catId: 'exp-shopping', subId: 'sub-exp-shop-fitness', type: 'expense' },
  };

  // Check words in input
  const words = lower.split(/[\s,]+/);
  for (const word of words) {
    if (keywordMap[word]) {
      const match = keywordMap[word];
      const foundCategory = categories.find((c) => c.id === match.catId);
      if (foundCategory) {
        matchedCategory = foundCategory;
        matchedSubcategoryId = match.subId;
        detectedType = match.type;
        break;
      }
    }
  }

  // Fallback: search category names & subcategory names
  if (!matchedCategory) {
    for (const cat of categories) {
      if (lower.includes(cat.name.toLowerCase())) {
        matchedCategory = cat;
        detectedType = cat.type;
        break;
      }
      for (const sub of cat.subcategories) {
        if (lower.includes(sub.name.toLowerCase())) {
          matchedCategory = cat;
          matchedSubcategoryId = sub.id;
          detectedType = cat.type;
          break;
        }
      }
      if (matchedCategory) break;
    }
  }

  // Final fallback
  if (!matchedCategory) {
    matchedCategory = categories.find((c) => c.id === 'exp-food') || categories[0];
    detectedType = matchedCategory.type;
  }

  return {
    rawText: trimmed,
    amount: amount || 0,
    type: detectedType,
    categoryId: matchedCategory.id,
    subcategoryId: matchedSubcategoryId,
    paymentAccountId,
    note: trimmed,
    installmentsCount,
    confidence: amount ? (matchedSubcategoryId ? 0.95 : 0.75) : 0.3,
  };
};
