export type Language = 'en' | 'tr';

export interface TranslationStrings {
  // Brand & App
  appName: string;
  appSubtitle: string;

  // Tabs
  tabOverview: string;
  tabNewEntry: string;
  tabCalendar: string;
  tabBudget: string;

  // Overview
  netBalance: string;
  surplus: string;
  deficit: string;
  income: string;
  expenses: string;
  financed: string;
  creditCardDebt: string;
  all: string;
  searchPlaceholder: string;
  transactionsHeader: string;
  noTransactions: string;
  noTransactionsSub: string;
  clearFilter: string;
  allSubcategories: string;

  // Edit / Delete Transaction
  editTxTitle: string;
  editBtn: string;
  saveChangesBtn: string;
  deleteTxTitle: string;
  deleteTxMessage: string;
  deleteConfirmBtn: string;
  txUpdatedBanner: string;

  // New Entry
  newEntryTitle: string;
  typeExpense: string;
  typeIncome: string;
  typeFinanced: string;
  typeQuick: string;
  amountLabel: string;
  amountPlaceholder: string;
  categoryLabel: string;
  subcategoryLabel: string;
  dateLabel: string;
  paymentMethodLabel: string;
  noteLabel: string;
  notePlaceholder: string;
  saveTransactionBtn: string;
  txSavedBanner: string;

  // Recurring Salary / Income
  salaryPaymentDay: string;
  salaryPaymentDayPlaceholder: string;
  salaryStartMonth: string;
  salaryEndMonth: string;
  salaryIndefinite: string;
  salaryRecurringNote: string;
  recurringBadge: string;

  // Locations
  locationLabel: string;
  addLocationBtn: string;
  locationNamePlaceholder: string;
  noLocation: string;
  filterByLocation: string;
  locationsSection: string;

  // Financed Form
  itemTitleLabel: string;
  itemTitlePlaceholder: string;
  totalAmountLabel: string;
  installmentsLabel: string;
  installmentCountSuffix: string;
  monthlyAmountLabel: string;
  firstDueDateLabel: string;
  saveFinancingBtn: string;
  financingSavedBanner: string;

  // Quick Input
  quickTitle: string;
  quickSubtitle: string;
  quickPlaceholder: string;
  quickHelperText: string;
  parseAndFillBtn: string;
  quickParsedSuccess: string;
  quickParseError: string;

  // Calendar
  calendarTitle: string;
  installmentsDue: string;
  noInstallmentsDue: string;
  payBtn: string;
  paidBadge: string;
  pendingBadge: string;
  todayLabel: string;

  // Budget
  budgetTitle: string;
  budgetTbdBadge: string;
  budgetTbdDesc: string;

  // Settings
  settingsTitle: string;
  languageSection: string;
  currencySection: string;
  appearanceSection: string;
  darkModeLabel: string;
  profilesSection: string;
  activeProfileLabel: string;
  addProfileBtn: string;
  profileNamePlaceholder: string;
  backupSection: string;
  exportBackupBtn: string;
  importBackupBtn: string;
  backupExportSuccess: string;
  backupImportSuccess: string;
  backupImportError: string;
  resetSection: string;
  resetAllDataBtn: string;
  resetDialogTitle: string;
  resetDialogMessage: string;
  cancelBtn: string;
  resetConfirmBtn: string;

  // Onboarding
  onboardingTitle: string;
  onboardingSubtitle: string;
  onboardingStepLanguage: string;
  onboardingStepCurrency: string;
  onboardingStepProfile: string;
  onboardingGetStartedBtn: string;

  // Profiles
  profilePersonal: string;
  profileHome: string;
  profileBusiness: string;
  createProfileTitle: string;
  profileCreatedSuccess: string;

  // Categories
  catSalary: string;
  catFreelance: string;
  catInvestment: string;
  catBonus: string;
  catAllowance: string;
  catAdvance: string;
  catHousing: string;
  catFood: string;
  catTransport: string;
  catUtilities: string;
  catShopping: string;
  catEntertainment: string;
  catHealth: string;
  catEducation: string;
  catOther: string;

  // Payment Accounts
  accCash: string;
  accDebit: string;
  accCredit: string;
  accOther: string;
}

export const TRANSLATIONS: Record<Language, TranslationStrings> = {
  en: {
    appName: 'Finance Ledger',
    appSubtitle: 'Offline Ledger',

    tabOverview: 'Overview',
    tabNewEntry: 'New Entry',
    tabCalendar: 'Calendar',
    tabBudget: 'Budget',

    netBalance: 'Net Balance',
    surplus: 'SURPLUS',
    deficit: 'DEFICIT',
    income: 'Income',
    expenses: 'Expenses',
    financed: 'Financed',
    creditCardDebt: 'Credit Card Debt',
    all: 'All',
    searchPlaceholder: 'Search transactions...',
    transactionsHeader: 'TRANSACTIONS',
    noTransactions: 'No transactions recorded',
    noTransactionsSub: 'Tap New Entry to record your first income or expense.',
    clearFilter: 'Clear',
    allSubcategories: 'All Subcategories',

    editTxTitle: 'Edit Transaction',
    editBtn: 'Edit',
    saveChangesBtn: 'SAVE CHANGES',
    deleteTxTitle: 'Delete Transaction?',
    deleteTxMessage: 'Are you sure you want to delete this transaction from your ledger?',
    deleteConfirmBtn: 'DELETE',
    txUpdatedBanner: 'Transaction updated successfully!',

    newEntryTitle: 'New Entry',
    typeExpense: 'Expense',
    typeIncome: 'Income',
    typeFinanced: 'Financed',
    typeQuick: 'Quick',
    amountLabel: 'AMOUNT',
    amountPlaceholder: '0.00',
    categoryLabel: 'CATEGORY',
    subcategoryLabel: 'SUBCATEGORY',
    dateLabel: 'DATE',
    paymentMethodLabel: 'PAYMENT METHOD',
    noteLabel: 'NOTE (OPTIONAL)',
    notePlaceholder: 'Add a brief note or description...',
    saveTransactionBtn: 'RECORD TRANSACTION',
    txSavedBanner: 'Transaction saved to ledger!',

    salaryPaymentDay: 'PAYMENT DAY OF MONTH (1 - 31)',
    salaryPaymentDayPlaceholder: 'e.g. 15',
    salaryStartMonth: 'START MONTH',
    salaryEndMonth: 'FINAL MONTH',
    salaryIndefinite: 'Indefinite (Monthly recurring)',
    salaryRecurringNote: 'This recurring salary will automatically be accounted for on day',
    recurringBadge: 'MONTHLY',

    locationLabel: 'LOCATION TAG',
    addLocationBtn: '+ Location',
    locationNamePlaceholder: 'Location name (e.g. Work, Supermarket, Home)',
    noLocation: 'No Location',
    filterByLocation: 'Filter by Location',
    locationsSection: 'LOCATIONS',

    itemTitleLabel: 'PURCHASE / ITEM TITLE',
    itemTitlePlaceholder: 'e.g. MacBook Pro M3, Refrigerator...',
    totalAmountLabel: 'TOTAL AMOUNT',
    installmentsLabel: 'NUMBER OF MONTHS (INSTALLMENTS)',
    installmentCountSuffix: 'months',
    monthlyAmountLabel: 'MONTHLY PAYMENT',
    firstDueDateLabel: 'FIRST INSTALLMENT DUE DATE',
    saveFinancingBtn: 'SAVE FINANCED COMMITMENT',
    financingSavedBanner: 'Financed commitment schedule created!',

    quickTitle: 'Quick Natural Entry',
    quickSubtitle: 'Type naturally in plain English or Turkish',
    quickPlaceholder: 'e.g., coffee 150 credit card or groceries 850 cash',
    quickHelperText: 'Type an amount, category, and payment method in one line.',
    parseAndFillBtn: 'PARSE & FILL FORM',
    quickParsedSuccess: 'Parsed successfully!',
    quickParseError: 'Could not detect an amount. Please specify a number.',

    calendarTitle: 'Calendar',
    installmentsDue: 'INSTALLMENTS DUE',
    noInstallmentsDue: 'No pending installments due on this day.',
    payBtn: 'PAY',
    paidBadge: 'PAID',
    pendingBadge: 'PENDING',
    todayLabel: 'Today',

    budgetTitle: 'Budgeting',
    budgetTbdBadge: 'TBD — UNDER DEVELOPMENT',
    budgetTbdDesc: 'Budget planning and category limit features are currently being refined and will be available in an upcoming update.',

    settingsTitle: 'Settings',
    languageSection: 'LANGUAGE / DİL',
    currencySection: 'CURRENCY',
    appearanceSection: 'APPEARANCE',
    darkModeLabel: 'Dark Mode',
    profilesSection: 'PROFILES / LEDGERS',
    activeProfileLabel: 'Active Ledger Profile',
    addProfileBtn: '+ New Profile',
    profileNamePlaceholder: 'Profile Name (e.g. Home, Vacation)',
    backupSection: 'BACKUP & RESTORE',
    exportBackupBtn: 'Export Backup',
    importBackupBtn: 'Import Backup',
    backupExportSuccess: 'Backup exported and saved to clipboard / storage!',
    backupImportSuccess: 'Backup restored successfully!',
    backupImportError: 'Invalid backup file or format.',
    resetSection: 'RESET',
    resetAllDataBtn: 'Reset All Data',
    resetDialogTitle: 'Reset All Data?',
    resetDialogMessage: 'This action is UNRECOVERABLE. All transactions, financed commitments, budgets, and profiles will be reset to zero.\n\nWe advise creating an Export Backup first.',
    cancelBtn: 'CANCEL',
    resetConfirmBtn: 'RESET EVERYTHING',

    onboardingTitle: 'Welcome to Finance Ledger',
    onboardingSubtitle: '100% offline, private, and lightning-fast financial ledger.',
    onboardingStepLanguage: '1. Select Your Language',
    onboardingStepCurrency: '2. Select Primary Currency',
    onboardingStepProfile: '3. Initial Profile Name',
    onboardingGetStartedBtn: 'START LEDGER',

    profilePersonal: 'Personal',
    profileHome: 'Home & Family',
    profileBusiness: 'Business',
    createProfileTitle: 'Create New Profile',
    profileCreatedSuccess: 'Profile created!',

    catSalary: 'Salary',
    catFreelance: 'Freelance',
    catInvestment: 'Investment',
    catBonus: 'Bonus',
    catAllowance: 'Allowance',
    catAdvance: 'Advance',
    catHousing: 'Housing & Rent',
    catFood: 'Food & Dining',
    catTransport: 'Transportation',
    catUtilities: 'Utilities',
    catShopping: 'Shopping',
    catEntertainment: 'Entertainment',
    catHealth: 'Healthcare',
    catEducation: 'Education',
    catOther: 'Other',

    accCash: 'Cash',
    accDebit: 'Bank / Debit Card',
    accCredit: 'Credit Card',
    accOther: 'Other Account',
  },

  tr: {
    appName: 'Finance Ledger',
    appSubtitle: 'Çevrimdışı Kasa',

    tabOverview: 'Genel Bakış',
    tabNewEntry: 'Yeni Kayıt',
    tabCalendar: 'Takvim',
    tabBudget: 'Bütçe',

    netBalance: 'Net Bakiye',
    surplus: 'FAZLA',
    deficit: 'AÇIK',
    income: 'Gelir',
    expenses: 'Gider',
    financed: 'Taksitli Borç',
    creditCardDebt: 'Kredi Kartı Borcu',
    all: 'Tümü',
    searchPlaceholder: 'İşlem ara...',
    transactionsHeader: 'İŞLEMLER',
    noTransactions: 'Kayıtlı işlem bulunamadı',
    noTransactionsSub: 'İlk gelir veya giderinizi eklemek için Yeni Kayıt sekmesine dokunun.',
    clearFilter: 'Temizle',
    allSubcategories: 'Tüm Alt Kategoriler',

    editTxTitle: 'İşlemi Düzenle',
    editBtn: 'Düzenle',
    saveChangesBtn: 'DEĞİŞİKLİKLERİ KAYDET',
    deleteTxTitle: 'İşlem Silinsin mi?',
    deleteTxMessage: 'Bu işlemi kasanızdan silmek istediğinizden emin misiniz?',
    deleteConfirmBtn: 'SİL',
    txUpdatedBanner: 'İşlem başarıyla güncellendi!',

    newEntryTitle: 'Yeni Kayıt',
    typeExpense: 'Gider',
    typeIncome: 'Gelir',
    typeFinanced: 'Taksitli',
    typeQuick: 'Hızlı',
    amountLabel: 'TUTAR',
    amountPlaceholder: '0.00',
    categoryLabel: 'KATEGORİ',
    subcategoryLabel: 'ALT KATEGORİ',
    dateLabel: 'TARİH',
    paymentMethodLabel: 'ÖDEME YÖNTEMİ',
    noteLabel: 'NOT (İSTEĞE BAĞLI)',
    notePlaceholder: 'Kısa bir not veya açıklama ekleyin...',
    saveTransactionBtn: 'İŞLEMİ KAYDET',
    txSavedBanner: 'İşlem kasaya kaydedildi!',

    salaryPaymentDay: 'AYLIK ÖDEME GÜNÜ (1 - 31)',
    salaryPaymentDayPlaceholder: 'örn. 15',
    salaryStartMonth: 'BAŞLANGIÇ AYI',
    salaryEndMonth: 'BİTİŞ AYI',
    salaryIndefinite: 'Süresiz (Her ay düzenli)',
    salaryRecurringNote: 'Bu maaş geliri her ay otomatik olarak şu günde hesaba yansıtılacaktır:',
    recurringBadge: 'AYLIK DÜZENLİ',

    locationLabel: 'KONUM / ETİKET',
    addLocationBtn: '+ Konum',
    locationNamePlaceholder: 'Konum adı (örn. İş, Market, Ev)',
    noLocation: 'Konumsuz',
    filterByLocation: 'Konuma Göre Filtrele',
    locationsSection: 'KONUMLAR',

    itemTitleLabel: 'ÜRÜN / HARCAMA BAŞLIĞI',
    itemTitlePlaceholder: 'örn. MacBook Pro M3, Buzdolabı...',
    totalAmountLabel: 'TOPLAM TUTAR',
    installmentsLabel: 'TAKSİT SAYISI (AY)',
    installmentCountSuffix: 'ay',
    monthlyAmountLabel: 'AYLIK TAKSİT TUTARI',
    firstDueDateLabel: 'İLK TAKSİT TARİHİ',
    saveFinancingBtn: 'TAKSİTLİ PLANI KAYDET',
    financingSavedBanner: 'Taksitli ödeme planı oluşturuldu!',

    quickTitle: 'Hızlı Doğal Kayıt',
    quickSubtitle: 'Türkçe veya İngilizce doğal cümle yazın',
    quickPlaceholder: 'örn. kahve 150 kredi kartı veya market 850 nakit',
    quickHelperText: 'Tutar, kategori ve ödeme yöntemini tek bir satırda yazın.',
    parseAndFillBtn: 'ÇÖZÜMLE VE DOLDUR',
    quickParsedSuccess: 'Başarıyla çözümlendi!',
    quickParseError: 'Bir tutar algılanamadı. Lütfen bir sayı girin.',

    calendarTitle: 'Takvim',
    installmentsDue: 'ÖDENECEK TAKSİTLER',
    noInstallmentsDue: 'Bu tarihte vadesi gelen taksit ödemesi yok.',
    payBtn: 'ÖDE',
    paidBadge: 'ÖDENDİ',
    pendingBadge: 'BEKLİYOR',
    todayLabel: 'Bugün',

    budgetTitle: 'Bütçe',
    budgetTbdBadge: 'YAKINDA — GELİŞTİRİLİYOR',
    budgetTbdDesc: 'Bütçe planlama ve kategori limit özellikleri şu an geliştirilmektedir ve gelecek güncellemede kullanıma sunulacaktır.',

    settingsTitle: 'Ayarlar',
    languageSection: 'DİL / LANGUAGE',
    currencySection: 'PARA BİRİMİ',
    appearanceSection: 'GÖRÜNÜM',
    darkModeLabel: 'Karanlık Mod',
    profilesSection: 'PROFİLLER / KASALAR',
    activeProfileLabel: 'Aktif Kasa Profili',
    addProfileBtn: '+ Yeni Profil',
    profileNamePlaceholder: 'Profil Adı (örn. Ev, Tatil, İş)',
    backupSection: 'YEDEKLEME VE GERİ YÜKLEME',
    exportBackupBtn: 'Yedek Dışa Aktar',
    importBackupBtn: 'Yedek İçe Aktar',
    backupExportSuccess: 'Yedek başarıyla dışa aktarıldı!',
    backupImportSuccess: 'Yedek başarıyla geri yüklendi!',
    backupImportError: 'Geçersiz yedek dosyası veya formatı.',
    resetSection: 'SIFIRLA',
    resetAllDataBtn: 'Tüm Verileri Sıfırla',
    resetDialogTitle: 'Tüm Veriler Sıfırlansın mı?',
    resetDialogMessage: 'Bu işlem GERİ ALINAMAZ. Tüm işlemler, taksitli planlar, bütçeler ve profiller sıfırlanacaktır.\n\nÖncesinde bir Yedek Dışa Aktar yapmanızı tavsiye ederiz.',
    cancelBtn: 'İPTAL',
    resetConfirmBtn: 'HER ŞEYİ SIFIRLA',

    onboardingTitle: 'Finance Ledger\'a Hoş Geldiniz',
    onboardingSubtitle: '%100 çevrimdışı, gizlilik odaklı ve ultra hızlı finans kasası.',
    onboardingStepLanguage: '1. Dilinizi Seçin',
    onboardingStepCurrency: '2. Ana Para Birimini Seçin',
    onboardingStepProfile: '3. Başlangıç Profil Adı',
    onboardingGetStartedBtn: 'KASAYI BAŞLAT',

    profilePersonal: 'Kişisel',
    profileHome: 'Ev & Aile',
    profileBusiness: 'İş / Şirket',
    createProfileTitle: 'Yeni Profil Oluştur',
    profileCreatedSuccess: 'Profil oluşturuldu!',

    catSalary: 'Maaş',
    catFreelance: 'Serbest Gelir',
    catInvestment: 'Yatırım',
    catBonus: 'Prim & İkramiye',
    catAllowance: 'Harçlık',
    catAdvance: 'Avans',
    catHousing: 'Ev & Kira',
    catFood: 'Yemek & Mutfak',
    catTransport: 'Ulaşım & Yakıt',
    catUtilities: 'Faturalar',
    catShopping: 'Alışveriş',
    catEntertainment: 'Eğlence & Sosyal',
    catHealth: 'Sağlık',
    catEducation: 'Eğitim',
    catOther: 'Diğer',

    accCash: 'Nakit',
    accDebit: 'Banka Kartı / Havale',
    accCredit: 'Kredi Kartı',
    accOther: 'Diğer Hesap',
  },
};
