import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Target the latest uploaded catalog provided by the user
export const CATALOG_PATH = path.resolve(__dirname, 'public/assets/aistudio/_______________________1__c6068f54.html');

export interface ProductionLimitItem {
  id: number;
  productFa: string;
  productEn: string;
  weightsFa: string;
  weightsEn: string;
  limitFa: string;
  limitEn: string;
  isSpecial?: boolean;
  noteFa?: string;
  noteEn?: string;
}

export interface InasData {
  txt: {
    fa: Record<string, {
      name: string;
      line: string;
      weight?: string;
      weights?: string[];
      packaging?: string;
      freezing?: string;
      includes?: string;
      dim1?: string;
      dim2?: string;
      cut?: string;
      netWeight?: string;
    }>;
    en: Record<string, {
      name: string;
      line: string;
      weight?: string;
      weights?: string[];
      packaging?: string;
      freezing?: string;
      includes?: string;
      dim1?: string;
      dim2?: string;
      cut?: string;
      netWeight?: string;
    }>;
  };
  flags: Record<string, {
    showCardWeight?: boolean;
    bestseller?: boolean;
    isNew?: boolean;
    outOfStock?: boolean;
    buyLink?: string;
  }>;
  whatsapp: string;
  productionLimits: ProductionLimitItem[];
  specialDelivery: {
    p1Fa: string;
    p1En: string;
    p2Fa: string;
    p2En: string;
  };
  orderNotice: {
    pFa: string;
    pEn: string;
  };
  orderTerms: {
    introFa: string;
    introEn: string;
    term1Fa: string;
    term1En: string;
    term2Fa: string;
    term2En: string;
  };
  recipes: Array<{
    href: string;
    nameFa: string;
    nameEn: string;
  }>;
  aboutP1Fa: string;
  aboutP1En: string;
  aboutP2Fa: string;
  aboutP2En: string;
  awardFa: string;
  awardEn: string;
}

export function readInasCatalog(): InasData {
  const content = fs.readFileSync(CATALOG_PATH, 'utf-8');

  // 1. TXT
  const mTxt = content.match(/const TXT = (\{[\s\S]*?\});/);
  const txt = mTxt ? JSON.parse(mTxt[1]) : { fa: {}, en: {} };

  // 2. FLAGS
  const mFlags = content.match(/const FLAGS = (\{[\s\S]*?\});/);
  const flags = mFlags ? JSON.parse(mFlags[1]) : {};

  // 3. WhatsApp
  const mWa = content.match(/https:\/\/wa\.me\/(\d+)/);
  const whatsapp = mWa ? mWa[1] : '989122461231';

  // 4. Recipes
  const recipes: Array<{ href: string; nameFa: string; nameEn: string }> = [];
  const recipeRegex = /<a class="recipe-card" href="([^"]+)"[^>]*>[\s\S]*?<div class="recipe-name"><span data-l="fa">([^<]+)<\/span><span data-l="en">([^<]+)<\/span><\/div>/g;
  let rMatch;
  while ((rMatch = recipeRegex.exec(content)) !== null) {
    recipes.push({
      href: rMatch[1],
      nameFa: rMatch[2],
      nameEn: rMatch[3],
    });
  }

  // 5. About paragraphs
  const pRegex = /<p class="about-text">\s*<span data-l="fa">([\s\S]*?)<\/span><span data-l="en">([\s\S]*?)<\/span>\s*<\/p>/g;
  const pList: Array<{ fa: string; en: string }> = [];
  let pMatch;
  while ((pMatch = pRegex.exec(content)) !== null) {
    pList.push({ fa: pMatch[1].trim(), en: pMatch[2].trim() });
  }

  // 6. Production Limits Table
  const productionLimits: ProductionLimitItem[] = [
    { id: 1, productFa: 'فیله', productEn: 'Fillet', weightsFa: 'بسته‌های ۱، ۲ و ۴ کیلویی', weightsEn: '1, 2 & 4 kg packs', limitFa: '۱۵۰ کیلوگرم', limitEn: '150 kg' },
    { id: 2, productFa: 'استیکی', productEn: 'Steaks', weightsFa: 'بسته‌های ۱، ۲ و ۴ کیلویی', weightsEn: '1, 2 & 4 kg packs', limitFa: '۲۰۰ کیلوگرم', limitEn: '200 kg' },
    { id: 3, productFa: 'تن پاک', productEn: 'Gutted & cleaned', weightsFa: 'فقط بسته‌های ۱ کیلویی', weightsEn: '1 kg packs only', limitFa: '۳۰۰ کیلوگرم', limitEn: '300 kg' },
    { id: 4, productFa: 'برش افقی', productEn: 'Horizontal cut', weightsFa: 'بسته‌های ۱، ۲ و ۴ کیلویی', weightsEn: '1, 2 & 4 kg packs', limitFa: '۲۰۰ کیلوگرم', limitEn: '200 kg' },
    { id: 5, productFa: 'ماهی تازه', productEn: 'Fresh fish', weightsFa: 'بدون محدودیت روزانه', weightsEn: 'No daily limit', limitFa: '★ ویژه', limitEn: '★ Special', isSpecial: true, noteFa: 'با هماهنگی قبلی', noteEn: 'With prior coordination' },
  ];

  const mTableBody = content.match(/<table class="limit-table">[\s\S]*?<tbody>([\s\S]*?)<\/tbody>/);
  if (mTableBody) {
    const tbody = mTableBody[1];
    const rowMatches = tbody.matchAll(/<tr>[\s\S]*?<td class="c-no"><span data-l="fa">([^<]*)<\/span><span data-l="en">([^<]*)<\/span><\/td>\s*<td class="c-prod"><span data-l="fa">([^<]*)<\/span><span data-l="en">([^<]*)<\/span><\/td>\s*<td class="c-pack"><span data-l="fa">([^<]*)<\/span><span data-l="en">([^<]*)<\/span><\/td>\s*<td class="c-cap"><span data-l="fa">([^<]*)<\/span><span data-l="en">([^<]*)<\/span><\/td>[\s\S]*?<\/tr>/g);
    let parsedCount = 0;
    for (const r of rowMatches) {
      if (productionLimits[parsedCount]) {
        productionLimits[parsedCount].productFa = r[3].trim();
        productionLimits[parsedCount].productEn = r[4].trim();
        productionLimits[parsedCount].weightsFa = r[5].trim();
        productionLimits[parsedCount].weightsEn = r[6].trim();
        productionLimits[parsedCount].limitFa = r[7].trim();
        productionLimits[parsedCount].limitEn = r[8].trim();
        parsedCount++;
      }
    }
  }

  // 7. Special Delivery
  const mDeliv = content.match(/<div class="section-title"><span data-l="fa">تحویل ویژه<\/span>[\s\S]*?<div class="glass-card reveal">([\s\S]*?)<\/div>\s*<\/div>/);
  let specialDelivery = {
    p1Fa: 'کلیه محصولات در شرایط کاملاً بهداشتی و با حفظ زنجیره سرد ارسال می‌شوند. در بسته‌بندی محصولات از پدهای جاذب رطوبت (Absorbent Pads) و دستمال‌های نم‌گیر به‌منظور حفظ بهداشت و جلوگیری از تجمع رطوبت استفاده شده و متناسب با وزن و حجم محصول، تعداد مناسبی یخ ژله‌ای (Gel Ice Pack) جهت حفظ دمای مطلوب قرار داده می‌شود.',
    p1En: 'All products are shipped under fully hygienic conditions while maintaining the cold chain. Absorbent pads and moisture-absorbing tissues are used in the packaging to maintain hygiene and prevent moisture build-up, and an appropriate number of gel ice packs, matched to the weight and volume of the product, are included to maintain the optimal temperature.',
    p2Fa: 'همچنین حمل‌ونقل محصولات با خودروهای یخچال‌دار و مجهز به سیستم کنترل دما انجام می‌گیرد تا کیفیت، تازگی و سلامت محصولات تا زمان تحویل حفظ شود.',
    p2En: 'Products are also transported in refrigerated vehicles equipped with a temperature-control system, so that quality, freshness and safety are preserved until delivery.'
  };

  if (mDeliv) {
    const pMatches = Array.from(mDeliv[1].matchAll(/<p class="about-text"[^>]*>\s*<span data-l="fa">([\s\S]*?)<\/span><span data-l="en">([\s\S]*?)<\/span>\s*<\/p>/g));
    if (pMatches.length >= 2) {
      specialDelivery = {
        p1Fa: pMatches[0][1].replace(/<[^>]+>/g, '').trim(),
        p1En: pMatches[0][2].replace(/<[^>]+>/g, '').trim(),
        p2Fa: pMatches[1][1].replace(/<[^>]+>/g, '').trim(),
        p2En: pMatches[1][2].replace(/<[^>]+>/g, '').trim(),
      };
    }
  }

  // 8. Order Notice ("همین حالا سفارش بدهید")
  const mOrderNow = content.match(/<div class="section-title"><span data-l="fa">همین حالا سفارش بدهید<\/span>[\s\S]*?<div class="glass-card reveal">([\s\S]*?)<\/div>\s*<\/div>/);
  let orderNotice = {
    pFa: 'با توجه به شرایط جوی نامساعد در چهار ماه پایانی سال، ضروری است سفارش‌ها حداقل پنج روز تا یک هفته زودتر اعلام شوند تا امکان برنامه‌ریزی و ارسال به‌موقع فراهم گردد.',
    pEn: 'Due to unfavorable weather conditions during the last four months of the year, orders must be placed at least five days to one week in advance to allow for proper planning and timely delivery.'
  };

  if (mOrderNow) {
    const pMatch = mOrderNow[1].match(/<p class="about-text"[^>]*>\s*<span data-l="fa">([\s\S]*?)<\/span><span data-l="en">([\s\S]*?)<\/span>\s*<\/p>/);
    if (pMatch) {
      orderNotice = {
        pFa: pMatch[1].replace(/<[^>]+>/g, '').trim(),
        pEn: pMatch[2].replace(/<[^>]+>/g, '').trim(),
      };
    }
  }

  // 9. Order Terms ("نکات پیش از ثبت سفارش")
  const mTerms = content.match(/<div class="section-title"><span data-l="fa">همین حالا سفارش بدهید<\/span>[\s\S]*?<!-- نکات پیش از ثبت سفارش -->[\s\S]*?<div class="glass-card reveal">([\s\S]*?)<\/div>\s*<\/div>/);
  let orderTerms = {
    introFa: 'لطفا در هنگام ثبت سفارش به نکات زیر توجه کنید',
    introEn: 'Please note the following when placing your order',
    term1Fa: 'در صورت صدور پیش‌فاکتور، اعتبار آن ۲۰ روز خواهد بود. در صورت عدم پرداخت حداقل ۸۰ درصد مبلغ پیش‌فاکتور در مدت اعتبار تعیین‌شده، پیش‌فاکتور جدید با قیمت‌های روز صادر خواهد شد.',
    term1En: 'If a pro forma invoice is issued, it will be valid for 20 days. If at least 80% of the pro forma invoice amount is not paid within the validity period, a new pro forma invoice will be issued at current market prices.',
    term2Fa: 'در صورتی که مقدار سفارش از سقف اعلام‌شده بیشتر باشد، با توجه به ضرورت انتقال محصول به سالن فرآوری، هزینه فرآوری و خدمات مربوطه به‌صورت جداگانه محاسبه و دریافت خواهد شد.',
    term2En: 'If the order quantity exceeds the stated limit, processing and related service fees will be calculated and charged separately, due to the need to transfer the product to the processing facility.'
  };

  if (mTerms) {
    const introMatch = mTerms[1].match(/<div class="terms-intro"><span data-l="fa">([^<]*)<\/span><span data-l="en">([^<]*)<\/span><\/div>/);
    if (introMatch) {
      orderTerms.introFa = introMatch[1].trim();
      orderTerms.introEn = introMatch[2].trim();
    }
    const termMatches = Array.from(mTerms[1].matchAll(/<div class="terms-item">[\s\S]*?<p class="about-text">\s*<span data-l="fa">([\s\S]*?)<\/span><span data-l="en">([\s\S]*?)<\/span>\s*<\/p>/g));
    if (termMatches.length >= 2) {
      orderTerms.term1Fa = termMatches[0][1].replace(/<[^>]+>/g, '').trim();
      orderTerms.term1En = termMatches[0][2].replace(/<[^>]+>/g, '').trim();
      orderTerms.term2Fa = termMatches[1][1].replace(/<[^>]+>/g, '').trim();
      orderTerms.term2En = termMatches[1][2].replace(/<[^>]+>/g, '').trim();
    }
  }

  return {
    txt,
    flags,
    whatsapp,
    productionLimits,
    specialDelivery,
    orderNotice,
    orderTerms,
    recipes,
    aboutP1Fa: pList[0]?.fa || '',
    aboutP1En: pList[0]?.en || '',
    aboutP2Fa: pList[1]?.fa || '',
    aboutP2En: pList[1]?.en || '',
    awardFa: pList[2]?.fa || '',
    awardEn: pList[2]?.en || '',
  };
}

export function saveInasCatalog(newData: Partial<InasData>): InasData {
  let content = fs.readFileSync(CATALOG_PATH, 'utf-8');

  // Update TXT if provided
  if (newData.txt) {
    const mTxt = content.match(/const TXT = (\{[\s\S]*?\});/);
    if (mTxt && mTxt.index !== undefined) {
      const startIdx = content.indexOf(mTxt[1]);
      const endIdx = startIdx + mTxt[1].length;
      content = content.slice(0, startIdx) + JSON.stringify(newData.txt) + content.slice(endIdx);
    }
  }

  // Update FLAGS if provided
  if (newData.flags) {
    const mFlags = content.match(/const FLAGS = (\{[\s\S]*?\});/);
    if (mFlags && mFlags.index !== undefined) {
      const startIdx = content.indexOf(mFlags[1]);
      const endIdx = startIdx + mFlags[1].length;
      content = content.slice(0, startIdx) + JSON.stringify(newData.flags) + content.slice(endIdx);
    }
  }

  // Update WhatsApp if provided
  if (newData.whatsapp) {
    content = content.replace(/https:\/\/wa\.me\/\d+/g, `https://wa.me/${newData.whatsapp}`);
  }

  // Update Production Limits Table if provided
  if (newData.productionLimits && Array.isArray(newData.productionLimits)) {
    let tbodyHtml = '<tbody>\n';
    newData.productionLimits.forEach((row, idx) => {
      if (row.isSpecial) {
        tbodyHtml += `          <tr class="special">\n` +
          `            <td class="c-no"><span data-l="fa">${idx + 1}</span><span data-l="en">${idx + 1}</span></td>\n` +
          `            <td class="c-prod"><span data-l="fa">${row.productFa}</span><span data-l="en">${row.productEn}</span></td>\n` +
          `            <td class="c-pack"><span data-l="fa">${row.weightsFa}</span><span data-l="en">${row.weightsEn}</span></td>\n` +
          `            <td class="c-cap"><span class="limit-badge"><span data-l="fa">${row.limitFa}</span><span data-l="en">${row.limitEn}</span></span></td>\n` +
          `          </tr>\n`;
        if (row.noteFa || row.noteEn) {
          tbodyHtml += `          <tr class="special-note">\n` +
            `            <td colspan="4"><span data-l="fa">${row.noteFa || ''}</span><span data-l="en">${row.noteEn || ''}</span></td>\n` +
            `          </tr>\n`;
        }
      } else {
        tbodyHtml += `          <tr>\n` +
          `            <td class="c-no"><span data-l="fa">${idx + 1}</span><span data-l="en">${idx + 1}</span></td>\n` +
          `            <td class="c-prod"><span data-l="fa">${row.productFa}</span><span data-l="en">${row.productEn}</span></td>\n` +
          `            <td class="c-pack"><span data-l="fa">${row.weightsFa}</span><span data-l="en">${row.weightsEn}</span></td>\n` +
          `            <td class="c-cap"><span data-l="fa">${row.limitFa}</span><span data-l="en">${row.limitEn}</span></td>\n` +
          `          </tr>\n`;
      }
    });
    tbodyHtml += '        </tbody>';

    content = content.replace(/<table class="limit-table">[\s\S]*?<tbody>[\s\S]*?<\/tbody>/, (match) => {
      const headIdx = match.indexOf('<tbody>');
      return match.slice(0, headIdx) + tbodyHtml;
    });
  }

  // Update Special Delivery
  if (newData.specialDelivery) {
    const sd = newData.specialDelivery;
    content = content.replace(
      /(<div class="section-title"><span data-l="fa">تحویل ویژه<\/span>[\s\S]*?<div class="glass-card reveal">)[\s\S]*?(<\/div>\s*<\/div>)/,
      `$1\n    <p class="about-text">\n      <span data-l="fa">${sd.p1Fa}</span><span data-l="en">${sd.p1En}</span>\n    </p>\n    <p class="about-text" style="margin-top:1.8em;">\n      <span data-l="fa">${sd.p2Fa}</span><span data-l="en">${sd.p2En}</span>\n    </p>\n    $2`
    );
  }

  // Update Order Notice
  if (newData.orderNotice) {
    const on = newData.orderNotice;
    content = content.replace(
      /(<div class="section-title"><span data-l="fa">همین حالا سفارش بدهید<\/span>[\s\S]*?<div class="glass-card reveal">)[\s\S]*?(<\/div>\s*<\/div>)/,
      `$1\n    <p class="about-text">\n      <span data-l="fa">${on.pFa}</span><span data-l="en">${on.pEn}</span>\n    </p>\n    $2`
    );
  }

  // Update Order Terms
  if (newData.orderTerms) {
    const ot = newData.orderTerms;
    const waveSvg = `<svg class="section-wave" viewBox="0 0 64 28" xmlns="http://www.w3.org/2000/svg"><path d="M2,7 C10,1 14,1 22,7 C30,13 34,13 42,7 C50,1 54,1 62,7" stroke="var(--teal)" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M2,21 C10,15 14,15 22,21 C30,27 34,27 42,21 C50,15 54,15 62,21" stroke="var(--teal)" stroke-width="4.5" fill="none" stroke-linecap="round"/></svg>`;
    const termsHtml = `\n      <div class="terms-intro"><span data-l="fa">${ot.introFa}</span><span data-l="en">${ot.introEn}</span></div>\n` +
      `      <div class="terms-item">\n        ${waveSvg}\n        <p class="about-text">\n          <span data-l="fa">${ot.term1Fa}</span><span data-l="en">${ot.term1En}</span>\n        </p>\n      </div>\n` +
      `      <div class="terms-item">\n        ${waveSvg}\n        <p class="about-text">\n          <span data-l="fa">${ot.term2Fa}</span><span data-l="en">${ot.term2En}</span>\n        </p>\n      </div>\n    `;

    content = content.replace(
      /(<!-- نکات پیش از ثبت سفارش -->[\s\S]*?<div class="glass-card reveal">)[\s\S]*?(<\/div>\s*<\/div>)/,
      `$1${termsHtml}$2`
    );
  }

  fs.writeFileSync(CATALOG_PATH, content, 'utf-8');
  return readInasCatalog();
}

export async function aiModifyCatalog(instruction: string, ai: GoogleGenAI): Promise<InasData> {
  const currentData = readInasCatalog();

  const prompt = `
You are an expert digital brochure engineer and catalog manager for "ایناس" (Inas Marine Products / Niksa Sea Bass Farm).
The user wants to make modifications to their official product catalog.

Current Catalog State (JSON):
${JSON.stringify(currentData, null, 2)}

User Instruction / Change Request:
"${instruction}"

Please return ONLY the updated JSON matching the exact structure of Current Catalog State.
You can:
- Modify product names, weights, packaging, freezing methods, packaging dimensions (dim1, dim2), cut styles, inclusions (in both fa and en)
- Update production limits in the daily limit table (productionLimits array)
- Update special delivery details (specialDelivery)
- Update order advance notice (orderNotice)
- Update pro forma and order terms (orderTerms)
- Update flags (e.g., mark as bestseller, isNew, outOfStock, or change buyLink)
- Update WhatsApp number
- Update about texts or award texts
- Update recipes

Output valid JSON only. Do not include markdown \`\`\`json or explanations.
`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction: 'Output valid JSON only with updated catalog data in Persian and English.',
    },
  });

  const text = (response.text || '{}').replace(/```json/g, '').replace(/```/g, '').trim();
  const updatedData = JSON.parse(text);

  return saveInasCatalog(updatedData);
}
