"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/cart-provider";
import { ProductIcon } from "@/components/product-icon";
import { MAX_PHOTOS, ReferenceUploader, type ReferencePhoto } from "@/components/reference-uploader";
import { useLocale, type Locale } from "@/lib/i18n";
import { products, type ProductCategory } from "@/lib/products";
import { EXTRA_SUBJECT_FEE, MAX_QUANTITY, MAX_SUBJECTS, productionLabel, sizeOptions, type SizeId } from "@/lib/pricing";

const steps: Record<Locale, string[]> = {
  en: ["Theme", "Size & frame", "Photo", "Details", "Review"],
  zh: ["主题", "尺寸与画框", "照片", "细节", "确认"],
};
const frameOptions = [
  { id: "unframed", name: "Unframed artwork", description: "Backing and rigid protective packaging", zhName: "无框作品", zhDescription: "配背板与硬质保护包装" },
  { id: "natural", name: "Natural wood frame", description: "Warm-white mat and shatter-resistant panel", zhName: "原木色画框", zhDescription: "暖白色卡纸与防碎面板" },
  { id: "walnut", name: "Walnut wood frame", description: "Warm-white mat and shatter-resistant panel", zhName: "胡桃木色画框", zhDescription: "暖白色卡纸与防碎面板" },
] as const;
const previewScales: Record<SizeId, number> = { small: 0.82, medium: 0.92, large: 1 };
const SIZE_ZH: Record<SizeId, string> = { small: "小号", medium: "中号", large: "大号" };
const CJK_PATTERN = /[\u3000-\u9fff\uff00-\uffef]/;
const EMOJI_PATTERN_GLOBAL = /\p{Extended_Pictographic}/gu;
const REQUESTS_LIMIT = 500;

const PRODUCT_ZH: Record<ProductCategory, { title: string; description: string; inclusion: string }> = {
  portrait: {
    title: "定制人像",
    description: "把珍视的人、纪念日或家庭时刻，化作一幅手工麦秆人像。",
    inclusion: "包含 1 位人物与简化背景",
  },
  pet: {
    title: "定制宠物画像",
    description: "以您最喜爱的一张照片，定格爱宠的神态与个性。",
    inclusion: "包含 1 只宠物与简化背景",
  },
  landscape: {
    title: "定制风景或建筑",
    description: "用麦秆天然的肌理，留住一处有意义的风景、家宅或地标。",
    inclusion: "包含 1 个主场景与构图调整",
  },
};

const COPY: Record<Locale, {
  eyebrow: string;
  headerTitle: string;
  intro: string;
  progressLabel: string;
  nextHints: string[];
  themeLegend: string;
  themeHelp: string;
  fromPrice: string;
  backCollection: string;
  continueSize: string;
  sizeTitle: string;
  sizeHelp: string;
  portrait: string;
  landscape: string;
  portraitVertical: string;
  landscapeHorizontal: string;
  orientationLegend: string;
  sizeLegend: string;
  frameLegend: string;
  included: string;
  finishingLabel: string;
  finishingUnframed: string;
  finishingFramed: string;
  backTheme: string;
  continuePhoto: string;
  photoTitle: string;
  photoHelp: string;
  backSize: string;
  continueDetails: string;
  detailsTitle: string;
  detailsHelp: string;
  petsLegend: string;
  peopleLegend: string;
  petSingular: string;
  petPlural: string;
  personSingular: string;
  personPlural: string;
  extraPetNote: (fee: number, max: number) => string;
  extraPersonNote: (fee: number, max: number) => string;
  quantity: string;
  quantityRange: string;
  quantityHint: string;
  decrease: string;
  increase: string;
  quantityTotal: (quantity: number) => string;
  inscription: string;
  optional: string;
  inscriptionHint: (limit: number) => string;
  inscriptionPlaceholder: (limit: number) => string;
  emojiError: string;
  backgroundLegend: string;
  simplifyTitle: string;
  simplifyMeta: string;
  keepTitle: string;
  keepMeta: string;
  requests: string;
  requestsHint: (limit: number) => string;
  requestsPlaceholder: string;
  backPhoto: string;
  addToCart: (total: number) => string;
  adding: string;
  summaryEyebrow: string;
  summaryTitle: string;
  customTheme: string;
  includedLabel: string;
  emptyTitle: string;
  emptyHelp: string;
  sizeDl: string;
  orientationDl: string;
  frameDl: string;
  finishingDl: string;
  handcraftingDl: string;
  referencePhotosDl: string;
  photosAdded: (count: number, max: number) => string;
  noneAdded: string;
  petsDl: string;
  peopleDl: string;
  quantityDl: string;
  inscriptionDl: string;
  backgroundDl: string;
  requestsDl: string;
  none: string;
  requestChars: (count: number) => string;
  artworkFrom: string;
  beforeDelivery: string;
  priceArtwork: (sizeName: string) => string;
  extraPets: (count: number) => string;
  extraPeople: (count: number) => string;
  pricePer: string;
  priceQuantity: string;
  total: string;
  breakdownNote: string;
  afterApproval: string;
}> = {
  en: {
    eyebrow: "MADE FOR YOUR STORY",
    headerTitle: "Make it yours.",
    intro: "Start with a theme, then shape the artwork around your photograph.",
    progressLabel: "Customisation progress",
    nextHints: [
      "Next: choose your size, orientation, frame and finishing options.",
      "Next: upload your reference photo and check the image quality.",
      "Next: add an optional inscription and any special requests.",
      "Next: review your artwork details before adding it to the cart.",
    ],
    themeLegend: "What would you like to create?",
    themeHelp: "Choose the theme that best matches your photograph and story.",
    fromPrice: "From",
    backCollection: "← Back to the collection",
    continueSize: "Continue to size & frame",
    sizeTitle: "Size, orientation & framing",
    sizeHelp: "Every option updates the artwork preview and your selection summary.",
    portrait: "Portrait",
    landscape: "Landscape",
    portraitVertical: "Portrait · vertical",
    landscapeHorizontal: "Landscape · horizontal",
    orientationLegend: "Orientation",
    sizeLegend: "Artwork size",
    frameLegend: "Frame & finishing",
    included: "Included",
    finishingLabel: "Finishing included:",
    finishingUnframed: "Backing and rigid protective packaging",
    finishingFramed: "Warm-white mat, backing and shatter-resistant panel",
    backTheme: "← Back to theme",
    continuePhoto: "Continue to photo",
    photoTitle: "Upload your reference photo",
    photoHelp: "Use a sharp, evenly lit photo where the subject is clearly visible. It guides the hand-cut composition.",
    backSize: "← Back to size & frame",
    continueDetails: "Continue to details",
    detailsTitle: "Words & finishing touches",
    detailsHelp: "All fields are optional. They help the artisan shape a composition that feels personal.",
    petsLegend: "Pets in the artwork",
    peopleLegend: "People in the artwork",
    petSingular: "pet",
    petPlural: "pets",
    personSingular: "person",
    personPlural: "people",
    extraPetNote: (fee, max) => `Each additional pet is $${fee}, up to ${max}. Very busy compositions may need a manual review.`,
    extraPersonNote: (fee, max) => `Each additional person is $${fee}, up to ${max}. Very busy compositions may need a manual review.`,
    quantity: "Quantity",
    quantityRange: "1–5",
    quantityHint: "Every copy is handcrafted from the same reference. Different photos need a separate artwork.",
    decrease: "Decrease quantity",
    increase: "Increase quantity",
    quantityTotal: (quantity) => `for ${quantity} ${quantity === 1 ? "artwork" : "artworks"}`,
    inscription: "Inscription",
    optional: "Optional",
    inscriptionHint: (limit) => `One line, ${limit === 12 ? "up to 12 Chinese characters" : "up to 30 characters"}. Emoji are not supported.`,
    inscriptionPlaceholder: (limit) => (limit === 12 ? "例如：岁月静好" : "e.g. Home is where you are"),
    emojiError: "Emoji are not supported.",
    backgroundLegend: "Background treatment",
    simplifyTitle: "Simplify the background",
    simplifyMeta: "Keeps attention on the main subject",
    keepTitle: "Keep the background",
    keepMeta: "Preserves your original setting",
    requests: "Special requests",
    requestsHint: (limit) => `Tell us what matters most — up to ${limit} characters.`,
    requestsPlaceholder: "e.g. Please keep the oak tree behind them, and avoid pure black in the sky.",
    backPhoto: "← Back to photo",
    addToCart: (total) => `Add to cart · $${total}`,
    adding: "Adding…",
    summaryEyebrow: "YOUR SELECTION",
    summaryTitle: "Artwork summary",
    customTheme: "Custom theme",
    includedLabel: "Included",
    emptyTitle: "No theme selected yet.",
    emptyHelp: "Choose a card to see your artwork summary here.",
    sizeDl: "Size",
    orientationDl: "Orientation",
    frameDl: "Frame",
    finishingDl: "Finishing",
    handcraftingDl: "Handcrafting",
    referencePhotosDl: "Reference photos",
    photosAdded: (count, max) => `${count} of ${max} added`,
    noneAdded: "None added yet",
    petsDl: "Pets",
    peopleDl: "People",
    quantityDl: "Quantity",
    inscriptionDl: "Inscription",
    backgroundDl: "Background",
    requestsDl: "Special requests",
    none: "None",
    requestChars: (count) => `${count} characters`,
    artworkFrom: "Artwork from",
    beforeDelivery: "USD · before delivery",
    priceArtwork: (sizeName) => `Artwork · ${sizeName}`,
    extraPets: (count) => `Extra pets ×${count}`,
    extraPeople: (count) => `Extra people ×${count}`,
    pricePer: "Price per artwork",
    priceQuantity: "Quantity",
    total: "Total",
    breakdownNote: "USD · international shipping calculated at checkout",
    afterApproval: " after design approval",
  },
  zh: {
    eyebrow: "为您的故事而作",
    headerTitle: "让它成为您的专属之作。",
    intro: "从一个主题开始，围绕您的照片塑造这幅作品。",
    progressLabel: "定制进度",
    nextHints: [
      "下一步：选择尺寸、方向、画框与装裱。",
      "下一步：上传参考照片并检查图片质量。",
      "下一步：添加可选的题字与特殊要求。",
      "下一步：确认作品细节后加入购物车。",
    ],
    themeLegend: "您想创作什么？",
    themeHelp: "选择最贴合照片与故事的主题。",
    fromPrice: "起价",
    backCollection: "← 返回作品集",
    continueSize: "继续：尺寸与画框",
    sizeTitle: "尺寸、方向与画框",
    sizeHelp: "每次选择都会更新作品预览与右侧摘要。",
    portrait: "竖版",
    landscape: "横版",
    portraitVertical: "竖版 · 纵向",
    landscapeHorizontal: "横版 · 横向",
    orientationLegend: "方向",
    sizeLegend: "作品尺寸",
    frameLegend: "画框与装裱",
    included: "已包含",
    finishingLabel: "包含装裱：",
    finishingUnframed: "配背板与硬质保护包装",
    finishingFramed: "暖白色卡纸、背板与防碎面板",
    backTheme: "← 返回主题",
    continuePhoto: "继续：照片",
    photoTitle: "上传参考照片",
    photoHelp: "请使用清晰、光线均匀、主体明确的照片，它将引导手工剪裁的构图。",
    backSize: "← 返回尺寸与画框",
    continueDetails: "继续：细节",
    detailsTitle: "文字与细节",
    detailsHelp: "所有内容均为选填，帮助匠人塑造更有个人气息的构图。",
    petsLegend: "画面中的宠物",
    peopleLegend: "画面中的人物",
    petSingular: "只宠物",
    petPlural: "只宠物",
    personSingular: "位人物",
    personPlural: "位人物",
    extraPetNote: (fee, max) => `每增加 1 只宠物加 $${fee}，最多 ${max} 只。画面过于复杂时可能需要人工确认。`,
    extraPersonNote: (fee, max) => `每增加 1 位人物加 $${fee}，最多 ${max} 位。画面过于复杂时可能需要人工确认。`,
    quantity: "数量",
    quantityRange: "1–5",
    quantityHint: "每一件都依据同一张参考照片手工制作。不同照片需另作一幅作品。",
    decrease: "减少数量",
    increase: "增加数量",
    quantityTotal: (quantity) => `共 ${quantity} 件作品`,
    inscription: "题字",
    optional: "选填",
    inscriptionHint: (limit) => `单行，${limit === 12 ? "最多 12 个汉字" : "最多 30 个字符"}。暂不支持表情符号。`,
    inscriptionPlaceholder: (limit) => (limit === 12 ? "例如：岁月静好" : "例如：此心安处是吾乡"),
    emojiError: "暂不支持表情符号。",
    backgroundLegend: "背景处理",
    simplifyTitle: "简化背景",
    simplifyMeta: "让视线聚焦于主体",
    keepTitle: "保留原背景",
    keepMeta: "保留照片中的原有场景",
    requests: "特殊要求",
    requestsHint: (limit) => `告诉我们您最在意的部分 — 最多 ${limit} 字。`,
    requestsPlaceholder: "例如：请保留人物身后的那棵橡树，天空不要用纯黑色。",
    backPhoto: "← 返回照片",
    addToCart: (total) => `加入购物车 · $${total}`,
    adding: "正在加入…",
    summaryEyebrow: "您的选择",
    summaryTitle: "作品摘要",
    customTheme: "定制主题",
    includedLabel: "包含",
    emptyTitle: "尚未选择主题。",
    emptyHelp: "选择一张卡片，即可在这里查看作品摘要。",
    sizeDl: "尺寸",
    orientationDl: "方向",
    frameDl: "画框",
    finishingDl: "装裱",
    handcraftingDl: "手工制作",
    referencePhotosDl: "参考照片",
    photosAdded: (count, max) => `已添加 ${count} / ${max} 张`,
    noneAdded: "尚未添加",
    petsDl: "宠物",
    peopleDl: "人物",
    quantityDl: "数量",
    inscriptionDl: "题字",
    backgroundDl: "背景",
    requestsDl: "特殊要求",
    none: "无",
    requestChars: (count) => `${count} 字`,
    artworkFrom: "作品起价",
    beforeDelivery: "USD · 不含运费",
    priceArtwork: (sizeName) => `作品 · ${sizeName}`,
    extraPets: (count) => `额外宠物 ×${count}`,
    extraPeople: (count) => `额外人物 ×${count}`,
    pricePer: "单件价格",
    priceQuantity: "数量",
    total: "总计",
    breakdownNote: "USD · 国际运费将在结算时计算",
    afterApproval: "，设计确认后",
  },
};

type Orientation = "portrait" | "landscape";
type FrameId = (typeof frameOptions)[number]["id"];
type Background = "keep" | "simplify";

async function createThumbnail(url: string): Promise<string | null> {
  try {
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = url;
    });
    const longest = Math.max(image.naturalWidth, image.naturalHeight);
    const scale = Math.min(1, 320 / longest);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.72);
  } catch {
    return null;
  }
}

export function CustomizationFlow({ initialType }: { initialType: ProductCategory | null }) {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedType, setSelectedType] = useState<ProductCategory | null>(initialType);
  const [selectedSize, setSelectedSize] = useState<SizeId>("medium");
  const [orientation, setOrientation] = useState<Orientation>(initialType === "landscape" ? "landscape" : "portrait");
  const [selectedFrame, setSelectedFrame] = useState<FrameId>("unframed");
  const [photos, setPhotos] = useState<ReferencePhoto[]>([]);
  const [inscription, setInscription] = useState("");
  const [background, setBackground] = useState<Background>("simplify");
  const [requests, setRequests] = useState("");
  const [emojiWarning, setEmojiWarning] = useState(false);
  const [subjects, setSubjects] = useState(1);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const router = useRouter();
  const { addItem } = useCart();
  const locale = useLocale();
  const copy = COPY[locale];

  const selectedProduct = products.find((product) => product.slug === selectedType);
  const selectedSizeOption = sizeOptions.find((size) => size.id === selectedSize) ?? sizeOptions[1];
  const selectedFrameOption = frameOptions.find((frame) => frame.id === selectedFrame) ?? frameOptions[0];
  const frameFee = selectedFrame === "unframed" ? 0 : selectedSizeOption.frameFee;
  const supportsSubjects = selectedProduct?.slug !== "landscape";
  const extraSubjects = supportsSubjects ? subjects - 1 : 0;
  const subjectFee = extraSubjects * EXTRA_SUBJECT_FEE;
  const unitPrice = selectedSizeOption.basePrice + frameFee + subjectFee;
  const orderTotal = unitPrice * quantity;
  const finishing = selectedFrame === "unframed" ? copy.finishingUnframed : copy.finishingFramed;
  const frameName = locale === "zh" ? selectedFrameOption.zhName : selectedFrameOption.name;
  const sizeName = locale === "zh" ? SIZE_ZH[selectedSizeOption.id] : selectedSizeOption.name;
  const scale = previewScales[selectedSize];
  const previewStyle = orientation === "portrait"
    ? { height: 220 * scale, aspectRatio: `${selectedSizeOption.widthCm} / ${selectedSizeOption.heightCm}` }
    : { width: 280 * scale, aspectRatio: `${selectedSizeOption.heightCm} / ${selectedSizeOption.widthCm}` };
  const nextHint = copy.nextHints[currentStep - 1];
  const inscriptionLimit = CJK_PATTERN.test(inscription) ? 12 : 30;
  const inscriptionCount = Array.from(inscription).length;
  const backgroundLabel = background === "keep" ? "Keep the original background" : "Simplify the background";
  const backgroundDisplay = background === "keep" ? copy.keepTitle : copy.simplifyTitle;

  function productionText(size: { productionMin: number; productionMax: number }) {
    return locale === "zh" ? `${size.productionMin}–${size.productionMax} 个工作日` : productionLabel(size);
  }

  function selectTheme(type: ProductCategory) {
    setSelectedType(type);
    setOrientation(type === "landscape" ? "landscape" : "portrait");
  }

  function updateInscription(value: string) {
    const cleaned = value.replace(EMOJI_PATTERN_GLOBAL, "");
    setEmojiWarning(cleaned !== value);
    const limit = CJK_PATTERN.test(cleaned) ? 12 : 30;
    setInscription(Array.from(cleaned).slice(0, limit).join(""));
  }

  async function handleAddToCart() {
    if (!selectedProduct || photos.length === 0 || addingToCart) return;
    setAddingToCart(true);
    const thumbnail = await createThumbnail(photos[0].url);
    addItem({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      theme: selectedProduct.slug,
      themeTitle: selectedProduct.title,
      sizeId: selectedSize,
      sizeLabel: `${selectedSizeOption.name} · ${selectedSizeOption.dimensions}`,
      orientation,
      frameLabel: selectedFrameOption.name,
      unitPrice,
      quantity,
      subjects: supportsSubjects ? subjects : null,
      inscription,
      background: backgroundLabel,
      requests,
      photoCount: photos.length,
      thumbnail,
    });
    router.push("/cart");
  }

  return (
    <>
      <header className="customize-heading">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1>{copy.headerTitle}</h1>
        <p>{copy.intro}</p>
      </header>

      <ol className="custom-progress" aria-label={copy.progressLabel}>
        {steps[locale].map((step, index) => (
          <li key={step} aria-current={currentStep === index + 1 ? "step" : undefined}>
            <button
              type="button"
              disabled={index > 3 || (index > 0 && !selectedProduct) || (index > 2 && photos.length === 0)}
              onClick={() => setCurrentStep((index + 1) as 1 | 2 | 3 | 4)}
            >
              <span>{index + 1}</span>{step}
            </button>
          </li>
        ))}
      </ol>

      <div className="customizer-layout">
        <section className="customizer-panel">
          {currentStep === 1 ? (
            <>
              <fieldset>
                <legend>{copy.themeLegend}</legend>
                <p className="customizer-help">{copy.themeHelp}</p>
                <div className="theme-options">
                  {products.map((product) => {
                    const themeCopy = locale === "zh" ? PRODUCT_ZH[product.slug] : null;
                    return (
                      <label className="theme-option" data-selected={selectedType === product.slug} key={product.slug}>
                        <input className="theme-input" type="radio" name="artwork-theme" value={product.slug} checked={selectedType === product.slug} onChange={() => selectTheme(product.slug)} />
                        <span className="theme-icon"><ProductIcon category={product.slug} size={64} /></span>
                        <span className="theme-title">{themeCopy?.title ?? product.title}</span>
                        <span className="theme-description">{themeCopy?.description ?? product.description}</span>
                        <span className="theme-price">{copy.fromPrice} ${product.startingPrice} USD</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              <div className="custom-panel-actions">
                <Link className="text-link custom-back" href="/collection">{copy.backCollection}</Link>
                <button className="button button-primary custom-continue" type="button" disabled={!selectedProduct} onClick={() => setCurrentStep(2)}>{copy.continueSize}</button>
              </div>
            </>
          ) : currentStep === 2 && selectedProduct ? (
            <>
              <div className="customizer-title">
                <h2>{copy.sizeTitle}</h2>
                <p className="customizer-help">{copy.sizeHelp}</p>
              </div>

              <div className="custom-preview" aria-live="polite">
                <div className="preview-stage">
                  <div
                    className={`preview-frame preview-frame-${selectedFrame}`}
                    data-size={selectedSize}
                    data-orientation={orientation}
                    data-frame={selectedFrame}
                    style={{ ...previewStyle, maxWidth: "100%", maxHeight: 240 }}
                  >
                    <div className="preview-mat"><ProductIcon category={selectedProduct.slug} size={72} /></div>
                  </div>
                </div>
                <div className="preview-caption">
                  <strong>{selectedSizeOption.dimensions} · {orientation === "portrait" ? copy.portrait : copy.landscape}</strong>
                  <span>{productionText(selectedSizeOption)}{copy.afterApproval}</span>
                </div>
              </div>

              <fieldset className="option-group">
                <legend>{copy.orientationLegend}</legend>
                <div className="orientation-options">
                  {(["portrait", "landscape"] as const).map((option) => (
                    <label className="orientation-option" data-selected={orientation === option} key={option}>
                      <input className="option-input" type="radio" name="orientation" value={option} checked={orientation === option} onChange={() => setOrientation(option)} />
                      <span className={`orientation-shape orientation-shape-${option}`} aria-hidden="true" />
                      <span className="option-title">{option === "portrait" ? copy.portraitVertical : copy.landscapeHorizontal}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="option-group">
                <legend>{copy.sizeLegend}</legend>
                <div className="size-options">
                  {sizeOptions.map((size) => (
                    <label className="size-option" data-selected={selectedSize === size.id} key={size.id}>
                      <input className="option-input" type="radio" name="artwork-size" value={size.id} checked={selectedSize === size.id} onChange={() => setSelectedSize(size.id)} />
                      <span className="option-title">{locale === "zh" ? SIZE_ZH[size.id] : size.name} · {size.dimensions}</span>
                      <span className="option-meta">{size.inches}</span>
                      <span className="option-price">${size.basePrice} USD</span>
                      <span className="option-production">{productionText(size)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="option-group">
                <legend>{copy.frameLegend}</legend>
                <div className="frame-options">
                  {frameOptions.map((frame) => (
                    <label className="frame-option" data-selected={selectedFrame === frame.id} key={frame.id}>
                      <input className="option-input" type="radio" name="artwork-frame" value={frame.id} checked={selectedFrame === frame.id} onChange={() => setSelectedFrame(frame.id)} />
                      <span className={`frame-swatch frame-swatch-${frame.id}`} aria-hidden="true" />
                      <span className="option-title">{locale === "zh" ? frame.zhName : frame.name}</span>
                      <span className="option-meta">{locale === "zh" ? frame.zhDescription : frame.description}</span>
                      <span className="option-price">{frame.id === "unframed" ? copy.included : `+$${selectedSizeOption.frameFee} USD`}</span>
                    </label>
                  ))}
                </div>
                <p className="finish-note"><strong>{copy.finishingLabel}</strong> {finishing}</p>
              </fieldset>

              <div className="custom-panel-actions">
                <button className="text-link custom-back custom-nav-button" type="button" onClick={() => setCurrentStep(1)}>{copy.backTheme}</button>
                <button className="button button-primary custom-continue" type="button" onClick={() => setCurrentStep(3)}>{copy.continuePhoto}</button>
              </div>
            </>
          ) : currentStep === 3 && selectedProduct ? (
            <>
              <div className="customizer-title">
                <h2>{copy.photoTitle}</h2>
                <p className="customizer-help">{copy.photoHelp}</p>
              </div>

              <ReferenceUploader photos={photos} onChange={setPhotos} />

              <div className="custom-panel-actions">
                <button className="text-link custom-back custom-nav-button" type="button" onClick={() => setCurrentStep(2)}>{copy.backSize}</button>
                <button className="button button-primary custom-continue" type="button" disabled={photos.length === 0} onClick={() => setCurrentStep(4)}>{copy.continueDetails}</button>
              </div>
            </>
          ) : currentStep === 4 && selectedProduct ? (
            <>
              <div className="customizer-title">
                <h2>{copy.detailsTitle}</h2>
                <p className="customizer-help">{copy.detailsHelp}</p>
              </div>

              {supportsSubjects && (
                <fieldset className="option-group">
                  <legend>{selectedProduct.slug === "pet" ? copy.petsLegend : copy.peopleLegend}</legend>
                  <div className="subject-options">
                    {Array.from({ length: MAX_SUBJECTS }, (_, index) => index + 1).map((count) => (
                      <label className="subject-option" data-selected={subjects === count} key={count}>
                        <input className="option-input" type="radio" name="subjects" value={count} checked={subjects === count} onChange={() => setSubjects(count)} />
                        <span className="option-title">
                          {count} {selectedProduct.slug === "pet"
                            ? (locale === "zh" ? copy.petSingular : count === 1 ? copy.petSingular : copy.petPlural)
                            : (locale === "zh" ? copy.personSingular : count === 1 ? copy.personSingular : copy.personPlural)}
                        </span>
                        <span className="option-price">{count === 1 ? copy.included : `+$${(count - 1) * EXTRA_SUBJECT_FEE} USD`}</span>
                      </label>
                    ))}
                  </div>
                  <p className="finish-note">{selectedProduct.slug === "pet" ? copy.extraPetNote(EXTRA_SUBJECT_FEE, MAX_SUBJECTS) : copy.extraPersonNote(EXTRA_SUBJECT_FEE, MAX_SUBJECTS)}</p>
                </fieldset>
              )}

              <div className="field-block">
                <label className="field-label" htmlFor="quantity">{copy.quantity} <span>{copy.quantityRange}</span></label>
                <p className="field-hint">{copy.quantityHint}</p>
                <div className="quantity-row">
                  <div className="quantity-control">
                    <button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1} aria-label={copy.decrease}>−</button>
                    <span id="quantity" aria-live="polite">{quantity}</span>
                    <button type="button" onClick={() => setQuantity(Math.min(MAX_QUANTITY, quantity + 1))} disabled={quantity >= MAX_QUANTITY} aria-label={copy.increase}>+</button>
                  </div>
                  <span className="quantity-total">${unitPrice * quantity} USD <small>{copy.quantityTotal(quantity)}</small></span>
                </div>
              </div>

              <div className="field-block">
                <label className="field-label" htmlFor="inscription">{copy.inscription} <span>{copy.optional}</span></label>
                <p className="field-hint">{copy.inscriptionHint(inscriptionLimit)}</p>
                <input
                  id="inscription"
                  className="text-input"
                  type="text"
                  value={inscription}
                  placeholder={copy.inscriptionPlaceholder(inscriptionLimit)}
                  onChange={(event) => updateInscription(event.target.value)}
                />
                <div className="field-foot">
                  <span className="counter">{inscriptionCount} / {inscriptionLimit}</span>
                  {emojiWarning && <span className="field-error" role="alert">{copy.emojiError}</span>}
                </div>
              </div>

              <fieldset className="option-group">
                <legend>{copy.backgroundLegend}</legend>
                <div className="background-options">
                  {([
                    { id: "simplify" as const, title: copy.simplifyTitle, meta: copy.simplifyMeta },
                    { id: "keep" as const, title: copy.keepTitle, meta: copy.keepMeta },
                  ]).map((option) => (
                    <label className="background-option" data-selected={background === option.id} key={option.id}>
                      <input className="option-input" type="radio" name="background" value={option.id} checked={background === option.id} onChange={() => setBackground(option.id)} />
                      <span className="option-title">{option.title}</span>
                      <span className="option-meta">{option.meta}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="field-block">
                <label className="field-label" htmlFor="requests">{copy.requests} <span>{copy.optional}</span></label>
                <p className="field-hint">{copy.requestsHint(REQUESTS_LIMIT)}</p>
                <textarea
                  id="requests"
                  className="text-area"
                  rows={5}
                  maxLength={REQUESTS_LIMIT}
                  value={requests}
                  placeholder={copy.requestsPlaceholder}
                  onChange={(event) => setRequests(Array.from(event.target.value).slice(0, REQUESTS_LIMIT).join(""))}
                />
                <div className="field-foot">
                  <span className="counter">{Array.from(requests).length} / {REQUESTS_LIMIT}</span>
                </div>
              </div>

              <div className="custom-panel-actions">
                <button className="text-link custom-back custom-nav-button" type="button" onClick={() => setCurrentStep(3)}>{copy.backPhoto}</button>
                <button className="button button-primary custom-continue" type="button" disabled={addingToCart} onClick={() => void handleAddToCart()}>
                  {addingToCart ? copy.adding : copy.addToCart(orderTotal)}
                </button>
              </div>
            </>
          ) : null}
        </section>

        <aside className="selection-summary" aria-labelledby="summary-title">
          <p className="eyebrow">{copy.summaryEyebrow}</p>
          <h2 id="summary-title">{copy.summaryTitle}</h2>
          <div aria-live="polite">
            {selectedProduct ? (
              <div className="summary-selection">
                <div className="summary-product">
                  <span className="summary-product-icon"><ProductIcon category={selectedProduct.slug} size={48} /></span>
                  <div>
                    <span>{copy.customTheme}</span>
                    <strong>{locale === "zh" ? PRODUCT_ZH[selectedProduct.slug].title : selectedProduct.title}</strong>
                  </div>
                </div>
                <div className="summary-group"><span>{copy.includedLabel}</span><p>{locale === "zh" ? PRODUCT_ZH[selectedProduct.slug].inclusion : selectedProduct.inclusion}</p></div>
              </div>
            ) : (
              <div className="summary-empty"><p>{copy.emptyTitle}</p><span>{copy.emptyHelp}</span></div>
            )}

            {currentStep >= 2 && selectedProduct && (
              <dl className="summary-details">
                <div><dt>{copy.sizeDl}</dt><dd>{sizeName} · {selectedSizeOption.dimensions}</dd></div>
                <div><dt>{copy.orientationDl}</dt><dd>{orientation === "portrait" ? copy.portraitVertical : copy.landscapeHorizontal}</dd></div>
                <div><dt>{copy.frameDl}</dt><dd>{frameName}</dd></div>
                <div><dt>{copy.finishingDl}</dt><dd>{finishing}</dd></div>
                <div><dt>{copy.handcraftingDl}</dt><dd>{productionText(selectedSizeOption)}</dd></div>
                {currentStep >= 3 && (
                  <div><dt>{copy.referencePhotosDl}</dt><dd>{photos.length > 0 ? copy.photosAdded(photos.length, MAX_PHOTOS) : copy.noneAdded}</dd></div>
                )}
                {currentStep === 4 && (
                  <>
                    {supportsSubjects && (
                      <div><dt>{selectedProduct.slug === "pet" ? copy.petsDl : copy.peopleDl}</dt><dd>{subjects}</dd></div>
                    )}
                    <div><dt>{copy.quantityDl}</dt><dd>{quantity}</dd></div>
                    <div><dt>{copy.inscriptionDl}</dt><dd>{inscription || copy.none}</dd></div>
                    <div><dt>{copy.backgroundDl}</dt><dd>{backgroundDisplay}</dd></div>
                    <div><dt>{copy.requestsDl}</dt><dd>{requests ? copy.requestChars(Array.from(requests).length) : copy.none}</dd></div>
                  </>
                )}
              </dl>
            )}

            {currentStep === 1 ? (
              <div className="summary-price">
                <span>{copy.artworkFrom}</span>
                <strong>$129</strong>
                <small>{copy.beforeDelivery}</small>
              </div>
            ) : (
              <dl className="price-breakdown">
                <div><dt>{copy.priceArtwork(sizeName)}</dt><dd>${selectedSizeOption.basePrice}</dd></div>
                <div><dt>{frameName}</dt><dd>{frameFee > 0 ? `+$${frameFee}` : copy.included}</dd></div>
                {subjectFee > 0 && <div><dt>{selectedProduct?.slug === "pet" ? copy.extraPets(extraSubjects) : copy.extraPeople(extraSubjects)}</dt><dd>+${subjectFee}</dd></div>}
                <div className="breakdown-subtotal"><dt>{copy.pricePer}</dt><dd>${unitPrice}</dd></div>
                <div><dt>{copy.priceQuantity}</dt><dd>×{quantity}</dd></div>
                <div className="breakdown-total"><dt>{copy.total}</dt><dd>${orderTotal}</dd></div>
                <p className="breakdown-note">{copy.breakdownNote}</p>
              </dl>
            )}
          </div>
          <p className="summary-next">{nextHint}</p>
        </aside>
      </div>
    </>
  );
}
