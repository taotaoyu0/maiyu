"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale, type Locale } from "@/lib/i18n";
import craftArtist from "../../public/images/craft-artist.jpg";
import eagleArtwork from "../../public/images/gao-zhan-yuan-zhu.jpg";
import peacockArtwork from "../../public/images/jin-shang-tian-hua.jpg";
import craneArtwork from "../../public/images/song-he-tong-chun.jpg";

const featuredWorks = [
  {
    key: "crane",
    image: craneArtwork,
    en: {
      title: "Song He Tong Chun",
      category: "CRANES & PINE",
      alt: "Six golden wheat straw cranes arranged beneath pine branches",
      body: "松鹤同春 · Handmade wheat straw inlay",
    },
    zh: {
      title: "松鹤同春",
      category: "鹤与松",
      alt: "松枝下排列着六只金色麦秆仙鹤",
      body: "手工麦秆拼贴画",
    },
  },
  {
    key: "eagle",
    image: eagleArtwork,
    en: {
      title: "Gao Zhan Yuan Zhu",
      category: "EAGLE & PINE",
      alt: "Framed wheat straw artwork of an eagle resting on a pine branch",
      body: "高瞻远瞩 · Handmade wheat straw inlay",
    },
    zh: {
      title: "高瞻远瞩",
      category: "雄鹰与松",
      alt: "装裱好的麦秆画，一只雄鹰停驻在松枝上",
      body: "手工麦秆拼贴画",
    },
  },
  {
    key: "peacock",
    image: peacockArtwork,
    en: {
      title: "Jin Shang Tian Hua",
      category: "PEACOCK & PEONY",
      alt: "Framed wheat straw artwork of a peacock beside peony flowers",
      body: "锦上添花 · Handmade wheat straw inlay",
    },
    zh: {
      title: "锦上添花",
      category: "孔雀与牡丹",
      alt: "装裱好的麦秆画，一只孔雀立于牡丹花旁",
      body: "手工麦秆拼贴画",
    },
  },
];

const COPY: Record<Locale, {
  heroEyebrow: string;
  heroTitleLead: string;
  heroTitleAccent: string;
  heroDescription: string;
  heroStart: string;
  heroExplore: string;
  trustLabel: string;
  trust: string[];
  heroAlt: string;
  heroCaptionTitle: string;
  heroCaptionText: string;
  heroCredit: string;
  worksEyebrow: string;
  worksTitle: string;
  worksLink: string;
  worksNoteLead: string;
  worksNoteSuffix: string;
  craftPhotoAlt: string;
  craftCaption: string;
  craftCredit: string;
  craftEyebrow: string;
  craftTitle: string;
  craftIntro: string;
  craftSteps: { title: string; text: string }[];
  processEyebrow: string;
  processTitle: string;
  processStart: string;
  processSteps: { title: string; text: string }[];
  storiesEyebrow: string;
  storiesTitle: string;
  testimonials: { quote: string; cite: string }[];
  storiesNote: string;
}> = {
  en: {
    heroEyebrow: "HANDCRAFTED IN CHINA",
    heroTitleLead: "Your story,",
    heroTitleAccent: "crafted in wheat.",
    heroDescription: "Turn a cherished photo into a one-of-a-kind wheat straw artwork, handcrafted by skilled artisans and delivered worldwide.",
    heroStart: "Start your custom artwork",
    heroExplore: "Explore the collection",
    trustLabel: "Service highlights",
    trust: ["Made to order", "Worldwide delivery", "Artisan crafted"],
    heroAlt: "Six cranes handcrafted in golden wheat straw beneath pine branches in the artwork Song He Tong Chun",
    heroCaptionTitle: "松鹤同春 · Song He Tong Chun",
    heroCaptionText: "Wheat straw inlay · reference photograph",
    heroCredit: "Photograph: Nie’s Wheat Straw Art",
    worksEyebrow: "SELECTED CRAFT REFERENCES",
    worksTitle: "The detail is in the straw.",
    worksLink: "Explore custom themes →",
    worksNoteLead: "Reference photographs: ",
    worksNoteSuffix: ". Design preview only; not MAIYU product claims.",
    craftPhotoAlt: "Artist Shi Yuping creating a wheat straw artwork at her workbench",
    craftCaption: "Every artwork begins with patient handwork.",
    craftCredit: "Photo: China News Service / Song Jinfeng",
    craftEyebrow: "THE CRAFT",
    craftTitle: "From golden straw to lasting art.",
    craftIntro: "Natural wheat straw becomes a detailed composition through careful preparation, cutting and hand placement.",
    craftSteps: [
      { title: "Select & prepare", text: "Suitable wheat straw is cleaned, flattened and prepared for detailed work." },
      { title: "Cut & shape", text: "Fine pieces are cut by hand to build feathers, petals, contours and texture." },
      { title: "Layer & compose", text: "Each piece is positioned to create depth, contrast and the final composition." },
      { title: "Inspect & frame", text: "The finished artwork is checked and mounted for protection and display." },
    ],
    processEyebrow: "YOUR CUSTOM ARTWORK",
    processTitle: "Three steps to something personal.",
    processStart: "Start your custom artwork",
    processSteps: [
      { title: "Share your photo", text: "Choose a theme, upload a clear reference photo and select your preferred size and frame." },
      { title: "Approve the design", text: "Review the proposed composition by email and request one small adjustment if needed." },
      { title: "We craft and deliver", text: "Your artwork is handmade, carefully packed and prepared for international delivery." },
    ],
    storiesEyebrow: "SAMPLE TESTIMONIAL LAYOUT",
    storiesTitle: "Made for meaningful moments.",
    testimonials: [
      { quote: "“Seeing a favourite photograph reinterpreted through the texture of wheat straw makes the gift feel truly personal.”", cite: "Sample portrait-gift feedback" },
      { quote: "“The individual strands catch the light in a way a printed photograph never could.”", cite: "Sample pet-commission feedback" },
    ],
    storiesNote: "These are sample layout texts, not verified customer reviews. Replace them with genuine feedback before launch.",
  },
  zh: {
    heroEyebrow: "中国手工制作",
    heroTitleLead: "您的故事，",
    heroTitleAccent: "以麦秆成画。",
    heroDescription: "把珍藏的照片，变成独一无二的手工麦秆画。由匠人精心制作，全球配送。",
    heroStart: "开始定制作品",
    heroExplore: "浏览作品集",
    trustLabel: "服务亮点",
    trust: ["按需定制", "全球配送", "匠人手工制作"],
    heroAlt: "《松鹤同春》麦秆画，松枝下以金色麦秆制成的六只仙鹤",
    heroCaptionTitle: "松鹤同春 · Song He Tong Chun",
    heroCaptionText: "麦秆拼贴 · 参考照片",
    heroCredit: "摄影：聂氏麦秆画",
    worksEyebrow: "精选工艺参考",
    worksTitle: "细节，藏在每一根麦秆里。",
    worksLink: "探索定制主题 →",
    worksNoteLead: "参考照片：",
    worksNoteSuffix: "。仅为设计预览，并非麦语产品的宣传承诺。",
    craftPhotoAlt: "匠人石玉萍在工作台前创作麦秆画",
    craftCaption: "每一幅作品，都始于耐心的手工。",
    craftCredit: "图片来源：中国新闻社 / 宋金凤",
    craftEyebrow: "匠艺",
    craftTitle: "从金色麦秆，到传世之作。",
    craftIntro: "天然麦秆经过细心的备料、剪裁与手工拼贴，成为层次丰富的画面。",
    craftSteps: [
      { title: "选材与处理", text: "挑选合适的麦秆，经清洗、压平，为细致的创作做好准备。" },
      { title: "剪裁与塑形", text: "手工剪出细小的部件，拼出羽毛、花瓣、轮廓与肌理。" },
      { title: "分层与构图", text: "逐片安放，营造层次与对比，最终完成整体构图。" },
      { title: "检验与装裱", text: "作品完成后逐一检查，并进行保护性装裱，便于展示。" },
    ],
    processEyebrow: "您的定制作品",
    processTitle: "三步，成就专属之作。",
    processStart: "开始定制作品",
    processSteps: [
      { title: "分享照片", text: "选择主题，上传清晰的照片，再挑选喜欢的尺寸与画框。" },
      { title: "确认设计", text: "通过邮件查看构图方案，如需可提出一次小幅调整。" },
      { title: "制作与配送", text: "作品由手工制作，仔细包装后安排国际配送。" },
    ],
    storiesEyebrow: "客户评价版式示例",
    storiesTitle: "为值得铭记的时刻而作。",
    testimonials: [
      { quote: "“熟悉的照片透过麦秆的纹理重新呈现，让这份礼物真正有了温度。”", cite: "定制人像礼物 · 示例反馈" },
      { quote: "“一根根麦秆在光线下泛出的层次，是照片打印无法替代的。”", cite: "定制宠物作品 · 示例反馈" },
    ],
    storiesNote: "以上为版式示例文字，并非真实客户评价。正式上线前请替换为真实反馈。",
  },
};

export default function Home() {
  const locale = useLocale();
  const copy = COPY[locale];

  return (
    <main className="home-main">
      <section className="container hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow hero-eyebrow"><span aria-hidden="true" />{copy.heroEyebrow}</p>
          <h1 id="hero-title">{copy.heroTitleLead}<span>{copy.heroTitleAccent}</span></h1>
          <p className="hero-description">{copy.heroDescription}</p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/customize">{copy.heroStart}</Link>
            <Link className="button button-secondary" href="/collection">{copy.heroExplore}</Link>
          </div>
          <ul className="hero-trust" aria-label={copy.trustLabel}>
            {copy.trust.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>

        <div className="hero-visual">
          <div className="art-stage">
            <span className="vertical-copy" aria-hidden="true">麦秆成画</span>
            <figure className="artwork-figure">
              <div className="artwork-frame">
                <div className="artwork-mat">
                  <Image
                    className="artwork-image"
                    src={craneArtwork}
                    alt={copy.heroAlt}
                    priority
                    sizes="(max-width: 900px) 90vw, 42vw"
                  />
                </div>
              </div>
              <figcaption>
                <strong>{copy.heroCaptionTitle}</strong>
                <span>{copy.heroCaptionText}</span>
              </figcaption>
            </figure>
            <a className="photo-credit" href="https://yguixi.com/works/10" target="_blank" rel="noopener noreferrer">{copy.heroCredit}</a>
          </div>
        </div>
      </section>

      <section className="container home-section" aria-labelledby="works-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{copy.worksEyebrow}</p>
            <h2 id="works-title">{copy.worksTitle}</h2>
          </div>
          <Link className="text-link" href="/collection">{copy.worksLink}</Link>
        </div>
        <div className="works-grid">
          {featuredWorks.map((work) => {
            const workCopy = work[locale];
            return (
              <article className="work-card" key={work.key}>
                <Image className="work-image" src={work.image} alt={workCopy.alt} sizes="(max-width: 620px) 90vw, (max-width: 900px) 45vw, 30vw" />
                <div className="work-card-body">
                  <span>{workCopy.category}</span>
                  <h3>{workCopy.title}</h3>
                  <p>{workCopy.body}</p>
                </div>
              </article>
            );
          })}
        </div>
        <p className="section-note">{copy.worksNoteLead}<a href="https://yguixi.com/works" target="_blank" rel="noopener noreferrer">Nie’s Wheat Straw Art</a>{copy.worksNoteSuffix}</p>
      </section>

      <section className="craft-section" aria-labelledby="craft-title">
        <div className="container craft-grid">
          <figure className="craft-photo">
            <Image src={craftArtist} alt={copy.craftPhotoAlt} sizes="(max-width: 900px) 90vw, 44vw" />
            <figcaption>
              <span>{copy.craftCaption}</span>
              <a href="http://www.chinanews.com/cul/2013/08-21/5189916.shtml" target="_blank" rel="noopener noreferrer">{copy.craftCredit}</a>
            </figcaption>
          </figure>
          <div className="craft-content">
            <p className="eyebrow">{copy.craftEyebrow}</p>
            <h2 id="craft-title">{copy.craftTitle}</h2>
            <p className="section-intro">{copy.craftIntro}</p>
            <ol className="craft-steps">
              {copy.craftSteps.map((step, index) => (
                <li key={step.title}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div><h3>{step.title}</h3><p>{step.text}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="process-section" aria-labelledby="process-title">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{copy.processEyebrow}</p>
              <h2 id="process-title">{copy.processTitle}</h2>
            </div>
          </div>
          <ol className="process-grid">
            {copy.processSteps.map((step, index) => (
              <li key={step.title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <div className="process-action"><Link className="button button-primary" href="/customize">{copy.processStart}</Link></div>
        </div>
      </section>

      <section className="container home-section" aria-labelledby="stories-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{copy.storiesEyebrow}</p>
            <h2 id="stories-title">{copy.storiesTitle}</h2>
          </div>
        </div>
        <div className="testimonial-grid">
          {copy.testimonials.map((testimonial) => (
            <blockquote key={testimonial.cite}>
              <p>{testimonial.quote}</p>
              <cite>{testimonial.cite}</cite>
            </blockquote>
          ))}
        </div>
        <p className="section-note">{copy.storiesNote}</p>
      </section>
    </main>
  );
}
