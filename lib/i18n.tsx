'use client'

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

export type Lang = 'my' | 'en'

const STORAGE_KEY = 'pos_lang'

type LanguageContextValue = {
  lang: Lang
  setLang: (next: Lang) => void
  toggleLang: () => void
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('my')

  // Read the saved choice after mount so server and client markup stay identical.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved === 'my' || saved === 'en') setLangState(saved)
    } catch {}
  }, [])

  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {}
  }, [])

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next: Lang = prev === 'my' ? 'en' : 'my'
      try {
        window.localStorage.setItem(STORAGE_KEY, next)
      } catch {}
      return next
    })
  }, [])

  const value = useMemo(() => ({ lang, setLang, toggleLang }), [lang, setLang, toggleLang])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    return {
      lang: 'my' as Lang,
      setLang: () => {},
      toggleLang: () => {}
    }
  }
  return ctx
}

type Dict = Record<string, { my: string; en: string }>

// Only the visible chrome is translated: the user asked for simple, readable English,
// not an exhaustive catalogue. Anything missing falls back to the Burmese original.
const DICT: Dict = {
  // Navigation and header
  'nav.inventory': { my: 'ပစ္စည်းစာရင်း', en: 'Inventory' },
  'nav.pos': { my: 'ရောင်းချမှု', en: 'Point of Sale' },
  'nav.payment': { my: 'ငွေပေးချေမှု', en: 'Payment' },
  'nav.receipt': { my: 'ဘောက်ချာ', en: 'Receipts' },
  'nav.profile': { my: 'ပရိုဖိုင်', en: 'Profile' },

  // Shared
  'common.search': { my: 'ရှာဖွေရန်', en: 'Search' },
    'common.searching': { my: 'ရှာဖွေနေသည်...', en: 'Searching...' },
  'common.reset': { my: 'ပြန်လည်သတ်မှတ်', en: 'Reset' },
    'common.noResults': { my: 'ရှာမတွေ့ပါ။', en: 'No results found.' },
  'common.cancel': { my: 'ပယ်ဖျက်ရန်', en: 'Cancel' },
  'common.incomplete': { my: 'အချက်အလက်များကို ပြည့်စုံစွာဖြည့်စွက်ပါ', en: 'Please fill in all required fields.' },
  'common.connectionError': { my: 'ဆာဗာနှင့် ချိတ်ဆက်မှု မအောင်မြင်ပါ။', en: 'Could not connect to the server.' },
  'common.dataError': { my: 'ဒေတာများ ရယူ၍ မရပါ။ ထပ်မံကြိုးစားပါ။', en: 'Could not load data. Please try again.' },
  'common.close': { my: 'ပိတ်မည်', en: 'Close' },
  'common.ok': { my: 'ကောင်းပြီ', en: 'OK' },
  'common.done': { my: 'အောင်မြင်ပါသည်', en: 'Done' },
  'common.errorTitle': { my: 'မအောင်မြင်ပါ', en: 'Something went wrong' },
  'common.infoTitle': { my: 'အသိပေးချက်', en: 'Notice' },
  'common.noticeTitle': { my: 'သတိပေးချက်', en: 'Heads up' },
  'common.allCategories': { my: 'အမျိုးအစား အားလုံး', en: 'All categories' },
  'common.noCategory': { my: 'အမျိုးအစား မတွေ့ပါ', en: 'No category found' },

  // Inventory
  'inventory.categoryCount': { my: 'ပစ္စည်းအမျိုးအစား', en: 'Categories' },
  'inventory.stockCount': { my: 'ပစ္စည်းအရေအတွက်', en: 'Total stock' },
  'inventory.totalValue': { my: 'စုစုပေါင်း ပစ္စည်းတန်ဖိုး', en: 'Total inventory value' },
  'inventory.searchPlaceholder': { my: 'ရှာဖွေရန်...', en: 'Search products...' },
  'inventory.empty': { my: 'ပစ္စည်းများ ရှာမတွေ့ပါ။', en: 'No products found.' },
  'inventory.detailTitle': { my: 'ပစ္စည်းအသေးစိတ် အချက်အလက်', en: 'Product details' },
  'inventory.price': { my: 'သတ်မှတ်စျေးနှုန်း', en: 'Unit price' },
  'inventory.stock': { my: 'လက်ကျန်အရေအတွက်', en: 'Stock on hand' },
  'inventory.edit': { my: 'ပြင်ဆင်ရန်', en: 'Edit' },
  'inventory.delete': { my: 'ပယ်ဖျက်ရန်', en: 'Delete' },
  'inventory.newProduct': { my: 'ပစ္စည်းအသစ်ထည့်ရန်', en: 'Add new product' },
  'inventory.editProduct': { my: 'အချက်အလက်ပြင်ဆင်ရန်', en: 'Edit product' },
  'inventory.chooseImage': { my: 'ပုံတင်ရန် ရွေးချယ်ပါ', en: 'Choose image' },
  'inventory.nameLabel': { my: 'ပစ္စည်းအမည်', en: 'Product name' },
  'inventory.valueLabel': { my: 'တန်ဖိုး (MMK)', en: 'Price (MMK)' },
  'inventory.qtyLabel': { my: 'အရေအတွက်', en: 'Quantity' },
  'inventory.categoryLabel': { my: 'အုပ်စု အမျိုးအစား (Category)', en: 'Category' },
  'inventory.skuLabel': { my: 'SKU ကုဒ်နံပါတ်', en: 'SKU code' },
  'inventory.skuHint': { my: 'ချန်လှပ်ထားပါက စနစ်မှ အလိုအလျောက်ထုတ်ပေးပါမည်', en: 'Leave blank to generate automatically' },
  'inventory.unitToggle': { my: 'ယူနစ် အပြောင်းအလဲ ဖွင့်ရန်', en: 'Enable Unit Conversion' },
  'inventory.unitToggleHint': { my: 'တစ်ခုတည်းသော ယူနစ်ဖြင့် ရောင်းချပါက ပိတ်ထားပါ', en: 'Keep it off if you only sell in one unit' },
  'inventory.baseUnitName': { my: 'အခြေခံ ယူနစ် အမည်', en: 'Base unit name' },
  'inventory.baseUnitHint': { my: 'ဥပမာ - ခု၊ ကီလို၊ ပိသာ', en: 'e.g. pcs, kg, viss' },
  'inventory.baseUnitSection': { my: 'အခြေခံ ယူနစ် (မဖြစ်မနေ)', en: 'Base Unit (Required)' },
    'inventory.baseDefaultLabel': { my: 'အခြေခံ ယူနစ်ဖြင့် ပုံမှန် ရောင်းချမည်', en: 'Base unit is the default selling unit' },
    'inventory.unitsTitle': { my: 'အပိုယူနစ်များ', en: 'Sub-Units' },
    'inventory.unitCardTitle': { my: 'ယူနစ် {n}', en: 'Unit {n}' },
    'inventory.unitsEmpty': { my: 'အပိုယူနစ် မရှိသေးပါ။ အောက်တွင် ထပ်ထည့်နိုင်ပါသည်။', en: 'No sub-units yet. Add one below.' },
  'inventory.unitName': { my: 'ယူနစ် အမည်', en: 'Unit name' },
    'inventory.unitNameHint': { my: 'ဥပမာ - Pack၊ ပိသာ', en: 'e.g. Pack / viss' },
    'inventory.unitRole': { my: 'ယူနစ် အမျိုးအစား', en: 'Unit type' },
  'inventory.unitFactor': { my: 'အခြေခံ ယူနစ် ပမာဏ', en: 'Base units per unit' },
    'inventory.unitPrice': { my: 'ဈေးနှုန်း (မထည့်လျှင် အလိုအလျောက်)', en: 'Price override' },
    'inventory.unitPriceHint': { my: 'မလိုအပ်ပါ (အလိုအလျောက် = အခြေခံဈေး × {factor})', en: 'Optional (Auto = Base Price × {factor})' },
    'inventory.unitDefault': { my: 'ပုံမှန် ရောင်းချမည်', en: 'Default selling unit' },
    'inventory.unitAdd': { my: 'အပိုယူနစ် ထပ်ထည့်ရန်', en: 'Add Sub-Unit' },
  'inventory.unitRemove': { my: 'ဖယ်ရှားရန်', en: 'Remove' },
    'inventory.conversionLabel': { my: 'ပြောင်းလဲမှု', en: 'Conversion' },
  'inventory.unitRequired': { my: 'အခြေခံ ယူနစ် အမည် ဖြည့်ရန် လိုအပ်ပါသည်။', en: 'Base unit name is required.' },
    'inventory.unitFactorInvalid': { my: 'ယူနစ် အမည်နှင့် ပမာဏ (0 ထက် ကြီး) ဖြည့်ရန် လိုအပ်ပါသည်။', en: 'Each sub-unit needs a name and a factor greater than 0.' },
  'inventory.unitBaseNeedsFactor': { my: 'အခြေခံ ယူနစ်၏ ပမာဏသည် 1 ဖြစ်ရပါမည်။', en: 'The base unit factor must be 1.' },
  'inventory.unitRoleBase': { my: 'အခြေခံ', en: 'Base' },
    'inventory.unitRoleSecondary': { my: 'အပိုယူနစ် (Sub)', en: 'Secondary' },
    'inventory.unitRoleRetail': { my: 'လက်လီ (Retail)', en: 'Retail' },
    'inventory.unitRoleWholesale': { my: 'လက်ကား (Wholesale)', en: 'Wholesale' },
  'inventory.camera': { my: 'ကင်မရာ', en: 'Camera' },
  'inventory.gallery': { my: 'ဓာတ်ပုံ', en: 'Gallery' },
  'inventory.save': { my: 'ပြင်ဆင်မည်', en: 'Save' },
  'inventory.add': { my: 'ထည့်ရန်', en: 'Add' },
  'inventory.deleteTitle': { my: 'ပစ္စည်းပယ်ဖျက်ရန်', en: 'Delete product' },
  'inventory.deleteBody': { my: 'ဤပစ္စည်းကို စနစ်အတွင်းမှ အပြီးတိုင် ပယ်ဖျက်လိုပါသလား။', en: 'Remove this product permanently?' },
  'inventory.dontDoIt': { my: 'မလုပ်တော့ပါ', en: 'Cancel' },
  'inventory.confirmDelete': { my: 'ပယ်ဖျက်မည်', en: 'Delete' },
  'inventory.toastIncomplete': { my: 'အချက်အလက်များကို ပြည့်စုံစွာဖြည့်စွက်ပါ', en: 'Please fill in all required fields.' },
  'inventory.toastUpdated': { my: 'ပြင်ဆင်မှု အောင်မြင်ပါသည်။', en: 'Product updated.' },
  'inventory.toastCreated': { my: 'အသစ်ထည့်သွင်းခြင်း အောင်မြင်ပါသည်။', en: 'Product added.' },
  'inventory.toastFailed': { my: 'လုပ်ဆောင်ချက် မအောင်မြင်ပါ။', en: 'Something went wrong.' },
  'inventory.toastDeleted': { my: 'ပစ္စည်းပယ်ဖျက်ပြီးပါပြီ', en: 'Product deleted.' },
  'inventory.toastDeleteFailed': { my: 'ပယ်ဖျက်ရန် ပျက်ကွက်ခဲ့သည်။', en: 'Could not delete the product.' },

  // POS
  'pos.searchPlaceholderEmployee': { my: '...ရှာဖွေရန်', en: 'Search products...' },
  'pos.searchPlaceholderOwner': { my: 'ကုန်ပစ္စည်းလက်ကျန် အခြေအနေစစ်ဆေးရန်...', en: 'Check product stock...' },
  'pos.currentSelection': { my: 'လက်ရှိရွေးချယ်ထားသောပစ္စည်း', en: 'Current selection' },
  'pos.itemsTotal': { my: 'ပစ္စည်းစုစုပေါင်း (ကြည့်ရှုရန် နှိပ်ပါ)', en: 'items in total (tap to review)' },
  'pos.select': { my: 'ရွေးချယ်ရန်', en: 'Select' },
  'pos.outOfStock': { my: 'Out of Stock', en: 'Out of Stock' },
  'pos.emptyTitle': { my: 'ပစ္စည်းများ မတွေ့ပါ', en: 'No products found' },
  'pos.emptyHint': { my: 'ရှာဖွေမှု သို့မဟုတ် အမျိုးအစား ပြောင်းလဲကြည့်ပါ', en: 'Try a different search or category' },
  'pos.emptyCart': { my: 'ခြင်းတောင်းထဲတွင် ပစ္စည်းမရှိပါ။', en: 'Your cart is empty.' },
  'pos.grandTotal': { my: 'စုစုပေါင်းကျသင့်ငွေ', en: 'Grand total' },
  'pos.checkout': { my: 'ငွေချေရန်', en: 'Checkout' },
  'pos.processing': { my: 'လုပ်ဆောင်နေပါသည်...', en: 'Processing...' },
  'pos.reviewCart': { my: 'ပြန်လည်စစ်ဆေးရန်', en: 'Review cart' },
  'pos.discountPercent': { my: 'လျော့မည့် %', en: 'Discount %' },
  'pos.discountAmount': { my: 'လျော့မည့် ကျပ်', en: 'Discount amount' },
  'pos.outOfStockAlert': { my: 'သတိပေးချက်: ရွေးချယ်ထားသောပစ္စည်းမှာ လက်ကျန်မရှိတော့ပါ။', en: 'Note: the selected product is out of stock.' },
  'pos.todaySales': { my: 'ယနေ့ဆိုင်တွင်း စစုပေါင်းအရောင်းရရှိမှု', en: "Today's in-store sales" },
  'pos.timesSuffix': { my: ' ကြိမ် ရောင်းချပြီး', en: ' sales' },
  'pos.basePrice': { my: 'မူရင်းဈေး', en: 'Original price' },
  'pos.toAmount': { my: '» ကျပ်ပြောင်း', en: '» Use amount' },
  'pos.toPercent': { my: '» %ပြောင်း', en: '» Use %' },
  'pos.currentPrice': { my: 'ယခုရောင်းဈေး', en: 'Current price' },
  'pos.lineTotal': { my: 'စုစုပေါင်းကျသင့်ငွေ', en: 'Line total' },
  'pos.lowStock': { my: 'ပစ္စည်းလိုနေပါသည်', en: 'Low stock' },
  'pos.inStock': { my: 'အဆင်ပြေပါသည်', en: 'In stock' },
  'pos.clearCart': { my: 'ပယ်ဖျက်ရန်', en: 'Clear cart' },

  // Payment
  'payment.title': { my: 'ငွေပေးချေမှု ပုံစံ', en: 'Payment mode' },
  'payment.full': { my: 'အပြည့်အဝ', en: 'Full' },
  'payment.deposit': { my: 'စရန်ငွေ', en: 'Deposit' },
  'payment.method': { my: 'ငွေပေးချေမည့် နည်းလမ်း', en: 'Payment method' },
  'payment.cash': { my: 'ငွေသား', en: 'Cash' },
  'payment.mobile': { my: 'မိုဘိုင်းလ်ဖုန်း', en: 'Mobile' },
  'payment.confirm': { my: 'ငွေပေးချေမှု အတည်ပြုမည်', en: 'Confirm payment' },
  'payment.daily': { my: 'နေ့စဉ်', en: 'Daily' },
  'payment.monthly': { my: 'လချုပ်', en: 'Monthly' },
  'payment.yearly': { my: 'နှစ်ချုပ်', en: 'Yearly' },
  'payment.change': { my: 'ပြန်အမ်းငွေ', en: 'Change' },
  'payment.done': { my: 'ငွေပေးချေမှု အောင်မြင်ပါသည်', en: 'Payment successful' },
  'payment.ok': { my: 'အိုကေ', en: 'OK' },
    'payment.totalDue': { my: 'စုစုပေါင်း ကျသင့်ငွေ', en: 'Total due' },
    'payment.totalSales': { my: 'စုစုပေါင်းရောင်းရငွေ', en: 'Total sales' },
    'payment.dateFilter': { my: 'ရက်စွဲ စစ်ထုတ်မှု', en: 'Date filter' },
    'payment.depositReceived': { my: 'လက်ခံရရှိသည့် စရန်ငွေ', en: 'Deposit received' },
    'payment.depositPlaceholder': { my: 'စရန်ငွေပမာဏ ရိုက်ထည့်ပါ...', en: 'Enter deposit amount...' },
    'payment.customerCash': { my: 'ဝယ်သူပေးသော ငွေသားပမာဏ', en: 'Cash from customer' },
    'payment.cashReceived': { my: 'လက်ခံရရှိသည့် ငွေသား', en: 'Cash received' },
    'payment.amountPlaceholder': { my: 'ငွေပမာဏ ရိုက်ထည့်ပါ...', en: 'Enter amount...' },
    'payment.paidPlaceholder': { my: 'ပေးချေသည့် ပမာဏ...', en: 'Amount paid...' },
    'payment.toPay': { my: 'ပေးချေရန် -', en: 'Amount to pay -' },
    'payment.mobileHint': { my: 'ဖြင့် စိတ်ချစွာ ပေးချေနိုင်ပါသည်။', en: 'Pay securely by mobile.' },
    'payment.pendingBalance': { my: 'ပစ္စည်းရောက်မှ ရှင်းရမည့်လက်ကျန် -', en: 'Balance due on delivery -' },
    'payment.payBalance': { my: 'လက်ကျန်ငွေ ပေးချေမည်', en: 'Pay balance' },
    'payment.depositOrder': { my: 'စရန်ငွေဖြင့် အော်ဒါတင်မည်', en: 'Place order with deposit' },
    'payment.financials': { my: 'ဘဏ္ဍာရေးဆိုင်ရာ အချက်အလက်များ', en: 'Financial details' },
    'payment.estCost': { my: 'ခန့်မှန်း အရင်းအနှီးတန်ဖိုး', en: 'Estimated cost of goods' },
    'payment.estProfit': { my: 'ခန့်မှန်း အသားတင်အမြတ်', en: 'Estimated net profit' },
    'payment.tax': { my: 'ကျသင့် ကုန်သွယ်လုပ်ငန်းခွန် (၅%)', en: 'Commercial tax (5%)' },
    'payment.depositDone': { my: 'စရန်ငွေ လက်ခံရရှိပြီးပါပြီ။', en: 'Deposit received.' },
    'payment.processDone': { my: 'ငွေပေးချေမှု လုပ်ငန်းစဉ် ပြီးမြောက်သွားပါပြီ။', en: 'Payment completed successfully.' },
    'payment.errLoadOrder': { my: 'အော်ဒါအချက်အလက်ကို တင်ရာတွင် အမှားဖြစ်ပေါ်နေပါသည်။', en: 'Could not load the order details.' },
  'payment.errNoOrder': { my: 'အော်ဒါအမှတ်စဉ် ရှာမတွေ့ပါ။ ကျေးဇူးပြု၍ POS ကောင်တာမှ ပြန်လည်စတင်ပါ။', en: 'Order not found. Please restart from the POS screen.' },
  'payment.errNeedDeposit': { my: 'ကျေးဇူးပြု၍ စရန်ငွေပမာဏ ရိုက်ထည့်ပါ။', en: 'Please enter the deposit amount.' },
  'payment.errNeedCash': { my: 'ဝယ်သူပေးသော ငွေသားပမာဏ ရိုက်ထည့်ပါ။', en: 'Please enter the cash amount received.' },
  'payment.errShortCash': { my: 'လက်ခံရရှိငွေသည် ကျသင့်ငွေထက် နည်းနေပါသည်။', en: 'Amount received is less than the total due.' },

  // Receipts
  'receipt.todayTotal': { my: 'ယနေ့ရောင်းရငွေစုစုပေါင်း', en: "Today's total sales" },
  'receipt.list': { my: 'ဘောက်ချာစာရင်း', en: 'Receipts' },
  'receipt.countSuffix': { my: ' စောင်', en: '' },
  'receipt.items': { my: 'ပစ္စည်းများ (ITEMS)', en: 'ITEMS' },
  'receipt.total': { my: 'စုစုပေါင်းငွေ', en: 'Total' },
  'receipt.method': { my: 'ပေးချေမှု', en: 'Payment' },
  'receipt.change': { my: 'ပြန်အမ်းငွေ', en: 'Change' },
  'receipt.mode': { my: 'ငွေပေးချေမှု ပုံစံ', en: 'Payment mode' },
  'receipt.paid': { my: 'ယခုလက်ခံရရှိငွေ', en: 'Amount received' },
  'receipt.remaining': { my: 'ရှင်းရမည့်လက်ကျန်', en: 'Balance due' },
  'receipt.collect': { my: 'လက်ကျန်ငွေကောက်ခံရန်', en: 'Collect balance' },
  'receipt.print': { my: 'ဘောက်ချာဖြတ်ပိုင်းထုတ်မည်', en: 'Print receipt' },
  'receipt.loading': { my: 'ဒေတာများကို ရယူနေပါသည်...', en: 'Loading data...' },
  'receipt.empty': { my: 'ရွေးချယ်ထားသော ရက်စွဲအတွက် ဘောက်ချာမှတ်တမ်း မရှိပါ။', en: 'No receipts for the selected date.' },
  'receipt.cash': { my: 'လက်ငင်းငွေသား', en: 'Cash' },
  'receipt.mobile': { my: 'မိုဘိုင်းလ်ဖုန်း (QR)', en: 'Mobile (QR)' },
  'receipt.fullPay': { my: 'အပြည့်အဝပေးချေမှု', en: 'Full payment' },
  'receipt.splitPay': { my: 'စရန်ငွေ / ခွဲပေးမှု', en: 'Deposit / split' },
    'receipt.pull': { my: 'ဆွဲချပါ...', en: 'Pull to refresh...' },
    'receipt.release': { my: 'လွှတ်လိုက်ပါ...', en: 'Release to refresh...' },
    'receipt.itemsUnavailable': { my: 'ပစ္စည်းအချက်အလက်များ မရရှိပါ။', en: 'Item details unavailable.' },
    'receipt.printSuccess': { my: 'အောင်မြင်ပါသည် - ဘောက်ချာ ပရင်တာသို့ ပေးပို့ပြီးပါပြီ။', en: 'Success - receipt sent to printer.' },
    'receipt.printError': { my: 'ပရင့်ထုတ်ရန် အဆင်မပြေပါ - Printer buffer allocation error.', en: 'Could not print - printer buffer allocation error.' },
    'receipt.collectionTitle': { my: 'လက်ကျန်ငွေကောက်ခံရန်', en: 'Collect balance' },

  // Profile
  'profile.accountDetails': { my: 'အကောင့်အချက်အလက်', en: 'Account details' },
  'profile.organization': { my: 'လုပ်ငန်း', en: 'Organization' },
  'profile.branch': { my: 'ဆိုင်ခွဲ', en: 'Branch' },
  'profile.role': { my: 'အခန်းကဏ္ဍ', en: 'Role' },
  'profile.email': { my: 'အီးမေးလ်', en: 'Email' },
  'profile.username': { my: 'အကောင့်အမည်', en: 'Username' },
  'profile.logout': { my: 'အကောင့်မှ ထွက်ခွာရန်', en: 'Sign out' },
  'profile.logoutHint': { my: 'ပြန်လည်ဝင်ရောက်ရန် အကောင့်လိုအပ်ပါမည်', en: 'You will need your account to sign in again' },
  'profile.logoutConfirmTitle': { my: 'အကောင့်မှ ထွက်ခွာမည်လား?', en: 'Sign out of your account?' },
  'profile.logoutConfirmBody': {
    my: 'ထွက်ခွာပြီးပါက ပြန်လည်အသုံးပြုရန် အကောင့်ဖြင့် ပြန်လည်ဝင်ရောက်ရန် လိုအပ်ပါမည်။',
    en: 'You will need to sign in again to keep using Orbit POS.'
  },
  'profile.stay': { my: 'မထွက်တော့ပါ', en: 'Stay' },
  'profile.leave': { my: 'ထွက်ခွာမည်', en: 'Sign out' },
  'profile.owner': { my: 'ပိုင်ရှင်', en: 'Owner' },
  'profile.admin': { my: 'အက်ဒမင်', en: 'Admin' },
  'profile.manager': { my: 'မန်နေဂျာ', en: 'Manager' },
  'profile.employee': { my: 'ဝန်ထမ်း', en: 'Employee' },
  'profile.cashier': { my: 'ငွေကိုင်', en: 'Cashier' },
  'profile.statusActive': { my: 'အသုံးပြုနေဆဲ', en: 'Active' },
  'profile.statusInactive': { my: 'ရပ်ဆိုင်းထားသည်', en: 'Inactive' },
  'profile.statusSuspended': { my: 'ပိတ်ဆို့ထားသည်', en: 'Suspended' },
  'profile.language': { my: 'ဘာသာစကား', en: 'Language' },

  // Login
  'login.welcome': { my: 'ပြန်လည်ကြိုဆိုပါသည်', en: 'Welcome back' },
  'login.subtitle': {
    my: 'Orbit POS စနစ်အတွင်းဝင်ရောက်ရန် အီးမေးလ်နှင့် လျှို့ဝှက်နံပါတ် ဖြည့်စွက်ပါ',
    en: 'Enter your email and PIN to sign in to Orbit POS'
  },
  'login.username': { my: 'သုံးစွဲသူအမည် (Username)', en: 'Username' },
  'login.pin': { my: 'လျှို့ဝှက်နံပါတ် (PIN)', en: 'PIN' },
  'login.pinPlaceholder': { my: 'ဝင်ရောက်ရန် PIN ကုဒ် ရိုက်ထည့်ပါ', en: 'Enter your PIN' },
  'login.submit': { my: 'စနစ်ထဲသို့ ဝင်မည်', en: 'Sign in' },
  'login.alert': { my: 'စနစ်သတိပေးချက်: ', en: 'Notice: ' }
}

export function useT() {
  const { lang } = useLanguage()
  return useCallback(
    (key: string, fallback?: string) => DICT[key]?.[lang] ?? fallback ?? key,
    [lang]
  )
}

export default useT