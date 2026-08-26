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

  // 1. Detect Installments (e.g., "6x", "12 installments", "split 4", "3 taksit", "6 taksitle")
  let installmentsCount: number | undefined;
  const installmentMatch = lower.match(/(\d+)\s*(?:x|installments?|months?|taksit|taksitle)/i);
  if (installmentMatch) {
    installmentsCount = parseInt(installmentMatch[1], 10);
  }

  // 2. Detect Amount (number like 200, 200.50, 200tl, $200, 200₺, 50.000)
  let cleanedForAmount = lower;
  if (installmentMatch) {
    cleanedForAmount = cleanedForAmount.replace(installmentMatch[0], '');
  }

  // Match Turkish / International currency amounts: e.g. 500, 500.50, 500,50, 50.000, 150tl, ₺150, $200
  const amountMatch = cleanedForAmount.match(/(?:[$€₺£\s]|^)(\d+(?:[.,]\d{1,3})*(?:[.,]\d{1,2})?)(?:\s*(?:tl|try|usd|eur|gbp|lira|₺|\$|€|£))?/i);
  let amount: number | null = null;
  if (amountMatch) {
    const rawNumStr = amountMatch[1];
    // If it has comma as decimal (e.g. 150,50)
    if (rawNumStr.includes(',') && !rawNumStr.includes('.')) {
      amount = parseFloat(rawNumStr.replace(',', '.'));
    } else if (rawNumStr.includes('.') && !rawNumStr.includes(',')) {
      amount = parseFloat(rawNumStr);
    } else if (rawNumStr.includes('.') && rawNumStr.includes(',')) {
      // 1,500.50 or 1.500,50
      amount = parseFloat(rawNumStr.replace(/\./g, '').replace(',', '.'));
    } else {
      amount = parseFloat(rawNumStr);
    }
  }

  // 3. Detect Payment Method (English & Turkish)
  let paymentAccountId = defaultAccountId;
  if (
    lower.includes('cash') ||
    lower.includes('nakit') ||
    lower.includes('elde') ||
    lower.includes('cüzdan')
  ) {
    const cashAcc = accounts.find((a) => a.type === 'cash');
    if (cashAcc) paymentAccountId = cashAcc.id;
  } else if (
    lower.includes('credit') ||
    lower.includes('kredi') ||
    lower.includes('kart') ||
    lower.includes('bonus') ||
    lower.includes('axess') ||
    lower.includes('maximum') ||
    lower.includes('card')
  ) {
    const creditAcc = accounts.find((a) => a.type === 'credit');
    if (creditAcc) paymentAccountId = creditAcc.id;
  } else if (
    lower.includes('bank') ||
    lower.includes('debit') ||
    lower.includes('havale') ||
    lower.includes('eft') ||
    lower.includes('banka') ||
    lower.includes('fast')
  ) {
    const bankAcc = accounts.find((a) => a.type === 'bank');
    if (bankAcc) paymentAccountId = bankAcc.id;
  }

  // 4. Match Category / Subcategory with English & Turkish terms
  let matchedCategory: Category | undefined;
  let matchedSubcategoryId: string | undefined;
  let detectedType: TransactionType = 'expense';

  // Keyword lookup table
  const keywordMap: Record<string, { catId: string; subId?: string; type: TransactionType }> = {
    // Incomes
    salary: { catId: 'inc-salary', subId: 'sub-inc-salary-main', type: 'income' },
    maas: { catId: 'inc-salary', subId: 'sub-inc-salary-main', type: 'income' },
    maaş: { catId: 'inc-salary', subId: 'sub-inc-salary-main', type: 'income' },
    maaşı: { catId: 'inc-salary', subId: 'sub-inc-salary-main', type: 'income' },
    allowance: { catId: 'inc-allowance', subId: 'sub-inc-allow-pocket', type: 'income' },
    harclik: { catId: 'inc-allowance', subId: 'sub-inc-allow-pocket', type: 'income' },
    harçlık: { catId: 'inc-allowance', subId: 'sub-inc-allow-pocket', type: 'income' },
    bonus: { catId: 'inc-bonus', subId: 'sub-inc-bonus-perf', type: 'income' },
    prim: { catId: 'inc-bonus', subId: 'sub-inc-bonus-perf', type: 'income' },
    ikramiye: { catId: 'inc-bonus', subId: 'sub-inc-bonus-perf', type: 'income' },
    advance: { catId: 'inc-advance', subId: 'sub-inc-adv-salary', type: 'income' },
    avans: { catId: 'inc-advance', subId: 'sub-inc-adv-salary', type: 'income' },
    freelance: { catId: 'inc-other', subId: 'sub-inc-oth-freelance', type: 'income' },
    ekis: { catId: 'inc-other', subId: 'sub-inc-oth-freelance', type: 'income' },
    ekiş: { catId: 'inc-other', subId: 'sub-inc-oth-freelance', type: 'income' },
    gift: { catId: 'inc-other', subId: 'sub-inc-oth-gift', type: 'income' },
    hediye: { catId: 'inc-other', subId: 'sub-inc-oth-gift', type: 'income' },
    cashback: { catId: 'inc-other', subId: 'sub-inc-oth-cashback', type: 'income' },
    iade: { catId: 'inc-other', subId: 'sub-inc-oth-cashback', type: 'income' },
    yatirim: { catId: 'inc-other', subId: 'sub-inc-oth-invest', type: 'income' },
    yatırım: { catId: 'inc-other', subId: 'sub-inc-oth-invest', type: 'income' },

    // Food & Dining
    coffee: { catId: 'exp-food', subId: 'sub-exp-food-coffee', type: 'expense' },
    kahve: { catId: 'exp-food', subId: 'sub-exp-food-coffee', type: 'expense' },
    cafe: { catId: 'exp-food', subId: 'sub-exp-food-coffee', type: 'expense' },
    kafe: { catId: 'exp-food', subId: 'sub-exp-food-coffee', type: 'expense' },
    latte: { catId: 'exp-food', subId: 'sub-exp-food-coffee', type: 'expense' },
    starbucks: { catId: 'exp-food', subId: 'sub-exp-food-coffee', type: 'expense' },
    espresso: { catId: 'exp-food', subId: 'sub-exp-food-coffee', type: 'expense' },
    cay: { catId: 'exp-food', subId: 'sub-exp-food-coffee', type: 'expense' },
    çay: { catId: 'exp-food', subId: 'sub-exp-food-coffee', type: 'expense' },
    dessert: { catId: 'exp-food', subId: 'sub-exp-food-dessert', type: 'expense' },
    tatli: { catId: 'exp-food', subId: 'sub-exp-food-dessert', type: 'expense' },
    tatlı: { catId: 'exp-food', subId: 'sub-exp-food-dessert', type: 'expense' },
    pasta: { catId: 'exp-food', subId: 'sub-exp-food-dessert', type: 'expense' },
    cake: { catId: 'exp-food', subId: 'sub-exp-food-dessert', type: 'expense' },
    bakery: { catId: 'exp-food', subId: 'sub-exp-food-dessert', type: 'expense' },
    firin: { catId: 'exp-food', subId: 'sub-exp-food-dessert', type: 'expense' },
    fırın: { catId: 'exp-food', subId: 'sub-exp-food-dessert', type: 'expense' },
    groceries: { catId: 'exp-food', subId: 'sub-exp-food-groceries', type: 'expense' },
    market: { catId: 'exp-food', subId: 'sub-exp-food-groceries', type: 'expense' },
    supermarket: { catId: 'exp-food', subId: 'sub-exp-food-groceries', type: 'expense' },
    migros: { catId: 'exp-food', subId: 'sub-exp-food-groceries', type: 'expense' },
    bim: { catId: 'exp-food', subId: 'sub-exp-food-groceries', type: 'expense' },
    a101: { catId: 'exp-food', subId: 'sub-exp-food-groceries', type: 'expense' },
    sok: { catId: 'exp-food', subId: 'sub-exp-food-groceries', type: 'expense' },
    şok: { catId: 'exp-food', subId: 'sub-exp-food-groceries', type: 'expense' },
    bakkal: { catId: 'exp-food', subId: 'sub-exp-food-groceries', type: 'expense' },
    manav: { catId: 'exp-food', subId: 'sub-exp-food-groceries', type: 'expense' },
    kasap: { catId: 'exp-food', subId: 'sub-exp-food-groceries', type: 'expense' },
    pazar: { catId: 'exp-food', subId: 'sub-exp-food-groceries', type: 'expense' },
    food: { catId: 'exp-food', subId: 'sub-exp-food-dining', type: 'expense' },
    dinner: { catId: 'exp-food', subId: 'sub-exp-food-dining', type: 'expense' },
    lunch: { catId: 'exp-food', subId: 'sub-exp-food-dining', type: 'expense' },
    restaurant: { catId: 'exp-food', subId: 'sub-exp-food-dining', type: 'expense' },
    restoran: { catId: 'exp-food', subId: 'sub-exp-food-dining', type: 'expense' },
    lokanta: { catId: 'exp-food', subId: 'sub-exp-food-dining', type: 'expense' },
    yemek: { catId: 'exp-food', subId: 'sub-exp-food-dining', type: 'expense' },
    pizza: { catId: 'exp-food', subId: 'sub-exp-food-fastfood', type: 'expense' },
    burger: { catId: 'exp-food', subId: 'sub-exp-food-fastfood', type: 'expense' },
    doner: { catId: 'exp-food', subId: 'sub-exp-food-fastfood', type: 'expense' },
    döner: { catId: 'exp-food', subId: 'sub-exp-food-fastfood', type: 'expense' },
    kebap: { catId: 'exp-food', subId: 'sub-exp-food-fastfood', type: 'expense' },

    // Electronics & Subscriptions
    phone: { catId: 'exp-electronics', subId: 'sub-exp-elec-phone', type: 'expense' },
    telefon: { catId: 'exp-electronics', subId: 'sub-exp-elec-phone', type: 'expense' },
    iphone: { catId: 'exp-electronics', subId: 'sub-exp-elec-phone', type: 'expense' },
    samsung: { catId: 'exp-electronics', subId: 'sub-exp-elec-phone', type: 'expense' },
    laptop: { catId: 'exp-electronics', subId: 'sub-exp-elec-pc', type: 'expense' },
    macbook: { catId: 'exp-electronics', subId: 'sub-exp-elec-pc', type: 'expense' },
    pc: { catId: 'exp-electronics', subId: 'sub-exp-elec-pc', type: 'expense' },
    bilgisayar: { catId: 'exp-electronics', subId: 'sub-exp-elec-pc', type: 'expense' },
    electronics: { catId: 'exp-electronics', subId: 'sub-exp-elec-pc', type: 'expense' },
    subscription: { catId: 'exp-electronics', subId: 'sub-exp-elec-sub', type: 'expense' },
    abonelik: { catId: 'exp-electronics', subId: 'sub-exp-elec-sub', type: 'expense' },
    netflix: { catId: 'exp-electronics', subId: 'sub-exp-elec-sub', type: 'expense' },
    spotify: { catId: 'exp-electronics', subId: 'sub-exp-elec-sub', type: 'expense' },
    youtube: { catId: 'exp-electronics', subId: 'sub-exp-elec-sub', type: 'expense' },

    // Transportation
    gas: { catId: 'exp-transport', subId: 'sub-exp-tran-gas', type: 'expense' },
    fuel: { catId: 'exp-transport', subId: 'sub-exp-tran-gas', type: 'expense' },
    benzin: { catId: 'exp-transport', subId: 'sub-exp-tran-gas', type: 'expense' },
    mazot: { catId: 'exp-transport', subId: 'sub-exp-tran-gas', type: 'expense' },
    akaryakit: { catId: 'exp-transport', subId: 'sub-exp-tran-gas', type: 'expense' },
    akaryakıt: { catId: 'exp-transport', subId: 'sub-exp-tran-gas', type: 'expense' },
    petrol: { catId: 'exp-transport', subId: 'sub-exp-tran-gas', type: 'expense' },
    uber: { catId: 'exp-transport', subId: 'sub-exp-tran-taxi', type: 'expense' },
    taxi: { catId: 'exp-transport', subId: 'sub-exp-tran-taxi', type: 'expense' },
    taksi: { catId: 'exp-transport', subId: 'sub-exp-tran-taxi', type: 'expense' },
    bus: { catId: 'exp-transport', subId: 'sub-exp-tran-transit', type: 'expense' },
    metro: { catId: 'exp-transport', subId: 'sub-exp-tran-transit', type: 'expense' },
    otobus: { catId: 'exp-transport', subId: 'sub-exp-tran-transit', type: 'expense' },
    otobüs: { catId: 'exp-transport', subId: 'sub-exp-tran-transit', type: 'expense' },
    metrobüs: { catId: 'exp-transport', subId: 'sub-exp-tran-transit', type: 'expense' },
    istanbulkart: { catId: 'exp-transport', subId: 'sub-exp-tran-transit', type: 'expense' },
    parking: { catId: 'exp-transport', subId: 'sub-exp-tran-parking', type: 'expense' },
    otopark: { catId: 'exp-transport', subId: 'sub-exp-tran-parking', type: 'expense' },

    // Housing & Utilities
    rent: { catId: 'exp-housing', subId: 'sub-exp-house-rent', type: 'expense' },
    kira: { catId: 'exp-housing', subId: 'sub-exp-house-rent', type: 'expense' },
    kirasi: { catId: 'exp-housing', subId: 'sub-exp-house-rent', type: 'expense' },
    kirası: { catId: 'exp-housing', subId: 'sub-exp-house-rent', type: 'expense' },
    aidat: { catId: 'exp-housing', subId: 'sub-exp-house-dues', type: 'expense' },
    apartman: { catId: 'exp-housing', subId: 'sub-exp-house-dues', type: 'expense' },
    electric: { catId: 'exp-utilities', subId: 'sub-exp-util-electric', type: 'expense' },
    elektrik: { catId: 'exp-utilities', subId: 'sub-exp-util-electric', type: 'expense' },
    water: { catId: 'exp-utilities', subId: 'sub-exp-util-water', type: 'expense' },
    su: { catId: 'exp-utilities', subId: 'sub-exp-util-water', type: 'expense' },
    naturalgas: { catId: 'exp-utilities', subId: 'sub-exp-util-gas', type: 'expense' },
    dogalgaz: { catId: 'exp-utilities', subId: 'sub-exp-util-gas', type: 'expense' },
    doğalgaz: { catId: 'exp-utilities', subId: 'sub-exp-util-gas', type: 'expense' },
    internet: { catId: 'exp-utilities', subId: 'sub-exp-util-internet', type: 'expense' },
    fatura: { catId: 'exp-utilities', subId: 'sub-exp-util-electric', type: 'expense' },
    faturası: { catId: 'exp-utilities', subId: 'sub-exp-util-electric', type: 'expense' },
    bill: { catId: 'exp-utilities', subId: 'sub-exp-util-electric', type: 'expense' },

    // Shopping
    clothing: { catId: 'exp-shopping', subId: 'sub-exp-shop-clothes', type: 'expense' },
    clothes: { catId: 'exp-shopping', subId: 'sub-exp-shop-clothes', type: 'expense' },
    giyim: { catId: 'exp-shopping', subId: 'sub-exp-shop-clothes', type: 'expense' },
    kiyafet: { catId: 'exp-shopping', subId: 'sub-exp-shop-clothes', type: 'expense' },
    kıyafet: { catId: 'exp-shopping', subId: 'sub-exp-shop-clothes', type: 'expense' },
    ayakkabi: { catId: 'exp-shopping', subId: 'sub-exp-shop-clothes', type: 'expense' },
    ayakkabı: { catId: 'exp-shopping', subId: 'sub-exp-shop-clothes', type: 'expense' },
    zara: { catId: 'exp-shopping', subId: 'sub-exp-shop-clothes', type: 'expense' },
    pharmacy: { catId: 'exp-shopping', subId: 'sub-exp-shop-health', type: 'expense' },
    eczane: { catId: 'exp-shopping', subId: 'sub-exp-shop-health', type: 'expense' },
    ilac: { catId: 'exp-shopping', subId: 'sub-exp-shop-health', type: 'expense' },
    ilaç: { catId: 'exp-shopping', subId: 'sub-exp-shop-health', type: 'expense' },
    gym: { catId: 'exp-shopping', subId: 'sub-exp-shop-fitness', type: 'expense' },
    spor: { catId: 'exp-shopping', subId: 'sub-exp-shop-fitness', type: 'expense' },
    fitness: { catId: 'exp-shopping', subId: 'sub-exp-shop-fitness', type: 'expense' },
    kitap: { catId: 'exp-shopping', subId: 'sub-exp-shop-books', type: 'expense' },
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
